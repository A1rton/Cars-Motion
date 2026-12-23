import assert from 'node:assert/strict';
import { randomUUID, randomBytes } from 'node:crypto';
import test from 'node:test';
import sharp from 'sharp';
import { buildApp } from '../src/app.js';
import { bootstrap } from '../src/auth.js';
import { fixture, login } from './helpers.js';

test('borradores privados, revisiones, consumo atómico y reintento de fotos', async () => {
  const context=await fixture();
  const {db,config}=context;
  const app=await buildApp(db,config);
  try {
    const password=randomBytes(24).toString('hex');
    const owner=await bootstrap(db,{name:'Equipo',email:'owner@example.test',password});
    const headers=await login(app,'owner@example.test',password);
    const draftPath='/api/admin/drafts/new/new';
    const send=async(method:'GET'|'PUT'|'POST',url:string,payload?:object,expected=200)=>{
      const response=await app.inject({method,url,headers,payload});
      assert.equal(response.statusCode,expected,response.body);
      return response.json();
    };
    const pic=await sharp({create:{width:12,height:8,channels:3,background:'#888'}}).png().toBuffer();
    const uploadId=randomUUID();
    const upload=async (url:string,extra:Record<string,string>={})=>{
      const boundary='cm-test-boundary';
      const payload=Buffer.concat([Buffer.from('--'+boundary+'\r\nContent-Disposition: form-data; name="file"; filename="photo.png"\r\nContent-Type: image/png\r\n\r\n'),pic,Buffer.from('\r\n--'+boundary+'--\r\n')]);
      const result=await app.inject({method:'POST',url,payload,headers:{...headers,...extra,'content-type':'multipart/form-data; boundary='+boundary}});
      assert.equal(result.statusCode,200,result.body);
      return result.json();
    };
    const url='/api/admin/draft-photos/new/'+uploadId;
    await upload(url);
    await upload(url);
    assert.equal((await db.query('SELECT id FROM editor_photos')).rowCount,1);
    assert.equal((await app.inject('/api/admin/draft-photos/'+uploadId)).statusCode,401);
    const payload={fields:{brand:'Marca',model:''},features:{interior:[{label:'Confort',value:''}]},
      images:[{id:uploadId,alt:'Foto',real_unit:false,cover:true}],removed:[]};
    const first={owner,base:0,revision:0,writeId:randomUUID(),payload};
    assert.equal((await send('PUT',draftPath,first)).revision,1);
    assert.equal((await send('PUT',draftPath,first)).revision,1);
    await send('PUT',draftPath,{...first,writeId:randomUUID()},409);
    assert.equal((await send('GET',draftPath)).payload.fields.model,'');
    assert.equal((await app.inject('/api/public/vehicles')).json().total,0);
    const unit={identity:{brand:'Marca',model:'Modelo',version:'Versión'},condition:'new',year:2023,price:1000,
      currency:'USD',publication:'published',draftRevision:1};
    const result=await send('POST','/api/admin/vehicles',unit);
    await send('POST','/api/admin/vehicles',unit,409);
    assert.equal((await db.query('SELECT id FROM vehicles')).rowCount,1);
    assert.equal((await app.inject('/api/public/vehicles/'+result.id)).json().images.length,1);
    assert.equal((await send('GET',draftPath)).payload,null);
    const configPhoto='/api/admin/vehicles/'+result.id+'/configurator/photos';
    const token={'x-draft-owner':owner,'x-draft-upload':randomUUID()};
    const a=await upload(configPhoto,token);
    const b=await upload(configPhoto,token);
    assert.equal(b.src,a.src);
    assert.equal((await db.query('SELECT id FROM configurator_photos')).rowCount,1);
    const path='/api/admin/drafts/configurator/'+result.id;
    const unresolved={stages:[{options:[{id:'x',label:'',price:null,image:{src:a.src}}]}],sources:[]};
    await send('PUT',path,{owner,revision:0,base:0,writeId:randomUUID(),payload:unresolved});
    assert.deepEqual((await send('GET',path)).payload,unresolved);
    assert.equal((await app.inject('/api/public/vehicles/'+result.id+'/configurator')).statusCode,404);
    await send('PUT',path,{owner:randomUUID(),revision:1,base:0,writeId:randomUUID(),payload:null},403);
  } finally {
    await app.close();
    await context.close();
  }
});
