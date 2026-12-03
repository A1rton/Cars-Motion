import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import type { FastifyInstance } from 'fastify';
import { authorized, permit } from './auth.js';
import { audit, type Database, type Transaction } from './db.js';
import { HttpError, requireRevision } from './errors.js';
import { inventoryQuery, slug, taxonomySchemas, vehicleCreate, vehicleUpdate } from './validation.js';

const column = (key: string) => '`' + key + '`';

export const publicCondition = `v.publication='published' AND b.active AND m.active AND (v.version_id IS NULL OR ver.active)`;
export const vehicleFrom = `FROM vehicles v JOIN models m ON m.id=v.model_id JOIN brands b ON b.id=m.brand_id
  LEFT JOIN versions ver ON ver.id=v.version_id LEFT JOIN categories cat ON cat.id=v.category_id
  LEFT JOIN branches br ON br.id=v.branch_id`;
export const vehicleSelect = `SELECT v.*,m.name,b.id AS brand,b.name AS brand_name,ver.name AS version,CASE WHEN cat.active THEN cat.name END AS category,
  CASE WHEN br.active THEN br.name END AS location, CASE WHEN br.active THEN br.whatsapp END AS branch_whatsapp
  ${vehicleFrom}`;

async function attachPhotos(db: Database, rows: Awaited<ReturnType<Database['query']>>['rows']) {
  const vehicles = new Map(rows.map(row => [row.id, Object.assign(row, { images: [] as object[] })]));
  if (!vehicles.size) return rows;
  const placeholders = [...vehicles.keys()].map((_, index) => '$' + (index + 1)).join(',');
  const { rows: photos } = await db.query(`SELECT vehicle_id,id,alt,real_unit,cover,width,height
    FROM photos WHERE vehicle_id IN (${placeholders}) ORDER BY cover DESC,position,id`, [...vehicles.keys()]);
  for (const { vehicle_id, ...photo } of photos) {
    const path = '/media/' + photo.id;
    vehicles.get(vehicle_id)!.images.push({ ...photo, src: path + '/full', small: path + '/thumb' });
  }
  return rows;
}

export async function findVehicle(db: Database, where: string, id: string) {
  const { rows } = await db.query(vehicleSelect + ' WHERE ' + where, [id]);
  return (await attachPhotos(db, rows))[0];
}

export async function lockedVehicle(client: Transaction, id: string, revision: number) {
  const row = (await client.query('SELECT * FROM vehicles WHERE id=$1 FOR UPDATE', [id])).rows[0];
  if (!row) throw new HttpError(404, 'Vehículo inexistente.');
  requireRevision(row.revision, revision);
  return row;
}

export async function validatePublication(client: Transaction, data: z.infer<typeof vehicleCreate>) {
  if ((data.price === null) !== (data.currency === null)) throw new HttpError(400, 'Completá precio y moneda juntos.');
  if (data.previous_price !== null && (data.price === null || data.previous_price < data.price)) throw new HttpError(400, 'El precio anterior debe ser mayor o igual al actual.');
  if (data.condition === 'new' && data.mileage !== null && data.mileage !== 0) throw new HttpError(400, 'Un vehículo nuevo solo admite kilometraje cero o sin informar.');
  if (data.condition === 'used' && data.specifications.configurations.length) throw new HttpError(400, 'Las configuraciones son exclusivas de vehículos nuevos.');
  if (data.publication !== 'published') return;
  const model = await client.query(`SELECT m.id FROM models m JOIN brands b ON b.id=m.brand_id
    WHERE m.id=$1 AND m.active AND b.active`, [data.model_id]);
  if (!model.rowCount) throw new HttpError(400, 'Activá la marca y el modelo antes de publicar.');
  if (data.version_id && !(await client.query('SELECT 1 FROM versions WHERE id=$1 AND model_id=$2 AND active', [data.version_id,data.model_id])).rowCount) {
    throw new HttpError(400, 'La versión debe estar activa y pertenecer al modelo.');
  }
  const photos = (await client.query('SELECT real_unit FROM photos WHERE vehicle_id=$1', [data.id])).rows;
  if (!photos.length) throw new HttpError(400, 'Cargá al menos una fotografía antes de publicar.');
  if (data.condition === 'used' && (data.year === null || data.mileage === null || photos.some(photo => !photo.real_unit))) {
    throw new HttpError(400, 'Para publicar un usado completá año, kilometraje y confirmá que todas las fotos son de esa unidad.');
  }
}

export async function listVehicles(db: Database, query: unknown, isPublic: boolean) {
  const filters = inventoryQuery.parse(query);
  const values: unknown[] = [];
  const where = isPublic ? [publicCondition] : ['true'];
  function filter(sql: string, value: unknown) {
    if (value === undefined) return;
    values.push(value);
    where.push(sql + '$' + values.length);
  }
  if (filters.search) {
    values.push('%' + filters.search + '%');
    const columns = isPublic ? 'b.name,m.name,ver.name,v.id' : 'b.name,m.name,ver.name,v.internal_code,v.id';
    where.push(`concat_ws(' ',${columns}) LIKE $${values.length}`);
  }
  filter('v.featured=', filters.featured === undefined ? undefined : filters.featured === 'true');
  filter('b.id=', filters.brand);
  filter('v.model_id=', filters.model);
  filter('v.`condition`=', filters.condition);
  filter('v.availability=', filters.availability);
  if (!isPublic) filter('v.publication=', filters.publication);
  filter('v.currency=', filters.currency);
  filter('v.price>=', filters.priceMin);
  filter('v.price<=', filters.priceMax);
  filter('v.year>=', filters.yearMin);
  filter('v.year<=', filters.yearMax);
  filter('v.mileage>=', filters.mileageMin);
  filter('v.mileage<=', filters.mileageMax);
  const condition = ' WHERE ' + where.join(' AND ');
  const count = (await db.query('SELECT count(*) AS count ' + vehicleFrom + condition, values)).rows[0].count;
  const sort = { recent: 'v.updated_at DESC', name: 'b.name,m.name', price_asc: 'v.price IS NULL,v.price ASC', price_desc: 'v.price IS NULL,v.price DESC' }[filters.sort];
  values.push(filters.limit, (filters.page - 1) * filters.limit);
  const rows = (await db.query(vehicleSelect + condition + ` ORDER BY ${sort},v.id LIMIT $${values.length - 1} OFFSET $${values.length}`, values)).rows;
  return { items: await attachPhotos(db, rows), total: Number(count), page: filters.page, limit: filters.limit };
}

export async function registerInventory(app: FastifyInstance, db: Database) {
  app.get('/api/admin/dashboard', async request => {
    permit(request, 'inventory:read');
    const counts = (await db.query(`SELECT count(*) AS total,
      count(CASE WHEN publication='published' THEN 1 END) AS published,
      count(CASE WHEN \`condition\`='new' THEN 1 END) AS \`new\`,
      count(CASE WHEN \`condition\`='used' THEN 1 END) AS used,
      count(CASE WHEN availability='available' THEN 1 END) AS available,
      count(CASE WHEN availability='out_of_stock' THEN 1 END) AS out_of_stock,
      count(CASE WHEN featured THEN 1 END) AS featured FROM vehicles`)).rows[0];
    const recent = (await db.query(`SELECT a.action,a.entity_id,a.created_at FROM audit_log a
      WHERE action LIKE 'vehicle.%' OR action LIKE 'photo.%' ORDER BY id DESC LIMIT 12`)).rows;
    return { counts, recent };
  });
  app.get('/api/admin/audit', async request => {
    permit(request, 'audit:read');
    const { page } = z.object({ page: z.coerce.number().int().min(1).max(100000).default(1) }).parse(request.query);
    return (await db.query('SELECT a.*,u.name AS actor FROM audit_log a LEFT JOIN administrators u ON u.id=a.actor_id ORDER BY a.id DESC LIMIT 50 OFFSET $1', [(page - 1) * 50])).rows;
  });
  app.get('/api/admin/vehicles', async request => {
    permit(request, 'inventory:read');
    return listVehicles(db, request.query, false);
  });
  app.get('/api/admin/vehicles/:id', async request => {
    permit(request, 'inventory:read');
    const { id } = z.object({ id: slug }).parse(request.params);
    const row = await findVehicle(db, 'v.id=$1', id);
    if (!row) throw new HttpError(404, 'Vehículo inexistente.');
    return row;
  });
  app.post('/api/admin/vehicles', async request => {
    const data = vehicleCreate.parse(request.body);
    if (data.availability === 'out_of_stock') data.immediate = false;
    return authorized(db, request, 'inventory:write', async client => {
      await validatePublication(client, data);
      const keys = Object.keys(data);
      const values = Object.values(data).map(value => typeof value === 'object' && value !== null ? JSON.stringify(value) : value);
      await client.query(`INSERT INTO vehicles (${keys.map(column).join(',')}) VALUES (${keys.map((_, i) => '$' + (i + 1)).join(',')})`, values);
      await audit(client, request.user!.id, 'vehicle.create', data.id, data);
      return { id: data.id };
    });
  });
  app.put('/api/admin/vehicles/:id', async request => {
    const { id } = z.object({ id: slug }).parse(request.params);
    const { revision, ...data } = vehicleUpdate.parse(request.body);
    if (data.availability === 'out_of_stock') data.immediate = false;
    return authorized(db, request, 'inventory:write', async client => {
      const before = await lockedVehicle(client, id, revision);
      await validatePublication(client, { ...data, id });
      const keys = Object.keys(data);
      const values = Object.values(data).map(value => typeof value === 'object' && value !== null ? JSON.stringify(value) : value);
      values.push(id);
      await client.query(`UPDATE vehicles SET ${keys.map((key, i) => column(key) + '=$' + (i + 1)).join(',')},revision=revision+1,updated_at=now() WHERE id=$${values.length}`, values);
      await audit(client, request.user!.id, 'vehicle.update', id, { before, after: data });
      return { id };
    });
  });
  app.post('/api/admin/vehicles/:id/duplicate', async request => {
    const { id } = z.object({ id: slug }).parse(request.params);
    const { revision } = z.object({ revision: z.number().int().positive() }).strict().parse(request.body);
    return authorized(db, request, 'inventory:write', async client => {
      const source = await lockedVehicle(client, id, revision);
      const newId = 'unidad-' + randomUUID();
      const fields = Object.keys(vehicleUpdate.shape).filter(key => key !== 'revision');
      const data = Object.fromEntries(fields.map(key => [key, source[key]]));
      Object.assign(data, { internal_code: newId, publication: 'draft', featured: false, single_owner: null, mileage: null, maintenance: null, service_records: null, unit_state: null, observations: null, immediate: null });
      const values = fields.map(key => typeof data[key] === 'object' && data[key] !== null ? JSON.stringify(data[key]) : data[key]);
      await client.query(`INSERT INTO vehicles (id,${fields.map(column).join(',')}) VALUES ($1,${fields.map((_, index) => '$' + (index + 2)).join(',')})`, [newId, ...values]);
      await audit(client, request.user!.id, 'vehicle.duplicate', newId, { source: id });
      return { id: newId };
    });
  });

  for (const [table, schema] of Object.entries(taxonomySchemas)) {
    app.get('/api/admin/' + table, async request => {
      permit(request, 'inventory:read');
      if (table === 'brands') return (await db.query(`SELECT b.*,p.id AS photo_id,
        CASE WHEN p.id IS NOT NULL THEN CONCAT('/media/',p.id,'/thumb') END AS logo
        FROM brands b LEFT JOIN photos p ON p.brand_id=b.id ORDER BY b.sort_order,b.name`)).rows;
      const order = table === 'branches' ? 'name' : 'sort_order,name';
      return (await db.query(`SELECT * FROM ${table} ORDER BY ${order}`)).rows;
    });
    app.post('/api/admin/' + table, async request => {
      const data = schema.extend({ id: slug }).strict().parse(request.body);
      return authorized(db, request, table === 'branches' ? 'contact:write' : 'catalog:write', async client => {
        const keys = Object.keys(data);
        await client.query(`INSERT INTO ${table} (${keys.map(column).join(',')}) VALUES (${keys.map((_, i) => '$' + (i + 1)).join(',')})`, Object.values(data));
        await audit(client, request.user!.id, table + '.create', data.id, data);
        return { id: data.id };
      });
    });
    app.put('/api/admin/' + table + '/:id', async request => {
      const { id } = z.object({ id: slug }).parse(request.params);
      const { revision, ...data } = schema.extend({ revision: z.number().int().positive() }).strict().parse(request.body);
      return authorized(db, request, table === 'branches' ? 'contact:write' : 'catalog:write', async client => {
        const before = (await client.query(`SELECT * FROM ${table} WHERE id=$1 FOR UPDATE`, [id])).rows[0];
        if (!before) throw new HttpError(404, 'Registro inexistente.');
        requireRevision(before.revision, revision);
        const keys = Object.keys(data);
        await client.query(`UPDATE ${table} SET ${keys.map((key, i) => column(key) + '=$' + (i + 1)).join(',')},revision=revision+1 WHERE id=$${keys.length + 1}`, [...Object.values(data), id]);
        await audit(client, request.user!.id, table + '.update', id, { before, after: data });
        return { id };
      });
    });
  }
}
