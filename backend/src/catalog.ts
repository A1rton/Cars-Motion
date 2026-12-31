import { publicVersion, searchTerms } from './catalog-labels.js';
import { z } from 'zod';
import type { Database } from './db.js';

// Only fixed field names become SQL. Values (including the search terms) are bound.
const fact = (key: string) => `NULLIF(JSON_UNQUOTE(JSON_EXTRACT(v.specifications,'$.${key}')),'null')`;
const columns = {
  name: 'm.name', version: 'ver.name', category: 'CASE WHEN cat.active THEN cat.name END',
  fuel: fact('fuel'), transmission: fact('transmission'), steering: fact('steering'),
  doors: fact('doors'), tractionControl: fact('tractionControl'),
};
const toggle = z.enum(['true', 'false']).optional();
const criterion = z.string().min(1).max(200).optional();
const catalogFields = z.object({
  view: z.literal('catalog'), facets: z.literal('true').optional(),
  order: z.enum(['featured','asc','desc']).default('featured'),
  name: criterion, version: criterion, category: criterion, fuel: criterion, transmission: criterion,
  doors: criterion, steering: criterion, tractionControl: toggle, offer: toggle, singleOwner: toggle,
});

export function catalogQuery(query: unknown) {
  if (!query || typeof query !== 'object' || !('view' in query) || query.view !== 'catalog') return null;
  const extra = catalogFields.parse(query);
  const standard = Object.fromEntries(Object.entries(query).filter(([key]) => !Object.hasOwn(catalogFields.shape, key)));
  return { extra, standard };
}

export function filterCatalog(extra: z.infer<typeof catalogFields>, search: string, filter: (sql: string, value: unknown) => void) {
  for (const [key, expression] of Object.entries(columns)) filter(expression + '=', extra[key as keyof typeof columns]);
  if (extra.offer) filter('v.offer=', extra.offer === 'true');
  if (extra.singleOwner) filter("v.`condition`='used' AND v.single_owner=", extra.singleOwner === 'true');
  const searchable = ['b.name','m.name',columns.category,'ver.name']
    .map(field => `REPLACE(REPLACE(${field},' ',''),'-','')`).join(',');
  for (const term of searchTerms(search)) {
    filter(`CONCAT_WS(' ',${searchable}) LIKE `, '%' + term.replace(/[\\%_]/g, '\\$&') + '%');
  }
  return { featured: 'v.featured DESC,EXISTS(SELECT 1 FROM photos p WHERE p.vehicle_id=v.id) DESC,v.updated_at DESC', asc: 'b.name,m.name', desc: 'b.name DESC,m.name DESC' }[extra.order];
}

// Return distinct choices, never entire vehicles, prices, galleries or private data.
// Keep the hierarchy between brands, models and versions when only one page is loaded.
export async function catalogFacets(db: Database, source: string) {
  const fields = Object.entries(columns).map(([key, expression]) => expression + ' AS ' + key);
  const { rows } = await db.query(`SELECT DISTINCT b.id AS brand, ${fields.join(',')}, v.offer, v.currency, v.\`condition\`,
    CASE WHEN v.\`condition\`='used' THEN v.single_owner END AS singleOwner ${source}`);
  const models = new Map();
  const choices: Record<string, string[]> = {};
  for (const row of rows) {
    const { brand, name } = row;
    const version = publicVersion(row.version) ? row.version : null;
    models.set(JSON.stringify([brand,name,version]), { brand, name, version });
  }
  for (const key of ['condition','category','fuel','transmission','steering','doors','tractionControl','offer','currency','singleOwner']) {
    const values = new Set<string>();
    for (const row of rows) {
      if (row[key] == null || row[key] === '') continue;
      values.add(['offer','singleOwner'].includes(key) ? String(Boolean(row[key])) : String(row[key]));
    }
    choices[key] = [...values];
  }
  return { models: [...models.values()], choices };
}
