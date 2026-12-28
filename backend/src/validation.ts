import { z } from 'zod';

export const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Usá letras minúsculas, números y guiones.').max(100);
export const text = (max = 200) => z.string().trim().max(max).nullable().default(null);
export const phone = z.string().regex(/^\+[1-9][0-9]{7,14}$/, 'Usá formato internacional, por ejemplo +54 seguido del número completo.').nullable().default(null);
const money = z.number().finite().min(0).max(999999999999.99).refine(value => value === Number(value.toFixed(2)), 'Usá hasta dos decimales.').nullable().default(null);
const facts = z.array(z.object({ label: z.string().trim().min(1).max(100), value: z.string().trim().min(1).max(500) }).strict()).max(50).default([]);
const optionalNumber = (max: number) => z.number().finite().min(0).max(max).nullable().default(null);
const publicationStatus = z.enum(['draft','published','archived']);
export const specifications = z.object({
  engine: text(), power: optionalNumber(5000), torque: text(), fuel: text(), transmission: text(), drive: text(),
  doors: z.number().int().min(1).max(10).nullable().default(null),
  seats: z.number().int().min(1).max(100).nullable().default(null),
  consumption: text(), steering: text(), tractionControl: z.boolean().nullable().default(null),
  configurations: z.array(z.string().trim().min(1).max(200)).max(40).refine(items => new Set(items).size === items.length, 'Hay combinaciones repetidas.').default([]),
  performance: facts, exterior: facts, interior: facts, safety: facts, technology: facts, dimensions: facts,
}).strict();
export const vehicle = z.object({
  internal_code: z.string().trim().min(1).max(100), model_id: slug, version_id: slug.nullable().default(null),
  condition: z.enum(['new','used']), year: z.number().int().min(1900).max(new Date().getFullYear() + 2).nullable().default(null),
  category_id: slug.nullable().default(null), color: text(), branch_id: slug.nullable().default(null),
  price: money, currency: z.enum(['ARS','USD']).nullable().default(null), previous_price: money,
  offer: z.boolean().default(false), financing: z.boolean().nullable().default(null), immediate: z.boolean().nullable().default(null),
  warranty: text(2000), description: text(10000),
  availability: z.enum(['available','out_of_stock']).default('available'),
  publication: publicationStatus.default('draft'), featured: z.boolean().default(false),
  mileage: z.number().int().min(0).max(10000000).nullable().default(null),
  unit_state: text(2000), maintenance: text(5000), service_records: text(5000), single_owner: z.boolean().nullable().default(null),
  observations: text(5000), specifications: specifications.default(() => specifications.parse({})),
}).strict();
export const vehicleCreate = vehicle.extend({ id: slug });
export const vehicleUpdate = vehicle.extend({ revision: z.number().int().positive() });
const catalogName = z.string().trim().min(1).max(120);
export const editorIdentity = z.object({
  brand: catalogName, model: catalogName, version: catalogName.nullable().default(null),
}).strict();
export const vehicleEditorCreate = vehicle.pick({
  condition: true, year: true, category_id: true, color: true, price: true, currency: true,
  availability: true, mileage: true, unit_state: true, maintenance: true, service_records: true, publication: true,
  single_owner: true, specifications: true,
}).extend({ identity: editorIdentity, branch_id: slug.nullable().optional() });
export const vehicleEditorUpdate = vehicleEditorCreate.extend({
  revision: z.number().int().positive(), publication: publicationStatus.optional(),
});
const named = z.object({ name: catalogName, active: z.boolean().default(true), sort_order: z.number().int().min(0).max(100000).default(0) });
export const taxonomySchemas = {
  brands: named.strict(),
  models: named.extend({ brand_id: slug }).strict(),
  versions: named.extend({ model_id: slug }).strict(),
  categories: named.strict(),
  branches: z.object({ name: z.string().trim().min(1).max(120), active: z.boolean().default(true), address: text(500), whatsapp: phone, hours: text(1000) }).strict(),
};
const template = z.string().trim().min(1).max(1500).refine(value => {
  const allowed = ['marca','modelo','version','anio','kilometraje','precio','enlace','id'];
  return [...value.matchAll(/\{([^}]+)\}/g)].every(match => allowed.includes(match[1]));
}, 'El mensaje contiene una variable desconocida.');
export const contact = z.object({
  business_name: z.string().trim().max(200), whatsapp: phone, phone, email: z.email().max(254).nullable().default(null),
  address: text(500), hours: text(1000), message_new: template, message_used: template,
  revision: z.number().int().positive(),
}).strict();
export const inventoryQuery = z.object({
  page: z.coerce.number().int().min(1).max(100000).default(1), limit: z.coerce.number().int().min(1).max(100).default(20),
  featured: z.enum(['true','false']).optional(),
  search: z.string().max(150).default(''), brand: slug.optional(), model: slug.optional(),
  condition: z.enum(['new','used']).optional(), availability: z.enum(['available','out_of_stock']).optional(),
  publication: z.enum(['draft','published','archived']).optional(), currency: z.enum(['ARS','USD']).optional(),
  priceMin: z.coerce.number().min(0).optional(), priceMax: z.coerce.number().min(0).optional(),
  yearMin: z.coerce.number().int().min(1900).optional(), yearMax: z.coerce.number().int().max(2200).optional(),
  mileageMin: z.coerce.number().min(0).optional(), mileageMax: z.coerce.number().max(10000000).optional(),
  sort: z.enum(['recent','name','price_asc','price_desc']).default('recent'),
}).strict().refine(data => (data.priceMin === undefined && data.priceMax === undefined && !data.sort.startsWith('price')) || !!data.currency, 'Elegí una moneda para filtrar u ordenar por precio.');
