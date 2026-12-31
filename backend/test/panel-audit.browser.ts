import assert from 'node:assert/strict';
import test, {before,after,afterEach} from 'node:test';
import {randomBytes,randomUUID} from 'node:crypto';
import {resolve} from 'node:path';
import {mkdir} from 'node:fs/promises';
import sharp from 'sharp';
import {chromium,type Browser,type Page} from 'playwright';
import {bootstrap} from '../src/auth.js';
import {buildApp} from '../src/app.js';
import {fixture} from './helpers.js';
import {cleanStorage} from '../src/storage.js';

let rig:Awaited<ReturnType<typeof fixture>>, app:Awaited<ReturnType<typeof buildApp>>, browser:Browser;
const origin='http://127.0.0.1:49640', email='equipo@example.test', password=randomBytes(20).toString('hex');
const evidence=resolve(process.env.ARTIFACTS_DIR || '../.work/admin-captures');
before(async()=>{
  rig=await fixture();
  Object.assign(rig.config,{APP_ORIGIN:origin,PUBLIC_SITE_URL:origin,ADMIN_DIST:resolve('../admin/dist'),PUBLIC_DIST:resolve('../dist')});
  await bootstrap(rig.db,{name:'Equipo de ensayo',email,password});
  app=await buildApp(rig.db,rig.config);
  await app.listen({host:'127.0.0.1',port:49640});
  browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL});
  await mkdir(evidence,{recursive:true});
});
after(async()=>{await browser?.close();await app?.close();await rig?.close();});
afterEach(async t=>{
  for(const ctx of browser?.contexts()??[]) {
    if(!t.passed) for(const page of ctx.pages()) console.error(page.url(),(await page.locator('body').innerText()).slice(-1800));
    await ctx.close();
  }
});
async function session(width=390) {
  const p=await browser.newPage({viewport:{width,height:844},hasTouch:width<900,reducedMotion:'reduce'});
  const result=await p.request.post(origin+'/api/auth/login',{headers:{origin},data:{email,password}});
  assert.equal(result.status(),200);
  p.setDefaultTimeout(25000);
  p.on('pageerror',error=>console.error('Error de página:',error.message));
  p.on('dialog',dialog=>dialog.accept());
  return p;
}
function api(p:Page) {
  return async(path:string,method='GET',data?:object)=>{
    const cookies=await p.context().cookies();
    const res=await p.request.fetch(origin+'/api/'+path,{method,data,headers:{origin,'x-csrf-token':cookies.find(c=>c.name==='cm_csrf')?.value??''}});
    assert.ok(res.ok(),method+' '+path+' '+res.status()+' '+(res.ok()?'':await res.text()));
    return res.json();
  };
}
const button=(p:Page,name:string)=>p.getByRole('button',{name,exact:true});
const units='admin/vehicles/';
async function unit(p:Page,model:string) {
  const {id}=await api(p)('admin/vehicles','POST',{identity:{brand:'Prueba',model,version:'Touring'},condition:'new',year:2023,price:50000,currency:'USD',publication:'published'});
  await p.goto(origin+'/admin/#vehicles/'+id);
  await p.locator('#vehicle-form').waitFor();
  return String(id);
}
const saved=(p:Page)=>p.locator('.draft-status span').filter({hasText:/^Cambios guardados$/}).waitFor();
const price=(p:Page)=>p.locator('#vehicle-form [name=price]');
const htmlError={status:502,contentType:'text/html',body:'<h1>Bad gateway</h1>'};
const sourcePhoto=resolve('../public/media/catalog/studio/bmw-x2-800.webp');

test('01, 03, 10, 12 · publicación confirmada, desconexión, descarte fallido y comparación',async()=>{
  const p=await session(), id=await unit(p,'Recuperación'), read=api(p);
  const endpoint=origin+'/api/'+units+id, drafts='**/api/admin/drafts/vehicle/'+id;
  let writes=0,blockRead=false;
  await p.route(endpoint,async route=>{
    if(route.request().method()==='PUT'){writes++;blockRead=true;}
    else if(blockRead){blockRead=false;return route.fulfill(htmlError);}
    return route.continue();
  });
  await price(p).fill('61000');await button(p,'Publicar cambios').click();
  await p.getByText('Publicado. Falta actualizar la ficha.').waitFor();
  assert.equal(await price(p).count(),0);assert.equal(Number((await read(units+id)).price),61000);
  await p.screenshot({path:resolve(evidence,'publicado-recarga.png')});
  await button(p,'Volver a cargar').click();assert.equal(Number(await price(p).inputValue()),61000);assert.equal(writes,1);
  await p.unroute(endpoint);
  let failures=0;
  await p.route(drafts,route=>route.request().method()==='PUT'?(failures++,route.fulfill(htmlError)):route.continue());
  await price(p).fill('52000');await button(p,'Reintentar').waitFor();
  await p.reload();await button(p,'Reintentar').waitFor();
  assert.ok(failures>=2);assert.equal(await price(p).inputValue(),'52000');
  await p.unroute(drafts);await button(p,'Reintentar').click();await saved(p);
  await price(p).fill('57000');await saved(p);await p.reload();await saved(p);
  assert.equal(await price(p).inputValue(),'57000');assert.ok(!await button(p,'Revisar versión actual').isVisible());
  await p.route(drafts,route=>route.request().method()==='PUT' && route.request().postDataJSON().payload===null?route.fulfill(htmlError):route.continue());
  await price(p).fill('58000');await button(p,'Descartar borrador').click();await button(p,'Reintentar descarte').waitFor();
  await button(p,'Conservar edición').click();await saved(p);
  assert.equal((await read('admin/drafts/vehicle/'+id)).payload.fields.price,'58000');
  await p.unroute(drafts);
  await p.route(endpoint,async route=>{
    if(route.request().method()==='PUT'){
      const row=await read(units+id);
      await read(units+id,'PUT',{identity:{brand:'Prueba',model:'Recuperación',version:'Touring'},condition:'new',year:2023,price:59000,currency:'USD',revision:row.revision});
    }
    return route.continue();
  });
  await button(p,'Publicar cambios').click();await button(p,'Revisar versión actual').click();
  const dialog=p.getByRole('dialog',{name:'Comparar ediciones'});
  await dialog.getByText('Mi edición: 58.000').waitFor();await dialog.getByText('Vigente: 59.000').waitFor();
  await dialog.screenshot({path:resolve(evidence,'comparar-ediciones.png')});
  await button(p,'Volver a mi copia').click();assert.equal(await price(p).inputValue(),'58000');await p.close();
});

test('04, 06, 07, 18, 19, 20 · retiro independiente, odómetro, sucursal, portada y copia recuperable',async()=>{
  const p=await session(1366), read=api(p);
  for(const branch of ['norte','sur'])await read('admin/branches','POST',{id:branch,name:branch,active:true,whatsapp:branch==='sur'?'+5491100000002':'+5491100000001'});
  const id=await unit(p,'Inventario'), form=p.locator('#vehicle-form');
  const field=(name:string)=>form.locator('[name='+name+']');
  await field('condition').selectOption('used');await field('mileage').fill('42000');await field('condition').selectOption('new');
  assert.ok(await field('mileage').isDisabled());await field('condition').selectOption('used');assert.equal(await field('mileage').inputValue(),'42000');
  await field('condition').selectOption('new');await field('branch_id').selectOption('sur');
  await field('brand').fill('Otra marca');await p.locator('#confirm-identity').waitFor();
  assert.ok(!await field('model').evaluate((n:HTMLInputElement)=>n.checkValidity()));await field('brand').fill('Prueba');
  await Promise.all([p.waitForResponse(r=>r.request().method()==='PUT' && r.url().endsWith('/vehicles/'+id)),button(p,'Publicar cambios').click()]);
  const row=await read(units+id);assert.equal(row.branch_id,'sur');assert.equal(Number(row.mileage),0);
  assert.match((await read('public/vehicles/'+id)).actions.consult,/5491100000002/);
  await p.locator('#files').setInputFiles([sourcePhoto,sourcePhoto]);await p.locator('.photo-card').nth(1).waitFor();await saved(p);
  await button(p,'Mover al inicio y usar de portada').click();assert.ok(await p.locator('.photo-card summary:focus').count());
  await price(p).fill('43000');await saved(p);await button(p,'Quitar del catálogo').click();await button(p,'Publicar vehículo').waitFor();
  const archived=await read(units+id);assert.equal(Number(archived.price),50000);assert.equal(archived.images.length,0);
  assert.equal((await p.request.get(origin+'/api/public/vehicles/'+id)).status(),404);
  assert.equal(await price(p).inputValue(),'43000');assert.equal(await p.locator('.photo-card').count(),2);
  await p.getByText('Más acciones',{exact:true}).click();
  const receipts:string[]=[];
  await p.route('**/vehicles/'+id+'/duplicate',async route=>{
    receipts.push(route.request().postDataJSON().operationId);
    if(receipts.length===1){assert.ok((await route.fetch()).ok());await route.abort();}
    else await route.continue();
  });
  await button(p,'Duplicar como borrador').click();await p.locator('#notification').filter({hasText:/conectar/}).waitFor();
  await button(p,'Duplicar como borrador').click();await p.waitForURL(url=>!url.hash.endsWith(id));
  assert.equal(receipts.length,2);assert.equal(receipts[0],receipts[1]);assert.equal(Number(await price(p).inputValue()),50000);
  assert.equal(Number((await rig.db.query("SELECT COUNT(*) AS n FROM audit_log WHERE action='vehicle.duplicate'")).rows[0].n),1);
  await p.close();
});

test('11, 13, 14 · permisos concurrentes, contraseña literal, respuestas HTML y respuesta vacía',async()=>{
  const p=await session(1366), other=await session(), role=(tab:Page,id:string)=>tab.locator('form[data-role='+id+']');
  await p.route('**/api/admin/session',r=>r.fulfill(htmlError),{times:1});
  await p.goto(origin+'/admin/#users');await p.getByRole('heading',{name:'No se pudo abrir el panel'}).waitFor();
  await button(p,'Volver a intentar').click();await role(p,'seller').waitFor();
  await Promise.all([p.goto(origin+'/admin/#users'),other.goto(origin+'/admin/#users')]);
  const audit=role(p,'seller').locator('[value="audit:read"]'), contact=role(other,'seller').locator('[value="contact:write"]');
  await role(other,'admin').locator('[value="audit:read"]').uncheck();
  await button(p,'Agregar empleado').click();
  const dialog=p.getByRole('dialog'), literal='  '+randomBytes(10).toString('hex')+'  ';
  await dialog.getByLabel('Nombre',{exact:true}).fill('Ventas');
  await dialog.getByLabel('Correo electrónico',{exact:true}).fill('ventas@example.test');
  await dialog.getByLabel('Contraseña inicial').fill(literal);
  await dialog.getByRole('button',{name:'Guardar cambios'}).click();await dialog.waitFor({state:'hidden'});
  const employee=await browser.newContext(), login=await employee.request.post(origin+'/api/auth/login',{headers:{origin},data:{email:'ventas@example.test',password:literal}});
  assert.equal(login.status(),200);
  const save=(tab:Page)=>role(tab,'seller').getByRole('button',{name:'Guardar permisos'}).click();
  await save(p);await p.getByText('Los permisos ya estaban guardados.').waitFor();
  assert.equal((await employee.request.get(origin+'/api/admin/session')).status(),200);
  await audit.check();await save(p);await p.getByText('Permisos actualizados.').waitFor();
  assert.equal((await employee.request.get(origin+'/api/admin/session')).status(),401);
  await contact.check();await save(other);await role(other,'seller').getByText(/El rol cambió en otra sesión/).waitFor();
  assert.ok(!(await role(other,'admin').locator('[value="audit:read"]').isChecked()));
  await other.screenshot({path:resolve(evidence,'permisos-concurrentes.png')});
  await p.goto(origin+'/admin/#contact');
  await p.route('**/api/admin/contact',r=>r.request().method()==='PUT'?r.fulfill({status:204,body:''}):r.continue());
  await button(p,'Guardar número').first().click();await p.getByText('Número de WhatsApp actualizado.').waitFor();
  await p.route('**/api/admin/vehicles?**',r=>r.fulfill({status:401,contentType:'text/html',body:'<p>Unauthorized</p>'}));
  await p.goto(origin+'/admin/#vehicles');await p.getByRole('heading',{name:'Bienvenido de nuevo'}).waitFor();
  await employee.close();await other.close();await p.close();
});

test('17 · galería de celular, archivo inválido, interrupción de una foto y descarte de tres lotes',async()=>{
  const p=await session(), id=await unit(p,'Fotografías'), read=api(p);
  const photo=await sharp(sourcePhoto).resize(120).webp().toBuffer();
  const good=(i:number)=>({name:'auto-'+i+'.webp',mimeType:'image/webp',buffer:photo});
  const large={name:'celular.webp',mimeType:'image/webp',buffer:await sharp({create:{width:6000,height:4100,channels:3,background:'#ddd'}}).webp().toBuffer()};
  const invalid={name:'sin-foto.png',mimeType:'image/png',buffer:Buffer.from('archivo de ensayo')};
  const failed=new Set<string>();
  const route='**/api/admin/draft-photos/'+id+'/*';
  await p.route(route,r=>{
    if(!failed.size || failed.has(r.request().url())) {failed.add(r.request().url());return r.fulfill(htmlError);}
    return r.continue();
  });
  await p.locator('#files').setInputFiles([good(1),invalid,large,good(2)]);
  await p.locator('#photo-progress').filter({hasText:/celular.webp.*24 megapíxeles/}).waitFor();
  await button(p,'Reintentar').waitFor();await price(p).fill('42000');
  await button(p,'Reintentar').waitFor();assert.equal((await read('admin/drafts/vehicle/'+id)).payload.fields.price,'42000');
  assert.equal((await rig.db.query('SELECT id FROM editor_photos WHERE target=$1',[id])).rowCount,1);
  await p.locator('#photo-progress').scrollIntoViewIfNeeded();
  await p.screenshot({path:resolve(evidence,'fotos-por-archivo.png')});
  await p.unroute(route);await button(p,'Reintentar').click();await saved(p);
  for(let batch=0;batch<3;batch++){
    const count=batch===0?28:30;
    await p.locator('#files').setInputFiles(Array.from({length:count},(_,i)=>good(i+3)));
    await p.waitForFunction(()=>document.querySelectorAll('#gallery img').length===30);
    await p.locator('.draft-status span').filter({hasText:/^Cambios guardados$/}).waitFor({timeout:120000});
    assert.equal((await rig.db.query('SELECT id FROM editor_photos WHERE target=$1 AND id NOT IN (SELECT photo_id FROM released_editor_photos)',[id])).rowCount,30);
    await button(p,'Descartar borrador').click();await p.waitForFunction(()=>document.querySelector('#files') && !document.querySelector('#gallery img'));
  }
  await p.locator('#files').setInputFiles(good(1));await p.locator('#gallery img').waitFor();await saved(p);
  assert.equal((await rig.db.query('SELECT id FROM editor_photos WHERE target=$1 AND id NOT IN (SELECT photo_id FROM released_editor_photos)',[id])).rowCount,1);
  const localCount=await p.evaluate(()=>new Promise<number>((done,reject)=>{
    const db=indexedDB.open('carsmotion-editor');db.onsuccess=()=>{const q=db.result.transaction('files').objectStore('files').count();q.onsuccess=()=>{done(q.result);db.result.close();};};db.onerror=()=>reject(db.error);
  }));
  assert.equal(localCount,0);
  await rig.db.query('UPDATE editor_photos SET uploaded_at=NOW()-INTERVAL 25 HOUR WHERE target=$1',[id]);
  await cleanStorage(rig.db,rig.config.STORAGE_DIR);
  assert.equal((await rig.db.query('SELECT id FROM editor_photos WHERE target=$1',[id])).rowCount,1);
  await p.close();
});

test('01, 02, 05, 08, 09, 10, 15, 16 · configurador, monedas, opciones, visibilidad y recuperación',async()=>{
  const p=await session(768), read=api(p), id=await unit(p,'Configuración');
  const endpoint=units+id, configPath=endpoint+'/configurator', applied='**/api/'+configPath;
  await p.locator('#files').setInputFiles(sourcePhoto);await p.locator('.photo-card').waitFor();await saved(p);
  await Promise.all([p.waitForResponse(r=>r.url()===origin+'/api/'+endpoint && r.request().method()==='GET'),button(p,'Publicar cambios').click()]);
  await p.locator('#open-configurator').click();await p.locator('.config-editor').waitFor();
  const choices=p.locator('.category-picker select');
  const add=async(kind:string)=>{await choices.selectOption(kind);await button(p,'Agregar categoría').click();};
  await add('colors');await button(p,'Agregar opción').click();
  await p.locator('[data-key=label]:visible').fill('Negro');
  await button(p,'Vista previa').click();await p.locator('.form-error').filter({hasText:/confirmá la muestra/}).waitFor();
  assert.ok(await p.locator('[data-key=swatch]:focus').count());
  await button(p,'Confirmar muestra').click();assert.equal(await p.locator('[data-key=swatch]').inputValue(),'#000000');
  await add('colors');assert.equal(await p.locator('[data-key=title]').count(),1);
  await add('equipment');
  await button(p,'Agregar opción').click();
  await p.locator('[data-key=label]:visible').fill('Audio');await p.locator('[data-key=price]:visible').fill('750');
  await saved(p);
  const updateCurrency=async(currency:string,base:number)=>{
    const row=await read(endpoint);
    await read(endpoint,'PUT',{identity:{brand:'Prueba',model:'Configuración',version:'Touring'},year:2023,condition:'new',price:base,currency,revision:row.revision});
    await p.reload();await p.locator('.config-editor').waitFor();
  };
  await updateCurrency('ARS',90000000);
  await button(p,'Publicar configurador').click();await p.locator('.form-error').filter({hasText:/Confirmá el adicional/}).waitFor();
  await p.locator('.config-currency-review input').fill('725000');await saved(p);
  await p.locator('.config-currency-review').screenshot({path:resolve(evidence,'revision-moneda.png')});
  let put=0,failGet=false;
  await p.route(applied,route=>{
    if(route.request().method()==='PUT'){put++;failGet=true;}
    else if(failGet){failGet=false;return route.fulfill(htmlError);}
    return route.continue();
  });
  await button(p,'Publicar configurador').click();await p.getByText('Publicado. Falta actualizar el configurador.').waitFor();
  assert.equal(await p.locator('.config-editor').count(),0);await button(p,'Volver a cargar').click();
  await p.getByText('Visible en el catálogo',{exact:true}).waitFor();assert.equal(put,1);await p.unroute(applied);
  const quote=async(currency:string,amount:number,total:number)=>{
    const live=await read('public/vehicles/'+id+'/configurator'), selected=live.definition.stages.flatMap((s:any)=>s.options.map((o:any)=>o.id));
    const bill=await read('public/vehicles/'+id+'/configurator/quote','POST',{revision:live.revision,selected});
    assert.equal(bill.currency,currency);assert.equal(bill.extras,amount);assert.equal(bill.total,total);
    assert.match(new URL(bill.whatsappUrl).searchParams.get('text')!,new RegExp(currency));
  };
  await rig.db.query("UPDATE contact_settings SET whatsapp='+5491100000008'");
  await quote('ARS',725000,90725000);
  const visitor=await browser.newContext();
  const publicPath=origin+'/api/public/vehicles/'+id+'/configurator';
  assert.equal((await visitor.request.get(publicPath)).status(),200);
  const copy=await read('admin/vehicles','POST',{identity:{brand:'Prueba',model:'Configuración',version:'Touring'},year:2023,condition:'new',price:48000,currency:'USD'});
  assert.ok(!(await read(units+copy.id+'/configurator')).templates?.some((t:any)=>t.id===id));
  await updateCurrency('USD',60000);
  assert.equal((await p.request.get(origin+'/api/public/vehicles/'+id+'/configurator')).status(),404);
  await button(p,'Publicar cambios').click();await p.locator('.form-error').filter({hasText:/Confirmá el adicional/}).waitFor();
  await p.locator('.config-currency-review input').fill('800');
  await button(p,'Publicar cambios').click();await p.getByText('Visible en el catálogo',{exact:true}).waitFor();await quote('USD',800,60800);
  await add('interior');await button(p,'Agregar opción').click();
  await p.locator('[data-key=enabled]:visible').uncheck();await saved(p);
  await button(p,'Pasar a borrador').click();await button(p,'Publicar configurador').waitFor();
  assert.equal((await p.request.get(origin+'/api/public/vehicles/'+id+'/configurator')).status(),404);
  assert.ok((await read('admin/drafts/configurator/'+id)).payload.stages.some((s:any)=>s.kind==='interior' && !s.enabled && !s.options[0].label));
  for(const stage of await p.locator('.category-picker').locator('..').locator(':scope > .config-list > details').all()) {
    if(!await stage.evaluate(el=>(el as HTMLDetailsElement).open)) await stage.locator(':scope > summary').click();
    await stage.locator('[data-key=enabled]').uncheck();
  }
  await button(p,'Publicar configurador').click();await p.getByText('Agregá una alternativa disponible para mostrar Configurar.',{exact:true}).waitFor();
  assert.equal((await read('public/vehicles/'+id)).configuratorUrl,null);
  await p.screenshot({path:resolve(evidence,'sin-alternativas.png')});
  assert.deepEqual((await read('public/vehicles/'+id+'/configurator')).definition.stages,[]);
  await p.getByText('Volver al vehículo',{exact:true}).click();
  await price(p).fill('61000');await saved(p);
  await p.locator('#open-configurator').click();
  await p.getByText(/La ficha tiene cambios privados/).waitFor();
  assert.equal((await (await visitor.request.get(publicPath)).json()).definition.basePrice,60000);
  await read(endpoint+'/withdraw','POST',{revision:(await read(endpoint)).revision});
  assert.equal((await visitor.request.get(publicPath)).status(),404);
  assert.equal((await read(configPath)).visibility,'Agregá una alternativa disponible para mostrar Configurar.');
  await visitor.close();
  await p.close();
});

test('15 y 16 · serie, adicional, modalidad y límites del editor',async()=>{
  const p=await session(),read=api(p),id=await unit(p,'Límites');
  const owner=(await read('admin/session')).id;
  // Start just below both limits, as when reopening a large private configuration.
  const option=(i:number)=>({id:'opcion-'+i,label:'Alternativa '+i,standard:i===0,available:true,price:i,description:'',sources:[]});
  const stages=Array.from({length:19},(_,i)=>({
    id:'categoria-'+i,kind:'equipment',title:'Equipo '+i,mode:'single',enabled:true,options:i===0?Array.from({length:49},(_,j)=>option(j)):[]
  }));
  await read('admin/drafts/configurator/'+id,'PUT',{owner,revision:0,base:0,writeId:randomUUID(),
    payload:{model:'Límites',version:'Touring',year:2023,market:'Local',currency:'USD',sources:[],stages,visuals:{}}});
  await p.locator('#open-configurator').click();
  const first=p.locator('[data-item="categoria-0"]'), opt=(i:number)=>first.locator('[data-item="opcion-'+i+'"]');
  await first.locator(':scope > summary').click();await opt(1).locator('summary').first().click();
  await opt(1).getByLabel('De serie',{exact:true}).check();
  assert.match(await opt(0).locator('summary').first().innerText(),/Precio pendiente/);
  assert.match(await opt(1).locator('summary').first().innerText(),/De serie/);
  const mode=first.locator('[data-key=mode]');
  await mode.selectOption('multiple');await opt(0).locator('summary').first().click();await opt(0).getByLabel('De serie',{exact:true}).check();
  await mode.selectOption('single');assert.equal(await mode.inputValue(),'multiple');
  await button(p,'Agregar opción').click();assert.ok(await button(p,'Agregar opción').isDisabled());
  await p.locator('.category-picker select').selectOption('equipment');await button(p,'Agregar categoría').click();
  assert.ok(await button(p,'Agregar categoría').isDisabled());await saved(p);
  const latest=await read('admin/drafts/configurator/'+id);
  assert.equal(latest.payload.stages.length,20);assert.equal(latest.payload.stages[0].options.length,50);await p.close();
});
