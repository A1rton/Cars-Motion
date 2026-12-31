import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import type { Config } from './config.js';
import { authorized, permit } from './auth.js';
import { audit, type Database } from './db.js';
import { HttpError, requireRevision } from './errors.js';
import { listVehicles, findVehicle, publicCondition } from './inventory.js';
import { contact, slug } from './validation.js';
import { publicVersion } from './catalog-labels.js';
import { publishedShowcase } from './showcase.js';

export function whatsappLink(row: Record<string, any>, settings: Record<string, any>, site: string) {
  const phone = row.branch_whatsapp || settings.whatsapp;
  if (!phone) return null;
  const price = row.price === null ? '' : row.currency + ' ' + Number(row.price).toLocaleString('es-AR', { maximumFractionDigits: 2 });
  const values: Record<string, string> = {
    marca: row.brand_name, modelo: row.name, version: publicVersion(row.version), anio: row.year?.toString() || '',
    kilometraje: row.mileage === null ? '' : Number(row.mileage).toLocaleString('es-AR') + ' km',
    precio: price, id: row.id, enlace: site.replace(/#.*$/, '').replace(/\/$/, '') + '/#autos/ficha/' + row.id,
  };
  const message = settings[row.condition === 'used' ? 'message_used' : 'message_new'].replace(/\{([^}]+)\}/g, (_: string, key: string) => values[key] || '').replace(/ {2,}/g,' ').trim();
  return 'https://wa.me/' + phone.slice(1) + '?text=' + encodeURIComponent(message);
}

function publicCard(row: Record<string, any>) {
  return {
    id: row.id, brand: row.brand, name: row.name, version: row.version, brandName: row.brand_name,
    condition: row.condition, year: row.year, category: row.category,
    price: row.price === null ? null : Number(row.price), currency: row.currency,
    previousPrice: row.previous_price === null ? null : Number(row.previous_price), offer: row.offer,
    availability: row.availability,
    availabilityLabel: row.availability === 'available' ? 'Disponible' : 'Fuera de stock',
    featured: row.featured, mileage: row.mileage, singleOwner: row.condition === 'used' ? row.single_owner : null,
    transmission: row.specifications.transmission, fuel: row.specifications.fuel, power: row.specifications.power,
    drive: row.specifications.drive, doors: row.specifications.doors, steering: row.specifications.steering,
    tractionControl: row.specifications.tractionControl,
    images: row.images.slice(0, 1).map(({ src, small, alt }: Record<string, unknown>) => ({ src, small, alt })),
    priceIllustrative: row.internal_code === 'DEMO-' + row.id,
    configuratorUrl: row.has_configurator ? '#autos/ficha/' + row.id + '/configurar' : null,
  };
}

function publicVehicle(row: Record<string, any>, settings: Record<string, any>, site: string) {
  const used = row.condition === 'used';
  return {
    ...publicCard(row), modelId: row.model_id, versionId: row.version_id, color: row.color,
    financing: row.financing, immediate: row.availability === 'out_of_stock' ? false : row.immediate,
    warranty: row.warranty, description: row.description,
    unitState: used ? row.unit_state : null, maintenance: used ? row.maintenance : null,
    serviceRecords: used ? row.service_records : null, location: row.location,
    ...row.specifications,
    images: row.images.map((photo: Record<string, any>) => ({ src: photo.src, small: photo.small, alt: photo.alt, width: photo.width, height: photo.height })),
    actions: { consult: whatsappLink(row, settings, site) },
  };
}

export async function registerPublic(app: FastifyInstance, db: Database, config: Config) {
  app.get('/api/admin/contact', async request => {
    permit(request, 'contact:write');
    const { id, ...settings } = (await db.query('SELECT * FROM contact_settings')).rows[0];
    return settings;
  });
  app.put('/api/admin/contact', async request => {
    const { revision, ...data } = contact.parse(request.body);
    return authorized(db, request, 'contact:write', async client => {
      const before = (await client.query('SELECT * FROM contact_settings FOR UPDATE')).rows[0];
      requireRevision(before.revision, revision);
      const keys = Object.keys(data);
      await client.query(`UPDATE contact_settings SET ${keys.map((key, index) => key + '=$' + (index + 1)).join(',')},revision=revision+1`, Object.values(data));
      await audit(client, request.user!.id, 'contact.update', 'dealership', { before, after: data });
      return { ok: true };
    });
  });
  app.get('/api/public/contact', async () => {
    const data = (await db.query('SELECT business_name,whatsapp,phone,email,address,hours FROM contact_settings')).rows[0];
    const branches = (await db.query('SELECT id,name,address,whatsapp,hours FROM branches WHERE active ORDER BY name')).rows;
    return { ...data, branches };
  });
  app.get('/api/public/brands', async () => (await db.query(`SELECT b.id,b.name,b.sort_order,
    CASE WHEN p.id IS NOT NULL THEN CONCAT('/media/',p.id,'/thumb') END AS logo
    FROM brands b LEFT JOIN photos p ON p.brand_id=b.id WHERE b.active ORDER BY b.sort_order,b.name`)).rows);
  app.get('/api/public/vehicles', async request => {
    const result = await listVehicles(db, request.query, true);
    if ('cards' in result) {
      const {includeShowcase, ...catalog} = result;
      return { ...catalog, items: result.items.map(publicCard), showcase: includeShowcase ? await publishedShowcase(db) : undefined };
    }
    const settings = (await db.query('SELECT * FROM contact_settings')).rows[0];
    return { ...result, items: result.items.map(row => publicVehicle(row, settings, config.PUBLIC_SITE_URL)) };
  });
  app.get('/api/public/vehicles/:id', async request => {
    const { id } = z.object({ id: slug }).parse(request.params);
    const row = await findVehicle(db, 'v.id=$1 AND ' + publicCondition, id);
    if (!row) throw new HttpError(404, 'Publicación inexistente.');
    const settings = (await db.query('SELECT * FROM contact_settings')).rows[0];
    return publicVehicle(row, settings, config.PUBLIC_SITE_URL);
  });
}
