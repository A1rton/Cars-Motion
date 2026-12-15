import { z } from 'zod';
import { HttpError } from './errors.js';
import { slug } from './validation.js';

const label = (length: number) => z.string().trim().min(1).max(length);
const money = z.number().min(0).max(999999999999.99).refine(value => value === Number(value.toFixed(2)), 'Usá hasta dos decimales.');
const distinct = (ids: string[]) => ids.length === new Set(ids).size;
const ids = z.array(slug).max(100).refine(distinct, 'Hay identificadores repetidos.');
const source = z.object({
  id: slug, title: label(240), url: z.url({protocol: /^https?$/}).max(2000).refine(value => {
    const url = URL.parse(value);
    return !!url && !url.username && !url.password;
  }), market: label(100), consulted: z.iso.date(),
}).strict();

// Restrict visual references to image files in the shipped media directory or an inventory photo.
const assetPath = /^\/?media\/(?:(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]+\.(?:webp|png|jpg|jpeg|avif)|[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}\/(?:full|thumb))$/;
const asset = z.object({
  src: z.string().max(600).regex(assetPath, 'Usá una imagen local de media o una foto cargada para este vehículo.'),
  alt: label(400), sourceId: slug, rights: label(1000), match: ids.default([]),
  focus:z.object({x:z.number().min(0).max(100),y:z.number().min(0).max(100),scale:z.number().min(1).max(5)}).strict().optional(),
}).strict();
const coordinate = z.number().min(0).max(16384);
const wheel = z.object({asset, x:coordinate, y:coordinate, radius:coordinate.positive(), radiusX:coordinate.positive().optional()}).strict();
const rig = z.object({
  width:coordinate.int().positive(), height:coordinate.int().positive(), body:asset, direction:z.enum(['left','right']).optional(),
  wheels:z.tuple([wheel,wheel]),
}).strict().refine(r => r.wheels.every(w => w.x - (w.radiusX ?? w.radius) >= 0 && w.x + (w.radiusX ?? w.radius) <= r.width && w.y - w.radius >= 0 && w.y + w.radius <= r.height), 'Ambas ruedas deben quedar dentro del plano.');
const shots = z.array(asset).max(100).optional();
const visuals = z.object({overhead:shots, exterior:shots, wheels:shots, lighting:shots, interior:shots, equipment:shots, rig:rig.optional()}).strict();
const option = z.object({
  id: slug, label: label(180), description: z.string().trim().max(2000), price:money,
  standard:z.boolean(), available:z.boolean().default(true), sources:ids.refine(s => s.length > 0, 'Indicá la fuente de la opción.'),
  requires:ids.default([]), excludes:ids.default([]), includes:ids.default([]), facts:z.array(label(400)).max(40).default([]),
  swatch:z.string().regex(/^#[a-f0-9]{6}$/i).optional(),
}).strict();
const stage = z.object({
  id:slug, title:label(120), kind:z.enum(['model','exterior','colors','wheels','lighting','interior','equipment','packages']),
  mode:z.enum(['single','multiple']), options:z.array(option).min(1).max(50),
}).strict();
const schema = z.object({
  model:label(160), version:label(160), year:z.number().int().min(1900).max(2200),
  market:label(100), currency:z.enum(['ARS','USD']), basePrice:money, estimated:z.boolean(),
  sources:z.array(source).min(1).max(100), stages:z.array(stage).min(1).max(20), visuals,
}).strict();
export type Configurator = z.infer<typeof schema>;
export const selectedOptions = z.array(slug).max(1000).refine(distinct, 'Hay opciones repetidas.');

export function allAssets({visuals}: Configurator) {
  const {rig,...views} = visuals;
  return [...Object.values(views).flat(), ...(rig ? [rig.body,...rig.wheels.map(w => w.asset)] : [])];
}

function invalid(message: string): never { throw new HttpError(400,message); }

export function parseConfigurator(raw: unknown): Configurator {
  const result = schema.parse(raw);
  const options = result.stages.flatMap(s => s.options);
  const byId = new Map(options.map(o => [o.id,o]));
  const sources = new Set(result.sources.map(s => s.id));
  if (byId.size !== options.length || sources.size !== result.sources.length || !distinct(result.stages.map(s => s.id))) {
    invalid('Los identificadores de etapas, opciones y fuentes deben ser únicos en cada lista.');
  }
  for (const s of result.stages) {
    if (s.mode === 'single' && s.options.filter(o => o.standard).length !== 1) invalid('Elegí una opción de serie en ' + s.title + '.');
    for (const o of s.options) {
      if (o.standard && (o.price !== 0 || !o.available)) invalid(o.label + ' debe estar disponible y sin adicional para ser de serie.');
      if (o.sources.some(ref => !sources.has(ref))) invalid('Falta la fuente de ' + o.label + '.');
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
    if (!sources.has(a.sourceId) || a.match.some(id => !byId.has(id))) invalid('Revisá la fuente y las opciones vinculadas a ' + a.alt + '.');
  }
  // A definition whose base selection cannot be quoted should never be published.
  calculateQuote(result,options.filter(o => o.standard).map(o => o.id));
  return result;
}

export function calculateQuote(config: Configurator, selected: string[]) {
  const options = config.stages.flatMap(s => s.options);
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
  for (const s of config.stages) {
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
