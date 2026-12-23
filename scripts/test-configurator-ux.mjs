// Run against Vite. The only "connected" data here are Playwright fixtures.
// No test options are shipped with the site or written to the real inventory.
import assert from 'node:assert/strict'
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve, dirname } from 'node:path'
import { createRequire } from 'node:module'
import { previewQuote } from '../src/configurator-selection.js'

const { chromium } = createRequire(new URL('../backend/package.json', import.meta.url))('playwright')
const base = new URL(process.argv[2] || 'http://127.0.0.1:43261/')
assert.ok(['127.0.0.1', 'localhost'].includes(base.hostname), 'Usá una vista local.')
const output = process.env.CM_SCREENSHOTS
if (output) await mkdir(output, {recursive:true})
const sizes = [[320,568],[390,844],[430,932],[768,1024],[844,390],[1024,768],[1366,768],[1440,900],[1920,1080]]
const launch = {executablePath: process.env.CM_BROWSER || undefined, headless:true}
const vehicle = {
  id:'ensayo', name:'A 200', version:'Progressive · Edición de prueba con una denominación comercial extensa',
  brandName:'Mercedes-Benz', condition:'new', configuratorUrl:'#autos/ficha/ensayo/configurar',
  images:[{src:'media/catalog/studio/mercedes-a200-1600.webp'}],
}
const description = 'Terminaciones interiores y tapizado con costuras a tono. '.repeat(8) + 'Incluye los apoyacabezas delanteros.'
const option = (id,label,price=0,extra={}) => ({
  id,label,price,standard:false,description:'',sources:['prueba'],available:true,...extra
})
const swatches = ['#f3f4f3','#293039','#a3a4a6','#41485a','#72554f','#242f1d','#681d24','#1a2235']
const colors = [...swatches,...swatches].map((swatch,i)=>option('color-'+i,
  i===0?'Blanco':i===1?'Gris grafito metalizado':'Muestra '+(i+1),i*250000.25,
  {swatch,standard:!i,image:{...vehicle.images[0],sourceId:'prueba'}}))
const definition = {
  model:vehicle.name, version:vehicle.version, year:2023, market:'Argentina',
  basePrice:999999999999.99, estimated:true, currency:'ARS', visuals:{},
  sources:[{id:'prueba',title:'Prueba local de presentación',market:'Argentina',consulted:'2026-01-01'}],
  stages:[
    {id:'paint',kind:'colors',mode:'single',title:'Pintura',options:colors},
    {id:'addons',kind:'packages',mode:'multiple',title:'Paquetes y accesorios',options:[
      option('comfort','Paquete de confort para las plazas delanteras y traseras',123456789.55,
        {description,includes:['mats']}),
      option('mats','Alfombras',789),
      option('free','Terminación sin costo'),
      ...Array.from({length:8},(_,i)=>option('extra-'+i,'Accesorio '+(i+1)+' · Paquete de prueba',119990.75)),
    ]},
    ...['Interior','Llantas','Luces','Molduras','Asientos','Exterior','Audio','Seguridad','Equipamiento de confort y conectividad'].map((title,i)=>({
      id:'group-'+i,kind:i===1?'wheels':'equipment',mode:'single',title,
      options:[option('series-'+i,'Opción de serie · '+title,0,{standard:true})]
    }))
  ]
}

async function inspect(page, label, stage) {
  await page.evaluate(async()=>{await document.fonts.ready; await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))})
  const issues = await page.evaluate(()=>{
    const errors=[]
    const box=s=>document.querySelector(s).getBoundingClientRect()
    const nav=box('.cfg-nav'), active=box('.cfg-nav [aria-current]')
    if (active.left<nav.left-1 || active.right>nav.right+1) errors.push('etapa activa fuera del menú')
    const art=box('.cfg-art'), car=box('.cfg-art img')
    if(car.height<80 || car.top<art.top || car.bottom>art.bottom || car.left<art.left || car.right>art.right)
      errors.push('foto fuera de cuadro')
    const identity=box('.cfg-identity')
    if(identity.height<32 || identity.top<box('.cfg-top').bottom || identity.bottom>art.top || art.bottom>box('.cfg-choices').top)
      errors.push('identidad o portada superpuesta')
    const selector='.cfg-price,.cfg-identity,.cfg-caption,.cfg-option:not(.cfg-color),.cfg-excerpt,.cfg-review,.cfg-review-line,.cfg-bill,.cfg-bill dd,.cfg-contact a,.cfg-controls button'
    for(const node of document.querySelectorAll(selector)) {
      if (!node.getClientRects().length) continue
      const rect=node.getBoundingClientRect(), style=getComputedStyle(node)
      if(node.scrollWidth>node.clientWidth+1 || node.scrollHeight>node.clientHeight+1 ||
        rect.left < -1 || rect.right>innerWidth+1 || parseFloat(style.fontSize)<12 ||
        node.matches('button,a') && rect.height<43) errors.push('recorte o área insuficiente en '+node.className+': '+[node.clientWidth,node.scrollWidth,node.clientHeight,node.scrollHeight,style.fontSize])
    }
    return errors
  })
  assert.deepEqual(issues,[],label+' · '+stage+' · '+issues.join(', '))
  await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}))
  if (output) await page.screenshot({path:join(output,'configurador-'+label+'-'+stage+'.png'),fullPage:true})
}

async function exercise(page,label,motion=false) {
  page.setDefaultTimeout(9000)
  const errors=[]
  page.on('pageerror',error=>errors.push(error.message))
  let fail=false
  await page.route(base.href, async route=>{
    const original=await route.fetch()
    const body=(await original.text()).replace('<head>','<head><meta name="carsmotion-inventory" content="connected">')
    await route.fulfill({response:original,body})
  })
  await page.route('**/api/public/**', async route=>{
    const request=route.request()
    const path=new URL(request.url()).pathname
    if(path.endsWith('/quote')) {
      if(fail) return route.abort('failed')
      const quote=previewQuote(definition,request.postDataJSON().selected)
      return route.fulfill({json:{revision:1,...quote,whatsappUrl:'https://wa.me/5491100000000?text=ensayo'}})
    }
    const data=path.endsWith('/configurator')?{revision:1,definition}:path.endsWith('/ensayo')?vehicle:path.endsWith('/brands')?[]:{}
    await route.fulfill({json:data})
  })
  await page.goto(base.href+vehicle.configuratorUrl)
  await page.locator('.cfg-art img').waitFor()
  const ready=()=>page.locator('.cfg-price[aria-busy=false]').waitFor({state:'attached'})
  await ready()
  const choice=id=>page.locator('[data-option="'+id+'"]')
  const paint=choice('color-1')
  if(motion) {
    const ref=await paint.elementHandle()
    const before=await choice('color-0').boundingBox()
    await paint.click()
    await page.mouse.move(10,10)
    await ready()
    const style=await ref.evaluate(el=>({
      connected:el.isConnected, pressed:el.getAttribute('aria-pressed'),
      border:getComputedStyle(el).borderWidth, outline:getComputedStyle(el).outlineStyle,
      duration:getComputedStyle(el.firstChild).transitionDuration
    }))
    assert.equal(style.connected,true)
    assert.equal(style.pressed,'true')
    assert.equal(style.border,'0px')
    assert.equal(style.outline,'none')
    assert.ok(style.duration.includes('0.3s'))
    await page.waitForFunction(el=>new DOMMatrix(getComputedStyle(el.firstChild).transform).a>1.16,ref)
    assert.equal((await choice('color-0').boundingBox()).x,before.x)
    await ref.evaluate(el=>el.blur())
    if(output) await page.screenshot({path:join(output,'pintura-mouse-1440.png')})
    console.log('Pintura con mouse, movimiento y selección persistente verificados.')
    return
  }
  await choice('color-0').focus()
  await page.keyboard.press('Tab')
  assert.ok(await paint.evaluate(node=>node.matches(':focus-visible') && getComputedStyle(node).outlineStyle!=='none'))
  const ref=await paint.elementHandle()
  const before=await choice('color-0').boundingBox()
  await page.keyboard.press('Space')
  await ready()
  assert.ok(await ref.evaluate(el=>el.isConnected && el===document.activeElement && el.getAttribute('aria-pressed')==='true'))
  const after=await choice('color-0').boundingBox()
  assert.equal(before.x,after.x)
  const style=await ref.evaluate(el=>{
    const swatch=getComputedStyle(el.firstChild)
    return [getComputedStyle(el).borderWidth,swatch.transitionDuration,new DOMMatrix(swatch.transform).a,swatch.boxShadow]
  })
  assert.equal(style[0],'0px')
  assert.equal(style[1],'0s')
  assert.ok(style[2]>1.1 && style[3]!=='none')
  assert.equal(await page.locator('#cfg-stage-title').textContent(),colors[1].label)
  assert.match(await page.locator('.cfg-description').textContent(),/250\.000,25/)
  await inspect(page,label,'pintura')
  await page.locator('.cfg-next').click()
  assert.equal(await choice('comfort').locator('.cfg-excerpt').textContent(),description)
  await page.locator('.cfg-info').click()
  await page.locator('.cfg-sources[open]').waitFor()
  assert.ok((await page.locator('.cfg-sources').innerText()).includes(description))
  await page.keyboard.press('Escape')
  await page.locator('.cfg-sources').waitFor({state:'hidden'})
  for(const id of ['comfort','free',...Array.from({length:8},(_,i)=>'extra-'+i)]) await choice(id).click()
  await ready()
  assert.ok(await choice('mats').isDisabled())
  assert.equal(await choice('mats').locator('small').textContent(),'Incluido en el paquete')
  assert.equal(await choice('free').locator('small').textContent(),'Sin adicional')
  await inspect(page,label,'opciones')
  fail=true
  await choice('extra-7').click()
  await page.getByRole('button',{name:'Reintentar'}).waitFor()
  await page.locator('.cfg-nav button').last().click()
  const bill=page.locator('.cfg-bill')
  assert.match(await bill.textContent(),/Sin cotización/)
  assert.equal(await page.locator('.cfg-contact a').count(),0)
  fail=false
  await page.getByRole('button',{name:'Reintentar'}).click()
  const expected=(99999999999999+25000025+12345678955+7*11999075)/100
  await page.locator('.cfg-contact a').waitFor()
  assert.equal(await bill.locator('dd').last().textContent(),'ARS '+expected.toLocaleString('es-AR'))
  assert.equal(await page.locator('.cfg-review').nth(1).locator('.cfg-review-line').count(),10)
  await inspect(page,label,'resumen')
  await page.locator('button.cfg-review').nth(1).click()
  assert.equal(await choice('comfort').getAttribute('aria-pressed'),'true')
  assert.ok(await page.locator('#cfg-stage-title').evaluate(el=>el===document.activeElement))
  assert.deepEqual(errors,[])
  console.log('Configurador verificado',label)
}

const browser=await chromium.launch(launch)
try {
  for(const [width,height] of sizes) {
    const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'})
    await exercise(page,width+'x'+height)
    await page.close()
  }
  const animated=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'no-preference'})
  await exercise(animated,'movimiento',true)
  await animated.close()
} finally {await browser.close()}

// Chromium uses logarithmic host zoom levels. Verify actual layout and DPR,
// rather than merely scaling screenshots or shrinking the Playwright viewport.
for(const zoom of [1.25,1.5,2]) {
  const profile=await mkdtemp(join(tmpdir(),'cm-studio-'))
  let context
  try {
    await mkdir(join(profile,'Default'))
    await writeFile(join(profile,'Default','Preferences'),JSON.stringify({partition:{default_zoom_level:{x:Math.log(zoom)/Math.log(1.2)}}}))
    context=await chromium.launchPersistentContext(profile,{...launch,channel:launch.executablePath?undefined:'chromium',viewport:{width:1440,height:900},reducedMotion:'reduce'})
    const page=context.pages()[0]
    await exercise(page,'zoom-'+zoom*100)
    const [w,ratio]=await page.evaluate(()=>[innerWidth,devicePixelRatio])
    assert.ok(Math.abs(w-1440/zoom)<2 && Math.abs(ratio-zoom)<0.01, 'Zoom real no aplicado por Chromium: '+w+' / '+ratio)
  } finally {
    await context?.close()
    if(dirname(resolve(profile))===resolve(tmpdir())) await rm(profile,{recursive:true,force:true,maxRetries:3})
  }
}
