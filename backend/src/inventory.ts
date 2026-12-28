import { applyGallery, consumeDraft } from './editor-drafts.js';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import type { FastifyInstance, FastifyRequest } from 'fastify';
import { authorized, permit, requireWritePermission } from './auth.js';
import { audit, type Database, type Transaction } from './db.js';
import { HttpError, requireRevision } from './errors.js';
import { catalogFacets, catalogQuery, filterCatalog } from './catalog.js';
import { editorIdentity, inventoryQuery, slug, taxonomySchemas, vehicleCreate, vehicleEditorCreate, vehicleEditorUpdate, vehicleUpdate } from './validation.js';

const column = (key: string) => '`' + key + '`';

export const publicCondition = `v.publication='published' AND b.active AND m.active AND (v.version_id IS NULL OR ver.active)`;
export const visibleConfigurator = `c.vehicle_id=v.id AND v.\`condition\`='new' AND c.enabled
  AND v.price IS NOT NULL AND v.currency=JSON_UNQUOTE(JSON_EXTRACT(c.definition,'$.currency'))
  AND (JSON_LENGTH(c.definition,'$.stages')=0 OR EXISTS(SELECT 1 FROM photos p WHERE p.vehicle_id=v.id)
    OR JSON_EXTRACT(c.definition,'$.visuals.profile.src') IS NOT NULL
    OR JSON_EXTRACT(c.definition,'$.visuals.exterior[0].src') IS NOT NULL)
  AND c.model_id=v.model_id AND c.version_id=v.version_id AND c.model_year=v.year
  AND JSON_UNQUOTE(JSON_EXTRACT(c.definition,'$.version'))=ver.name
  AND JSON_UNQUOTE(JSON_EXTRACT(c.definition,'$.model')) IN (m.name,CONCAT(b.name,' ',m.name))`;
export const vehicleFrom = `FROM vehicles v JOIN models m ON m.id=v.model_id JOIN brands b ON b.id=m.brand_id
  LEFT JOIN versions ver ON ver.id=v.version_id LEFT JOIN categories cat ON cat.id=v.category_id
  LEFT JOIN branches br ON br.id=v.branch_id`;
export const vehicleSelect = `SELECT v.*,EXISTS(SELECT 1 FROM vehicle_configurators c WHERE ${visibleConfigurator}) AS has_configurator,m.name,b.id AS brand,b.name AS brand_name,ver.name AS version,CASE WHEN cat.active THEN cat.name END AS category,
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

function hasEditorIdentity(body: unknown) {
  return typeof body === 'object' && body !== null && 'identity' in body;
}

async function resolveIdentity(
  client: Transaction, request: FastifyRequest, identity: z.infer<typeof editorIdentity>,
  current?: Awaited<ReturnType<typeof lockedVehicle>>,
) {
  const previous = current && (await client.query('SELECT brand_id FROM models WHERE id=$1', [current.model_id])).rows[0];
  let catalogAuthorized = false;
  async function findOrCreate(table: 'brands' | 'models' | 'versions', name: string, preferred?: string, parent?: string) {
    const parentColumn = table === 'models' ? 'brand_id' : 'model_id';
    const values = parent ? [name, preferred ?? null, parent] : [name, preferred ?? null];
    const select = `SELECT id,active FROM ${table} WHERE name=$1${parent ? ' AND ' + parentColumn + '=$3' : ''}
      ORDER BY id=$2 DESC,active DESC,id LIMIT 1`;
    const existing = (await client.query(select, values)).rows[0];
    if (existing) {
      if (!existing.active && existing.id !== preferred) throw new HttpError(400, 'Ese nombre está inactivo en el catálogo. Elegí uno activo.');
      return String(existing.id);
    }
    if (!catalogAuthorized) {
      if (!request.user?.permissions.includes('catalog:write')) {
        throw new HttpError(403, 'Elegí una marca, un modelo y una versión existentes o pedile a un administrador que los cargue.');
      }
      await requireWritePermission(client, request, 'catalog:write');
      catalogAuthorized = true;
    }
    // The brand key uses MariaDB's name collation so simultaneous saves reuse it.
    const id = parent ? randomUUID() : String((await client.query(
      "SELECT CONCAT('marca-',SHA2(WEIGHT_STRING(CAST($1 AS CHAR(120)) COLLATE utf8mb4_unicode_ci),256)) AS id", [name],
    )).rows[0].id);
    try {
      await client.query(`INSERT INTO ${table} (id,name${parent ? ',' + parentColumn : ''}) VALUES ($1,$2${parent ? ',$3' : ''})`,
        parent ? [id,name,parent] : [id,name]);
    } catch (error) {
      if ((error as { code?: string }).code !== 'ER_DUP_ENTRY') throw error;
      const concurrent = (await client.query(select, values)).rows[0];
      if (!concurrent) throw error;
      return String(concurrent.id);
    }
    await audit(client, request.user!.id, table + '.create', id, parent ? {name,[parentColumn]:parent} : {name});
    return id;
  }
  const brand = await findOrCreate('brands', identity.brand, previous?.brand_id);
  const model_id = await findOrCreate('models', identity.model, current?.model_id, brand);
  const version_id = identity.version ? await findOrCreate('versions', identity.version, current?.version_id, model_id) : null;
  return { model_id, version_id };
}

function savedCommercialData(before: Awaited<ReturnType<typeof lockedVehicle>>, price: number | null, currency: string | null) {
  const previousPrice = before.previous_price === null ? null : Number(before.previous_price);
  const keepsPriceReference = price !== null && currency === before.currency && (previousPrice === null || previousPrice >= price);
  return {
    internal_code: before.internal_code, branch_id: before.branch_id, featured: before.featured,
    previous_price: keepsPriceReference ? previousPrice : null, offer: keepsPriceReference && before.offer,
    financing: before.financing, immediate: before.immediate, warranty: before.warranty,
    description: before.description, observations: before.observations,
  };
}

async function validateBranch(client: Transaction, branch?: string | null, previous?: string | null) {
  if (branch && branch !== previous && !(await client.query('SELECT 1 FROM branches WHERE id=$1 AND active', [branch])).rowCount) {
    throw new HttpError(400, 'La sucursal elegida ya no está activa. Elegí otra o usá el contacto principal.');
  }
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
  if (data.condition === 'used' && (data.year === null || data.mileage === null || photos.some(photo => !photo.real_unit))) {
    throw new HttpError(400, 'Para publicar un usado completá el año y el kilometraje. Las fotos que cargues deben corresponder a esa unidad.');
  }
}

export async function listVehicles(db: Database, query: unknown, isPublic: boolean) {
  const catalog = isPublic ? catalogQuery(query) : null;
  const filters = inventoryQuery.parse(catalog?.standard ?? query);
  const values: unknown[] = [];
  const where = isPublic ? [publicCondition] : ['true'];
  function filter(sql: string, value: unknown) {
    if (value === undefined) return;
    values.push(value);
    where.push(sql + '$' + values.length);
  }
  const catalogSort = catalog && filterCatalog(catalog.extra, filters.search, filter);
  if (!catalog && filters.search) {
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
  const sort = catalogSort || { recent: 'v.updated_at DESC', name: 'b.name,m.name', price_asc: 'v.price IS NULL,v.price ASC', price_desc: 'v.price IS NULL,v.price DESC' }[filters.sort];
  values.push(filters.limit, (filters.page - 1) * filters.limit);
  const rows = (await db.query(vehicleSelect + condition + ` ORDER BY ${sort},v.id LIMIT $${values.length - 1} OFFSET $${values.length}`, values)).rows;
  const result = { items: await attachPhotos(db, rows), total: Number(count), page: filters.page, limit: filters.limit };
  if (!catalog) return result;
  const facets = catalog.extra.facets && result.total > result.limit
    ? await catalogFacets(db, vehicleFrom + ' WHERE ' + publicCondition) : undefined;
  let showcase;
  if (facets) {
    const showroomModels = "v.id IN ('mercedes-a200-progressive', 'porsche-911', 'ford-mustang')";
    const highlights = await db.query(`${vehicleSelect} WHERE ${publicCondition}
      AND (${showroomModels}
        OR EXISTS (SELECT 1 FROM photos p WHERE p.vehicle_id=v.id)
        OR EXISTS (SELECT 1 FROM vehicle_configurators c WHERE ${visibleConfigurator}))
      ORDER BY (${showroomModels}) DESC,
        v.featured DESC, v.updated_at DESC, v.id LIMIT 3`);
    showcase = await attachPhotos(db, highlights.rows);
  }
  return { ...result, facets, cards: true, showcase };
}

export async function registerInventory(app: FastifyInstance, db: Database, cleanPhotos: () => Promise<void>) {
  app.get('/api/admin/dashboard', async request => {
    permit(request, 'inventory:read');
    const counts = (await db.query(`SELECT count(*) AS total,
      count(CASE WHEN publication='published' THEN 1 END) AS published,
      count(CASE WHEN \`condition\`='new' THEN 1 END) AS \`new\`,
      count(CASE WHEN \`condition\`='used' THEN 1 END) AS used,
      count(CASE WHEN availability='available' THEN 1 END) AS available,
      count(CASE WHEN availability='out_of_stock' THEN 1 END) AS out_of_stock,
      count(CASE WHEN featured THEN 1 END) AS featured FROM vehicles`)).rows[0];
    const recent = (await db.query(`SELECT a.action,a.entity_id,a.created_at,CONCAT_WS(' ',b.name,m.name,ver.name) AS vehicle FROM audit_log a
      LEFT JOIN vehicles v ON v.id=a.entity_id LEFT JOIN models m ON m.id=v.model_id
      LEFT JOIN brands b ON b.id=m.brand_id LEFT JOIN versions ver ON ver.id=v.version_id
      WHERE action LIKE 'vehicle.%' OR action LIKE 'photo.%' ORDER BY a.id DESC LIMIT 12`)).rows;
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
    const {draftRevision, ...input}=z.object({draftRevision:z.number().int().positive().optional()}).passthrough().parse(request.body);
    const submitted = hasEditorIdentity(input) ? vehicleEditorCreate.parse(input) : vehicleCreate.parse(input);
    return authorized(db, request, 'inventory:write', async client => {
      let data: z.infer<typeof vehicleCreate>;
      if ('identity' in submitted) {
        const { identity, ...fields } = submitted;
        await validateBranch(client, fields.branch_id);
        const unit = 'unidad-' + randomUUID();
        data = vehicleCreate.parse({ ...fields, ...await resolveIdentity(client, request, identity), id: unit, internal_code: unit });
      } else data = submitted;
      if (data.availability === 'out_of_stock') data.immediate = false;
      await validatePublication(client, data);
      const keys = Object.keys(data);
      const values = Object.values(data).map(value => typeof value === 'object' && value !== null ? JSON.stringify(value) : value);
      await client.query(`INSERT INTO vehicles (${keys.map(column).join(',')}) VALUES (${keys.map((_, i) => '$' + (i + 1)).join(',')})`, values);
      if (draftRevision) {
        const draft=await consumeDraft(client,request.user!.id,{scope:'new',target:'new'},draftRevision,0);
        await applyGallery(client,request.user!.id,data.id,'new',draft);
        await validatePublication(client,data);
      }
      await audit(client, request.user!.id, 'vehicle.create', data.id, data);
      return { id: data.id };
    });
  });
  app.put('/api/admin/vehicles/:id', async request => {
    const { id } = z.object({ id: slug }).parse(request.params);
    const {draftRevision, ...input}=z.object({draftRevision:z.number().int().positive().optional()}).passthrough().parse(request.body);
    const { revision, ...submitted } = hasEditorIdentity(input) ? vehicleEditorUpdate.parse(input) : vehicleUpdate.parse(input);
    return authorized(db, request, 'inventory:write', async client => {
      const before = await lockedVehicle(client, id, revision);
      let data: Omit<z.infer<typeof vehicleCreate>, 'id'>;
      if ('identity' in submitted) {
        const { identity, publication, ...fields } = submitted;
        await validateBranch(client, fields.branch_id, before.branch_id);
        data = {
          ...savedCommercialData(before, fields.price, fields.currency), ...fields,
          branch_id: fields.branch_id === undefined ? before.branch_id : fields.branch_id,
          // These historical fields are no longer editable in the commercial form.
          unit_state:before.unit_state, single_owner:before.single_owner,
          maintenance:before.maintenance, service_records:before.service_records,
          ...await resolveIdentity(client, request, identity, before), publication: publication ?? before.publication,
          specifications: { ...fields.specifications, configurations: fields.condition === 'new' ? before.specifications.configurations ?? [] : [] },
        };
      } else data = submitted;
      if (data.availability === 'out_of_stock') data.immediate = false;
      if (draftRevision) {
        const draft=await consumeDraft(client,request.user!.id,{scope:'vehicle',target:id},draftRevision,revision);
        await applyGallery(client,request.user!.id,id,id,draft);
      }
      await validatePublication(client, { ...data, id });
      const keys = Object.keys(data);
      const values = Object.values(data).map(value => typeof value === 'object' && value !== null ? JSON.stringify(value) : value);
      values.push(id);
      await client.query(`UPDATE vehicles SET ${keys.map((key, i) => column(key) + '=$' + (i + 1)).join(',')},revision=revision+1,updated_at=now() WHERE id=$${values.length}`, values);
      if (Number(before.price) !== Number(data.price) || before.currency !== data.currency ||
        before.model_id!==data.model_id || before.version_id!==data.version_id || before.year!==data.year ||
        before.condition!==data.condition) {
        await client.query('UPDATE vehicle_configurators SET revision=revision+1 WHERE vehicle_id=$1',[id]);
      }
      await audit(client, request.user!.id, 'vehicle.update', id, { before, after: data });
      return { id };
    });
  });
  app.post('/api/admin/vehicles/:id/withdraw', async request => {
    const { id } = z.object({ id: slug }).parse(request.params);
    const { revision } = z.object({ revision: z.number().int().positive() }).strict().parse(request.body);
    return authorized(db, request, 'inventory:write', async client => {
      const unit = (await client.query('SELECT revision,publication FROM vehicles WHERE id=$1 FOR UPDATE',[id])).rows[0];
      if(!unit) throw new HttpError(404,'Vehículo inexistente.');
      if(unit.publication==='archived' && unit.revision===revision+1) {
        const receipt=await client.query("SELECT id FROM audit_log WHERE action='vehicle.withdraw' AND entity_id=$1 AND JSON_EXTRACT(changes,'$.revision')=$2 LIMIT 1",[id,unit.revision]);
        if(receipt.rowCount) return {id,revision:unit.revision};
      }
      requireRevision(unit.revision, revision);
      if (unit.publication !== 'published') throw new HttpError(409, 'Esta unidad ya está fuera del catálogo.');
      await client.query("UPDATE vehicles SET publication='archived',revision=revision+1,updated_at=now() WHERE id=$1", [id]);
      // Only visibility changed. Drafts based on the preceding content remain valid.
      await client.query("UPDATE editor_drafts SET base_revision=$2 WHERE vehicle_id=$1 AND scope='vehicle' AND base_revision=$3", [id, revision+1, revision]);
      await audit(client, request.user!.id, 'vehicle.withdraw', id, {publication:'archived', revision:revision+1});
      return {id,revision:revision+1};
    });
  });
  app.post('/api/admin/vehicles/:id/duplicate', async request => {
    const { id } = z.object({ id: slug }).parse(request.params);
    const { revision, operationId } = z.object({ revision: z.number().int().positive(), operationId:z.uuid().optional() }).strict().parse(request.body);
    return authorized(db, request, 'inventory:write', async client => {
      const source = (await client.query('SELECT * FROM vehicles WHERE id=$1 FOR UPDATE',[id])).rows[0];
      if (operationId) {
        const receipt=(await client.query('SELECT result_id FROM vehicle_duplicate_receipts WHERE owner_id=$1 AND source_id=$2 AND operation_id=$3',[request.user!.id,id,operationId])).rows[0];
        if(receipt) {
          if(!(await client.query('SELECT id FROM vehicles WHERE id=$1',[receipt.result_id])).rowCount) throw new HttpError(410,'La copia anterior fue eliminada.');
          return {id:receipt.result_id};
        }
      }
      if (!source) throw new HttpError(404,'Vehículo inexistente.');
      requireRevision(source.revision, revision);
      const newId = 'unidad-' + randomUUID();
      const fields = Object.keys(vehicleUpdate.shape).filter(key => key !== 'revision');
      const data = Object.fromEntries(fields.map(key => [key, source[key]]));
      Object.assign(data, { internal_code: newId, publication: 'draft', featured: false, single_owner: null, mileage: null, maintenance: null, service_records: null, unit_state: null, observations: null, immediate: null });
      const values = fields.map(key => typeof data[key] === 'object' && data[key] !== null ? JSON.stringify(data[key]) : data[key]);
      await client.query(`INSERT INTO vehicles (id,${fields.map(column).join(',')}) VALUES ($1,${fields.map((_, index) => '$' + (index + 2)).join(',')})`, [newId, ...values]);
      await audit(client, request.user!.id, 'vehicle.duplicate', newId, { source: id });
      if(operationId) await client.query('INSERT INTO vehicle_duplicate_receipts (owner_id,source_id,operation_id,result_id) VALUES ($1,$2,$3,$4)',[request.user!.id,id,operationId,newId]);
      return { id: newId };
    });
  });
  app.delete('/api/admin/vehicles/:id', async request => {
    const { id } = z.object({ id: slug }).parse(request.params);
    const { revision } = z.object({ revision: z.number().int().positive() }).strict().parse(request.body);
    await authorized(db, request, 'inventory:write', async client => {
      const before = await lockedVehicle(client, id, revision);
      await client.query(`INSERT INTO storage_garbage (storage_key,created_at)
        SELECT storage_key,now() FROM photos WHERE vehicle_id=$1
        ON DUPLICATE KEY UPDATE storage_key=storage_garbage.storage_key`, [id]);
      await client.query(`INSERT IGNORE INTO storage_garbage (storage_key)
        SELECT storage_key FROM configurator_photos WHERE vehicle_id=$1`, [id]);
      await client.query('DELETE FROM vehicles WHERE id=$1', [id]);
      await audit(client, request.user!.id, 'vehicle.delete', id, before);
    });
    await cleanPhotos();
    return { ok: true };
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
