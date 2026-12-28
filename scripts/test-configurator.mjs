import {readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
const { chromium } = createRequire(new URL('../backend/package.json', import.meta.url))('playwright')
const url = process.argv[2] || 'http://127.0.0.1:43261/'
if (!['127.0.0.1', 'localhost'].includes(new URL(url).hostname)) throw Error('Usá una vista de desarrollo local.')
const browser = await chromium.launch({executablePath:process.env.CM_BROWSER || undefined, headless:true})
const failures = []
try {
  for (const [width,height] of [[1440,900],[390,844],[320,568],[844,390]]) {
    const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'})
    page.setDefaultTimeout(10000)
    page.on('pageerror',e=>failures.push(e.message))
    await page.goto(url+'#autos')
    await page.locator('.catalog-card[data-id="mercedes-a200-progressive"] .cm-card-config').click()
    await page.getByText('Sin imagen',{exact:true}).filter({visible:true}).first().waitFor()
    assert.equal(await page.locator('.cfg-nav button').count(),1)
    await page.locator('.cfg-bill').filter({hasText:'52.000'}).waitFor()
    await page.locator('.cfg-back').click()
    await page.waitForURL(url+'#autos/ficha/mercedes-a200-progressive')
    await page.close()
  }
  const page=await browser.newPage({viewport:{width:1366,height:768},reducedMotion:'no-preference'})
  page.on('pageerror',e=>failures.push(e.message))
  page.setDefaultTimeout(10000)
  await page.goto(url+'#autos/ficha/porsche-911/configurar')
  await page.locator('.cfg-art img').waitFor()
  assert.equal(await page.locator('.cfg-nav button').count(),1)
  // Exercise animations using an explicit test-only preview, never live defaults.
  const definition = JSON.parse(await readFile(new URL('../shared/configurators/porsche-911.json',import.meta.url),'utf8'))
  const src = await page.locator('.cfg-art img').evaluate(img=>img.src)
  await page.evaluate(({definition,src})=>{
    const frame=document.createElement('iframe')
    frame.style.cssText='position:fixed;inset:0;width:100%;height:100%;z-index:2147483647'
    window.addEventListener('message',event=>{
      if(event.source===frame.contentWindow && event.data?.type==='cfg-ready') {
        frame.contentWindow.postMessage({type:'cfg-preview',definition,vehicle:{id:'test',brand:'porsche',name:'911',images:[{src}]}},location.origin)
      }
    })
    frame.src='/?cfg-preview=1#autos/preview'
    document.body.append(frame)
  },{definition,src})
  const preview=page.frameLocator('iframe').last()
  await preview.getByRole('button',{name:'Equipo',exact:true}).click()
  const click=()=>preview.locator('[data-option=pccb]').click()
  for(const [kind,sign,total] of [['gain','+','187.700'],['loss','−','178.500']]) {
    await click()
    await preview.locator('.cfg-price-'+kind+' .cfg-price-delta').filter({hasText:sign}).waitFor()
    await preview.locator('.cfg-price strong').filter({hasText:total}).waitFor()
  }
  await page.emulateMedia({reducedMotion:'reduce'})
  await click()
  await preview.getByRole('button',{name:'Resumen',exact:true}).click()
  await preview.locator('.cfg-bill').filter({hasText:'187.700'}).waitFor()
  await preview.locator('button.cfg-review').last().click()
  assert.equal(await preview.locator('[data-option=pccb]').getAttribute('aria-pressed'),'true')
  assert.deepEqual(failures,[])
  console.log('Acceso, vuelta a ficha, precio, resumen y edición verificados.')
} finally { await browser.close() }
