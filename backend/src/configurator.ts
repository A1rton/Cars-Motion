import type { FastifyInstance } from 'fastify';
import { access } from 'node:fs/promises';
import { join } from 'node:path';
import { z } from 'zod';
import { authorized, permit } from './auth.js';
import type { Config } from './config.js';
import { allAssets, calculateQuote, parseConfigurator, selectedOptions, type Configurator } from './configurator-model.js';
import { audit, type Database, type Transaction } from './db.js';
import { HttpError, requireRevision } from './errors.js';
import { visibleConfigurator, publicCondition, vehicleFrom } from './inventory.js';
import { slug } from './validation.js';

const params = z.object({id:slug});
const update = z.object({revision:z.number().int().nonnegative(),enabled:z.boolean(),definition:z.unknown()}).strict();
const selection = z.object({revision:z.number().int().positive(),selected:selectedOptions}).strict();

async function loadPublic(db: Database, id: string) {
  const {rows:[row]} = await db.query(`SELECT c.revision,c.definition, b.name AS brand,
      COALESCE(CASE WHEN br.active THEN br.whatsapp END, cs.whatsapp) AS whatsapp
    ${vehicleFrom} JOIN vehicle_configurators c ON ${visibleConfigurator}
    CROSS JOIN contact_settings cs WHERE v.id=$1 AND ${publicCondition}`,[id]);
  if (!row) throw new HttpError(404,'El configurador de esta unidad no está disponible.');
  return {revision:Number(row.revision), definition:readDefinition(row.definition), brand:String(row.brand), whatsapp:row.whatsapp as string | null};
}

function readDefinition(value: unknown) {
  return parseConfigurator(typeof value === 'string' ? JSON.parse(value) : value);
}

async function verifyMedia(client: Transaction, config: Config, vehicleId: string, definition: Configurator) {
  const paths = new Set(allAssets(definition).map(asset => asset.src.replace(/^\//,'')));
  for (const path of paths) {
    const photo = /^media\/([^/]+)\/(?:full|thumb)$/.exec(path);
    if (photo) {
      if (!(await client.query('SELECT 1 FROM photos WHERE id=$1 AND vehicle_id=$2',[photo[1],vehicleId])).rowCount) {
        throw new HttpError(400,'Elegí una foto cargada en esta unidad.');
      }
    } else {
      // The schema permits only simple path segments under media/.
      try { await access(join(config.PUBLIC_DIST,path)); }
      catch { throw new HttpError(400,'El recurso visual aún no está instalado: ' + path); }
    }
  }
}

export function registerConfigurators(app: FastifyInstance, db: Database, config: Config) {
  const publicPath = '/api/public/vehicles/:id/configurator';
  const adminPath = '/api/admin/vehicles/:id/configurator';
  app.get(publicPath, async request => {
    const {id} = params.parse(request.params);
    const {revision,definition} = await loadPublic(db,id);
    return {revision,definition};
  });
  app.post(publicPath + '/quote', async request => {
    const {id} = params.parse(request.params);
    const body = selection.parse(request.body);
    const {revision,definition,whatsapp,brand} = await loadPublic(db,id);
    requireRevision(revision,body.revision);
    const result = calculateQuote(definition,body.selected);
    const format = (n: number) => result.currency + ' ' + n.toLocaleString('es-AR',{maximumFractionDigits:2});
    const stages = new Map(definition.stages.map(s => [s.id,s.title]));
    const details = new Map(definition.stages.flatMap(s => s.options.map(o => [o.id,o] as const)));
    const options = result.lines.map(line => {
      const item = details.get(line.optionId)!;
      const charge = line.price ? ' (+' + format(line.price) + ')' : '';
      return {
        label: stages.get(line.stageId) + ' · ' + line.label + charge,
        facts: [item.description,...item.facts].filter(Boolean)
      };
    });
    const model = definition.model.toLocaleLowerCase().startsWith(brand.toLocaleLowerCase() + ' ') ? definition.model : brand + ' ' + definition.model;
    const title = 'Hola, quiero consultar por mi configuración de ' + model + ' ' + definition.version + ' (' + definition.year + ').';
    const prices = ['Precio base: ' + format(result.basePrice), 'Adicionales: ' + format(result.extras),
      (result.estimated ? 'Total estimado de demostración: ' : 'Total configurado: ') + format(result.total)];
    const encode = (lines: string[]) => encodeURIComponent([title,...lines,...prices].join('\n'));
    const detailed = encode(options.map(({label,facts})=>[label,...facts].join('\n  ')));
    // Keep every selection in the message and omit repeated specifications
    // in builds with many options. The complete detail stays in the studio.
    const message = detailed.length <= 1800 ? detailed : encode(options.map(({label})=>label));
    return {revision,...result,whatsappUrl:whatsapp ? 'https://wa.me/' + whatsapp.slice(1) + '?text=' + message : null};
  });
  app.get(adminPath, async request => {
    permit(request,'inventory:read');
    const {id} = params.parse(request.params);
    const {rows:[row]} = await db.query(`SELECT c.revision,c.enabled,c.definition FROM vehicles v
      LEFT JOIN vehicle_configurators c ON c.vehicle_id=v.id WHERE v.id=$1 AND v.\`condition\`='new'`,[id]);
    if (!row) throw new HttpError(404,'La unidad nueva no existe.');
    return {revision:row.revision || 0, enabled:!!row.enabled, definition:row.definition ? readDefinition(row.definition) : null};
  });
  app.put(adminPath, async request => {
    const {id} = params.parse(request.params);
    const body = update.parse(request.body);
    return authorized(db,request,'catalog:write',async client => {
      const {rows:[vehicle]} = await client.query(`SELECT v.model_id,v.version_id,v.year,m.name,ver.name AS version,b.name AS brand
        ${vehicleFrom} WHERE v.id=$1 AND v.\`condition\`='new' FOR UPDATE`,[id]);
      if (!vehicle) throw new HttpError(404,'La unidad nueva no existe.');
      const {rows:[previous]} = await client.query('SELECT revision FROM vehicle_configurators WHERE vehicle_id=$1 FOR UPDATE',[id]);
      requireRevision(previous?.revision || 0,body.revision);
      const definition = parseConfigurator(body.definition);
      const norm = (s: string) => s.trim().toLocaleLowerCase('es-AR');
      if (!vehicle.version_id || !vehicle.year || vehicle.year !== definition.year ||
        norm(vehicle.version) !== norm(definition.version) ||
        ![vehicle.name, vehicle.brand + ' ' + vehicle.name].some(name => norm(name) === norm(definition.model))) {
        throw new HttpError(400,'El modelo, la versión y el año deben coincidir con la ficha de esta unidad nueva.');
      }
      await verifyMedia(client,config,id,definition);
      const next = body.revision + 1;
      await client.query(`INSERT INTO vehicle_configurators (vehicle_id,model_id,version_id,model_year,enabled,revision,definition)
        VALUES ($1,$2,$3,$4,$5,$6,$7) ON DUPLICATE KEY UPDATE model_id=VALUES(model_id),version_id=VALUES(version_id),
        model_year=VALUES(model_year),enabled=VALUES(enabled),revision=VALUES(revision),definition=VALUES(definition)`,
        [id,vehicle.model_id,vehicle.version_id,vehicle.year,body.enabled,next,JSON.stringify(definition)]);
      await audit(client,request.user!.id,'configurator.update',id,{revision:next,enabled:body.enabled});
      return {revision:next,enabled:body.enabled,definition};
    });
  });
}
