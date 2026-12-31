import { createReadStream } from 'node:fs';
import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { authorized, permit } from './auth.js';
import { audit, transaction, type Database, type Transaction } from './db.js';
import { consumeDraft, readDraft } from './editor-drafts.js';
import { HttpError, requireRevision } from './errors.js';
import { offersConfiguration } from './configurator-model.js';
import { publicCondition, vehicleFrom, candidateConfiguration } from './inventory.js';
import { showcaseDraft, showcaseTarget, type ShowcaseItem } from './showcase-model.js';
import { filePaths } from './storage.js';

const identity = `v.id,b.name AS brandName,m.name,ver.name AS version,v.year,v.color,
  v.internal_code,${candidateConfiguration}`;
const fields = 'description,power,drive,transmission';
const entryFields = 'vehicle_id AS vehicleId,photo_id AS id,' + fields;
const edition = 'SELECT revision FROM showcase_state WHERE id=1';
const command = z.object({owner:z.uuid(),base:z.number().int().nonnegative(),revision:z.number().int().positive()}).strict();

function slide(vehicle: Record<string,any>, ad: Record<string,any>, preview = false) {
  const { id, brandName, name, version } = vehicle;
  const { description, power, drive, transmission } = ad;
  const path = (preview ? '/api/admin/showcase/photos/' : '/media/showcase/') + ad.id;
  return {id,brandName,name,version,description,power,drive,transmission,
    configuratorUrl:offersConfiguration(vehicle) ? '#autos/ficha/'+id+'/configurar' : null,
    photo:{src:path+'/full',small:path+'/thumb'}};
}

// One query, independent of the current page, search and catalog cover.
export async function publishedShowcase(db:Database) {
  const {rows} = await db.query(`SELECT ${identity},s.photo_id,s.description,s.power,s.drive,s.transmission
    ${vehicleFrom} JOIN showcase_entries s ON s.vehicle_id=v.id WHERE ${publicCondition} ORDER BY s.position`);
  return rows.map(row => slide(row,{...row,id:row.photo_id}));
}

async function validate(client:Transaction, owner:string, items:ShowcaseItem[]) {
  const ids = items.map(item=>item.vehicleId);
  if(new Set(ids).size!==ids.length || new Set(items.map(item=>item.id)).size!==items.length)
    throw new HttpError(400,'Elegí vehículos distintos y una fotografía para cada uno.');
  const vehicles = ids.length ? (await client.query(`SELECT ${identity} ${vehicleFrom}
    WHERE ${publicCondition} AND v.id IN (${ids.map((_,i)=>'$'+(i+1))}) ORDER BY v.id FOR UPDATE`,ids)).rows : [];
  const previous = (await client.query('SELECT vehicle_id,photo_id,storage_key FROM showcase_entries FOR UPDATE')).rows;
  const uploads = (await client.query('SELECT id,storage_key FROM editor_photos WHERE owner_id=$1 AND target=$2 FOR UPDATE',[owner,showcaseTarget])).rows;
  const entries = items.map((item,index)=>{
    const vehicle = vehicles.find(v=>v.id===item.vehicleId);
    if(!vehicle) throw new HttpError(409,'El vehículo en la posición '+(index+1)+' ya no está publicado. Retiralo de la selección.');
    const upload = uploads.find(p=>p.id===item.id);
    const photo = upload ?? previous.find(p=>p.vehicle_id===vehicle.id && p.photo_id===item.id);
    if(!photo || item.pendingFile) throw new HttpError(400,'Revisá la foto publicitaria de '+vehicle.brandName+' '+vehicle.name+'.');
    const ad = {...item,description:item.description.trim(),power:item.power.trim(),drive:item.drive.trim(),transmission:item.transmission.trim()};
    if(!ad.description) throw new HttpError(400,'Completá la descripción comercial de '+vehicle.brandName+' '+vehicle.name+'.');
    return {ad,vehicle,key:photo.storage_key,uploaded:!!upload};
  });
  return {entries,previous};
}

export function registerShowcase(app:FastifyInstance, db:Database, directory:string) {
  app.get('/api/admin/showcase',async request=>{
    permit(request,'inventory:write');
    return transaction(db,async client=>{
      const {rows:[state]}=await client.query(edition+' LOCK IN SHARE MODE');
      const {rows:images}=await client.query('SELECT '+entryFields+' FROM showcase_entries ORDER BY position');
      const {rows:vehicles}=await client.query(`SELECT v.id,b.name AS brandName,m.name,ver.name AS version,v.year,v.color,v.mileage
        ${vehicleFrom} WHERE ${publicCondition} ORDER BY b.name,m.name,ver.name,v.year DESC,v.id`);
      return {revision:state.revision,vehicles,applied:{images}};
    });
  });

  for(const preview of [true,false]) {
    const prefix = preview ? '/api/admin/showcase/photos/' : '/media/showcase/';
    app.get(prefix+':id/:size',async(request,reply)=>{
      if(preview) permit(request,'inventory:write');
      const {id,size}=z.object({id:z.uuid(),size:z.enum(['full','thumb'])}).parse(request.params);
      const result=preview
        ? await db.query(`SELECT storage_key FROM showcase_entries WHERE photo_id=$1
            UNION ALL SELECT storage_key FROM editor_photos WHERE id=$1 AND owner_id=$2 AND target=$3`,
          [id,request.user!.id,showcaseTarget])
        : await db.query(`SELECT s.storage_key ${vehicleFrom} JOIN showcase_entries s ON s.vehicle_id=v.id
            WHERE s.photo_id=$1 AND ${publicCondition}`,[id]);
      if(!result.rowCount) throw new HttpError(404,'Foto publicitaria no disponible.');
      return reply.header('Cache-Control','private, no-store').type('image/webp')
        .send(createReadStream(filePaths(directory,result.rows[0].storage_key)[size==='full'?0:1]));
    });
  }

  for (const action of ['preview','publish'] as const) {
    app.post('/api/admin/showcase/'+action,async request=>{
      const {owner,base,revision}=command.parse(request.body);
      if(owner!==request.user!.id) throw new HttpError(403,'Cambió la cuenta activa. Volvé a ingresar.');
      return authorized(db,request,'inventory:write',async client=>{
        const {rows:[state]}=await client.query(edition+' FOR UPDATE');
        requireRevision(state.revision,base);
        const slot={scope:'showcase',target:showcaseTarget} as const;
        const read=action==='publish' ? consumeDraft : readDraft;
        const payload=await read(client,owner,slot,revision,base);
        const {entries,previous}=await validate(client,owner,showcaseDraft.parse(payload).images);
        if(action==='preview') return {slides:entries.map(e=>slide(e.vehicle,e.ad,true))};

        // Replace this small ordered set atomically. Never touch the inventory gallery.
        await client.query('DELETE FROM showcase_entries');
        for(const [position,{ad,key,uploaded}] of entries.entries()) {
          await client.query(`INSERT INTO showcase_entries (vehicle_id,position,photo_id,storage_key,${fields})
            VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
            [ad.vehicleId,position,ad.id,key,ad.description,ad.power,ad.drive,ad.transmission]);
          if(uploaded) await client.query('DELETE FROM editor_photos WHERE id=$1 AND owner_id=$2 AND target=$3',[ad.id,owner,showcaseTarget]);
        }
        for(const old of previous) if(!entries.some(e=>e.key===old.storage_key))
          await client.query('INSERT IGNORE INTO storage_garbage(storage_key) VALUES ($1)',[old.storage_key]);
        await client.query('UPDATE showcase_state SET revision=revision+1 WHERE id=1');
        await audit(client,owner,'showcase.publish','showcase',{vehicles:entries.map(e=>e.ad.vehicleId)});
        return {ok:true};
      });
    });
  }
}
