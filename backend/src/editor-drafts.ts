import { createReadStream } from 'node:fs';
import { z } from 'zod';
import type { FastifyInstance } from 'fastify';
import { authorized, permit } from './auth.js';
import type { Database, Transaction } from './db.js';
import { HttpError, requireRevision } from './errors.js';
import { filePaths, receivePhoto } from './storage.js';
import { slug } from './validation.js';
import { showcaseDraft, showcaseTarget } from './showcase-model.js';

const targetName = z.union([slug,z.literal(showcaseTarget)]);
const slot = z.object({scope:z.enum(['new','vehicle','configurator','showcase']), target:targetName})
  .refine(s => (s.scope==='showcase') === (s.target===showcaseTarget) && (s.scope!=='new' || s.target==='new'));
type Slot = z.infer<typeof slot>;
const revision = z.number().int().min(0).max(2147483646);
const change = z.object({
  revision, base:revision, writeId:z.uuid(), owner:z.uuid(),
  payload:z.record(z.string(),z.unknown()).nullable(),
}).strict();
const gallery = z.array(z.object({
  id:z.uuid(), alt:z.string().trim().min(1).max(300), real_unit:z.boolean(), cover:z.boolean()
})).max(30);
const parse = (value:unknown) => typeof value==='string' ? JSON.parse(value) : value;
const key = (owner:string, s:Slot) => [owner,s.scope,s.target];
const condition = 'owner_id=$1 AND scope=$2 AND target=$3';
const view = (row?:Record<string,any>) => ({
  revision:row?.revision ?? 0, base:row?.base_revision ?? 0,
  writeId:row?.write_id ?? null, payload:parse(row?.payload ?? null)
});

async function baseVersion(client:Transaction,s:Slot) {
  if(s.scope==='showcase') return (await client.query('SELECT revision FROM showcase_state WHERE id=1 FOR UPDATE')).rows[0].revision;
  if(s.scope==='new') return 0;
  const {rows:[unit]}=await client.query('SELECT revision FROM vehicles WHERE id=$1 FOR UPDATE',[s.target]);
  if (!unit) throw new HttpError(404,'El vehículo ya no existe.');
  if (s.scope==='vehicle') return unit.revision;
  const {rows:[config]}=await client.query('SELECT revision FROM vehicle_configurators WHERE vehicle_id=$1 FOR UPDATE',[s.target]);
  return config?.revision ?? 0;
}

export function registerDrafts(app:FastifyInstance,db:Database,directory:string) {
  const path='/api/admin/drafts/:scope/:target';
  app.get(path,async request=>{
    const s=slot.parse(request.params);
    permit(request,s.scope==='configurator'?'catalog:write':'inventory:write');
    return view((await db.query('SELECT * FROM editor_drafts WHERE '+condition,key(request.user!.id,s))).rows[0]);
  });
  app.put(path,async request=>{
    const s=slot.parse(request.params);
    const body=change.parse(request.body);
    if(body.owner!==request.user!.id) throw new HttpError(403,'La cuenta cambió. Volvé a entrar.');
    return authorized(db,request,s.scope==='configurator'?'catalog:write':'inventory:write',async client=>{
      const base=await baseVersion(client,s);
      const keys=key(body.owner,s);
      await client.query(`INSERT INTO editor_drafts(owner_id,scope,target,vehicle_id) VALUES ($1,$2,$3,$4)
        ON DUPLICATE KEY UPDATE owner_id=owner_id`,[...keys,s.scope==='new'||s.scope==='showcase'?null:s.target]);
      const {rows:[row]}=await client.query('SELECT * FROM editor_drafts WHERE '+condition+' FOR UPDATE',keys);
      if(row.write_id===body.writeId) return {revision:row.revision};
      requireRevision(row.revision,body.revision);
      requireRevision(base,body.base);
      if (s.scope==='configurator' && body.payload) {
        // An incomplete definition is private, never parsed as an offer or used for quoting.
        z.object({stages:z.array(z.object({options:z.array(z.object({}))})),sources:z.array(z.unknown())}).parse(body.payload);
        const before=parse(row.payload);
        if(before?.currency && body.payload.currency!==before.currency && before.stages.some((stage:{options:{standard:boolean;price:number|null}[]}) =>
          stage.options.some(option=>!option.standard && option.price!=null))) {
          throw new HttpError(409,'El borrador conserva los importes en su moneda original. Volvé a abrirlo y revisá cada adicional.');
        }
      }
      if (s.scope==='showcase' && body.payload) showcaseDraft.parse(body.payload);
      if ((s.scope==='new'||s.scope==='vehicle') && body.payload) {
        z.object({fields:z.record(z.string(),z.string()),features:z.record(z.string(),z.array(z.object({label:z.string(),value:z.string()}))),
          images:z.array(z.object({id:z.uuid()})).max(30),removed:z.array(z.uuid()).max(30)}).parse(body.payload);
      }
      if (s.scope !== 'configurator') {
        const oldImages = parse(row.payload)?.images ?? [];
        const nextIds = new Set((body.payload?.images as {id:string|null}[] ?? []).flatMap(image => image.id ? [image.id] : []));
        const retired = oldImages.map((image:{id:string}) => image.id).filter((id:string) => id && !nextIds.has(id));
        // A different tab may still hold these files. Keep their bytes available
        // for recovery and let the reference-aware cleanup remove them later.
        if (retired.length) {
          const filter = `WHERE owner_id=$1 AND target=$2 AND id IN (${retired.map((_:string,i:number) => '$'+(i+3)).join(',')})`;
          const args = [body.owner,s.target,...retired];
          await client.query('UPDATE editor_photos SET uploaded_at=NOW() '+filter,args);
          await client.query('INSERT IGNORE INTO released_editor_photos(photo_id) SELECT id FROM editor_photos '+filter,args);
        }
        if (nextIds.size) await client.query(`DELETE FROM released_editor_photos WHERE photo_id IN (SELECT id FROM editor_photos
          WHERE owner_id=$1 AND target=$2 AND id IN (${[...nextIds].map((_,i) => '$'+(i+3)).join(',')}))`,
          [body.owner,s.target,...nextIds]);
      }
      await client.query(`UPDATE editor_drafts SET revision=revision+1,base_revision=$4,write_id=$5,payload=$6
        WHERE ${condition}`,[...keys,base,body.writeId,body.payload ? JSON.stringify(body.payload) : null]);
      return {revision:row.revision+1};
    });
  });

  app.post('/api/admin/draft-photos/:target/:id',async request=>{
    permit(request,'inventory:write');
    const {target,id}=z.object({target:targetName,id:z.uuid()}).parse(request.params);
    const owner=request.user!.id;
    const uploaded=await receivePhoto(request,directory);
    let used=false;
    try {
      const result=await authorized(db,request,'inventory:write',async client=>{
        if(target===showcaseTarget) await baseVersion(client,{scope:'showcase',target});
        else if(target!=='new') await baseVersion(client,{scope:'vehicle',target});
        const {rows}=await client.query(`SELECT p.id,r.photo_id AS released FROM editor_photos p
          LEFT JOIN released_editor_photos r ON r.photo_id=p.id WHERE p.owner_id=$1 AND p.target=$2 FOR UPDATE`,[owner,target]);
        if(rows.some(r=>r.id===id)) return {id,created:false};
        if(rows.filter(photo=>!photo.released).length>=90) throw new HttpError(400,'Hay demasiadas fotos pendientes en esta ficha.');
        await client.query(`INSERT INTO editor_photos(id,owner_id,target,storage_key,width,height)
          VALUES ($1,$2,$3,$4,$5,$6)`,[id,owner,target,uploaded.key,uploaded.width,uploaded.height]);
        return {id,created:true};
      });
      used=result.created;
      return {id};
    } finally {
      if(!used) await db.query('INSERT IGNORE INTO storage_garbage(storage_key) SELECT $1 FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM editor_photos WHERE storage_key=$1)',[uploaded.key]);
    }
  });
  app.get('/api/admin/draft-photos/:id',async(request,reply)=>{
    permit(request,'inventory:write');
    const {id}=z.object({id:z.uuid()}).parse(request.params);
    const {rows:[photo]}=await db.query('SELECT storage_key FROM editor_photos WHERE id=$1 AND owner_id=$2',[id,request.user!.id]);
    if(!photo) throw new HttpError(404,'Foto privada no encontrada.');
    return reply.type('image/webp').send(createReadStream(filePaths(directory,photo.storage_key)[1]));
  });
}

// Both preview and publication must read the exact revision saved by this account.
export async function readDraft(client:Transaction,owner:string,s:Slot,expected:number,base:number) {
  const keys=key(owner,s);
  const {rows:[row]}=await client.query('SELECT * FROM editor_drafts WHERE '+condition+' FOR UPDATE',keys);
  if(!row?.payload) throw new HttpError(409,'Este borrador ya se aplicó. Revisá la versión vigente.', 'REVISION_CONFLICT');
  requireRevision(row.revision,expected);
  requireRevision(row.base_revision,base);
  return parse(row.payload);
}

// A validation error rolls consumption back with the rest of the transaction.
export async function consumeDraft(client:Transaction,owner:string,s:Slot,expected:number,base:number) {
  const payload=await readDraft(client,owner,s,expected,base);
  await client.query('UPDATE editor_drafts SET payload=NULL,revision=revision+1,write_id=NULL WHERE '+condition,key(owner,s));
  return payload;
}

export async function applyGallery(client:Transaction,owner:string,id:string,target:string,draft:Record<string,unknown>) {
  const images=gallery.parse(draft.images);
  const removed=z.array(z.uuid()).max(30).parse(draft.removed);
  const ids=new Set(images.map(p=>p.id));
  const {rows:current}=await client.query('SELECT id,storage_key FROM photos WHERE vehicle_id=$1 FOR UPDATE',[id]);
  if (ids.size!==images.length || images.filter(p=>p.cover).length!==Math.min(images.length,1)
    || current.some(p=>!ids.has(p.id) && !removed.includes(p.id))) {
    throw new HttpError(409,'Revisá la portada y las fotos antes de publicar.');
  }
  await client.query('UPDATE photos SET cover=false WHERE vehicle_id=$1',[id]);
  for(const old of current) {
    if(ids.has(old.id)) continue;
    const linked=await client.query(`SELECT 1 FROM vehicle_configurators WHERE vehicle_id=$1 AND definition LIKE CONCAT('%',$2,'%')
      UNION ALL SELECT 1 FROM configurator_archive WHERE vehicle_id=$1 AND definition LIKE CONCAT('%',$2,'%')
      UNION ALL SELECT 1 FROM editor_drafts WHERE vehicle_id=$1 AND scope='configurator' AND payload LIKE CONCAT('%',$2,'%')`,[id,old.id]);
    if(linked.rowCount) throw new HttpError(409,'Esa foto sigue en uso en un configurador.');
    await client.query('DELETE FROM photos WHERE id=$1 AND vehicle_id=$2',[old.id,id]);
    await client.query('INSERT IGNORE INTO storage_garbage(storage_key) VALUES ($1)',[old.storage_key]);
  }
  for (const [position,item] of images.entries()) {
    const fields=[item.id,id,item.alt,item.real_unit,position,item.cover];
    if(current.some(row=>row.id===item.id)) {
      await client.query('UPDATE photos SET alt=$3,real_unit=$4,position=$5,cover=$6 WHERE id=$1 AND vehicle_id=$2',fields);
    } else {
      const inserted=await client.query(`INSERT INTO photos(id,vehicle_id,storage_key,alt,real_unit,position,cover,width,height)
        SELECT id,$2,storage_key,$3,$4,$5,$6,width,height FROM editor_photos WHERE id=$1 AND owner_id=$7 AND target=$8`,[...fields,owner,target]);
      if(!inserted.rowCount) throw new HttpError(409,'Falta subir una fotografía de esta ficha.');
      await client.query('DELETE FROM editor_photos WHERE id=$1 AND owner_id=$2',[item.id,owner]);
    }
  }
}
