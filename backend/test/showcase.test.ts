import assert from 'node:assert/strict';
import { randomUUID, randomBytes } from 'node:crypto';
import test from 'node:test';
import { buildApp } from '../src/app.js';
import { bootstrap } from '../src/auth.js';
import { fixture, login } from './helpers.js';
import { portableSeed, repo } from './portable-fixture.js';

test('Más vendidos respeta permisos, publicación, revisiones e independencia del inventario',async()=>{
  const {db,config,close}=await fixture();
  const app=await buildApp(db,config);
  try {
    const seed=await portableSeed(config.STORAGE_DIR);
    await seed(db,repo,config.STORAGE_DIR);
    const password=randomBytes(24).toString('hex');
    const owner=await bootstrap(db,{name:'Edición',email:'editor@example.test',password});
    const headers=await login(app,'editor@example.test',password);
    const colleague=randomUUID();
    await db.query(`INSERT INTO administrators(id,name,email,password_hash,role_id)
      SELECT $1,'Equipo','equipo@example.test',password_hash,'seller' FROM administrators WHERE id=$2`,[colleague,owner]);
    const other=await login(app,'equipo@example.test',password);
    const path='/api/admin/showcase';
    const draft='/api/admin/drafts/showcase/@showcase';
    const publicAds=async()=>(await app.inject('/api/public/vehicles?view=catalog&facets=true&limit=1')).json().showcase;
    const send=async(method:'GET'|'PUT'|'POST',url:string,payload?:object,expected=200,auth=headers)=>{
      const r=await app.inject({method,url,headers:auth,payload});
      assert.equal(r.statusCode,expected,r.body);
      return r.json();
    };
    await send('GET',path,undefined,403,other);
    await send('GET',draft,undefined,403,other);
    await db.query("UPDATE administrators SET role_id='admin' WHERE id=$1",[colleague]);
    const start=await publicAds();
    assert.equal(start.length,3);
    assert.equal(start[2].power,'');
    assert.equal(start[2].configuratorUrl,null);
    const {revision:base,applied}=await send('GET',path);
    const save=async(images:unknown[],revision=0,who=owner,auth=headers)=>send('PUT',draft,
      {base,revision,owner:who,writeId:randomUUID(),payload:{images}},200,auth);
    const [first,second,third]=applied.images;
    const images=[{...second,power:'Prueba',description:'Solo en este anuncio'},first,third];
    await save(images);
    assert.equal((await send('GET',draft,undefined,200,other)).payload,null);
    await save([first],0,colleague,other);
    await send('POST',path+'/preview',{owner,base,revision:1},403,other);
    const command={owner,base,revision:1};
    const preview=await send('POST',path+'/preview',command);
    assert.equal(preview.slides[0].power,'Prueba');
    assert.deepEqual(await publicAds(),start);
    await db.query("UPDATE vehicles SET publication='draft' WHERE id=$1",[second.vehicleId]);
    assert.equal((await send('GET',path)).vehicles.some((v:any)=>v.id===second.vehicleId),false);
    assert.equal((await publicAds()).length,2);
    assert.equal((await app.inject(start[1].photo.src)).statusCode,404);
    await send('POST',path+'/publish',command,409);
    assert.ok((await send('GET',draft)).payload);
    await db.query("UPDATE vehicles SET publication='published' WHERE id=$1",[second.vehicleId]);
    const catalogPhoto=(await db.query('SELECT id FROM photos WHERE vehicle_id=$1',[first.vehicleId])).rows[0].id;
    await save([{...first,id:catalogPhoto}],1);
    await send('POST',path+'/publish',{...command,revision:2},400);
    await save([first,first],2);
    await send('POST',path+'/publish',{...command,revision:3},400);
    assert.deepEqual(await publicAds(),start);
    await save(images,3);
    await send('POST',path+'/publish',{...command,revision:4});
    await send('POST',path+'/publish',{owner:colleague,base,revision:1},409,other);
    await send('POST',path+'/publish',{...command,revision:4},409);
    const published=await publicAds();
    assert.equal(published[0].power,'Prueba');
    assert.equal(published[0].id,second.vehicleId);
    assert.equal(published[1].photo.src,start[0].photo.src);
    assert.equal((await app.inject('/api/public/vehicles/'+second.vehicleId)).json().power,492);
    await db.query("UPDATE models SET name='Modelo actualizado' WHERE id=(SELECT model_id FROM vehicles WHERE id=$1)",[second.vehicleId]);
    const updated=await publicAds();
    assert.equal(updated[0].name,'Modelo actualizado');
    assert.equal(updated[0].configuratorUrl,null);
    assert.equal(updated[0].power,'Prueba');
    await send('PUT',draft,{owner,base:base+1,revision:5,writeId:randomUUID(),payload:{images:[]}});
    await send('POST',path+'/publish',{owner,base:base+1,revision:6});
    await seed(db,repo,config.STORAGE_DIR);
    assert.deepEqual(await publicAds(),[]);
    assert.equal((await app.inject('/api/public/vehicles')).json().total,11);
  } finally {
    await app.close();
    await close();
  }
});
