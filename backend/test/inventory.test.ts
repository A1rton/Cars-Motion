import test from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import sharp from 'sharp';
import { readdir } from 'node:fs/promises';
import { buildApp } from '../src/app.js';
import { bootstrap } from '../src/auth.js';
import { database } from '../src/db.js';
import { fixture, login } from './helpers.js';

test('inventario, fotos, precios, publicación, WhatsApp, concurrencia y persistencia', async () => {
  const context = await fixture();
  let app = await buildApp(context.db,context.config);
  const password = randomBytes(24).toString('hex');
  try {
    await bootstrap(context.db,{name:'Responsable',email:'owner@example.test',password});
    const headers = await login(app,'owner@example.test',password);
    async function send(method: 'POST' | 'PUT' | 'DELETE', url: string, payload: unknown, status = 200) {
      const response = await app.inject({method,url:'/api/admin/' + url,headers,payload:payload as object});
      assert.equal(response.statusCode,status,response.body);
      return response.json();
    }
    const detail = async () => (await app.inject({url:'/api/admin/vehicles/test-unit',headers})).json();
    assert.equal((await app.inject('/api/admin/dashboard')).statusCode,401);
    for (const path of ['/api/%61dmin/vehicles','/api/admin%2fvehicles','/api/admin/../admin/vehicles']) {
      assert.notEqual((await app.inject(path)).statusCode,200);
    }
    await send('POST','brands',{id:'test-brand',name:'Marca de prueba'});
    await send('POST','models',{id:'test-model',brand_id:'test-brand',name:'Modelo de prueba'});
    await send('POST','models',{id:'other-model',brand_id:'test-brand',name:'Otro modelo'});
    await send('POST','versions',{id:'test-version',model_id:'test-model',name:'Versión verificada'});
    await send('POST','branches',{id:'test-branch',name:'Sucursal de prueba',whatsapp:'+5491100000000'});
    let data = {id:'test-unit',internal_code:'TEST-001',model_id:'test-model',version_id:'test-version',condition:'used',year:2022,mileage:12000,price:21000,currency:'USD',immediate:true,branch_id:'test-branch',specifications:{engine:'Motor verificado',safety:[{label:'Airbags',value:'Información de prueba'}]},observations:'Observación privada'};
    await send('POST','vehicles',data);
    await send('POST','vehicles',{...data,id:'bad-unit',internal_code:'BAD',model_id:'other-model'},400);
    await send('POST','vehicles',{...data,id:'reserved-unit',internal_code:'BAD',availability:'reserved'},400);
    assert.equal((await app.inject('/api/public/vehicles')).json().total,0);
    let row = await detail();
    const {id,...updates} = data;
    await send('PUT','vehicles/' + id,{...updates,publication:'published',revision:row.revision});
    assert.deepEqual((await app.inject('/api/public/vehicles/' + id)).json().images, []);
    row = await detail();
    await send('PUT','vehicles/' + id,{...updates,publication:'draft',revision:row.revision});
    const buffer = await sharp({create:{width:160,height:100,channels:3,background:'#526458'}}).png().toBuffer();
    async function upload(real: boolean, body = buffer, type = 'image/png', status = 200) {
      row = await detail();
      const boundary = 'test-' + randomBytes(12).toString('hex');
      const payload = Buffer.concat([Buffer.from(`--${boundary}\r\nContent-Disposition: form-data; name="file"; filename="sample.png"\r\nContent-Type: ${type}\r\n\r\n`),body,Buffer.from(`\r\n--${boundary}--\r\n`)]);
      const response = await app.inject({method:'POST',url:`/api/admin/vehicles/${id}/photos?revision=${row.revision}&alt=Foto%20de%20prueba&real_unit=${real}`,headers:{...headers,'content-type':'multipart/form-data; boundary=' + boundary},payload});
      assert.equal(response.statusCode,status,response.body);
      return response.json();
    }
    await upload(false,Buffer.from('<svg onload="alert(1)"/>'),'image/png',400);
    const first = await upload(false);
    assert.equal((await app.inject(`/media/${first.id}/full`)).statusCode,401);
    row = await detail();
    await send('PUT','vehicles/' + id,{...updates,publication:'published',revision:row.revision},400);
    await send('PUT',`vehicles/${id}/photos`,{revision:row.revision,photos:row.images.map((photo: any) => ({id:photo.id,alt:photo.alt,real_unit:true,cover:true}))});
    row = await detail();
    await send('PUT','vehicles/' + id,{...updates,publication:'published',revision:row.revision});
    const publicRow = (await app.inject('/api/public/vehicles/' + id)).json();
    assert.equal(publicRow.price,21000);
    assert.equal(publicRow.internal_code,undefined);
    assert.equal(publicRow.observations,undefined);
    assert.equal(publicRow.revision,undefined);
    assert.equal(publicRow.images[0].real_unit,undefined);
    assert.ok(publicRow.actions.consult.startsWith('https://wa.me/5491100000000?text='));
    assert.ok(decodeURIComponent(publicRow.actions.consult).includes('12.000 km'));
    const full = await app.inject(`/media/${first.id}/full`);
    assert.equal(full.statusCode,200);
    assert.equal(full.headers['content-type'],'image/webp');
    assert.equal((await sharp(full.rawPayload).metadata()).format,'webp');
    row = await detail();
    const second = await upload(true);
    row = await detail();
    await send('PUT',`vehicles/${id}/photos`,{revision:row.revision,photos:[...row.images].reverse().map((photo: any) => ({id:photo.id,alt:'Texto actualizado',real_unit:true,cover:photo.id === second.id}))});
    row = await detail();
    assert.equal(row.images[0].id,second.id);
    await send('DELETE','photos/' + first.id,{revision:row.revision});
    assert.equal((await app.inject(`/media/${first.id}/full`)).statusCode,404);
    row = await detail();
    const stockUpdate = {...updates,price:22500,availability:'out_of_stock',publication:'published',revision:row.revision};
    const concurrent = await Promise.all([1,2].map(() => app.inject({method:'PUT',url:'/api/admin/vehicles/' + id,headers,payload:stockUpdate})));
    assert.deepEqual(concurrent.map(response => response.statusCode).sort(),[200,409]);
    const stock = (await app.inject('/api/public/vehicles/' + id)).json();
    assert.equal(stock.availability,'out_of_stock');
    assert.equal(stock.immediate,false);
    assert.equal(stock.price,22500);
    assert.equal((await app.inject('/api/public/vehicles?publication=draft')).json().total,1);
    assert.equal((await app.inject('/api/public/vehicles?sort=price_asc')).statusCode,400);
    assert.equal((await app.inject('/api/public/vehicles?priceMin=22000&currency=USD')).json().total,1);
    assert.equal((await app.inject('/api/public/vehicles?search=%27%20OR%201%3D1--')).json().total,0);
    const settings = (await app.inject({url:'/api/admin/contact',headers})).json();
    await send('PUT','contact',{...settings,business_name:'Concesionaria de prueba',whatsapp:'123'},400);
    await send('PUT','contact',{...settings,business_name:'Concesionaria de prueba',whatsapp:'+5491100000001'});
    assert.equal((await app.inject('/api/public/contact')).json().whatsapp,'+5491100000001');
    row = await detail();
    const duplicate = await send('POST','vehicles/' + id + '/duplicate',{revision:row.revision});
    const copied = (await app.inject({url:'/api/admin/vehicles/' + duplicate.id,headers})).json();
    assert.equal(copied.publication,'draft');
    assert.equal(copied.images.length,0);
    assert.equal(copied.mileage,null);
    await app.close();
    const reopened = database(context.config.DATABASE_URL);
    app = await buildApp(reopened,context.config);
    assert.equal((await app.inject('/api/public/vehicles/' + id)).json().price,22500);
    assert.equal((await app.inject(`/media/${second.id}/thumb`)).statusCode,200);
    assert.equal((await app.inject({url:'/api/admin/session',headers})).statusCode,200);
    assert.ok((await readdir(context.config.STORAGE_DIR)).length >= 2);
    row = await detail();
    await send('PUT','vehicles/' + id,{...updates,publication:'draft',revision:row.revision});
    assert.equal((await app.inject('/api/public/vehicles/' + id)).statusCode,404);
    assert.equal((await app.inject(`/media/${second.id}/thumb`)).statusCode,401);
    assert.ok((await app.inject({url:'/api/admin/audit',headers})).json().some((entry: any) => entry.action === 'vehicle.update'));
    await send('DELETE', 'vehicles/' + id, {revision:row.revision},409);
    row = await detail();
    await send('PUT','vehicles/' + id,{...updates,publication:'published',revision:row.revision});
    row = await detail();
    await send('DELETE', 'photos/' + second.id, {revision:row.revision});
    assert.deepEqual((await app.inject('/api/public/vehicles/' + id)).json().images, []);
    row = await detail();
    await send('DELETE', 'vehicles/' + id, {revision:row.revision});
    assert.equal((await app.inject({url:'/api/admin/vehicles/' + id,headers})).statusCode,404);
    assert.equal((await app.inject('/api/public/vehicles/' + id)).statusCode,404);
    assert.equal((await app.inject(`/media/${second.id}/thumb`)).statusCode,404);
    assert.ok((await app.inject({url:'/api/admin/audit',headers})).json().some((entry: any) => entry.action === 'vehicle.delete'));
    const newUnit = {condition:'new',identity:{brand:'Márque nueva',model:'Modelo nuevo',version:'Versión nueva'}};
    const [firstDraft, secondDraft] = await Promise.all([
      send('POST','vehicles',newUnit),
      send('POST','vehicles',{...newUnit,identity:{brand:'marque nueva',model:'MODELO NUEVO',version:'version nueva'}}),
    ]);
    assert.notEqual(firstDraft.id,secondDraft.id);
    const drafts = (await app.inject({url:'/api/admin/vehicles',headers})).json().items
      .filter((item: any) => [firstDraft.id,secondDraft.id].includes(item.id));
    assert.equal(drafts.length,2);
    assert.equal(drafts[0].model_id,drafts[1].model_id);
    assert.equal(drafts[0].version_id,drafts[1].version_id);
    assert.ok(drafts.every((item: any) => item.publication === 'draft'));
    await send('POST','vehicles',{...newUnit,identity:{brand:'Alta inválida',model:'Prueba'},price:100},400);
    assert.equal((await reopened.query('SELECT id FROM brands WHERE name=$1',['Alta inválida'])).rowCount,0);
    await app.close();
    await reopened.end();
  } finally { await app.close(); await context.close(); }
});
