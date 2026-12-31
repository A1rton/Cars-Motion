import { fixture } from './helpers.js'
import { portableSeed, repo } from './portable-fixture.js'
import { bootstrap } from '../src/auth.js'
import { buildApp } from '../src/app.js'
import { chromium, type Page } from 'playwright'
import { randomBytes } from 'node:crypto'
import { mkdir, readFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import assert from 'node:assert/strict'

const ctx=await fixture()
const {config,db}=ctx
const port=49619
const base='http://127.0.0.1:'+port
Object.assign(config,{PORT:port,APP_ORIGIN:base,PUBLIC_SITE_URL:base,PUBLIC_DIST:resolve(process.env.CM_PUBLIC_DIST || join(repo,'dist')),ADMIN_DIST:join(repo,'admin','dist')})
let app,browser,page,shop
const errors: string[] = []
const snapshots = resolve(process.env.ARTIFACTS_DIR || join(repo,'.work','admin-captures'))
const phone='5491100001234'
const email='prueba@example.test',password=randomBytes(25).toString('hex')
const id='porsche-911'
const adminUrl='/api/admin/vehicles/'+id+'/configurator'
const shopUrl='/api/public/vehicles/'+id+'/configurator'
const byLabel = (label: string) => page!.getByLabel(label,{exact:true})
async function save(label: string, endpoint: string) {
  const [response] = await Promise.all([
    page.waitForResponse(r=>r.request().method()==='PUT' && r.url()===base+endpoint),
    page.getByRole('button',{name:label,exact:true}).first().click(),
  ])
  if(response.status()!==200)throw Error('Error al guardar '+endpoint+': '+await response.text())
  return response.json()
}
async function expectPrice(value: string) {
  await shop!.locator('.cfg-price strong').filter({hasText:value}).waitFor()
}
async function editor() {
  await page.getByRole('link',{name:'Vehículos',exact:true}).click()
  await page.locator('a[href="#vehicles/porsche-911"]').first().click()
  await page.getByRole('link',{name:'Configurar opciones de fábrica',exact:true}).click()
  await page.locator('.config-editor').waitFor()
}
try {
  await mkdir(snapshots,{recursive:true})
  const seed=await portableSeed(config.STORAGE_DIR)
  await seed(db,repo,config.STORAGE_DIR)
  // Explicitly supply a dealer-edited configuration for the pricing workflow.
  const custom = JSON.parse(await readFile(join(repo,'shared/configurators/porsche-911.json'),'utf8'))
  custom.market='Prueba local'
  await db.query('UPDATE vehicle_configurators SET definition=$1 WHERE vehicle_id=$2',[JSON.stringify(custom),id])
  await bootstrap(db,{name:'Pruebas de integración',email,password})
  app=await buildApp(db,config)
  await app.listen({host:'127.0.0.1',port})
  browser=await chromium.launch({headless:true,channel:process.env.BROWSER_CHANNEL})
  console.log('Chromium',browser.version())
  const context=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce',serviceWorkers:'block'})
  await context.route('**/*',r=>{
    const req=r.request()
    if(req.url().startsWith(base+'/'))return r.continue()
    // Exercise the local fallback for the optional advertisement font offline.
    if(req.resourceType()!=='font' || !req.url().startsWith('https://cdn.fontshare.com/wf/') || !req.url().endsWith('.woff2')) {
      errors.push('Solicitud externa inesperada')
    }
    return r.abort()
  })
  page=await context.newPage()
  shop=await context.newPage()
  for(const tab of [page,shop]){
    tab.setDefaultTimeout(8000)
    tab.on('pageerror',e=>errors.push(e.message))
    tab.on('console', msg => {
      if (msg.text().includes('Content Security Policy')) errors.push(msg.text().slice(-240))
    })
  }
  await page.goto(base+'/admin/')
  await byLabel('Correo electrónico').fill(email)
  await byLabel('Contraseña').fill(password)
  await page.getByRole('button',{name:'Ingresar',exact:true}).click()
  await page.getByRole('heading',{name:'Resumen',exact:true}).waitFor()
  await shop.goto(base+'/#autos')
  const card=shop.locator('article[data-id="porsche-911"]')
  await card.locator('.cm-card-config').waitFor()
  const catalogPhoto = card.locator('.cm-photo')
  await catalogPhoto.scrollIntoViewIfNeeded()
  const cover = (await catalogPhoto.getAttribute('src'))!.replace(/thumb$/, 'full')
  assert.match(cover, /full$/)
  assert.ok(await catalogPhoto.evaluate(async (img: HTMLImageElement) => {
    await img.decode()
    return img.naturalWidth > 0
  }))
  await card.locator('.cm-card-link').click()
  assert.equal(await shop.locator('.vd-photo').first().getAttribute('src'),cover)
  await shop.getByRole('link',{name:'Configurar vehículo',exact:true}).click()
  await expectPrice('USD 178.500')
  const profile = shop.locator('.cfg-art img[src="'+cover+'"]')
  await profile.waitFor()
  assert.ok(await profile.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0))
  assert.equal(await shop.locator('[data-option="rojo-guardia"]').count(),0)
  await shop.getByRole('button',{name:'Interior',exact:true}).click()
  await profile.waitFor()
  assert.equal(await shop.locator('.cfg-option img').count(),0)
  await shop.getByRole('button',{name:'Equipo',exact:true}).click()
  await shop.locator('[data-option="pccb"]').click()
  await expectPrice('USD 187.700')
  await shop.locator('[data-option="pccb-negro"]').click()
  await expectPrice('USD 188.550')
  await shop.getByRole('button',{name:'Resumen',exact:true}).click()
  await profile.waitFor()
  await shop.locator('.cfg-bill').filter({hasText:'188.550'}).waitFor()
  assert.equal(await shop.locator('.cfg-contact a,.cfg-unavailable').count(),0)
  console.log('Acceso por catálogo y ficha, cotización y dos opciones sin duplicar cargos, sin número por defecto.')
  await page.getByRole('link',{name:'WhatsApp comercial',exact:true}).click()
  await byLabel('Número de WhatsApp').first().fill('+'+phone)
  await save('Guardar número','/api/admin/contact')
  const link=shop.locator('.cfg-contact a')
  await link.waitFor()
  const original=new URL((await link.getAttribute('href'))!)
  assert.equal(original.pathname,'/'+phone)
  assert.ok(original.searchParams.get('text').includes('188.550'))
  await editor()
  assert.equal(await byLabel('Precio base').count(),0)
  await page.locator('summary').filter({hasText:/^Equipo$/}).click()
  await page.getByText('Pinzas PCCB negras',{exact:true}).click()
  await page.getByText('Compatibilidad',{exact:true}).click()
  assert.equal(await page.getByLabel('Requiere').first().inputValue(),'pccb')
  assert.equal(await page.getByLabel('Adicional (USD)').first().inputValue(),'850')
  await page.getByLabel('Adicional (USD)').first().fill('1100')
  page.on('dialog',d=>d.accept())
  const saved=await save('Publicar cambios',adminUrl)
  assert.equal(saved.revision,2)
  assert.equal(saved.enabled,true)
  await shop.locator('.cfg-bill dd').filter({hasText:'188.800'}).waitFor()
  const revised=new URL((await link.getAttribute('href'))!)
  assert.equal(revised.hostname,'wa.me')
  assert.ok(revised.href.length < 2500,'La consulta no debería repetir las fichas técnicas del GT3 Touring.')
  assert.equal(revised.pathname,'/'+phone)
  const body = revised.searchParams.get('text') || ''
  for(const value of ['Porsche 911 GT3 Touring','2022','Frenos PCCB','Pinzas PCCB negras','USD 178.500','USD 10.300','USD 188.800']) assert.ok(body.includes(value),value)
  assert.equal((body.match(/Pinzas PCCB negras/g)||[]).length,1)
  console.log('La cotización abierta se actualizó a USD 188.800. El enlace contiene el teléfono, el vehículo y las opciones. Longitud',revised.href.length)
  const summary=shop.locator('.cfg-summary')
  assert.ok(await summary.locator('.cfg-review').count()>=3)
  await shop.screenshot({path:join(snapshots,'connected-911-summary.png')})
  await shop.setViewportSize({width:390,height:844})
  await shop.waitForTimeout(250)
  await shop.screenshot({path:join(snapshots,'connected-911-summary-mobile.png')})
  assert.ok(await shop.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  await page.reload()
  await page.locator('.config-overview').waitFor()
  await page.screenshot({path:join(snapshots,'connected-911-editor.png')})
  const off=await save('Pasar a borrador',adminUrl)
  assert.equal(off.revision,3)
  assert.equal(off.enabled,false)
  await shop.waitForURL(base+'/#autos/ficha/porsche-911')
  await shop.locator('#auto-ficha:visible').waitFor()
  assert.equal(await shop.getByRole('link',{name:'Configurar vehículo',exact:true}).count(),0)
  assert.equal((await shop.request.get(base+shopUrl)).status(),404)
  await shop.goto(base+'/#autos/ficha/porsche-911/configurar')
  await shop.waitForURL(base+'/#autos/ficha/porsche-911')
  await shop.goto(base+'/#autos')
  await card.waitFor()
  assert.equal(await card.locator('.cm-card-config').count(),0)
  await seed(db,repo,config.STORAGE_DIR)
  const {rows:[locked]}=await db.query("SELECT enabled,revision,definition FROM vehicle_configurators WHERE vehicle_id='porsche-911'")
  assert.equal(locked.enabled,false)
  assert.equal(locked.revision,3)
  assert.equal(JSON.parse(locked.definition).basePrice,178500)
  await shop.goto(base+'/#autos/ficha/mercedes-a200-progressive/configurar')
  await shop.waitForURL(base+'/#autos/ficha/mercedes-a200-progressive')
  await shop.locator('.vd-price strong').filter({hasText:'52.000'}).waitFor()
  await shop.locator('.vd-photo-empty').waitFor()
  assert.equal(await shop.locator('.cfg-nav button').count(),0)
  assert.deepEqual(errors,[])
  console.log('Baja confirmada en vivo, sin acceso directo ni por ficha ni catálogo, API 404 y ediciones persistentes después de la inicialización. Sin visitas a servicios externos.')
} catch(e){
  console.log('Errores de página',errors)
  for(const [tab,name] of [[page,'admin'],[shop,'public']])if(tab){ console.log(name,tab.url(),(await tab.locator('body').innerText()).slice(-850));await tab.screenshot({path:join(snapshots,'qa-err-'+name+'.png')})}
  throw e
} finally {
  if(browser)await browser.close()
  if(app)await app.close()
  await ctx.close()
}
