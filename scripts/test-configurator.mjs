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
    await page.locator('.cm-config:visible').first().click()
    await page.locator('.cfg-art img').waitFor()
    assert.equal(await page.locator('.cfg-nav button').count(),1)
    await page.locator('.cfg-bill').filter({hasText:'52.000'}).waitFor()
    await page.locator('.cfg-info').click()
    await page.locator('.cfg-sources[open]').waitFor()
    await page.keyboard.press('Escape')
    await page.locator('.cfg-back').click()
    await page.waitForURL(url+'#autos/ficha/mercedes-a200-progressive')
    await page.close()
  }
  const page=await browser.newPage({viewport:{width:1366,height:768},reducedMotion:'no-preference'})
  page.on('pageerror',e=>failures.push(e.message))
  page.setDefaultTimeout(10000)
  await page.goto(url+'#autos/ficha/porsche-911/configurar')
  await page.locator('.cfg-art img').waitFor()
  await page.getByRole('button',{name:'Equipo',exact:true}).click()
  const click=()=>page.locator('[data-option=pccb]').click()
  for(const [kind,sign,total] of [['gain','+','187.700'],['loss','−','178.500']]) {
    await click()
    await page.locator('.cfg-price-'+kind+' .cfg-price-delta').filter({hasText:sign}).waitFor()
    await page.locator('.cfg-price strong').filter({hasText:total}).waitFor()
  }
  await page.emulateMedia({reducedMotion:'reduce'})
  await click()
  await page.getByRole('button',{name:'Resumen',exact:true}).click()
  await page.locator('.cfg-bill').filter({hasText:'187.700'}).waitFor()
  await page.locator('.cfg-review').last().click()
  assert.equal(await page.locator('[data-option=pccb]').getAttribute('aria-pressed'),'true')
  assert.deepEqual(failures,[])
  console.log('Acceso, vuelta a ficha, precio, resumen y edición verificados.')
} finally { await browser.close() }
