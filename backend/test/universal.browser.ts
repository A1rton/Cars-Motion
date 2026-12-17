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
// The inventory, uploads, calibration, options and prices come from the UI.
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
const browser = await chromium.launch({headless:true})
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
  await button(page,'Agregar etapa').click()
  const group = page.locator('details.config-item').filter({has:page.locator('[data-key="kind"]')}).last()
  await field(group,'kind').selectOption(kind)
  await field(group,'title').fill(title)
  return group
}
async function option(group:Locator,label:string,price:number) {
  await button(group,'Agregar opción').click()
  const row = group.locator('details.config-item').last()
  await field(row,'label').fill(label)
  await field(row,'price').fill(String(price))
  return row
}
const upload = async (row:Locator,file:string|{name:string;mimeType:string;buffer:Buffer},license=rights) => {
  await row.locator('.config-option-photo input[type=file]').setInputFiles(file)
  await field(row,'rights').fill(license)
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
  const [created] = await Promise.all([
    page.waitForResponse(r=>r.url().endsWith('/api/admin/vehicles') && r.request().method()==='POST'),
    page.locator('#files').setInputFiles(side),
  ])
  const id=(await created.json()).id
  await page.locator('#gallery img').waitFor()
  await page.locator('#open-configurator').click()
  await page.locator('#profile-gallery').selectOption({index:1})
  await field(page,'rights').first().fill(rights)
  await button(page,'Preparar vehículo').click()
  await page.locator('.cal-note').filter({hasText:'dos ruedas'}).waitFor()
  const canvas=page.locator('.calibration canvas')
  await canvas.evaluate(node=>node.scrollIntoView({block:'center'}))
  const box=(await canvas.boundingBox())!
  // Adjust the first detected hub directly on the photograph.
  await page.mouse.move(box.x+box.width*.204,box.y+box.height*.722)
  await page.mouse.down()
  await page.mouse.move(box.x+box.width*.205,box.y+box.height*.723,{steps:3})
  await page.mouse.up()
  await page.screenshot({path:join(snapshots,'universal-calibracion.png')})
  const paint=await category('colors','Pintura')
  for (const [label,hex,cost] of [['Original','#f2f3ef',0],['Azul de ensayo','#415974',100]] as const) {
    const row=await option(paint,label,cost)
    await row.getByLabel('Color hexadecimal').fill(hex)
  }
  const wheels=await category('wheels','Llantas')
  await option(wheels,'Original',0)
  const rim = await sharp(side).extract({left:246,top:525,width:230,height:230}).webp().toBuffer()
  const face={name:'recorte-ensayo.webp',mimeType:'image/webp',buffer:rim}
  const descriptive=await option(wheels,'Muestra descriptiva',200)
  await field(descriptive,'representation').selectOption('descriptive')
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
    await descriptive.locator('.config-option-photo input[type=file]').setInputFiles(face)
    await started
    assert.ok(await button(page,'Agregar etapa').isDisabled())
    assert.ok(await field(page,'market').first().isDisabled())
  } finally { releaseUpload() }
  await field(descriptive,'rights').fill(rights)
  assert.ok(await button(page,'Agregar etapa').isEnabled())
  const visual=await option(wheels,'Recorte de prueba',325)
  await field(visual,'representation').selectOption('visual')
  await upload(visual,face)
  const cabin=await category('interior','Interior')
  const first=await option(cabin,'Butacas de referencia',0)
  await upload(first,photo('a200-cabin-seats'))
  const next=await option(cabin,'Tablero de referencia',450)
  await field(next,'material').fill('Muestra')
  await upload(next,photo('a200-w177-cockpit'),'Alexander Migl · CC BY-SA 4.0 · A 200 W177 de 2018, recorte de prueba')
  await next.getByText('Compatibilidades y características',{exact:true}).click()
  await field(next,'excludes').selectOption({label:'Llantas · Recorte de prueba'})
  const draft=await save('Guardar borrador')
  assert.equal(draft.enabled,false)
  const p=draft.definition.visuals.profile
  assert.ok(p.rotation && p.geometry.hubs.length===2 && p.paintMask)
  const privateImage=draft.definition.stages[2].options[0].image.src
  assert.ok(!(await customer.request.get(base+privateImage)).ok())
  await save('Probar animación','POST','/configurator/preview')
  const preview=page.frameLocator('.config-preview iframe')
  await preview.locator('.cfg-arriving').waitFor({state:'attached'})
  await preview.locator('.cfg-arriving').waitFor({state:'detached'})
  assert.equal(await preview.locator('.cfg-viewport .cfg-profile-wheel').count(),2)
  await preview.getByRole('button',{name:/Azul de ensayo/}).click()
  await preview.locator('.cfg-viewport image[filter]').first().waitFor({state:'attached'})
  await button(preview,'Llantas').click()
  await preview.getByRole('button',{name:/Recorte de prueba/}).click()
  await preview.locator('.cfg-viewport .cfg-profile-wheel img').first().waitFor()
  await button(preview,'Interior').click()
  assert.ok(await preview.getByRole('button',{name:/Tablero de referencia/}).isDisabled())
  await button(preview,'Resumen').click()
  await preview.locator('.cfg-bill').filter({hasText:'20.425'}).waitFor()
  await button(page,'Cerrar vista previa').click()
  const published=await save('Publicar configurador')
  assert.equal(published.enabled,true)
  const api='/api/public/vehicles/'+id+'/configurator'
  assert.equal((await customer.request.get(base+api)).status(),404)
  await page.getByRole('link',{name:'Volver al vehículo'}).click()
  await save('Publicar vehículo','PUT','/api/admin/vehicles/'+id)
  await customer.goto(base+'/#autos')
  await customer.locator('article[data-id="'+id+'"] .cm-card-config').click()
  await customer.locator('.cfg-viewport .cfg-profile-wheel').first().waitFor()
  await customer.getByRole('button',{name:/Azul de ensayo/}).click()
  await button(customer,'Llantas').click()
  await customer.getByRole('button',{name:/Muestra descriptiva/}).click()
  await customer.locator('.cfg-image-note').filter({hasText:'no refleja'}).waitFor()
  assert.equal(await customer.locator('.cfg-viewport .cfg-profile-wheel img').count(),0)
  await button(customer,'Interior').click()
  assert.equal(await customer.locator('.cfg-option img').count(),0)
  await customer.getByRole('button',{name:/Tablero de referencia/}).click()
  await customer.locator('.cfg-cabin-plane img[alt="Tablero de referencia"]').waitFor()
  await button(customer,'Resumen').click()
  await customer.locator('.cfg-bill').filter({hasText:'20.750'}).waitFor()
  await customer.locator('.cfg-viewport .cfg-profile-plane').waitFor()
  await customer.locator('.cfg-cabin-plane').waitFor({state:'detached'})
  await customer.locator('.cfg-image-note').filter({hasText:'no refleja'}).waitFor()
  await customer.screenshot({path:join(snapshots,'universal-resumen.png')})
  await app.close()
  app=await start()
  await customer.reload()
  await customer.locator('.cfg-price strong').filter({hasText:'20.000'}).waitFor()
  assert.deepEqual((await (await customer.request.get(base+api)).json()).definition.visuals.profile,p)
  await page.reload()
  await page.locator('#open-configurator').click()
  await field(page,'basePrice').fill('21000')
  await save('Guardar configuración')
  await customer.reload()
  await customer.locator('.cfg-price strong').filter({hasText:'21.000'}).waitFor()
  assert.deepEqual(errors,[])
  console.log('Marca nueva desde el panel, recursos privados, calibración, vista previa, publicación, compatibilidad, total, reinicio y edición verificados.')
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
