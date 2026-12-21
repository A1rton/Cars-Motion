import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import sharp from 'sharp';
import { buildApp } from '../src/app.js';
import { bootstrap } from '../src/auth.js';
import { calculateQuote, parseConfigurator, publicDefinition } from '../src/configurator-model.js';
import { cleanStorage } from '../src/storage.js';
import { fixture, login } from './helpers.js';

const identity = {brand:'Marca de ensayo', model:'Modelo de prueba', version:'Edición local'};
const raw = {
  model:identity.model, version:identity.version, year:2023, market:'Argentina', currency:'USD', basePrice:10000.99, estimated:true,
  sources:[{id:'propia',title:'Prueba interna',market:'Argentina',consulted:'2026-12-17'}],
  stages:[{id:'color',kind:'colors',title:'Pintura',mode:'single',options:[
    {id:'serie',label:'Color original',description:'',price:0,standard:true,sources:['propia'],swatch:'#ffffff'},
    {id:'azul',label:'Azul',description:'',price:90.02,standard:false,sources:['propia'],swatch:'#002488'},
  ]},{id:'tapizado',kind:'interior',title:'Tapizado',mode:'single',representation:'descriptive',enabled:false,options:[
    {id:'cuero',label:'Cuero',description:'',price:0,standard:true,sources:['propia'],material:'Cuero',color:'Negro'},
  ]}],
};
const geometry = {width:1774,height:887,hubs:[
  {x:361,y:640,radius:144.5,face:115,ratio:.95,tilt:1},{x:1477,y:640,radius:144.5,face:115},
],headlight:{x:146,y:481}};
const profile = {
  src:'media/configurator/a200-profile.webp', sourceId:'propia', rights:'Ensayo local', label:'Prueba de calibración',geometry,
  rotation:true, duration:1.35, paintMask:'M100 500L200 530L203 580Z', outline:'M0 0H1774V887H0Z',
  staticMask:'M390 600Q410 615 390 630Z',focus:{x:50,y:45,scale:1.01},
};

test('el perfil admite geometría y máscaras acotadas, sin contenido ejecutable', () => {
  const parsed = parseConfigurator({...raw,visuals:{profile}});
  assert.deepEqual(parsed.visuals.profile,profile);
  assert.equal(publicDefinition(parsed).stages.length,1);
  assert.equal(calculateQuote(parsed,['azul']).total,10091.01);
  assert.throws(() => calculateQuote(parsed,['serie','cuero']));
  const invalid = [
    {src:'javascript:alert(1)'},{src:'/media/../test.webp'},{src:'media/image.svg'},{rights:''},
    {sourceId:'sin-fuente'}, {label:'<script>'}, {src:'https://example.test/car.webp'},
    {paintMask:'<svg/>'},{outline:'M0 1" onclick="alert(1)'},{staticMask:'M120 124L0Z'},
    {paintMask:'M0 0Z'.repeat(30000)},{ground:'url(data:)'},{duration:-2},
    {wheelFinishes:{serie:{brightness:1,tone:'url(x)'}}},{onclick:'alert(1)'},
    {geometry:{...geometry,hubs:[geometry.hubs[0]]}},
    {geometry:{...geometry,hubs:[geometry.hubs[0],{...geometry.hubs[1],face:200}]}},
    {geometry:{...geometry,headlight:{x:-1,y:0}}},{geometry:{...geometry,headlight:{x:2000,y:5}}},
    {geometry:{...geometry,hubs:[geometry.hubs[0],{...geometry.hubs[1],ratio:0}]}},
    {overhead:{src:profile.src,rights:profile.rights,sourceId:profile.sourceId}},
  ];
  for (const change of invalid) {
    assert.throws(() => parseConfigurator({...raw,visuals:{profile:{...profile,...change}}},true),JSON.stringify(change).slice(0,80));
  }
});

test('carga privada, borrador, previsualización, publicación, copia y bajas de una marca nueva',async () => {
  const context = await fixture();
  const {db,config} = context;
  let app = await buildApp(db,config);
  try {
    const password = randomBytes(24).toString('hex');
    await bootstrap(db,{name:'Prueba',email:'studio@example.test',password});
    const headers = await login(app,'studio@example.test',password);
    const create = async (year:number) => {
      const res = await app.inject({method:'POST',url:'/api/admin/vehicles',headers,
        payload:{identity,price:10000.99,currency:'USD',condition:'new',year,publication:'published'}});
      assert.equal(res.statusCode,200,res.body);
      return res.json().id as string;
    };
    const id = await create(2023), other = await create(2023), mismatch = await create(2024);
    const admin = (key:string) => '/api/admin/vehicles/'+key+'/configurator';
    const url = admin(id).replace('/admin/','/public/');
    const save = (revision:number,enabled:boolean,definition:unknown,key=id) =>
      app.inject({method:'PUT',url:admin(key),headers,payload:{revision,enabled,definition}});
    const upload = async (input:Buffer, status:number) => {
      const boundary = 'test-' + randomBytes(12).toString('hex');
      const payload = Buffer.concat([Buffer.from(`--${boundary}\r\nContent-Disposition: form-data; name="file"; filename="test.webp"\r\nContent-Type: image/webp\r\n\r\n`),
        input,Buffer.from(`\r\n--${boundary}--\r\n`)]);
      const res = await app.inject({method:'POST',url:admin(id)+'/photos',headers:{...headers,'content-type':'multipart/form-data; boundary='+boundary},payload});
      assert.equal(res.statusCode,status,res.body);
      return res.json();
    };
    assert.equal((await app.inject('/?cfg-preview=1')).headers['x-frame-options'],'SAMEORIGIN');
    assert.equal((await app.inject('/admin/?cfg-preview=1')).headers['x-frame-options'],'DENY');
    assert.equal((await app.inject('/')).headers['x-frame-options'],'DENY');
    for (const suffix of ['/photos','/preview','/copy']) {
      const res = await app.inject({method:'POST',url:admin(id)+suffix,headers:{...headers,'x-csrf-token':'invalid'}});
      assert.equal(res.statusCode,403);
    }
    await upload(Buffer.from('<svg onload="alert(1)"/>'),400);
    const bytes = await readFile(new URL('../../public/media/configurator/a200-profile.webp',import.meta.url));
    const uploaded = await upload(bytes,200);
    const hidden = await upload(bytes,200);
    assert.equal(uploaded.width,geometry.width);
    assert.equal(uploaded.height,geometry.height);
    assert.equal((await app.inject(uploaded.src)).statusCode,401);
    const decoded = await sharp((await app.inject({url:uploaded.src,headers})).rawPayload).metadata();
    assert.equal(decoded.hasAlpha,true);
    assert.deepEqual((await app.inject('/api/public/vehicles/'+id)).json().images,[]);
    assert.equal((await save(0,false,{...raw,sources:[],stages:[],visuals:{}})).statusCode,200);
    assert.equal((await save(1,true,{...raw,sources:[],stages:[],visuals:{}})).statusCode,400);
    const missing={...raw,visuals:{profile:{...profile,src:uploaded.src}}};
    assert.equal((await save(1,true,missing)).statusCode,400);
    const definition = {...raw,stages:structuredClone(raw.stages),visuals:{
      profile:{...profile,src:uploaded.src},
      interior:[{src:hidden.src,alt:'Foto de prueba',sourceId:'propia',rights:'Prueba',match:['cuero']}],
    }};
    const alternate=await upload(bytes,200);
    Object.assign(definition.stages[0].options[1],{image:{src:alternate.src,alt:'Ensayo',sourceId:'propia',rights:'Prueba'}});
    const wheelPreview = (src:string, representation:string, calibrated=true) => {
      const stage = {id:'llantas',kind:'wheels',title:'Llantas',mode:'single',options:[{
        id:'opcion',label:'Ensayo de llanta',description:'',price:0,standard:true,sources:['propia'],representation,
        image:{src,alt:'Prueba',sourceId:'propia',rights:'Prueba'},
      }]};
      const payload = {definition:{...definition,stages:[...definition.stages,stage],visuals:calibrated ? definition.visuals : {}}};
      return app.inject({method:'POST',headers,url:admin(id)+'/preview',payload});
    };
    const square = await upload(await readFile(new URL('../../public/media/configurator/ds4-performance-line-wheel.webp',import.meta.url)),200);
    assert.equal((await wheelPreview(uploaded.src,'visual')).statusCode,200);
    assert.equal((await wheelPreview(uploaded.src,'descriptive',false)).statusCode,400);
    assert.equal((await wheelPreview(square.src,'visual',false)).statusCode,400);
    assert.equal((await wheelPreview(square.src,'visual')).statusCode,200);
    const preview = await app.inject({method:'POST',headers,url:admin(id)+'/preview',payload:{definition}});
    assert.equal(preview.statusCode,200,preview.body);
    assert.equal(preview.json().definition.stages.length,1);
    assert.equal(preview.json().definition.visuals.interior,undefined);
    assert.equal((await app.inject(url)).statusCode,404);
    assert.equal((await save(0,true,definition,other)).statusCode,400);
    const result = await save(1,true,definition);
    assert.equal(result.statusCode,200,result.body);
    assert.deepEqual((await app.inject(url)).json().definition,preview.json().definition);
    assert.equal((await app.inject(uploaded.src)).statusCode,200);
    assert.equal((await app.inject(hidden.src)).statusCode,401);
    assert.equal((await save(1,false,definition)).statusCode,409);
    const templates = (await app.inject({url:admin(other),headers})).json().templates;
    assert.equal(templates[0].id,id);
    const copy = (key:string) => app.inject({method:'POST',url:admin(key)+'/copy',headers,payload:{id}});
    assert.equal((await copy(mismatch)).statusCode,400);
    const copied = await copy(other);
    assert.equal(copied.statusCode,200,copied.body);
    const clone = copied.json().definition;
    assert.notEqual(clone.visuals.exterior[0].src,uploaded.src);
    assert.equal((await app.inject(clone.visuals.exterior[0].src)).statusCode,401);
    assert.equal((await save(0,true,clone,other)).statusCode,200);
    assert.equal((await save(2,false,definition)).statusCode,200);
    assert.equal((await app.inject(uploaded.src)).statusCode,401);
    assert.equal((await app.inject(url)).statusCode,404);
    await app.close();
    app = await buildApp(db,config);
    const publicClone = admin(other).replace('/admin/','/public/');
    assert.deepEqual((await app.inject(publicClone)).json().definition.visuals.exterior[0],clone.visuals.exterior[0]);
    assert.equal((await app.inject(clone.visuals.exterior[0].src)).statusCode,200);
    const quote = await app.inject({method:'POST',url:publicClone+'/quote',headers,payload:{revision:1,selected:['azul']}});
    assert.equal(quote.json().total,10091.01);
    assert.equal((await app.inject({method:'DELETE',url:'/api/admin/vehicles/'+id,headers,payload:{revision:1}})).statusCode,200);
    assert.equal((await app.inject(uploaded.src)).statusCode,404);
    assert.equal((await app.inject(clone.visuals.exterior[0].src)).statusCode,200);
    assert.equal((await save(1,false,{...raw,visuals:{}},other)).statusCode,200);
    assert.equal((await app.inject(clone.visuals.exterior[0].src)).statusCode,401);
    await db.query('UPDATE configurator_photos SET unused_since=NOW()-INTERVAL 2 DAY WHERE unused_since IS NOT NULL');
    await cleanStorage(db,config.STORAGE_DIR);
    assert.equal((await app.inject(clone.visuals.exterior[0].src)).statusCode,404);
  } finally {
    await app.close();
    await context.close();
  }
});
