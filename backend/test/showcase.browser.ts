import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { chromium, type Page } from 'playwright';
import { buildApp } from '../src/app.js';
import { bootstrap } from '../src/auth.js';
import { fixture } from './helpers.js';
import { portableSeed, repo } from './portable-fixture.js';

const {db,config,close}=await fixture();
const port=49652,origin='http://127.0.0.1:'+port;
Object.assign(config,{PORT:port,APP_ORIGIN:origin,PUBLIC_SITE_URL:origin,ADMIN_DIST:resolve('../admin/dist'),PUBLIC_DIST:resolve('../dist')});
const capture=resolve(process.env.ARTIFACTS_DIR || '../.work/admin-captures','showcase');
await mkdir(capture,{recursive:true});
const seed=await portableSeed(config.STORAGE_DIR);
await seed(db,repo,config.STORAGE_DIR);
const email='editor@example.test', password=randomBytes(24).toString('hex');
// A real, optional extra must be linked in the preview and in the published ad.
const unit = (await db.query("SELECT definition FROM vehicle_configurators WHERE vehicle_id='bmw-x2'")).rows[0];
const definition = JSON.parse(unit.definition);
definition.sources = [{id:'ensayo',market:'Local',title:'Prueba',consulted:'2026-12-30'}];
definition.stages = [{id:'equipo',title:'Equipo',kind:'equipment',mode:'multiple',options:[
  {id:'extra',label:'Adicional de ensayo',description:'',price:100,standard:false,sources:['ensayo']}
]}];
await db.query("UPDATE vehicle_configurators SET definition=$1 WHERE vehicle_id='bmw-x2'", [JSON.stringify(definition)]);
await bootstrap(db,{name:'Prueba',email,password});
const app=await buildApp(db,config);
await app.listen({host:'127.0.0.1',port});
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL});
const errors:string[]=[];
const page=await browser.newPage({viewport:{width:1366,height:1000}});
const visitor=await browser.newPage({viewport:{width:1440,height:900}});
for(const tab of [page,visitor]) {
  tab.setDefaultTimeout(9000);
  tab.on('pageerror',e=>errors.push(e.message));
  tab.on('dialog',dialog=>dialog.accept());
}
const button=(name:string)=>page.getByRole('button',{name,exact:true});
const saved=()=>page.getByText('Cambios guardados',{exact:true}).waitFor();
const publicAds=async()=>(await app.inject('/api/public/vehicles?view=catalog&facets=true')).json().showcase;
const listing=async()=>(await app.inject('/api/public/vehicles/bmw-x2')).json();
const shoot=async(tab:Page,name:string)=>{
  await tab.evaluate(()=>document.fonts.ready);
  assert.equal(await tab.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,name);
  await tab.screenshot({path:resolve(capture,name+'.png'),fullPage:name==='editor-movil'});
};
async function settled(model:string) {
  await visitor.waitForFunction(model=>{
    const pics=document.querySelectorAll<HTMLImageElement>('.cm-slide[data-visible=true] img');
    return document.querySelector('.cm-ad[aria-hidden=false] h2')?.textContent?.startsWith(model)
      && pics.length===1 && pics[0].naturalWidth>0 && !pics[0].parentElement?.style.transform;
  },model);
}
try {
  const before=await publicAds(), vehicle=await listing();
  assert.deepEqual(before.map((s:any)=>s.id),['porsche-911','mercedes-a200-progressive','ford-mustang']);
  await visitor.goto(origin+'/#autos');
  const hero=visitor.locator('.cm-hero');
  await hero.waitFor();
  await settled('911');
  assert.equal(await hero.locator('.cm-slide-controls,.cm-title,.cm-progress').count(),0);
  assert.ok(await hero.locator('h2').first().evaluate(el=>getComputedStyle(el).fontFamily.startsWith('Switzer')));
  assert.ok(!await visitor.locator('.cm-result-head h2').evaluate(el=>getComputedStyle(el).fontFamily.includes('Switzer')));
  assert.ok(await hero.locator('.cm-slide img').nth(1).evaluate(async img=>{
    await (img as HTMLImageElement).decode();
    return (img as HTMLImageElement).naturalWidth>0;
  }));
  await hero.evaluate(root=>{
    const errors:string[]=[]
    const done:number[]=[]
    const holdTimes:number[]=[]
    let settledAt=0
    let sample:FrameRequestCallback
    let travelling=false
    let opacity:number[]=[]
    sample=[()=>{
      const pictures=Array.from(root.querySelectorAll<HTMLElement>('.cm-slide[data-visible=true]'))
      const copy=root.querySelector<HTMLElement>('.cm-ad[aria-hidden=false]')
      if(pictures.length===2) {
        if(!travelling && settledAt) holdTimes.push(performance.now()-settledAt)
        travelling=true
        opacity=[]
        if(copy || !root.querySelector<HTMLElement>('.cm-hero-content')!.inert) errors.push('Contenido activo en movimiento')
      } else if(travelling && copy) {
        const x=pictures[0].getBoundingClientRect().x
        if(Math.abs(x-root.getBoundingClientRect().x)>1) errors.push('Imagen desalineada')
        const lines=copy.querySelectorAll('.cm-show-brand,h2,.cm-show-caption,.cm-hero-actions,dl div')
        lines.forEach((el,i)=>{
          const value=Number(getComputedStyle(el).opacity)
          if(value<opacity[i]) errors.push('Retroceso de opacidad')
          opacity[i]=value
        })
        if(!pictures[0].style.transform) {
          travelling=false
          settledAt=performance.now()
          done.push(Array.from(root.querySelectorAll('.cm-slide')).indexOf(pictures[0]))
          if(opacity.some(v=>v!==1)) errors.push('Entrada incompleta')
        }
      }
      if(done.length<6) requestAnimationFrame(sample)
      else root.dataset.cycles=JSON.stringify({errors,done,holdTimes})
    }][0]
    requestAnimationFrame(sample)
  })
  await visitor.waitForFunction(()=>document.querySelectorAll('.cm-slide[data-visible=true]').length===2);
  await visitor.waitForFunction(()=>document.querySelector('.cm-hero')?.hasAttribute('data-cycles'),null,{timeout:60000});
  const {errors:transitionErrors,done,holdTimes}=JSON.parse((await hero.getAttribute('data-cycles'))!);
  assert.deepEqual(transitionErrors,[]);
  assert.deepEqual(done,[1,2,0,1,2,0]);
  assert.equal(holdTimes.length,5);
  // El tiempo hasta el desplazamiento incluye los 2,50 s de lectura y la salida de los textos.
  for (const elapsed of holdTimes) assert.ok(elapsed>=2450 && elapsed<4300,`Espera antes del desplazamiento: ${elapsed} ms`);
  await settled('911');
  await hero.hover();
  await visitor.waitForTimeout(8100);
  await settled('911');
  await hero.evaluate(el=>el.blur());
  // Check the direction in the middle of the GSAP timeline, not just its destination.
  await hero.evaluate(root=>{
    root.addEventListener('keydown',()=>{
      const old=root.querySelector<HTMLElement>('.cm-slide[aria-hidden=false]')!;
      delete root.dataset.travel;
      const observer=new MutationObserver(()=>{
        const now=root.querySelectorAll<HTMLElement>('.cm-slide[data-visible=true]');
        const incoming=Array.from(now).find(pic=>pic!==old);
        if(!incoming) return observer.disconnect();
        const x=old.parentElement!.getBoundingClientRect().x;
        const dx=old.getBoundingClientRect().x-x, nx=incoming.getBoundingClientRect().x-x;
        if(Math.abs(dx)>1 && Math.abs(nx)>1 && dx*nx<0) {
          root.dataset.travel=dx<0?'next':'previous';
          observer.disconnect();
        }
      });
      observer.observe(old,{attributes:true,attributeFilter:['style','data-visible']});
    });
  });
  const step=async(next:boolean,model:string)=>{
    const height=await hero.evaluate(el=>el.clientHeight);
    await hero.press(next?'ArrowRight':'ArrowLeft');
    await hero.evaluate(el=>el.blur());
    await settled(model);
    assert.equal(await hero.evaluate(el=>el.clientHeight),height);
    if(!await visitor.evaluate(()=>matchMedia('(prefers-reduced-motion: reduce)').matches))
      assert.equal(await hero.getAttribute('data-travel'),next?'next':'previous');
  };
  for(const [width,height] of [[1440,900],[820,1024],[390,844],[320,568]]) {
    await visitor.setViewportSize({width,height});
    await settled('911');
    const bannerHeight=await hero.evaluate(el=>el.clientHeight);
    if(width<=390) assert.ok(bannerHeight<=345, String(bannerHeight));
    if(width===820) assert.ok(bannerHeight<=370);
    await shoot(visitor,'autos-'+width);
    await step(true,'A 200');
    assert.equal(await hero.locator('.cm-config:visible').count(),0);
    assert.equal(await hero.locator('.cm-feature-model:visible').getAttribute('href'),'#autos/ficha/mercedes-a200-progressive');
    await shoot(visitor,'a200-'+width);
    await step(true,'Mustang');
    assert.equal(await hero.locator('.cm-ad[aria-hidden=false] dd').count(),3);
    await shoot(visitor,'mustang-'+width);
    await step(false,'A 200');
    await step(false,'911');
  }
  await hero.locator('.cm-scene').evaluate(scene=>{
    for(const [type,x] of [['touchstart',200],['touchend',50]] as const) {
      const touch=new Touch({identifier:12,target:scene,clientX:x,clientY:110});
      scene.dispatchEvent(new TouchEvent(type,{bubbles:true,touches:type==='touchstart'?[touch]:[],changedTouches:[touch]}));
    }
  });
  await settled('A 200');
  await step(false,'911');
  console.log('Carrusel verificado');
  await visitor.emulateMedia({reducedMotion:'reduce'});
  await visitor.mouse.move(0,0);
  await visitor.waitForTimeout(8100);
  await settled('911');
  await step(true,'A 200');
  await step(true,'Mustang');
  await hero.locator('.cm-feature-model:visible').click();
  await visitor.locator('#auto-ficha').waitFor();
  assert.ok(visitor.url().endsWith('#autos/ficha/ford-mustang'));
  await visitor.goto(origin+'/#autos');
  await visitor.reload();
  await settled('911');
  await page.goto(origin+'/admin/');
  await page.getByLabel('Correo electrónico',{exact:true}).fill(email);
  await page.getByLabel('Contraseña',{exact:true}).fill(password);
  await button('Ingresar').click();
  await page.getByRole('link',{name:'Más vendidos'}).click();
  const selector=page.locator('#ad-picker');
  await selector.waitFor();
  await page.waitForFunction(()=>document.querySelector<HTMLImageElement>('.ad-picture img')?.naturalWidth);
  await shoot(page,'editor');
  await selector.selectOption('bmw-x2');
  await button('Agregar a la selección').click();
  await page.context().setOffline(true);
  const photo=page.locator('.ad-picture input');
  await photo.setInputFiles(resolve('../public/media/catalog/studio/bmw-x2-800.webp'));
  await page.locator('.ad-picture img').waitFor();
  await page.getByLabel('Descripción comercial').fill('Texto del anuncio');
  await page.getByLabel('Potencia').fill('Potencia de prueba');
  await page.getByLabel('Tracción').fill('Tracción de prueba');
  await page.getByLabel('Transmisión').fill('Transmisión de prueba');
  await page.waitForFunction(()=>document.querySelector('.draft-status span')?.textContent?.includes('conexión'));
  await page.context().setOffline(false);
  await saved();
  await page.reload();
  await page.locator('[data-item="3"]').click();
  assert.equal(await page.getByLabel('Potencia').inputValue(),'Potencia de prueba');
  await photo.setInputFiles(resolve('../public/media/catalog/studio/bmw-x2-1600.webp'));
  await saved();
  await button('Subir').click();
  await button('Subir').click();
  await button('Subir').click();
  await saved();
  await page.setViewportSize({width:390,height:844});
  await shoot(page,'editor-movil');
  await page.route('**/api/admin/showcase/preview',route=>route.fulfill({status:503}),{times:1});
  await button('Vista previa').click();
  await page.locator('.form-error').filter({hasText:'servidor'}).waitFor();
  assert.deepEqual(await publicAds(),before);
  await button('Vista previa').click();
  const frame=page.frameLocator('.ad-preview iframe');
  await frame.getByText('Texto del anuncio').waitFor();
  await frame.locator('.cm-slide[data-visible=true][data-frame=cutout]').waitFor();
  assert.equal(await frame.locator('.cm-config:visible').getAttribute('href'),'#autos/ficha/bmw-x2/configurar');
  const url=await frame.locator('.cm-slide[data-visible=true] img').getAttribute('src');
  assert.equal((await app.inject(url!)).statusCode,401);
  assert.equal((await app.inject(url!.replace('/api/admin/showcase/photos/','/media/showcase/'))).statusCode,404);
  await shoot(page,'vista-previa');
  assert.deepEqual(await publicAds(),before);
  await button('Cerrar vista previa').click();
  await page.route('**/api/admin/showcase/publish',route=>route.fulfill({status:503}),{times:1});
  await button('Publicar cambios').click();
  await page.locator('.form-error').filter({hasText:'servidor'}).waitFor();
  assert.deepEqual(await publicAds(),before);
  await button('Publicar cambios').click();
  await page.getByText('Más vendidos se publicó en Autos.').waitFor();
  await page.reload();
  await savedAfterPublish();
  const after=await publicAds();
  assert.equal(after[0].id,'bmw-x2');
  assert.equal(after[0].description,'Texto del anuncio');
  assert.equal(after[0].power,'Potencia de prueba');
  assert.equal((await app.inject(after[0].photo.src)).statusCode,200);
  assert.deepEqual(await listing(),vehicle);
  await visitor.reload();
  await settled('X2');
  await hero.locator('.cm-config:visible').click();
  await visitor.locator('#auto-configurador').waitFor();
  assert.ok(visitor.url().endsWith('/bmw-x2/configurar'));
  await button('Retirar').click();
  await button('Publicar cambios').click();
  await page.waitForFunction(()=>document.querySelectorAll('[data-item]').length===3 && !document.querySelector('.draft-status span')?.textContent);
  await seed(db,repo,config.STORAGE_DIR);
  assert.deepEqual(await publicAds(),before);
  assert.equal((await app.inject(after[0].photo.src)).statusCode,404);
  assert.deepEqual(await listing(),vehicle);
  assert.deepEqual(errors,[]);
  console.log('Borrador sin conexión, fotos, vista previa privada, enlaces, orden, publicación, retiro y persistencia verificados.');
} catch(e) {
  console.error(errors,await page.locator('.form-error,.draft-status').allTextContents());
  await page.screenshot({path:resolve(capture,'error.png')});
  throw e;
} finally {
  await browser.close();
  await app.close();
  await close();
}
async function savedAfterPublish() {
  await page.getByLabel('Descripción comercial').waitFor();
  assert.equal(await page.getByLabel('Descripción comercial').inputValue(),'Texto del anuncio');
}
