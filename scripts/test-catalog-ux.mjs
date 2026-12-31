// Run against Vite. Test-only preview data never leaves this browser.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { mkdir } from 'node:fs/promises'
import { join } from 'node:path'
const { chromium } = createRequire(new URL('../backend/package.json', import.meta.url))('playwright')
const origin = new URL(process.argv[2] || 'http://127.0.0.1:43261/').origin
assert.ok(['127.0.0.1','localhost'].includes(new URL(origin).hostname))
const out = join(process.env.ARTIFACTS_DIR || '.work','recorrido')
await mkdir(out,{recursive:true})
const browser = await chromium.launch({executablePath:process.env.CM_BROWSER || undefined})
const errors = []
const fixture = {
  vehicle:{id:'ensayo',name:'GR 86',version:' No   TIENE ',brandName:'Toyota',images:[]},
  definition:{model:'GR 86',version:' No   TIENE ',market:'LOCAL',year:2026,currency:'USD',basePrice:60000,
    visuals:{},sources:[],stages:['Pintura','Paquetes','Llantas','Accesorios Toyota'].map((title,i)=>({
      id:'s'+i,title,kind:['colors','packages','wheels','equipment'][i],mode:'single',
      options:[{id:'op'+i,standard:true,label:['Blanco','Equipamiento base','Aleación','Alfombras'][i],swatch:'#efefef',price:0,sources:[]}]
    }))}
}
async function open(width,height) {
  const page = await browser.newPage({viewport:{width,height},hasTouch:true,reducedMotion:'reduce'})
  page.setDefaultTimeout(6500)
  page.on('pageerror', e=>errors.push(e.message))
  await page.goto(origin+'/')
  return page
}
async function capture(page,name) {
  await page.evaluate(()=>document.fonts.ready)
  await page.screenshot({path:join(out,name+'-'+page.viewportSize().width+'.png')})
  assert.ok(await page.evaluate(()=>document.body.scrollWidth <= innerWidth+1))
}
async function stages(width,height) {
  const page = await open(width,height)
  await page.evaluate(data=>{
    const frame = document.createElement('iframe')
    frame.style.cssText='position:fixed;inset:0;border:0;width:100%;height:100%;z-index:9999;background:white'
    window.addEventListener('message',e=>{
      if(e.source===frame.contentWindow && e.data?.type==='cfg-ready')
        frame.contentWindow.postMessage({type:'cfg-preview',...data},location.origin)
    })
    frame.src='/?cfg-preview=1#autos/preview'
    document.body.append(frame)
  },fixture)
  const frame = page.frameLocator('iframe').last()
  const nav = frame.locator('.cfg-nav')
  await nav.waitFor()
  await frame.locator('.cfg-art .cfg-image-note').filter({hasText:'Sin imagen'}).waitFor()
  assert.equal(await frame.locator('.cfg-identity h1').innerText(),'GR 86')
  assert.equal((await frame.locator('.cfg-maker').innerText()).toUpperCase(),'TOYOTA · 2026')
  await capture(page,'etapas')
  const metrics = await nav.evaluate(n=>[n.offsetHeight-n.clientHeight,n.scrollWidth-n.clientWidth])
  assert.equal(metrics[0],0)
  let delta=0
  if(metrics[1]>0) {
    const session = await page.context().newCDPSession(page)
    const box = await nav.boundingBox()
    const move = (type,x)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:x?[{x:box.x+x,y:box.y+20}]:[]})
    await move('touchStart',box.width-30)
    for(let x=box.width-45;x>20;x-=15) await move('touchMove',x)
    await move('touchEnd')
    await page.waitForTimeout(250)
    delta = await nav.evaluate(n=>n.scrollLeft)
    assert.ok(delta>0)
  }
  await nav.locator('button').first().focus()
  for(let i=0;i<4;i++) await page.keyboard.press('Tab')
  assert.equal(await nav.locator(':focus').innerText(),'Resumen')
  await page.keyboard.press('Enter')
  await frame.locator('.cfg-bill').waitFor()
  await capture(page,'resumen')
  console.log(width,'barra, exceso, gesto',...metrics,delta,'Tab y Enter OK')
  await page.close()
}
try {
  for(const [w,h] of [[320,568],[390,844],[414,896],[768,1024],[844,390],[1024,768],[1440,900]]) await stages(w,h)
  const page=await open(390,844)
  await page.locator('.hero-copy a[href="#autos"]').click()
  const cards=page.locator('.catalog-card')
  await cards.first().waitFor()
  assert.equal(await cards.count(),11)
  assert.equal(await page.locator('.cm-config,.cm-card-config').count(),0)
  const search=page.getByRole('searchbox')
  for(const [term,count] of [['RS3',1],['RS 3',1],['rs-3',1],['A 200',2],['A200',2],['LS300h',1],['BMW',2],['inexistente',0]]) {
    await search.fill(term)
    assert.equal(await cards.count(),count,term)
    if(term.toLowerCase().startsWith('rs')) assert.equal(await cards.getAttribute('data-id'),'audi-rs3')
    assert.ok(await page.locator('.cm-active').isHidden())
  }
  await page.locator('.cm-open-filters').click()
  await page.locator('[data-brand=audi]').click()
  await capture(page,'sin-resultados')
  await page.keyboard.press('Escape')
  await page.locator('.cm-query-clear').click()
  assert.equal(await cards.count(),1)
  assert.equal(await page.locator('.cm-chip').count(),1)
  await search.fill('bmw')
  await page.locator('.cm-open-filters').click()
  await page.locator('.cm-remove').click()
  await page.setViewportSize({width:1280,height:800})
  assert.ok(await page.locator('.cm-filter-dialog').isHidden())
  assert.equal(await cards.count(),2)
  await page.locator('[data-brand=ford]').click()
  await page.locator('.cm-clear').click()
  assert.equal(await cards.count(),11)
  const link=page.locator('[data-id=ford-mustang] .cm-card-link')
  await link.evaluate(n=>n.scrollIntoView({block:'center',behavior:'instant'}))
  const top=await page.evaluate(()=>scrollY)
  await link.click()
  await page.locator('.vd-back').click()
  await link.waitFor()
  assert.ok(Math.abs(await page.evaluate(()=>scrollY)-top)<3,'Posición de regreso')
  await page.locator('.navigation [data-page=nosotros]').click()
  await page.locator('#experiencia:focus').waitFor()
  await capture(page,'nosotros')
  await page.goBack()
  await cards.first().waitFor()
  await page.setViewportSize({width:390,height:844})
  await page.locator('.menu-toggle').click()
  await capture(page,'menu')
  await page.locator('.menu-primary [data-page=nosotros]').click()
  await page.locator('#experiencia:focus').waitFor()
  assert.equal(await page.locator('.menu-toggle').getAttribute('aria-expanded'),'false')
  await page.route('**/media/catalog/studio/porsche-*',route=>route.abort())
  await page.goto(origin+'/#autos/ficha/porsche-911')
  await page.locator('.vd-photo-empty').waitFor()
  await capture(page,'foto-fallida')
  await page.goto(origin+'/#autos/ficha/mercedes-a200-progressive/configurar')
  await page.waitForURL(origin+'/#autos/ficha/mercedes-a200-progressive')
  await capture(page,'sin-portada')
  const ad = await open(390,844)
  await ad.emulateMedia({reducedMotion:'no-preference'})
  await ad.goto(origin+'/#autos')
  await ad.locator('.cm-pause').click()
  await ad.waitForFunction(()=>document.documentElement.classList.contains('motion-paused'))
  const current = ad.locator('.cm-slide[aria-hidden=false] img')
  const vehicle = await current.getAttribute('alt')
  await ad.waitForTimeout(3200)
  assert.equal(await current.getAttribute('alt'),vehicle)
  await capture(ad,'pausa')
  await ad.locator('.cm-pause').click()
  await ad.waitForFunction(()=>!document.documentElement.classList.contains('motion-paused'))

  const home = await open(1440,900)
  let calls = 0
  await home.route(origin+'/',async route=>{
    const response = await route.fetch()
    const body = (await response.text()).replace('<head>','<head><meta name="carsmotion-inventory" content="connected">')
    await route.fulfill({response,body})
  })
  await home.route('**/api/public/**',async route=>{
    const path = new URL(route.request().url()).pathname
    if (path.endsWith('/contact')) {
      calls++
      if (calls === 2) return route.fulfill({status:503,json:{}})
      return route.fulfill({json:calls === 1 ? {whatsapp:'+5491100000000'} : {}})
    }
    return route.fulfill({json:path.endsWith('/brands') ? [] : {items:[]}})
  })
  await home.reload()
  await home.locator('.nav-contact').click()
  await home.locator('.future-back').waitFor()
  await capture(home,'reintentar-contacto')
  await home.locator('.future-back').click()
  await home.locator('.nav-contact').waitFor({state:'hidden'})
  assert.equal(calls,3)
  assert.deepEqual(errors,[])
  console.log('Búsqueda, filtros, navegación, fotos y accesibilidad OK')
} finally { await browser.close() }
