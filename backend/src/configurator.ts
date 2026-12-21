import { createHash } from 'node:crypto';
import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { authorized, permit } from './auth.js';
import type { Config } from './config.js';
import { copyTemplate, linkPhotos, uploadPhoto, verifyMedia } from './configurator-media.js';
import { calculateQuote, editorDefinition, publicDefinition, parseConfigurator, selectedOptions, type Configurator } from './configurator-model.js';
import { audit, type Database, type Transaction } from './db.js';
import { HttpError, requireRevision } from './errors.js';
import { visibleConfigurator, publicCondition, vehicleFrom } from './inventory.js';
import { slug } from './validation.js';

const params = z.object({id:slug});
const update = z.object({revision:z.number().int().nonnegative(),enabled:z.boolean(),definition:z.unknown()}).strict();
const selection = z.object({revision:z.number().int().positive(),selected:selectedOptions}).strict();

async function loadPublic(db: Database, id: string) {
  const {rows:[row]} = await db.query(`SELECT v.internal_code,c.revision,c.definition,v.price,v.currency, b.name AS brand,
      COALESCE(CASE WHEN br.active THEN br.whatsapp END, cs.whatsapp) AS whatsapp
    ${vehicleFrom} JOIN vehicle_configurators c ON ${visibleConfigurator}
    CROSS JOIN contact_settings cs WHERE v.id=$1 AND ${publicCondition}`,[id]);
  if (!row) throw new HttpError(404,'El configurador de esta unidad no está disponible.');
  const definition = publicDefinition(readDefinition(row,id));
  if (row.price != null) definition.basePrice = Number(row.price);
  return {revision:Number(row.revision), definition, brand:String(row.brand), whatsapp:row.whatsapp as string | null};
}

// Exact serialized outputs of previous Windows seeds. Never rewrite rows or
// infer demo content from a model, a price or a revision number alone.
const exampleDigests = new Map([
  ['alfa-stelvio','b1c1464bf80416be6c0731a0ad1db25ba7d9d5f4a070fa1bcbbebcadcaa23e1d'],
  ['audi-rs3','d9b175512babe5529d6ac7bd50faa44a8cca17875f57f9a2faf05c7d50f62073'],
  ['bmw-serie-1','651e920cfc820d65bf682ef3534c21408d8d3cc8280148cb5854a30b9d021a44'],
  ['bmw-x2','7b1b32b22b3a30b9057bf16f644133569c4dc2f5a412af7dbe7806aa064ff307'],
  ['ds-4','2b7a3fb2f0b92ac9a40de8384ec7d2699b3407139f7a92a9da1d34ecfa9a30a9'],
  ['ford-mustang','d0c83cffae28601b188c71c06ef3161cfd32869ac743dac1c3cd8a6b5a7340dd'],
  ['jeep-compass','d8cef57ca6a71fd0445bfa4a7f40a2227963b352f6f86d9f62fdb13438c06ed8'],
  ['mercedes-a200-progressive','f843f9bc44528178d37078a05e62117292e5319f80605beef215ab42923953fa'],
  ['mercedes-a200','0f0a6148232089c209c7a9227996bd74d87b08071b7beb906322a0cfad768957'],
  ['porsche-911','21c5a828cbadbe50f388bd8a77014ce6afb823caa1f41e87fed799327a8746ed'],
  ['porsche-911-v1','9b88792c1fbe4b4fb6cd06dda16109137889e8a22c6af2e6e8d2168be13aa352'],
]);

function readDefinition(row: Record<string,unknown>, id:string, draft=false) {
  const value = row.definition;
  const raw = typeof value === 'string' ? JSON.parse(value) : value;
  // Parsing restores a stable key order after SQL JSON migrations.
  const definition = parseConfigurator(raw,draft);
  if (!draft && row.internal_code === 'DEMO-' + id && exampleDigests.has(id)) {
    const digest = createHash('sha256').update(JSON.stringify(definition)).digest('hex');
    if (digest === exampleDigests.get(id) || (id === 'porsche-911' && digest === exampleDigests.get('porsche-911-v1'))) {
      return {...definition,stages:[],sources:[],visuals:{}};
    }
  }
  return definition;
}

const compatible = `${vehicleFrom} JOIN vehicle_configurators c ON ${visibleConfigurator}
    AND JSON_LENGTH(c.definition,'$.stages') > 0
  JOIN vehicles target ON target.id=$1 AND target.id<>v.id AND target.\`condition\`='new'
    AND target.model_id=v.model_id AND target.version_id=v.version_id AND target.year=v.year
    AND (target.category_id IS NULL OR v.category_id IS NULL OR target.category_id=v.category_id)`;

async function unit(client:Transaction, id:string) {
  const {rows:[vehicle]} = await client.query(`SELECT v.model_id,v.version_id,v.year,v.price,v.currency,
    EXISTS(SELECT 1 FROM photos WHERE vehicle_id=v.id) AS has_photo,m.name,ver.name AS version,b.name AS brand
    ${vehicleFrom} WHERE v.id=$1 AND v.\`condition\`='new' FOR UPDATE`,[id]);
  if (!vehicle) throw new HttpError(404,'La unidad nueva no existe.');
  return vehicle;
}

function validate(vehicle:Awaited<ReturnType<typeof unit>>, raw:unknown, draft=false) {
  const definition = parseConfigurator(raw,draft);
  const norm = (s: string) => s.trim().toLocaleLowerCase('es-AR');
  if (!vehicle.version_id || !vehicle.year || vehicle.year !== definition.year ||
    norm(vehicle.version) !== norm(definition.version) ||
    ![vehicle.name, vehicle.brand + ' ' + vehicle.name].some(name => norm(name) === norm(definition.model))) {
    throw new HttpError(400,'El modelo, la versión y el año deben coincidir con la ficha de esta unidad nueva.');
  }
  if (vehicle.price != null) {
    if (vehicle.currency !== definition.currency) throw new HttpError(400,'La moneda cambió. Volvé a la ficha y revisá los adicionales.');
    definition.basePrice = Number(vehicle.price);
  } else if (!draft) throw new HttpError(400,'Completá precio y moneda en la ficha antes de publicar.');
  if (!draft && !vehicle.has_photo && !definition.visuals.exterior?.length && !definition.visuals.profile) {
    throw new HttpError(400,'Agregá una foto de portada en la ficha del vehículo.');
  }
  if (!draft && definition.stages.filter(s => s.kind === 'colors' && s.enabled !== false).length > 1) {
    throw new HttpError(400,'Reuní los colores en una sola categoría de pintura.');
  }
  return definition;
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
        facts: [item.size,item.material,item.color,item.description,...item.facts].filter(Boolean)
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
    const {rows:[row]} = await db.query(`SELECT v.internal_code,c.revision,c.enabled,c.definition FROM vehicles v
      LEFT JOIN vehicle_configurators c ON c.vehicle_id=v.id WHERE v.id=$1 AND v.\`condition\`='new'`,[id]);
    if (!row) throw new HttpError(404,'La unidad nueva no existe.');
    const {rows:templates} = await db.query(`SELECT v.id,v.internal_code,c.definition,
      CONCAT_WS(' · ',b.name,m.name,ver.name,v.year,JSON_UNQUOTE(JSON_EXTRACT(c.definition,'$.market')),
        JSON_UNQUOTE(JSON_EXTRACT(c.definition,'$.currency')),JSON_UNQUOTE(JSON_EXTRACT(c.definition,'$.basePrice'))) AS title
      ${compatible} ORDER BY v.updated_at DESC LIMIT 100`,[id]);
    const choices = templates.filter(t => readDefinition(t,t.id).stages.length)
      .map(({id,title}) => ({id,title}));
    return {revision:row.revision || 0, enabled:!!row.enabled, definition:row.definition ? editorDefinition(readDefinition(row,id,!row.enabled)) : null,
      ...(choices.length ? {templates:choices} : {})};
  });
  app.post(adminPath + '/photos', request => uploadPhoto(request,db,config,params.parse(request.params).id));
  app.post(adminPath + '/copy', async request => {
    const {id} = params.parse(request.params);
    const {id:source} = params.strict().parse(request.body);
    return copyTemplate(request,db,config,id,source,async client => {
      const {rows:[row]} = await client.query(`SELECT v.internal_code,c.definition ${compatible} WHERE v.id=$2 FOR UPDATE`,[id,source]);
      if (!row) throw new HttpError(400,'Elegí una configuración habilitada que coincida con el vehículo.');
      const definition = readDefinition(row,source);
      if (!definition.stages.length) throw new HttpError(400,'La unidad todavía no tiene opciones para copiar.');
      return editorDefinition(definition);
    });
  });
  app.post(adminPath + '/preview', async request => {
    const {id} = params.parse(request.params);
    const body = z.object({definition:z.unknown()}).strict().parse(request.body);
    return authorized(db,request,'catalog:write',async client => {
      const definition = validate(await unit(client,id),body.definition);
      await verifyMedia(client,config,id,definition);
      return {definition:publicDefinition(definition)};
    });
  });
  app.put(adminPath, async request => {
    const {id} = params.parse(request.params);
    const body = update.parse(request.body);
    return authorized(db,request,'catalog:write',async client => {
      const vehicle = await unit(client,id);
      const {rows:[previous]} = await client.query('SELECT revision FROM vehicle_configurators WHERE vehicle_id=$1 FOR UPDATE',[id]);
      requireRevision(previous?.revision || 0,body.revision);
      const definition = validate(vehicle,body.definition,!body.enabled);
      if (body.enabled) {
        const visible = publicDefinition(definition);
        calculateQuote(visible,visible.stages.flatMap(s => s.options.filter(o => o.standard).map(o => o.id)));
      }
      await linkPhotos(client,id,definition,body.enabled);
      await verifyMedia(client,config,id,definition,!body.enabled);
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
