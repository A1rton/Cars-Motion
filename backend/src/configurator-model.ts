import { z } from 'zod';
import { HttpError } from './errors.js';
import { slug } from './validation.js';
import { asset, distinct, ids, label, swatch, visuals, webUrl } from './configurator-visuals.js';

const money = z.number().min(0).max(999999999999.99).refine(value => value === Number(value.toFixed(2)), 'Usá hasta dos decimales.');
const source = z.object({
  id:slug, title:label(240), url:webUrl.or(z.literal('')).optional(), market:label(100), consulted:z.iso.date(),
}).strict();
const option = z.object({
  id: slug, label: label(180), description: label(2000).or(z.literal('')), price:money,
  standard:z.boolean(), available:z.boolean().default(true), sources:ids,
  requires:ids.default([]), excludes:ids.default([]), includes:ids.default([]), facts:z.array(label(400)).max(40).default([]),
  swatch:swatch.optional(), image:asset.optional(),
  size:label(100).optional(), material:label(200).optional(), color:label(200).optional(),
  representation:z.enum(['auto','visual','descriptive']).optional(),
}).strict();
const stage = z.object({
  id:slug, title:label(120), kind:z.enum(['model','exterior','colors','wheels','lighting','interior','equipment','packages']),
  mode:z.enum(['single','multiple']), options:z.array(option).max(50),
  enabled:z.boolean().optional(), representation:z.enum(['auto','descriptive']).optional(),
}).strict();
const schema = z.object({
  model:label(160), version:label(160), year:z.number().int().min(1900).max(2200),
  market:label(100), currency:z.enum(['ARS','USD']), basePrice:money, estimated:z.boolean(),
  sources:z.array(source).max(100), stages:z.array(stage).max(20), visuals,
}).strict();
export type Configurator = z.infer<typeof schema>;
export const selectedOptions = z.array(slug).max(1000).refine(distinct, 'Hay opciones repetidas.');

type Resource = {src:string; sourceId:string; alt?:string; match?:string[]};

export function allAssets({visuals,stages}: Configurator): Resource[] {
  const {rig,profile,...views} = visuals;
  const result: Resource[] = Object.values(views).flatMap(list => list || []);
  if (rig) result.push(rig.body,...rig.wheels.map(w => w.asset));
  if (profile) {
    result.push(profile);
    if (profile.interior) result.push(profile.interior);
    if (profile.equipment) result.push(profile.equipment);
    if (profile.overhead) result.push(profile.overhead);
  }
  for (const stage of stages) for (const option of stage.options) if (option.image) result.push(option.image);
  return result;
}

export function mediaPaths(definition: Configurator) {
  const mask = definition.visuals.profile?.overhead?.mask;
  return new Set([...allAssets(definition).map(a => a.src), ...(mask ? [mask] : [])].map(path => path.replace(/^\//,'')));
}

// Never use the editor copy as a public response. Disabled categories and their
// matched views stay in the database to support re-enabling them later.
export function publicDefinition(config: Configurator) {
  const result = structuredClone(config);
  result.stages = result.stages.filter(s => s.enabled !== false);
  const visible = new Set(result.stages.flatMap(s => s.options.map(o => o.id)));
  const relevant = (a: Resource) => !a.match || a.match.every(id => visible.has(id));
  const {visuals} = result;
  for (const kind of ['exterior','wheels','lighting','interior','equipment','overhead'] as const) {
    if (visuals[kind]) visuals[kind] = visuals[kind].filter(relevant);
  }
  if (visuals.rig && ![visuals.rig.body,...visuals.rig.wheels.map(w => w.asset)].every(relevant)) delete visuals.rig;
  const p = visuals.profile;
  if (p) {
    if (p.interior && !relevant(p.interior)) delete p.interior;
    if (p.equipment && !relevant(p.equipment)) delete p.equipment;
    if (p.details) p.details = p.details.filter(id => visible.has(id));
    for (const table of [p.wheelFinishes,p.exteriorDetails]) {
      if (table) for (const id of Object.keys(table)) if (!visible.has(id)) delete table[id];
    }
  }
  for (const stage of result.stages) for (const option of stage.options) {
    option.excludes = option.excludes.filter(id => visible.has(id));
    if (option.image && !relevant(option.image)) delete option.image;
  }
  return result;
}

function invalid(message: string): never { throw new HttpError(400,message); }

export function parseConfigurator(raw: unknown, draft = false): Configurator {
  const result = schema.parse(raw);
  const options = result.stages.flatMap(s => s.options);
  const byId = new Map(options.map(o => [o.id,o]));
  const sources = new Set(result.sources.map(s => s.id));
  if (byId.size !== options.length || sources.size !== result.sources.length || !distinct(result.stages.map(s => s.id))) {
    invalid('Los identificadores de etapas, opciones y fuentes deben ser únicos en cada lista.');
  }
  const active = result.stages.filter(s => s.enabled !== false);
  const activeIds = new Set(active.flatMap(s => s.options.map(o => o.id)));
  if (!draft && !active.length) invalid('Habilitá al menos una etapa para publicar.');
  for (const s of result.stages) {
    const publish = !draft && s.enabled !== false;
    if (publish && !s.options.length) invalid('Agregá una opción en ' + s.title + '.');
    if (publish && s.mode === 'single' && s.options.filter(o => o.standard).length !== 1) invalid('Elegí una opción de serie en ' + s.title + '.');
    for (const o of s.options) {
      if (o.standard && (o.price !== 0 || !o.available)) invalid(o.label + ' debe estar disponible y sin adicional para ser de serie.');
      if ((publish && !o.sources.length) || o.sources.some(ref => !sources.has(ref))) invalid('Falta la fuente de ' + o.label + '.');
      if (publish && [...o.requires,...o.includes].some(id => !activeIds.has(id))) {
        invalid(o.label + ' depende de una opción eliminada o de una etapa deshabilitada.');
      }
      const related = [...o.requires,...o.includes,...o.excludes];
      if (related.some(ref => ref === o.id || !byId.has(ref))) invalid('Revisá las referencias de ' + o.label + '.');
      if (o.excludes.some(ref => o.requires.includes(ref) || o.includes.includes(ref))) invalid('Hay condiciones contradictorias en ' + o.label + '.');
    }
  }
  const reviewed = new Set<string>();
  function visit(id: string, ancestors: Set<string>) {
    if (ancestors.has(id)) invalid('Los paquetes no pueden incluirse de manera circular.');
    if (reviewed.has(id)) return;
    ancestors.add(id);
    for (const child of byId.get(id)!.includes) visit(child, ancestors);
    ancestors.delete(id);
    reviewed.add(id);
  }
  for (const id of byId.keys()) visit(id,new Set());
  for (const a of allAssets(result)) {
    if (!sources.has(a.sourceId) || a.match?.some(id => !byId.has(id))) invalid('Revisá la fuente y las opciones vinculadas a ' + (a.alt || a.src) + '.');
  }
  // A definition whose base selection cannot be quoted should never be published.
  if (!draft) calculateQuote(result,active.flatMap(s => s.options.filter(o => o.standard).map(o => o.id)));
  return result;
}

export function calculateQuote(config: Configurator, selected: string[]) {
  const stages = config.stages.filter(s => s.enabled !== false);
  const options = stages.flatMap(s => s.options);
  const byId = new Map(options.map(o => [o.id,o]));
  const effective = new Set(selected);
  if (!distinct(selected) || selected.some(id => !byId.has(id))) invalid('Revisá las opciones seleccionadas.');
  const included = new Set<string>();
  // Set iteration visits newly added options, including nested package contents.
  for (const id of effective) {
    const o = byId.get(id)!;
    if (!o.available) invalid(o.label + ' no está disponible.');
    for (const part of o.includes) {
      included.add(part);
      effective.add(part);
    }
  }
  let cents = 0;
  const lines = [];
  for (const s of stages) {
    const items = s.options.filter(o => effective.has(o.id));
    if (s.mode === 'single' && items.length !== 1) invalid('Seleccioná una única opción en ' + s.title + '.');
    if (s.mode === 'multiple' && s.options.some(o => o.standard && !effective.has(o.id))) invalid('Conservá el equipamiento de serie de ' + s.title + '.');
    for (const o of items) {
      if (o.requires.some(id => !effective.has(id)) || o.excludes.some(id => effective.has(id))) invalid('La combinación elegida es incompatible con ' + o.label + '.');
      const price = included.has(o.id) ? 0 : o.price;
      cents += Math.round(price * 100);
      lines.push({stageId:s.id,optionId:o.id,label:o.label,price,included:included.has(o.id) || o.standard});
    }
  }
  const total = Math.round(config.basePrice * 100) + cents;
  if (!Number.isSafeInteger(total)) invalid('El total excede el importe admitido.');
  return {basePrice:config.basePrice, extras:cents/100, total:total/100, currency:config.currency, estimated:config.estimated, lines};
}
