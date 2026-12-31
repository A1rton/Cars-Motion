import { createHash } from 'node:crypto';
import { customerOptions, hasChoices, prepareOptions } from './commercial-options.js';
import { z } from 'zod';
import { HttpError } from './errors.js';
import { slug } from './validation.js';
import { asset, distinct, ids, label, swatch, visuals, webUrl } from './configurator-visuals.js';

const money = z.number().min(0).max(999999999999.99).refine(value => value === Number(value.toFixed(2)), 'Usá hasta dos decimales.');
const source = z.object({
  id:slug, title:label(240), url:webUrl.or(z.literal('')).optional(), market:label(100), consulted:z.iso.date(),
}).strict();
const option = z.object({
  id: slug, label: label(180), description: label(2000).or(z.literal('')), price:money.nullable(),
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

// Read migration only. The archived original retains unused layers and provenance.
export function editorDefinition(config: Configurator) {
  const result = structuredClone(config);
  for (const stage of result.stages) {
    const shots = stage.kind === 'colors' ? result.visuals.exterior : stage.kind === 'wheels' ? result.visuals.wheels : undefined;
    if (!shots) continue;
    for (const option of stage.options) {
      if (option.image || (option.standard && stage.kind === 'colors')) continue;
      const exact = shots.find(asset => asset.match.length === 1 && asset.match[0] === option.id);
      if (exact) option.image = exact;
    }
  }
  prepareOptions(result.stages);
  const profile = result.visuals.profile;
  const fallback = profile ? {src:profile.src,sourceId:profile.sourceId,rights:profile.rights,alt:profile.label,match:[]}
    : result.visuals.exterior?.find(asset => !asset.match.length);
  result.visuals = fallback ? {exterior:[fallback]} : {};
  return result;
}

export function publicDefinition(config: Configurator) {
  const result = editorDefinition(config);
  result.stages = customerOptions(result.stages);
  const sources = new Set([...allAssets(result).map(a => a.sourceId),...result.stages.flatMap(s => s.options.flatMap(o => o.sources))]);
  result.sources = result.sources.filter(s => sources.has(s.id));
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
  for (const s of result.stages) {
    const publish = !draft && s.enabled !== false;
    if (publish && !s.options.length) invalid('Agregá una opción en ' + s.title + '.');
    if (publish && s.mode === 'single' && s.options.filter(o => o.standard).length !== 1) invalid('Elegí una opción de serie en ' + s.title + '.');
    for (const o of s.options) {
      if (publish && o.available && o.price === null) invalid('Completá el precio de ' + o.label + ' o desactivá la opción. Usá 0 solo si es gratuita.');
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
    if (!sources.has(a.sourceId) || a.match?.some(id => !byId.has(id))) invalid('Revisá la fuente y las opciones vinculadas a ' + (a.alt || 'la fotografía') + '.');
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
      if (o.price === null) invalid('Precio pendiente para ' + o.label + '.');
      const price = included.has(o.id) ? 0 : o.price;
      cents += Math.round(price * 100);
      lines.push({stageId:s.id,optionId:o.id,label:o.label,price,included:included.has(o.id) || o.standard});
    }
  }
  const total = Math.round(config.basePrice * 100) + cents;
  if (!Number.isSafeInteger(total)) invalid('El total excede el importe admitido.');
  return {basePrice:config.basePrice, extras:cents/100, total:total/100, currency:config.currency, estimated:config.estimated, lines};
}

export function readDefinition(row: Record<string,unknown>, id:string, draft=false) {
  const raw = typeof row.definition === 'string' ? JSON.parse(row.definition) : row.definition;
  const definition = parseConfigurator(raw,draft);
  if (!draft && isExample(id,row.internal_code,definition)) {
    return {...definition,stages:[],sources:[],visuals:{}};
  }
  return definition;
}

// The catalog and both showcase views use the same rules as the public endpoint.
export function offersConfiguration(row:Record<string,any>) {
  if (!row.definition) return false;
  try {
    return hasChoices(publicDefinition(readDefinition(row,row.id)).stages);
  } catch (error) {
    // A legacy configuration in need of repair must not hide the whole inventory.
    if (error instanceof z.ZodError || error instanceof SyntaxError ||
        (error instanceof HttpError && error.statusCode === 400)) return false;
    throw error;
  }
}

// Exact serialized outputs of previous Windows seeds. Never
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

export function isExample(id:string, code:unknown, definition:Configurator) {
  if (code !== 'DEMO-' + id || !exampleDigests.has(id)) return false;
  const digest = createHash('sha256').update(JSON.stringify(definition)).digest('hex');
  return digest === exampleDigests.get(id) || (id === 'porsche-911' && digest === exampleDigests.get('porsche-911-v1'));
}
