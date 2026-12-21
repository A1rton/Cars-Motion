import { z } from 'zod';
import { slug } from './validation.js';

export const label = (length: number) => z.string().trim().min(1).max(length).regex(/^[^<>]*$/, 'Usá texto sin etiquetas.');
export const webUrl = z.url({protocol: /^https?$/}).max(2000).refine(value => {
  const url = URL.parse(value);
  return !!url && !url.username && !url.password;
});
export const distinct = (ids: string[]) => ids.length === new Set(ids).size;
export const ids = z.array(slug).max(100).refine(distinct, 'Hay identificadores repetidos.');

// Raster files installed with the site, or a UUID scoped to this vehicle. The
// caller checks actual ownership, existence and dimensions before saving.
const assetPath = /^\/?media\/(?:(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]+\.(?:webp|png|jpg|jpeg|avif)|[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}\/(?:full|thumb))$/;
const src = z.string().max(600).regex(assetPath, 'Usá una imagen local de media o una foto cargada para este vehículo.');
const percentage = z.number().min(0).max(100);
const focus = z.object({x:percentage,y:percentage,scale:z.number().min(1).max(5),tabletX:percentage.optional()}).strict();
export const asset = z.object({
  src, alt:label(400), sourceId:slug, rights:label(1000), match:ids.default([]), focus:focus.optional(),
}).strict();
const coordinate = z.number().min(0).max(16384);
const wheel = z.object({asset, x:coordinate, y:coordinate, radius:coordinate.positive(), radiusX:coordinate.positive().optional()}).strict();
const direction = z.enum(['left','right']);
const dimensions = z.object({width:coordinate.int().positive(),height:coordinate.int().positive()}).strict();
const rig = dimensions.extend({
  body:asset, direction:direction.optional(), wheels:z.tuple([wheel,wheel]),
}).refine(r => r.wheels.every(w => w.x - (w.radiusX ?? w.radius) >= 0 && w.x + (w.radiusX ?? w.radius) <= r.width &&
  w.y - w.radius >= 0 && w.y + w.radius <= r.height), 'Ambas ruedas deben quedar dentro del plano.');

// Accept only a small absolute-coordinate path grammar. There are no
// elements, style attributes, URLs, transforms or scriptable SVG here.
function validPath(value: string) {
  const arity = new Map(Object.entries({M:2,L:2,H:1,V:1,Q:4,C:6,Z:0}));
  if (!value.startsWith('M')) return false;
  const token = /[MLHVQCZ]|-?(?:\d+(?:\.\d+)?|\.\d+)|[ \t\r\n]+/y;
  let i = 0;
  let remaining = 0;
  while (i < value.length) {
    const match = token.exec(value);
    if (!match) return false;
    i = token.lastIndex;
    const item = match[0];
    if (!item.trim()) continue;
    const params = arity.get(item);
    if (params !== undefined) {
      if (remaining) return false;
      remaining = params;
    } else {
      if (!remaining || Math.abs(Number(item)) > 32768) return false;
      remaining--;
    }
  }
  return remaining === 0;
}

const path = z.string().trim().max(120000).refine(validPath, 'Revisá el contorno o la máscara.');
const mask = path.or(z.literal('')).optional();
export const swatch = z.string().regex(/^#[a-f0-9]{6}$/i);
const hub = z.object({
  x:coordinate, y:coordinate, radius:coordinate.positive(), face:coordinate.positive().optional(),
  ratio:z.number().min(.2).max(1).optional(), tilt:z.number().min(-45).max(45).optional(),
}).strict();
const geometry = dimensions.extend({
  hubs:z.array(hub).max(2),
  headlight:z.object({x:coordinate,y:coordinate,span:coordinate.min(1).optional()}).strict().optional(),
  overhead:dimensions.optional(),
});
const cabin = asset.extend({
  caption:label(500).optional(), adaptation:label(300).optional(),
  credits:z.array(z.tuple([label(200),webUrl])).max(10).optional(),
});
const finish = z.object({
  brightness:z.number().min(0).max(3),
  tone:z.string().max(60).regex(/^sepia\((?:0?\.\d+|1|0)\) saturate\((?:[0-2](?:\.\d+)?|3)\)$/).optional(),
  lip:swatch.optional(),
}).strict();
const detail = z.object({path, light:z.number().min(0).max(3).optional(),paint:z.boolean().optional()}).strict();
const profile = z.object({
  label:label(400), src, sourceId:slug, rights:label(1000), geometry,
  standardPaint:swatch.optional(), reference:label(400).optional(), angle:label(150).optional(),
  shadow:z.enum(['front-left','front-right','rear']).optional(), ground:z.string().regex(/^(?:\d{1,2}(?:\.\d{1,2})?|100)%$/).optional(),
  direction:direction.optional(), rotation:z.boolean().optional(), duration:z.number().min(.5).max(3).optional(),
  centerY:coordinate.optional(), fit:z.number().positive().max(10).optional(), focus:focus.optional(),
  wheelFace:coordinate.positive().optional(), tones:z.array(z.number().min(0).max(2)).min(2).max(64).optional(),
  outline:mask, paintMask:mask, staticMask:mask, exclusions:z.array(path).max(100).optional(), inclusions:mask,
  wheelFinishes:z.record(slug,finish).optional(), exteriorDetails:z.record(slug,detail).optional(), details:ids.optional(),
  interior:cabin.optional(), equipment:cabin.optional(),
  overhead:z.object({src,sourceId:slug,rights:label(1000),alt:label(400).optional(),mask:src.optional(),focus:focus.optional()}).strict().optional(),
}).strict().superRefine((p, ctx) => {
  const {width,height,hubs,headlight,overhead} = p.geometry;
  const inside = (point: {x:number;y:number}) => point.x <= width && point.y <= height;
  if (hubs.length === 1 || hubs.some(h => {
    const face = h.face ?? p.wheelFace;
    return !inside(h) || !face || face > h.radius || h.radius > Math.max(width,height) / 2 ||
      face >= Math.min(width,height)/2 || face > Math.min(h.x,h.y,width-h.x,height-h.y);
  })) ctx.addIssue({code:'custom', message:'Calibrá ambos bujes y mantené la cara de cada llanta dentro del neumático y de la foto.'});
  if (hubs.length === 2 && Math.hypot(hubs[0].x-hubs[1].x,hubs[0].y-hubs[1].y) < hubs[0].radius+hubs[1].radius) {
    ctx.addIssue({code:'custom',message:'Las ruedas se superponen. Revisá los centros y radios.'});
  }
  if (headlight && (!inside(headlight) || (headlight.span ?? 1) > width)) {
    ctx.addIssue({code:'custom',message:'Ubicá el foco de la óptica dentro del plano.'});
  }
  if ((p.centerY ?? 0) > height || Boolean(overhead) !== Boolean(p.overhead)) {
    ctx.addIssue({code:'custom',message:'Revisá el encuadre y las dimensiones de la vista cenital.'});
  }
});

const shots = z.array(asset).max(100).optional();
export const visuals = z.object({
  overhead:shots, exterior:shots, wheels:shots, lighting:shots, interior:shots, equipment:shots,
  rig:rig.optional(), profile:profile.optional(),
}).strict();
