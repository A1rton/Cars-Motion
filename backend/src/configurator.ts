import { consumeDraft } from './editor-drafts.js';
import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { authorized, permit } from './auth.js';
import type { Config } from './config.js';
import { copyTemplate, linkPhotos, uploadPhoto, verifyMedia } from './configurator-media.js';
import { isExample, calculateQuote, editorDefinition, publicDefinition, parseConfigurator, selectedOptions, type Configurator } from './configurator-model.js';
import { audit, type Database, type Transaction } from './db.js';
import { HttpError, requireRevision } from './errors.js';
import { visibleConfigurator, publicCondition, vehicleFrom } from './inventory.js';
import { slug } from './validation.js';

const params = z.object({id:slug});
const revision = z.number().int().nonnegative();
const update = z.object({revision,enabled:z.boolean(),definition:z.unknown().optional(),draftRevision:revision.positive().optional(),vehicleRevision:revision.optional()}).strict();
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

function readDefinition(row: Record<string,unknown>, id:string, draft=false) {
  const value = row.definition;
  const raw = typeof value === 'string' ? JSON.parse(value) : value;
  // Parsing restores a stable key order after SQL JSON migrations.
  const definition = parseConfigurator(raw,draft);
  if (!draft && isExample(id,row.internal_code,definition)) {
    return {...definition,stages:[],sources:[],visuals:{}};
  }
  return definition;
}

const compatible = `${vehicleFrom} JOIN vehicle_configurators c ON ${visibleConfigurator}
    AND JSON_LENGTH(c.definition,'$.stages') > 0
  JOIN vehicles target ON target.id=$1 AND target.id<>v.id AND target.\`condition\`='new'
    AND target.model_id=v.model_id AND target.version_id=v.version_id AND target.year=v.year AND target.currency=v.currency
    AND (target.category_id IS NULL OR v.category_id IS NULL OR target.category_id=v.category_id)`;

async function unit(client:Transaction, id:string) {
  const {rows:[vehicle]} = await client.query(`SELECT v.model_id,v.version_id,v.year,v.price,v.currency,v.revision,
    EXISTS(SELECT 1 FROM photos WHERE vehicle_id=v.id) AS has_photo,m.name,ver.name AS version,b.name AS brand
    ${vehicleFrom} WHERE v.id=$1 AND v.\`condition\`='new' FOR UPDATE`,[id]);
  if (!vehicle) throw new HttpError(404,'La unidad nueva no existe.');
  return vehicle;
}

const draftShape = z.object({currency:z.enum(['USD','ARS']),stages:z.array(z.object({
  enabled:z.boolean().optional(), options:z.array(z.object({id:slug,standard:z.boolean(),price:z.number().nullable()}).passthrough()).max(50)
}).passthrough()).max(20),commercialRevision:revision.optional(),pricingReview:z.object({
  currency:z.enum(['USD','ARS']),vehicleRevision:revision,amounts:z.record(slug,z.number().min(0).finite())
}).optional()}).passthrough();

// Original amounts remain in the seller's draft until every extra is reviewed.
function preparePrivate(vehicle:Awaited<ReturnType<typeof unit>>, raw:unknown) {
  const {commercialRevision,pricingReview,...data}=draftShape.parse(raw);
  if(vehicle.currency && data.currency!==vehicle.currency){
    if(!pricingReview || pricingReview.currency!==vehicle.currency || pricingReview.vehicleRevision!==vehicle.revision)
      throw new HttpError(400,'Revisá los adicionales en la nueva moneda de la ficha.');
    for(const stage of data.stages) for(const option of stage.options){
      if(option.standard || option.price===null) continue;
      if(!Object.hasOwn(pricingReview.amounts,option.id))
        throw new HttpError(400,'Confirmá cada adicional en la nueva moneda.');
      option.price=pricingReview.amounts[option.id];
    }
    data.currency=vehicle.currency;
  }
  return data;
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
    const {rows:[row]} = await db.query(`SELECT v.internal_code,v.publication,c.revision,c.enabled,c.definition,
      (${publicCondition} AND ${visibleConfigurator}) AS visible,
      EXISTS(SELECT 1 FROM editor_drafts d WHERE d.owner_id=$2 AND d.target=v.id AND d.scope='vehicle' AND d.payload IS NOT NULL) AS private_vehicle
      ${vehicleFrom} LEFT JOIN vehicle_configurators c ON c.vehicle_id=v.id WHERE v.id=$1 AND v.\`condition\`='new'`,[id,request.user!.id]);
    if (!row) throw new HttpError(404,'La unidad nueva no existe.');
    const {rows:templates} = await db.query(`SELECT v.id,v.internal_code,c.definition,
      CONCAT_WS(' · ',b.name,m.name,ver.name,v.year,JSON_UNQUOTE(JSON_EXTRACT(c.definition,'$.market')),
        JSON_UNQUOTE(JSON_EXTRACT(c.definition,'$.currency')),JSON_UNQUOTE(JSON_EXTRACT(c.definition,'$.basePrice'))) AS title
      ${compatible} ORDER BY v.updated_at DESC LIMIT 100`,[id]);
    const choices = templates.filter(t => readDefinition(t,t.id).stages.length)
      .map(({id,title}) => ({id,title}));
    const visibility = row.visible ? 'Visible en el catálogo' : !row.enabled ? 'Sin publicar' :
      row.publication!=='published' ? 'Listo para publicar con la ficha' : 'Revisá los datos de la ficha, su portada y la moneda para mostrar el configurador.';
    return {revision:row.revision || 0, enabled:!!row.enabled, visibility, privateVehicle:!!row.private_vehicle, definition:row.definition ? editorDefinition(readDefinition(row,id,!row.enabled)) : null,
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
    const body = z.object({definition:z.unknown(),vehicleRevision:revision.optional()}).strict().parse(request.body);
    return authorized(db,request,'catalog:write',async client => {
      const vehicle=await unit(client,id);
      if(body.vehicleRevision!==undefined) requireRevision(vehicle.revision,body.vehicleRevision);
      const data=preparePrivate(vehicle,body.definition);
      const definition = validate(vehicle,body.vehicleRevision===undefined ? data : {...data,stages:data.stages.filter(s=>s.enabled!==false)});
      await verifyMedia(client,config,id,definition);
      return {definition:publicDefinition(definition)};
    });
  });
  app.put(adminPath, async request => {
    const {id} = params.parse(request.params);
    const body = update.parse(request.body);
    return authorized(db,request,'catalog:write',async client => {
      const vehicle = await unit(client,id);
      const {rows:[previous]} = await client.query("SELECT revision,enabled,JSON_UNQUOTE(JSON_EXTRACT(definition,'$.currency')) AS currency FROM vehicle_configurators WHERE vehicle_id=$1 FOR UPDATE",[id]);
      requireRevision(previous?.revision || 0,body.revision);
      if(!body.enabled && body.definition===undefined){
        if(!previous?.enabled) throw new HttpError(409,'El configurador ya está retirado.');
        await client.query('UPDATE vehicle_configurators SET enabled=false,revision=revision+1 WHERE vehicle_id=$1',[id]);
        await client.query("UPDATE editor_drafts SET base_revision=base_revision+1 WHERE target=$1 AND scope='configurator' AND base_revision=$2 AND payload IS NOT NULL",[id,body.revision]);
        await audit(client,request.user!.id,'configurator.withdraw',id,{revision:body.revision+1});
        return {revision:body.revision+1,enabled:false};
      }
      if(body.vehicleRevision!==undefined) requireRevision(vehicle.revision,body.vehicleRevision);
      const owner=request.user!.id;
      const privateData=body.draftRevision ? await consumeDraft(client,owner,{scope:'configurator',target:id},body.draftRevision,body.revision) : null;
      if(privateData && body.vehicleRevision===undefined && (privateData.currency!==vehicle.currency || previous && previous.currency!==vehicle.currency))
        throw new HttpError(400,'Actualizá la página y revisá la moneda de los adicionales.');
      const raw=privateData ?? body.definition;
      const data=preparePrivate(vehicle,raw);
      if(previous && previous.currency!==vehicle.currency && raw.currency===vehicle.currency)
        throw new HttpError(400,'Revisá los importes originales antes de aplicar el cambio de moneda.');
      const hidden=!!privateData && data.stages.some(s=>s.enabled===false);
      const definition = validate(vehicle,hidden ? {...data,stages:data.stages.filter(s=>s.enabled!==false)} : data,!body.enabled);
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
      if(hidden) await client.query("UPDATE editor_drafts SET base_revision=$3,payload=$4 WHERE owner_id=$1 AND scope='configurator' AND target=$2",
        [owner,id,next,JSON.stringify({...data,commercialRevision:vehicle.revision})]);
      const publicRow=await client.query(`SELECT v.id ${vehicleFrom} JOIN vehicle_configurators c ON ${visibleConfigurator}
        WHERE v.id=$1 AND ${publicCondition}`,[id]);
      return {revision:next,enabled:body.enabled,visible:!!publicRow.rowCount,definition};
    });
  });
}
