import { z } from 'zod';
import { randomUUID } from 'node:crypto';
import { access, constants, copyFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { FastifyRequest } from 'fastify';
import { authorized, permit } from './auth.js';
import type { Config } from './config.js';
import { allAssets, mediaPaths, publicDefinition, type Configurator } from './configurator-model.js';
import { audit, type Database, type Transaction } from './db.js';
import { HttpError } from './errors.js';
import { cleanStorage, filePaths, receivePhoto } from './storage.js';

const photoPath = /^\/?media\/([^/]+)\/(full|thumb)$/;


async function photos(client: Transaction, vehicleId: string) {
  const {rows} = await client.query(`SELECT id,storage_key,width,height FROM photos WHERE vehicle_id=$1
    UNION ALL SELECT id,storage_key,width,height FROM configurator_photos WHERE vehicle_id=$1`, [vehicleId]);
  return new Map(rows.map(row => [row.id,row]));
}

export async function verifyMedia(client: Transaction, config: Config, vehicleId: string, definition: Configurator, draft=false) {
  const available = await photos(client,vehicleId);
  if (!draft) for (const stage of definition.stages) {
    if (stage.enabled === false || !['colors','wheels'].includes(stage.kind)) continue;
    if (stage.mode !== 'single') throw new HttpError(400,'Elegí una sola opción por vez en ' + stage.title + '.');
    for (const o of stage.options) {
      if (!o.available) continue;
      if (stage.kind === 'colors' && !o.swatch) throw new HttpError(400,'Elegí la muestra de ' + o.label + '.');
      if (o.standard) continue;
      if (!o.image || o.image.src.endsWith('/thumb') || o.image.match.some(id => id !== o.id)) {
        throw new HttpError(400,'Cargá la foto de ' + o.label + ' o dejá la opción sin disponibilidad.');
      }
    }
  }
  for (const path of mediaPaths(definition)) {
    const photo = photoPath.exec(path);
    let file = join(config.PUBLIC_DIST,path);
    if (photo) {
      const item = available.get(photo[1]);
      if (!item) throw new HttpError(400,'Elegí una foto cargada en esta unidad.');
      file = filePaths(config.STORAGE_DIR,item.storage_key)[photo[2] === 'full' ? 0 : 1];
    }
    try { await access(file); }
    catch { throw new HttpError(400,'No encontramos una de las fotos. Volvé a cargarla.'); }
  }
}

// Lock the private media before validation. Expiry cannot remove an upload
// between checking the path and committing its first reference.
export async function linkPhotos(client: Transaction, id: string, definition: Configurator, enabled: boolean) {
  const {rows} = await client.query('SELECT id,unused_since,exposed FROM configurator_photos WHERE vehicle_id=$1 FOR UPDATE',[id]);
  const used = mediaPaths(definition);
  const {rows:[backup]} = await client.query('SELECT definition FROM configurator_archive WHERE vehicle_id=$1',[id]);
  if (backup) {
    const original = typeof backup.definition === 'string' ? JSON.parse(backup.definition) : backup.definition;
    for (const path of mediaPaths(original)) used.add(path);
  }
  const visible = enabled ? mediaPaths(publicDefinition(definition)) : new Set<string>();
  for (const row of rows) {
    const inSet = (set:Set<string>) => set.has('media/' + row.id + '/full') || set.has('media/' + row.id + '/thumb');
    const keep = inSet(used);
    const expose = inSet(visible);
    if (keep === (row.unused_since === null) && Boolean(row.exposed) === expose) continue;
    await client.query(`UPDATE configurator_photos SET unused_since=IF($1,NULL,COALESCE(unused_since,NOW())),
      exposed=$2 WHERE id=$3`,[keep,expose,row.id]);
  }
}

type StoredImage = {key:string; width:number; height:number};

async function insertPhoto(client:Transaction, vehicleId:string, picture:StoredImage) {
  const id = randomUUID();
  await client.query(`INSERT INTO configurator_photos (id,vehicle_id,storage_key,width,height)
    VALUES ($1,$2,$3,$4,$5)`,[id,vehicleId,picture.key,picture.width,picture.height]);
  return id;
}

async function checkCapacity(client: Transaction, id: string, amount:number) {
  const {rows:[row]} = await client.query('SELECT count(*) AS total FROM configurator_photos WHERE vehicle_id=$1',[id]);
  if (Number(row.total) + amount > 300) throw new HttpError(400,'La unidad alcanzó el máximo de 300 fotos de configurador.');
}

// Files live outside MariaDB. Retain the existing retryable deletion queue if
// either copying a picture or committing its ownership fails.
async function discard(db: Database, directory:string, keys:string[]) {
  for (const key of keys) {
    await db.query(`INSERT IGNORE INTO storage_garbage (storage_key)
      SELECT $1 FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM configurator_photos WHERE storage_key=$1)`,[key]);
  }
  await cleanStorage(db,directory);
}

export async function uploadPhoto(request:FastifyRequest, db:Database, config:Config, vehicleId:string) {
  permit(request,'catalog:write');
  const uploadId=z.uuid().optional().parse(request.headers['x-draft-upload']);
  await cleanStorage(db,config.STORAGE_DIR);
  const photo = await receivePhoto(request,config.STORAGE_DIR);
  try {
    return await authorized(db,request,'catalog:write',async client => {
      const vehicle = await client.query("SELECT id FROM vehicles WHERE id=$1 AND `condition`='new' FOR UPDATE",[vehicleId]);
      if (!vehicle.rowCount) throw new HttpError(404,'La unidad nueva no existe.');
      if(uploadId) {
        const {rows:[prior]}=await client.query(`SELECT p.id,p.width,p.height FROM editor_option_uploads u
          JOIN configurator_photos p ON p.id=u.photo_id WHERE u.owner_id=$1 AND u.upload_id=$2 AND p.vehicle_id=$3`,
          [request.user!.id,uploadId,vehicleId]);
        if(prior) {
          await client.query('INSERT IGNORE INTO storage_garbage(storage_key) VALUES ($1)',[photo.key]);
          return {src:'/media/'+prior.id+'/full',width:prior.width,height:prior.height};
        }
      }
      await checkCapacity(client,vehicleId,1);
      const id = await insertPhoto(client,vehicleId,photo);
      if(uploadId) await client.query('INSERT INTO editor_option_uploads(owner_id,upload_id,photo_id) VALUES ($1,$2,$3)',
        [request.user!.id,uploadId,id]);
      await audit(client,request.user!.id,'configurator.photo',vehicleId,{photo_id:id});
      return {src:'/media/'+id+'/full',width:photo.width,height:photo.height};
    });
  } catch (error) {
    await discard(db,config.STORAGE_DIR,[photo.key]);
    throw error;
  }
}

export async function copyTemplate(request:FastifyRequest, db:Database, config:Config, vehicleId:string, sourceId:string,
  loadCompatible:(client:Transaction) => Promise<Configurator>) {
  const keys:string[] = [];
  try {
    return await authorized(db,request,'catalog:write',async client => {
      const definition = await loadCompatible(client);
      const available = await photos(client,sourceId);
      const originals = new Set([...mediaPaths(definition)].flatMap(path => {
        const match = photoPath.exec(path);
        return match ? [match[1]] : [];
      }));
      await checkCapacity(client,vehicleId,originals.size);
      const copies = new Map<string,string>();
      for (const original of originals) {
        const item = available.get(original);
        if (!item) throw new HttpError(400,'Revisá las fotos de la unidad de origen.');
        const key = randomUUID();
        keys.push(key);
        const src = filePaths(config.STORAGE_DIR,item.storage_key);
        const dest = filePaths(config.STORAGE_DIR,key);
        for (let i=0;i<src.length;i++) await copyFile(src[i],dest[i],constants.COPYFILE_EXCL);
        copies.set(original,await insertPhoto(client,vehicleId,{key,width:item.width,height:item.height}));
      }
      const rewrite = (src:string) => src.replace(photoPath,(_,id,size) => '/media/'+copies.get(id)+'/'+size);
      for (const asset of allAssets(definition)) asset.src = rewrite(asset.src);
      const roof = definition.visuals.profile?.overhead;
      if (roof?.mask) roof.mask = rewrite(roof.mask);
      await verifyMedia(client,config,vehicleId,definition);
      await audit(client,request.user!.id,'configurator.copy',vehicleId,{source:sourceId});
      return {definition};
    });
  } catch (error) {
    if (keys.length) await discard(db,config.STORAGE_DIR,keys);
    throw error;
  }
}
