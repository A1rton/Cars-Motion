import { randomUUID } from 'node:crypto';
import { mkdir, writeFile, unlink } from 'node:fs/promises';
import { createReadStream } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { z } from 'zod';
import type { FastifyInstance, FastifyRequest } from 'fastify';
import { authenticate, authorized, permit } from './auth.js';
import { audit, transaction, type Database } from './db.js';
import type { Config } from './config.js';
import { HttpError, requireRevision } from './errors.js';
import { lockedVehicle, publicCondition, vehicleFrom, visibleConfigurator } from './inventory.js';
import { mediaPaths, parseConfigurator } from './configurator-model.js';
import { slug } from './validation.js';

// Storage keys are generated here and never come from filenames or URLs.
export function filePaths(directory: string, key: string) {
  z.uuid().parse(key);
  return [join(directory, key + '.webp'), join(directory, key + '-thumb.webp')];
}

export async function cleanStorage(db: Database, directory: string) {
  // Abandoned uploads and replaced pictures have a grace period. Saving a
  // draft clears unused_since under a row lock, just like publishing.
  await transaction(db, async client => {
    const {rows} = await client.query(`SELECT id,storage_key FROM configurator_photos
      WHERE unused_since < NOW() - INTERVAL 24 HOUR
        AND NOT EXISTS (SELECT 1 FROM editor_drafts d WHERE d.vehicle_id=configurator_photos.vehicle_id
          AND d.scope='configurator' AND d.payload LIKE CONCAT('%',configurator_photos.id,'%'))
        LIMIT 100 FOR UPDATE`);
    const {rows:staged}=await client.query(`SELECT id,storage_key FROM editor_photos p WHERE uploaded_at < NOW() - INTERVAL 24 HOUR
      AND NOT EXISTS (SELECT 1 FROM editor_drafts d WHERE d.owner_id=p.owner_id AND d.target=p.target AND d.payload LIKE CONCAT('%',p.id,'%'))
      LIMIT 100 FOR UPDATE`);
    for(const photo of staged) {
      await client.query('INSERT IGNORE INTO storage_garbage(storage_key) VALUES ($1)',[photo.storage_key]);
      await client.query('DELETE FROM editor_photos WHERE id=$1',[photo.id]);
    }
    for (const row of rows) {
      await client.query('INSERT IGNORE INTO storage_garbage (storage_key) VALUES ($1)', [row.storage_key]);
      await client.query('DELETE FROM configurator_photos WHERE id=$1', [row.id]);
    }
  });
  for (const row of (await db.query('SELECT storage_key FROM storage_garbage LIMIT 100')).rows) {
    try {
      for (const path of filePaths(directory, row.storage_key)) {
        await unlink(path).catch(error => { if (error.code !== 'ENOENT') throw error; });
      }
      await db.query('DELETE FROM storage_garbage WHERE storage_key=$1', [row.storage_key]);
    } catch { /* The committed queue retains failed removals for the next cleanup. */ }
  }
}

export async function receivePhoto(request: FastifyRequest, directory: string) {
  const part = await request.file();
  if (!part || !['image/jpeg','image/png','image/webp'].includes(part.mimetype)) throw new HttpError(400, 'Elegí una imagen JPEG, PNG o WebP.');
  const buffer = await part.toBuffer();
  if (part.file.truncated) throw new HttpError(413, 'La imagen supera los 10 MB.');
  const image = sharp(buffer, { limitInputPixels: 24000000, failOn: 'warning', animated: false });
  let metadata;
  try { metadata = await image.metadata(); }
  catch (error) {
    if (/pixel limit/i.test((error as Error).message)) throw new HttpError(400, 'La imagen supera los 24 megapíxeles. Elegí una copia de menor resolución.');
    throw new HttpError(400, 'El archivo no es una imagen válida.');
  }
  if (metadata.width * metadata.height > 24000000) throw new HttpError(400, 'La imagen supera los 24 megapíxeles. Elegí una copia de menor resolución.');
  if (!['jpeg','png','webp'].includes(metadata.format || '') || (metadata.pages || 1) > 1) throw new HttpError(400, 'El formato de imagen no está permitido.');
  const key = randomUUID();
  const paths = filePaths(directory, key);
  await mkdir(directory, { recursive: true });
  try {
    const full = await image.rotate().resize({ width: 2000, height: 1600, fit: 'inside', withoutEnlargement: true }).webp({ quality: 85 }).toBuffer({ resolveWithObject: true });
    const thumb = await sharp(full.data).resize({ width: 800, height: 640, fit: 'inside', withoutEnlargement: true }).webp({ quality: 78 }).toBuffer();
    await writeFile(paths[0], full.data, { flag: 'wx' });
    await writeFile(paths[1], thumb, { flag: 'wx' });
    return { key, width: full.info.width, height: full.info.height };
  } catch (error) {
    await Promise.all(paths.map(path => unlink(path).catch(() => {})));
    if (!(error as NodeJS.ErrnoException).code) throw new HttpError(400, 'No se pudo procesar la imagen. Probá otra fotografía.');
    throw error;
  }
}

export async function registerStorage(app: FastifyInstance, db: Database, config: Config) {
  app.get('/media/:id/:size', async (request, reply) => {
    const { id, size } = z.object({ id: z.uuid(), size: z.enum(['full','thumb']) }).parse(request.params);
    const photo = (await db.query(`SELECT vehicle_id,brand_id,storage_key,false AS studio FROM photos WHERE id=$1
      UNION ALL SELECT vehicle_id,NULL,storage_key,true FROM configurator_photos WHERE id=$1`, [id])).rows[0];
    if (!photo) throw new HttpError(404, 'Imagen inexistente.');
    const published = photo.studio
      ? (await db.query(`SELECT v.id ${vehicleFrom} JOIN vehicle_configurators c ON ${visibleConfigurator}
          JOIN configurator_photos p ON p.vehicle_id=v.id AND p.exposed WHERE p.id=$1 AND ${publicCondition}`, [id])).rowCount
      : photo.vehicle_id
      ? (await db.query('SELECT v.id ' + vehicleFrom + ' WHERE v.id=$1 AND ' + publicCondition, [photo.vehicle_id])).rowCount
      : (await db.query('SELECT id FROM brands WHERE id=$1 AND active', [photo.brand_id])).rowCount;
    if (!published) {
      await authenticate(request, db);
      if (request.user!.must_change_password) throw new HttpError(403, 'Cambiá la contraseña inicial.');
      permit(request, 'inventory:read');
    }
    reply.type('image/webp').header('Cache-Control','private, no-store').header('X-Content-Type-Options','nosniff');
    return reply.send(createReadStream(filePaths(config.STORAGE_DIR, photo.storage_key)[size === 'full' ? 0 : 1]));
  });

  for (const target of ['vehicles','brands'] as const) {
    app.post('/api/admin/' + target + '/:id/photos', async request => {
      const permission = target === 'vehicles' ? 'inventory:write' : 'catalog:write';
      permit(request, permission);
      const { id } = z.object({ id: slug }).parse(request.params);
      const data = z.object({ revision: z.coerce.number().int().positive(), alt: z.string().trim().min(1).max(300), real_unit: z.enum(['true','false']).default('false') }).strict().parse(request.query);
      const photo = await receivePhoto(request, config.STORAGE_DIR);
      try {
        return await authorized(db, request, permission, async client => {
          const row = target === 'vehicles' ? await lockedVehicle(client, id, data.revision)
            : (await client.query('SELECT * FROM brands WHERE id=$1 FOR UPDATE', [id])).rows[0];
          if (!row) throw new HttpError(404, 'Registro inexistente.');
          requireRevision(row.revision, data.revision);
          const column = target === 'vehicles' ? 'vehicle_id' : 'brand_id';
          const existing = (await client.query(`SELECT * FROM photos WHERE ${column}=$1`, [id])).rows;
          if (target === 'vehicles' && existing.length >= 30) throw new HttpError(400, 'El máximo es de 30 fotografías por vehículo.');
          if (row.condition === 'used' && row.publication === 'published' && data.real_unit !== 'true') throw new HttpError(400, 'Confirmá que la foto corresponde a la unidad publicada.');
          if (target === 'brands') {
            for (const old of existing) await client.query('INSERT INTO storage_garbage VALUES ($1,now()) ON DUPLICATE KEY UPDATE storage_key=storage_key', [old.storage_key]);
            await client.query('DELETE FROM photos WHERE brand_id=$1', [id]);
          }
          const photoId = randomUUID();
          await client.query(`INSERT INTO photos (id,${column},storage_key,alt,real_unit,position,cover,width,height)
            VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`, [photoId,id,photo.key,data.alt,data.real_unit === 'true',existing.length,existing.length === 0 && target === 'vehicles',photo.width,photo.height]);
          await client.query(`UPDATE ${target} SET revision=revision+1 WHERE id=$1`, [id]);
          await audit(client, request.user!.id, 'photo.create', id, { photo_id: photoId });
          return { id: photoId };
        });
      } catch (error) {
        await db.query('INSERT INTO storage_garbage VALUES ($1,now()) ON DUPLICATE KEY UPDATE storage_key=storage_key', [photo.key]);
        await cleanStorage(db, config.STORAGE_DIR);
        throw error;
      } finally { await cleanStorage(db, config.STORAGE_DIR); }
    });
  }
  app.put('/api/admin/vehicles/:id/photos', async request => {
    const { id } = z.object({ id: slug }).parse(request.params);
    const data = z.object({ revision: z.number().int().positive(), photos: z.array(z.object({ id: z.uuid(), alt: z.string().trim().min(1).max(300), real_unit: z.boolean(), cover: z.boolean() }).strict()).min(1).max(30) }).strict().parse(request.body);
    return authorized(db, request, 'inventory:write', async client => {
      const row = await lockedVehicle(client, id, data.revision);
      const ids = (await client.query('SELECT id FROM photos WHERE vehicle_id=$1', [id])).rows.map(photo => photo.id);
      if (new Set(data.photos.map(photo => photo.id)).size !== ids.length || data.photos.length !== ids.length || data.photos.some(photo => !ids.includes(photo.id)) || data.photos.filter(photo => photo.cover).length !== 1) {
        throw new HttpError(400, 'Enviá todas las fotos una sola vez y elegí una portada.');
      }
      if (row.condition === 'used' && row.publication === 'published' && data.photos.some(photo => !photo.real_unit)) throw new HttpError(400, 'Todas las fotos del usado publicado deben corresponder a la unidad.');
      await client.query('UPDATE photos SET cover=false WHERE vehicle_id=$1', [id]);
      for (const [position, photo] of data.photos.entries()) {
        await client.query('UPDATE photos SET alt=$1,real_unit=$2,cover=$3,position=$4 WHERE id=$5', [photo.alt,photo.real_unit,photo.cover,position,photo.id]);
      }
      await client.query('UPDATE vehicles SET revision=revision+1 WHERE id=$1', [id]);
      await audit(client, request.user!.id, 'photo.update', id);
      return { ok: true };
    });
  });
  app.delete('/api/admin/photos/:id', async request => {
    const { id } = z.object({ id: z.uuid() }).parse(request.params);
    const { revision } = z.object({ revision: z.number().int().positive() }).strict().parse(request.body);
    const photo = (await db.query('SELECT * FROM photos WHERE id=$1', [id])).rows[0];
    if (!photo) throw new HttpError(404, 'Imagen inexistente.');
    const result = await authorized(db, request, photo.vehicle_id ? 'inventory:write' : 'catalog:write', async client => {
      const table = photo.vehicle_id ? 'vehicles' : 'brands';
      const parent = photo.vehicle_id || photo.brand_id;
      const row = (await client.query(`SELECT * FROM ${table} WHERE id=$1 FOR UPDATE`, [parent])).rows[0];
      requireRevision(row.revision, revision);
      if (photo.vehicle_id) {
        const {rows:[setup]} = await client.query('SELECT definition FROM vehicle_configurators WHERE vehicle_id=$1',[parent]);
        if (setup) {
          const definition = parseConfigurator(typeof setup.definition === 'string' ? JSON.parse(setup.definition) : setup.definition,true);
          if ([...mediaPaths(definition)].some(path => path.startsWith('media/' + id + '/'))) {
            throw new HttpError(409,'Reemplazá la imagen en el configurador antes de quitarla de la unidad.');
          }
        }
      }
      await client.query('DELETE FROM photos WHERE id=$1', [id]);
      if (photo.cover) {
        const { rows: [next] } = await client.query('SELECT id FROM photos WHERE vehicle_id=$1 ORDER BY position,id LIMIT 1', [parent]);
        if (next) await client.query('UPDATE photos SET cover=true WHERE id=$1', [next.id]);
      }
      await client.query(`UPDATE ${table} SET revision=revision+1 WHERE id=$1`, [parent]);
      await client.query('INSERT INTO storage_garbage VALUES ($1,now()) ON DUPLICATE KEY UPDATE storage_key=storage_key', [photo.storage_key]);
      await audit(client, request.user!.id, 'photo.delete', parent, { photo_id: id });
      return { ok: true };
    });
    await cleanStorage(db, config.STORAGE_DIR);
    return result;
  });
}
