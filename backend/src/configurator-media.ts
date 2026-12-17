import { randomUUID } from 'node:crypto';
import { access, constants, copyFile, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';
import type { FastifyRequest } from 'fastify';
import { authorized, permit } from './auth.js';
import type { Config } from './config.js';
import { allAssets, mediaPaths, publicDefinition, type Configurator } from './configurator-model.js';
import { audit, type Database, type Transaction } from './db.js';
import { HttpError } from './errors.js';
import { cleanStorage, filePaths, receivePhoto } from './storage.js';

const photoPath = /^\/?media\/([^/]+)\/(full|thumb)$/;
const local = (path?: string) => path?.replace(/^\//,'');

async function photos(client: Transaction, vehicleId: string) {
  const {rows} = await client.query(`SELECT id,storage_key,width,height FROM photos WHERE vehicle_id=$1
    UNION ALL SELECT id,storage_key,width,height FROM configurator_photos WHERE vehicle_id=$1`, [vehicleId]);
  return new Map(rows.map(row => [row.id,row]));
}

export async function verifyMedia(client: Transaction, config: Config, vehicleId: string, definition: Configurator, draft=false) {
  const available = await photos(client,vehicleId);
  const p = definition.visuals.profile;
  const wheels = new Set<string>();
  if (!draft) for (const stage of definition.stages) {
    if (stage.kind !== 'wheels' || stage.enabled === false || stage.representation === 'descriptive') continue;
    for (const option of stage.options) {
      if (option.representation !== 'visual' || !option.available) continue;
      if (!option.image || p?.geometry.hubs.length !== 2) {
        throw new HttpError(400,option.label + ': calibrá los dos bujes y cargá la foto de la llanta o elegí el modo descriptivo.');
      }
      wheels.add(local(option.image.src)!);
    }
  }
  for (const path of mediaPaths(definition)) {
    const photo = photoPath.exec(path);
    let file = join(config.PUBLIC_DIST,path);
    let full: {width:number;height:number} | undefined;
    if (photo) {
      const item = available.get(photo[1]);
      if (!item) throw new HttpError(400,'Elegí una foto cargada en esta unidad.');
      if (photo[2] === 'full') full = {width:item.width,height:item.height};
      file = filePaths(config.STORAGE_DIR,item.storage_key)[photo[2] === 'full' ? 0 : 1];
    }
    // A lower resolution calibration plane is valid only at the same aspect ratio.
    const plane = path === local(p?.src) ? p?.geometry :
      path === local(p?.overhead?.src) || path === local(p?.overhead?.mask) ? p?.geometry.overhead : undefined;
    try {
      await access(file);
      if (plane || wheels.has(path)) {
        // Passing a buffer avoids libvips caching open file handles on Windows.
        const {width,height} = full || await sharp(await readFile(file)).metadata();
        if (wheels.has(path) && (width !== height || width < 128)) {
          throw new HttpError(400,'Para superponer la llanta usá una foto cuadrada de al menos 128 × 128 px, con el buje centrado, o elegí el modo descriptivo.');
        }
        if (plane && Math.abs(width * plane.height / (height * plane.width) - 1) > .005) {
          throw new HttpError(400,'La fotografía cambió de proporción. Volvé a calibrar el encuadre.');
        }
      }
    } catch (error) {
      if (error instanceof HttpError) throw error;
      throw new HttpError(400,'El recurso visual aún no está instalado: ' + path);
    }
  }
}

// Lock the private media before validation. Expiry cannot remove an upload
// between checking the path and committing its first reference.
export async function linkPhotos(client: Transaction, id: string, definition: Configurator, enabled: boolean) {
  const {rows} = await client.query('SELECT id,unused_since,exposed FROM configurator_photos WHERE vehicle_id=$1 FOR UPDATE',[id]);
  const used = mediaPaths(definition);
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
  await cleanStorage(db,config.STORAGE_DIR);
  const photo = await receivePhoto(request,config.STORAGE_DIR);
  try {
    return await authorized(db,request,'catalog:write',async client => {
      const vehicle = await client.query("SELECT id FROM vehicles WHERE id=$1 AND `condition`='new' FOR UPDATE",[vehicleId]);
      if (!vehicle.rowCount) throw new HttpError(404,'La unidad nueva no existe.');
      await checkCapacity(client,vehicleId,1);
      const id = await insertPhoto(client,vehicleId,photo);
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
