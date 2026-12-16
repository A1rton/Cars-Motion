import assert from 'node:assert/strict'
import { mkdir, readdir, readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { standardSelection, previewQuote } from '../src/configurator-selection.js'

const { chromium } = createRequire(new URL('../backend/package.json', import.meta.url))('playwright')
const base = new URL(process.argv[2] || 'http://127.0.0.1:43261/')
assert.ok(['127.0.0.1', 'localhost'].includes(base.hostname), 'Usá un servidor local.')
const folder = new URL('../shared/configurators/', import.meta.url)
const templates = new Map()
for (const file of (await readdir(folder)).filter(name => name.endsWith('.json'))) {
  templates.set(file.slice(0, -5), JSON.parse(await readFile(new URL(file, folder), 'utf8')))
}
const hash = (id, configure = true) => '#autos/ficha/' + id + (configure ? '/configurar' : '')
const money = quote => quote.currency + ' ' + quote.total.toLocaleString('es-AR', {maximumFractionDigits:2})
const elementCount = (page, selector) => page.locator(selector).count()
const viewports = [[1440,900],[1366,768],[768,1024],[390,844],[320,568],[844,390]]
const browser = await chromium.launch({executablePath:process.env.CM_BROWSER || undefined,headless:true})
const errors = []
const capture = process.env.CM_SCREENSHOTS
if (capture) await mkdir(capture, {recursive:true})

async function expectPrice(page, amount) {
  await page.waitForFunction(expected => document.querySelector('.cfg-price strong')?.textContent === expected, amount)
}

async function bounds(page, where) {
  const issue = await page.evaluate(() => {
    const get = selector => document.querySelector(selector).getBoundingClientRect()
    const art = get('.cfg-art'), top = get('.cfg-top'), nav = get('.cfg-nav')
    const price = get('.cfg-price'), logo = get('.cfg-brand'), dock = get('.cfg-dock')
    if (Math.abs(art.width - innerWidth) > 1 || art.height < innerHeight - 1 || art.y !== 0)
      return 'el estudio no ocupa la pantalla'
    if (document.documentElement.scrollWidth > innerWidth + 1) return 'desplazamiento horizontal de toda la página'
    if (nav.right > innerWidth || nav.x < 0) return 'navegación cortada'
    if (nav.y < price.bottom - 2 && nav.x < price.right - 1 && nav.right > price.x + 1)
      return 'precio y navegación se superponen'
    if (nav.y < logo.bottom - 2 && nav.x < logo.right - 1 && nav.right > logo.x + 1)
      return 'logo y navegación se superponen'
    if (dock.height && dock.y < top.bottom + 4) return 'opciones sobre la navegación'
    const summary = document.querySelector('.cfg-summary')
    if (!summary.hidden) {
      const recap = summary.getBoundingClientRect()
      if (recap.y < top.bottom + 4) return 'resumen sobre la navegación'
      if (recap.bottom > art.bottom) return 'resumen recortado'
      const plane = document.querySelector('.cfg-overhead-plane')?.getBoundingClientRect()
      if (!plane || plane.y < top.bottom - 1 || plane.bottom > recap.y + 1) return 'vista cenital sobre los controles'
    }
  })
  assert.equal(issue, undefined, where + ' · ' + issue)
}

try {
  for (const [width,height] of viewports) {
    const page = await browser.newPage({viewport:{width,height}, reducedMotion:'reduce'})
    page.setDefaultTimeout(7500)
    page.on('pageerror', error => errors.push(error.message))
    await page.goto(new URL('#inicio',base).href)
    await page.locator('#home-content:visible').waitFor()
    await page.goto(new URL('#autos',base).href)
    await page.locator('.catalog-card[data-id="porsche-911"] .cm-card-config').waitFor()
    assert.equal(await elementCount(page,'.catalog-card[data-id="lexus-ls300h"] .cm-card-config'),0)
    for (const [id,definition] of templates) {
      const where = id + ' · ' + width + ' × ' + height
      const studio = page.locator('#auto-configurador')
      if (width === 1440 || width === 390) {
        await page.goto(new URL('#autos',base).href)
        const card = page.locator('.catalog-card[data-id="' + id + '"]')
        const direct = card.locator('.cm-card-config')
        assert.equal(await direct.getAttribute('href'),hash(id))
        if (width === 1440) await direct.click()
        else {
          await card.locator('.cm-card-link').click()
          await page.locator('#auto-ficha').getByRole('link',{name:'Configurar vehículo', exact:true}).click()
        }
      } else await page.goto(new URL(hash(id),base).href)
      const initial = previewQuote(definition, standardSelection(definition))
      await expectPrice(page,money(initial))
      const initialView = studio.locator('.cfg-viewport .cfg-profile-plane').first()
      await initialView.waitFor()
      assert.equal(await studio.locator('.cfg-viewport .cfg-profile-wheel').count(),2,where)
      assert.equal(await elementCount(page,'.header:visible,.footer:visible'),0,where)
      const stages = definition.stages.filter(stage => stage.kind !== 'model' || stage.options.some(option => !option.standard && option.available !== false))
      assert.equal(await studio.locator('.cfg-nav button').count(),stages.length+1,where)
      for (const stage of stages) {
        await studio.getByRole('button',{name:stage.title,exact:true}).click()
        await studio.locator('.cfg-nav [aria-current="step"][aria-label="' + stage.title + '"]').waitFor()
        await page.locator('.cfg-image-note').filter({hasText:/\S/}).waitFor()
        await bounds(page,where + ' · ' + stage.title)
      }
      await studio.getByRole('button',{name:'Resumen',exact:true}).click()
      await studio.locator('.cfg-overhead-plane').waitFor()
      const total = studio.locator('.cfg-bill dd').last()
      assert.equal(await total.innerText(),money(initial),where)
      assert.equal(await elementCount(page,'.cfg-viewport video,.cfg-summary-slide'),0,where)
      await bounds(page,where + ' · Resumen')
      if (capture && [390,1440].includes(width)) {
        await page.screenshot({path:capture + '/' + id + '-' + width + '-resumen.png'})
      }
      const paint = stages.find(stage => stage.kind === 'colors' && stage.options.some(option => !option.standard && option.available !== false && option.swatch && !option.requires?.length))
      if (paint) {
        const next = paint.options.find(option => !option.standard && option.available !== false && option.swatch && !option.requires?.length)
        await studio.getByRole('button',{name:'Editar ' + paint.title,exact:true}).click()
        await studio.locator('[data-option="' + next.id + '"]').click()
        const expected = (Math.round(initial.total * 100) + Math.round(next.price * 100)) / 100
        await expectPrice(page,money({currency:initial.currency,total:expected}))
        assert.equal(await studio.locator('[data-option="' + next.id + '"]').getAttribute('aria-pressed'),'true')
        if (id !== 'mercedes-a200-progressive') {
          const applied = await initialView.evaluate((el,swatch) => {
            const sample = document.createElement('span')
            sample.style.color = swatch
            document.body.append(sample)
            const expected = getComputedStyle(sample).color
            sample.remove()
            return getComputedStyle(el).color === expected
          },next.swatch)
          assert.ok(applied,where + ' · el plano no cambió de pintura')
        }
      }
    }
    console.log(templates.size + ' recorridos correctos · ' + width + ' × ' + height)
    await page.close()
  }

  const page = await browser.newPage({viewport:{width:390,height:844}, reducedMotion:'reduce'})
  page.setDefaultTimeout(7500)
  page.on('pageerror', error => errors.push(error.message))
  await page.goto(new URL(hash('porsche-911'),base).href)
  const clickStage = name => page.getByRole('button',{name,exact:true}).click()
  const toggle = id => page.locator('[data-option="' + id + '"]').click()
  await clickStage('Rendimiento')
  const requires = page.locator('[data-option=crono-rojo]')
  assert.ok(await requires.isDisabled())
  assert.match(await requires.getAttribute('aria-label'),/requiere Paquete Sport Chrono/)
  await toggle('sport-chrono')
  assert.ok(await requires.isEnabled())
  await clickStage('Tapizados')
  const material = page.locator('.cfg-material')
  const initialMaterial = await material.evaluate(el=>el.style.getPropertyValue('--sample'))
  await toggle('negro-burdeos')
  assert.notEqual(await material.evaluate(el=>el.style.getPropertyValue('--sample')),initialMaterial)
  if (capture) await page.screenshot({path:capture + '/porsche-911-tapizado.png'})
  await clickStage('Asistencias')
  await toggle('crucero-adaptativo')
  const independent = await page.locator('.cfg-price strong').textContent()
  await toggle('innodrive')
  assert.equal(await page.locator('[data-option=crucero-adaptativo]').getAttribute('aria-pressed'),'true')
  assert.match(await page.locator('[data-option=crucero-adaptativo]').getAttribute('aria-label'),/paquete/)
  await toggle('innodrive')
  await expectPrice(page,independent)
  await clickStage('Llantas y neumáticos')
  const wheel = page.locator('.cfg-viewport .cfg-drawn-wheel').first()
  const before = await wheel.innerHTML()
  await toggle('carrera-s-jet')
  assert.notEqual(await wheel.innerHTML(),before)
  if (capture) await page.screenshot({path:capture + '/porsche-911-llanta.png'})
  await page.goto(new URL(hash('lexus-ls300h'),base).href)
  await page.locator('#auto-ficha:visible').waitFor()
  assert.equal(new URL(page.url()).hash,hash('lexus-ls300h',false))
  await page.close()
  const motion = await browser.newPage({viewport:{width:1366,height:768}, reducedMotion:'no-preference'})
  motion.on('pageerror', error => errors.push(error.message))
  for (const id of templates.keys()) {
    await motion.goto('about:blank')
    await motion.goto(new URL(hash(id),base).href,{waitUntil:'domcontentloaded'})
    await motion.locator('.cfg-arriving').waitFor({state:'attached'})
    const viewport = motion.locator('.cfg-viewport')
    const car = viewport.locator('.cfg-profile-plane:not(.cfg-overhead-plane)')
    await car.waitFor()
    const movement = await car.evaluate(async plane => {
      const deadline = performance.now() + 2300
      const wheels = [...plane.querySelectorAll('.cfg-profile-wheel')]
      const body = () => new DOMMatrixReadOnly(getComputedStyle(plane).transform).m41
      const readAngles = () => wheels.map(wheel => {
        const matrix = wheel instanceof SVGGraphicsElement
          ? wheel.getCTM() : new DOMMatrixReadOnly(getComputedStyle(wheel).transform)
        return Math.atan2(matrix.b,matrix.a)
      })
      function checkRimCenters() {
        for (const wheel of wheels) {
          if (!(wheel instanceof SVGGraphicsElement)) continue
          const rim = wheel.firstElementChild
          const tyre = wheel.parentElement.parentElement.firstElementChild
          const rimTransform = rim.getScreenCTM()
          const tyreTransform = tyre.getScreenCTM()
          const rimCenter = new DOMPoint(0, 0).matrixTransform(rimTransform)
          const tyreCenter = new DOMPoint(0, 0).matrixTransform(tyreTransform)
          const centerOffset = Math.hypot(rimCenter.x - tyreCenter.x, rimCenter.y - tyreCenter.y)
          const rimRadius = rim.r.baseVal.value * Math.hypot(rimTransform.a, rimTransform.b)
          const tyreRadius = tyre.r.baseVal.value * Math.hypot(tyreTransform.a, tyreTransform.b)
          if (centerOffset > .75 || centerOffset + rimRadius > tyreRadius + .75) {
            throw Error('La llanta se desplazó ' + centerOffset.toFixed(2) + ' px respecto del centro del neumático.')
          }
        }
      }
      const initial = readAngles()
      const changed = wheels.map(()=>false)
      checkRimCenters()
      let before = body()
      let travelled = false
      for (;;) {
        await new Promise(requestAnimationFrame)
        const x = body()
        checkRimCenters()
        travelled ||= Math.abs(before-x) > 2
        readAngles().forEach((angle,i)=>{ changed[i] ||= Math.abs(angle-initial[i]) > .12 })
        before = x
        if (Math.abs(x)<1 && travelled || performance.now()>deadline) break
      }
      return {travelled, changed, rested:Math.abs(body())<1}
    })
    assert.deepEqual(movement,{travelled:true,changed:[true,true],rested:true},id + ' · entrada horizontal, giro y reposo')
    const next = motion.locator('.cfg-next')
    await next.click()
    assert.equal(await elementCount(motion,'.cfg-arriving'),0,id + ' · la entrada no debe repetirse')
    await motion.getByRole('button',{name:'Resumen',exact:true}).click()
    await viewport.locator('.cfg-summary-slide').waitFor({state:'attached'})
    await viewport.locator('.cfg-summary-slide').waitFor({state:'detached'})
    await viewport.locator('.cfg-overhead-plane').waitFor()
    assert.equal(await elementCount(motion,'.cfg-viewport .cfg-layer'),1)
  }
  await motion.close()
  console.log('Entrada, giro de ruedas y resumen animado comprobados en las diez publicaciones.')
  assert.deepEqual(errors,[])
  console.log('Porsche · restricciones explicadas, ruedas, tapizados y paquetes. Lexus · acceso directo bloqueado.')
} finally {
  await browser.close()
}
