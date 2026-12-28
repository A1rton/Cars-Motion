import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import { mkdir } from 'node:fs/promises'
import { resolve, join } from 'node:path'
import { chromium, type Locator, type Page, type FrameLocator } from 'playwright'
import sharp from 'sharp'
import { buildApp } from '../src/app.js'
import { bootstrap } from '../src/auth.js'
import { fixture } from './helpers.js'

// Only the disposable database and the login are provisioned by the harness.
// The inventory, uploads, local cropping, options and prices come from the UI.
const ctx = await fixture()
const {config,db} = ctx
const port = 49625
const base = 'http://127.0.0.1:' + port
Object.assign(config,{PORT:port,APP_ORIGIN:base,PUBLIC_SITE_URL:base,
  PUBLIC_DIST:resolve(process.env.CM_PUBLIC_DIST || '../dist'),ADMIN_DIST:resolve('../admin/dist')})
const snapshots = resolve(process.env.ARTIFACTS_DIR || '../.work/admin-captures')
const photo = (file:string) => resolve('../public/media/configurator',file+'.webp')
const side = photo('a200-profile')
const rights = 'Prueba local con vistas ilustrativas del A 200 · Sin uso comercial'
const password = randomBytes(24).toString('hex')
const email = 'prueba-estudio@example.test'
const errors:string[] = []
const browser = await chromium.launch({headless:true,channel:process.env.BROWSER_CHANNEL})
const page = await browser.newPage({viewport:{width:1440,height:940}})
const customer = await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'})
for (const tab of [page,customer]) {
  tab.setDefaultTimeout(11000)
  tab.on('pageerror',e=>errors.push(e.message))
  tab.on('response',res=>{if(res.status() >= 400 && res.url().includes('/configurator')) console.log(res.status(),res.url())})
  tab.on('console',msg=>{ if (msg.text().includes('Content Security Policy')) errors.push(msg.text().slice(-220)) })
}
page.on('dialog',d=>d.accept())
const start = async () => {
  const app = await buildApp(db,config)
  await app.listen({host:'127.0.0.1',port})
  return app
}
const button = (page:Page|Locator|FrameLocator,name:string) => page.getByRole('button',{name,exact:true})
const field = (root:Page|Locator,key:string) => root.locator('[data-key="'+key+'"]')
async function save(label:string,method='PUT',suffix='/configurator') {
  const [response] = await Promise.all([
    page.waitForResponse(r=>r.request().method()===method && r.url().endsWith(suffix)),
    button(page,label).click(),
  ])
  assert.ok(response.ok(),await response.text())
  return response.json()
}
async function category(kind:string,title:string) {
  await page.locator('.category-picker select').selectOption(kind)
  await button(page,'Agregar categoría').click()
  const group = page.locator('details.config-item').filter({has:page.locator('[data-key="title"]')}).last()

  await field(group,'title').fill(title)
  return group
}
async function option(group:Locator,label:string,price:number) {
  await button(group,'Agregar opción').click()
  const row = group.locator('details.config-item').last()
  await field(row,'label').fill(label)
  if (price) await field(row,'price').fill(String(price))
  return row
}
let app
try {
  await mkdir(snapshots,{recursive:true})
  await bootstrap(db,{name:'Ensayo de concesionaria',email,password})
  app=await start()
  await page.goto(base+'/admin/')
  await page.getByLabel('Correo electrónico',{exact:true}).fill(email)
  await page.getByLabel('Contraseña',{exact:true}).fill(password)
  await button(page,'Ingresar').click()
  await page.getByRole('link',{name:'Vehículos',exact:true}).click()
  await page.getByRole('link',{name:'Agregar vehículo',exact:true}).click()
  const form=page.locator('#vehicle-form')
  for(const [label,value] of [['Marca','Ensayo temporal'],['Modelo','Banco visual 47'],['Versión','Referencia A 200'],['Año','2023'],['Precio','20000']]) {
    await form.getByLabel(label,{exact:true}).fill(value)
  }
  await form.getByLabel('Moneda',{exact:true}).selectOption('USD')
  await page.locator('#files').setInputFiles(side)
  await page.locator('#gallery img').waitFor()
  const [created] = await Promise.all([
    page.waitForResponse(r=>r.url().endsWith('/api/admin/vehicles') && r.request().method()==='POST'),
    button(page,'Crear ficha privada').click(),
  ])
  const id=(await created.json()).id
  await page.locator('#gallery img').waitFor()
  await page.locator('#open-configurator').click()
  await page.locator('.config-overview img').waitFor()
  assert.equal(await page.locator('.config-editor [data-key=basePrice],.calibration,[data-key=url],[data-key=id]').count(),0)
  const paint=await category('colors','Pintura')
  const standard=await option(paint,'Original',0)
  await field(standard,'swatch').fill('#fafafa')
  const other=await option(paint,'Alternativa de ensayo',100)
  await field(other,'swatch').fill('#415974')
  await button(page,'Publicar configurador').click()
  await page.locator('.form-error').filter({hasText:'Cargá la foto'}).waitFor()
  // Fixture only. A second upload gives us a distinct URL without generating a paint.
  await other.locator('input[type=file]').setInputFiles(side)
  await other.locator('img').waitFor()
  assert.equal(await field(other,'description').count(),0)
  assert.ok(await field(other,'kind').isHidden())
  await other.getByText('Procedencia de la foto',{exact:true}).click()
  await field(other,'kind').selectOption('authorized')
  await field(other,'detail').fill(rights)
  const wheels=await category('wheels','Llantas')
  const series=await option(wheels,'Original',0)
  assert.equal(await series.getByRole('button',{name:/^(Subir|Bajar)$/}).count(),0)
  assert.equal(await button(series,'Quitar').count(),1)
  await save('Vista previa','POST','/configurator/preview')
  const single=page.frameLocator('.config-preview iframe')
  const swatch=await single.locator('.cfg-color').first().boundingBox()
  assert.ok(swatch && swatch.width<=44 && Math.abs(swatch.width-swatch.height)<1)
  await button(single,'Llantas').click()
  await single.getByRole('button',{name:/Original.*De serie/}).waitFor()
  assert.equal(await single.locator('.cfg-option').count(),1)
  await button(page,'Cerrar vista previa').click()
  const rim = await sharp(side).extract({left:246,top:525,width:230,height:230}).webp().toBuffer()
  // A solid margin must remain transparent inside the mask after manual zoom.
  const padded=await sharp(rim).flatten({background:'white'}).extend({top:70,left:70,right:70,bottom:70,background:'white'}).png().toBuffer()
  const face={name:'recorte-ensayo.webp',mimeType:'image/webp',buffer:rim}
  const descriptive=await option(wheels,'Muestra descriptiva',200)

  await field(descriptive,'size').fill('17 pulgadas')
  // An unrelated edit can redraw the form and detach the in-flight picker.
  const photoEndpoint = '**/configurator/photos'
  let requestStarted!: () => void
  let releaseUpload!: () => void
  const started = new Promise<void>(resolve => { requestStarted = resolve })
  const release = new Promise<void>(resolve => { releaseUpload = resolve })
  await page.route(photoEndpoint,async route => {
    requestStarted()
    await release
    await route.continue()
  },{times:1})
  try {
    const picker=descriptive.locator('.config-option-photo input[type=file]')
    await picker.setInputFiles({name:'margen.png',mimeType:'image/png',buffer:padded})
     const crop=page.getByRole('dialog',{name:'Revisá la llanta'})
     const image=crop.locator('canvas')
     await image.focus()
     const before=await image.evaluate((canvas:HTMLCanvasElement)=>canvas.toDataURL())
     await image.press('ArrowRight')
     assert.notEqual(await image.evaluate((canvas:HTMLCanvasElement)=>canvas.toDataURL()),before)
     await crop.getByRole('button',{name:'Mover la foto hacia izquierda'}).click()
     await crop.getByRole('button',{name:'Restablecer'}).click()
     assert.equal(await image.evaluate((canvas:HTMLCanvasElement)=>canvas.toDataURL()),before)
     await crop.screenshot({path:join(snapshots,'centrar-llanta.png')})
    for (let i=0;i<4;i++) await button(page,'Alejar').click()
    assert.equal(await page.locator('.wheel-dialog canvas').evaluate((c:HTMLCanvasElement)=>
      c.getContext('2d')!.getImageData(Math.round(c.width*.09),Math.round(c.height/2),1,1).data[3]),0)
    await page.locator('.wheel-dialog').getByText('Cancelar',{exact:true}).click()
    // setInputFiles bypasses disabled controls. Wait for the close event
    // to release the first crop before starting a second, as a user must.
    await descriptive.locator('input[type=file]:enabled').waitFor({state:'attached'})
    await picker.setInputFiles(face)
    await button(page,'Acercar').click()
    await button(page,'Restablecer').click()
    await button(page,'Usar foto').click()
    await started
    assert.ok(await button(page,'Agregar categoría').isDisabled())
    assert.ok(await field(page,'label').first().isDisabled())
  } finally { releaseUpload() }
  await descriptive.locator('img').waitFor()
  const replacement=descriptive.locator('input[type=file]:enabled')
  await replacement.waitFor({state:'attached'})
  const previousWheel=await descriptive.locator('img').getAttribute('src')
  await replacement.setInputFiles(face)
  await page.locator('.wheel-dialog').getByText('Cancelar',{exact:true}).click()
  await replacement.waitFor({state:'attached'})
  assert.equal(await descriptive.locator('img').getAttribute('src'),previousWheel)
  await descriptive.getByText('Procedencia de la foto',{exact:true}).click()
  await field(descriptive,'kind').selectOption('authorized')
  await field(descriptive,'detail').fill(rights)
  const cabin=await category('interior','Interior')
  assert.equal(await field(cabin,'mode').inputValue(),'single')
  await option(cabin,'Interior de serie',0)
  const next=await option(cabin,'Asientos de ensayo',450)
  await field(next,'description').fill('Prueba de combinación')
  await next.getByText('Compatibilidad',{exact:true}).click()
  await field(next,'requires').selectOption({label:'Llantas · Muestra descriptiva'})
  await next.getByText('Compatibilidad',{exact:true}).click()
  await page.getByText('Foto cargada.',{exact:true}).waitFor({state:'hidden'})
  await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}))
  await page.screenshot({path:join(snapshots,'opciones-panel.png')})
  assert.equal(await page.locator('.config-item[open]:visible').count(),2)
  await page.setViewportSize({width:390,height:844})
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1))
  await field(next,'description').scrollIntoViewIfNeeded()
  await page.screenshot({path:join(snapshots,'panel-movil.png')})
  await page.setViewportSize({width:1440,height:940})
  await page.getByText('Cambios guardados',{exact:true}).waitFor()
  const draft={definition:(await (await page.request.get(base+'/api/admin/drafts/configurator/'+id)).json()).payload}
  assert.equal((await (await page.request.get(base+'/api/admin/vehicles/'+id+'/configurator')).json()).enabled,false)
  const alternate=draft.definition.stages[0].options[1].image.src
  const wheel=draft.definition.stages[1].options[1].image.src
  assert.equal(draft.definition.stages[0].options[1].image.rights,rights)
  assert.ok(!(await customer.request.get(base+wheel)).ok())
  const data=await sharp(await (await page.request.get(base+wheel)).body()).metadata()
  assert.equal(data.width,data.height)
  assert.ok(data.hasAlpha)
  await save('Vista previa','POST','/configurator/preview')
  const preview=page.frameLocator('.config-preview iframe')
  await preview.locator('.cfg-art img').waitFor()
  await preview.getByRole('button',{name:/Alternativa de ensayo/}).click()
  await preview.locator('.cfg-art img[src="'+alternate+'"]').waitFor()
  await button(preview,'Interior').click()
  assert.ok(await preview.getByRole('button',{name:/Asientos de ensayo/}).isDisabled())
  await button(preview,'Llantas').click()
  await preview.getByRole('button',{name:/Muestra descriptiva/}).click()
  await preview.locator('.cfg-bill:visible,.cfg-price strong').filter({hasText:'20.300'}).first().waitFor()
  await page.screenshot({path:join(snapshots,'vista-previa.png')})
  await button(preview,'Resumen').click()
  await preview.locator('.cfg-bill').filter({hasText:'20.300'}).waitFor()
  await button(page,'Cerrar vista previa').click()
  const published=await save('Publicar configurador')
  assert.equal(published.enabled,true)
  const api='/api/public/vehicles/'+id+'/configurator'
  assert.equal((await customer.request.get(base+api)).status(),404)
  await save('Publicar vehículo','PUT','/api/admin/vehicles/'+id)
  await customer.goto(base+'/#autos')
  const article=customer.locator('article[data-id="'+id+'"]')
  const cover=(await article.locator('.cm-photo').getAttribute('src'))!.replace(/thumb$/,'full')
  await article.locator('.cm-card-link').click()
  assert.equal(await customer.locator('.vd-photo').first().getAttribute('src'),cover)
  const expand=customer.locator('.vd-expand')
  const imageBox=await customer.locator('.vd-photo').first().boundingBox()
  const buttonBox=await expand.boundingBox()
  assert.ok(imageBox && buttonBox && buttonBox.y+buttonBox.height<=imageBox.y)
  await customer.getByRole('link',{name:'Configurar vehículo',exact:true}).click()
  const car=customer.locator('.cfg-art img')
  await car.waitFor()
  const original=await car.getAttribute('src')
  assert.match(original!,/full$/)
  assert.equal(original,cover)
  await customer.screenshot({path:join(snapshots,'pintura-movil.png')})
  assert.notEqual(original,alternate)
  await customer.getByRole('button',{name:/Alternativa de ensayo/}).click()
  await customer.locator('.cfg-art img[src="'+alternate+'"]').waitFor()
  await button(customer,'Llantas').click()
  await customer.locator('.cfg-option img[src="'+wheel+'"]').waitFor()
  await customer.getByRole('button',{name:/Muestra descriptiva/}).click()
  await customer.locator('.cfg-price strong').filter({hasText:'20.300'}).waitFor()
  assert.equal(await car.getAttribute('src'),alternate)
  await customer.screenshot({path:join(snapshots,'opciones-llantas.png')})
  await button(customer,'Interior').click()
  assert.equal(await customer.locator('.cfg-option img').count(),0)
  await customer.getByRole('button',{name:/Asientos de ensayo/}).click()
  await button(customer,'Resumen').click()
  await customer.locator('.cfg-bill').filter({hasText:'20.750'}).waitFor()
  assert.equal(await car.getAttribute('src'),alternate)
  await customer.screenshot({path:join(snapshots,'opciones-resumen.png')})
  // Close speculative browser sockets too, or the test server can hang
  // waiting for an unused connection while both tabs stay open.
  const stopping=app.close()
  app.server.closeAllConnections()
  await stopping
  app=await start()
  await customer.reload()
  await customer.locator('.cfg-price strong').filter({hasText:'20.000'}).waitFor()
  const refreshed=await (await customer.request.get(base+api)).json()
  assert.deepEqual(refreshed.definition.stages.map((s:{title:string})=>s.title),['Pintura','Llantas','Interior'])
  await page.reload()
  await page.getByLabel('Precio',{exact:true}).fill('21000')
  await save('Publicar cambios','PUT','/api/admin/vehicles/'+id)
  await customer.reload()
  await customer.locator('.cfg-price strong').filter({hasText:'21.000'}).waitFor()
  await page.getByRole('link',{name:'Volver al inventario'}).click()
  await page.getByRole('link',{name:'Agregar vehículo',exact:true}).click()
  for (const [label,value] of [['Marca','Ensayo temporal'],['Modelo','Alta sin portada'],['Versión','Ejemplo'],['Año','2023'],['Precio','20000']]) {
    await form.getByLabel(label,{exact:true}).fill(value)
  }
  await form.getByLabel('Moneda',{exact:true}).selectOption('USD')
  await button(page,'Crear ficha y configurar').click()
  const extras=await category('equipment','Equipo')
  await option(extras,'Opción temporal',300)
  await page.locator('.config-overview input[type=file]').setInputFiles(side)
  await page.locator('.config-overview img').waitFor()
  await page.getByText('Cambios guardados',{exact:true}).waitFor()
  const otherId=page.url().split('/').at(-2)
  const withCover={definition:(await (await page.request.get(base+'/api/admin/drafts/configurator/'+otherId)).json()).payload}
  assert.equal(withCover.definition.stages[0].options[0].label,'Opción temporal')
  assert.deepEqual(errors,[])
  console.log('Marca nueva desde el panel, recursos privados, recorte, vista previa, publicación, compatibilidad, total, reinicio y edición verificados.')
} catch (error) {
  console.log(errors,(await page.locator('body').innerText()).slice(-660))
  await page.screenshot({path:join(snapshots,'universal-error.png')})
  await customer.screenshot({path:join(snapshots,'universal-customer-error.png')})
  throw error
} finally {
  await browser.close()
  await app?.close()
  await ctx.close()
}
