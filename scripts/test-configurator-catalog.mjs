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
const profiles = new Map([
  ['mercedes-a200-progressive', 'a200-profile.webp'],
  ['porsche-911', '992-carrera-profile.webp'],
  ['ds-4', 'ds4-performance-line.webp'],
  ['audi-rs3', 'rs3-sedan.webp'],
  ['bmw-serie-1', 'bmw-118i.webp'],
])
const viewports = [[1440,900],[1366,768],[768,1024],[390,844],[320,568],[844,390]]
const browser = await chromium.launch({executablePath:process.env.CM_BROWSER || undefined,headless:true})
const errors = []
const capture = process.env.CM_SCREENSHOTS
if (capture) await mkdir(capture, {recursive:true})

async function expectPrice(page, amount) {
  await page.waitForFunction(expected => document.querySelector('.cfg-price strong')?.textContent === expected, amount)
}

async function expectScene(page, where, expectedPhoto) {
  // The note is populated only after the incoming photo has decoded or the
  // specification sheet is ready. A missing file must not pass as a photo.
  await page.locator('.cfg-image-note').filter({hasText:/\S/}).waitFor()
  const studio = page.locator('#auto-configurador')
  assert.equal(await studio.locator('.cfg-technical,.cfg-drawn-wheel,.cfg-material').count(),0,where)
  const image = studio.locator('.cfg-viewport .cfg-carrier > img:first-child')
  if (!expectedPhoto && await studio.locator('.cfg-art-missing').count()) {
    assert.equal(await image.count(),0,where + ' · quedó la foto de otra opción')
    await studio.locator('.cfg-art-missing .cfg-plate:visible').filter({hasText:/\S/}).waitFor()
    return
  }
  await image.waitFor()
  const src = await image.evaluate(img => img.complete && img.naturalWidth && img.naturalHeight ? img.src : '')
  assert.match(src,/\.(webp|jpe?g|png|avif)$/i,where + ' · foto inválida')
  if (expectedPhoto) assert.ok(src.endsWith('/' + expectedPhoto),where + ' · ' + src)
  return src.split('/').at(-1)
}

// Read the active transfer curve rather than comparing an unrelated CSS color.
async function paintState(studio) {
  return studio.locator('.cfg-viewport .cfg-profile-finish').evaluate(svg => {
    const image = svg.querySelector('g[mask] image')
    const mask = svg.querySelector('mask path[fill="black"]')
    if (!image || !mask?.getAttribute('d')) throw Error('Falta la máscara de carrocería')
    if (!image.hasAttribute('filter')) return 'original'
    const transfer = svg.querySelector('feComponentTransfer')
    return [...transfer.children].map(channel=>channel.getAttribute('tableValues')).join('/')
  })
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
      const plane = document.querySelector('.cfg-viewport .cfg-profile-plane')?.getBoundingClientRect()
      if (plane && (plane.y < top.bottom - 1 || plane.bottom > recap.y + 1)) return 'auto sobre los controles'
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
      const photo = await expectScene(page,where,profiles.get(id))
      if (photo && await studio.locator('.cfg-viewport .cfg-profile-plane').count()) profiles.set(id,photo)
      if (profiles.has(id)) assert.equal(await studio.locator('.cfg-viewport .cfg-profile-wheel').count(),id === 'bmw-serie-1' ? 0 : 2,where)
      assert.equal(await elementCount(page,'.header:visible,.footer:visible'),0,where)
      const stages = definition.stages.filter(stage => stage.kind !== 'model' || stage.options.some(option => !option.standard && option.available !== false))
      assert.equal(await studio.locator('.cfg-nav button').count(),stages.length+1,where)
      for (const stage of stages) {
        await studio.getByRole('button',{name:stage.title,exact:true}).click()
        await studio.locator('.cfg-nav [aria-current="step"][aria-label="' + stage.title + '"]').waitFor()
        await expectScene(page,where + ' · ' + stage.title,stage.kind === 'colors' ? profiles.get(id) : undefined)
        await bounds(page,where + ' · ' + stage.title)
      }
      await studio.getByRole('button',{name:'Resumen',exact:true}).click()
      const summaryPhoto = id === 'mercedes-a200-progressive' ? 'a200-overhead.webp' : profiles.get(id)
      await expectScene(page,where + ' · Resumen',summaryPhoto)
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
        await expectScene(page,where,profiles.get(id))
        const original = profiles.has(id) && await paintState(studio)
        await studio.locator('[data-option="' + next.id + '"]').click()
        const expected = (Math.round(initial.total * 100) + Math.round(next.price * 100)) / 100
        await expectPrice(page,money({currency:initial.currency,total:expected}))
        assert.equal(await studio.locator('[data-option="' + next.id + '"]').getAttribute('aria-pressed'),'true')
        await expectScene(page,where,profiles.get(id))
        if (profiles.has(id)) assert.notEqual(await paintState(studio),original,where + ' · la pintura no cambió')
        else assert.equal(await studio.locator('#cfg-stage-title').innerText(),next.label,where)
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
  await toggle('negro-burdeos')
  await expectScene(page,'911 · tapizado sin fotografía')
  await page.locator('.cfg-art-missing .cfg-plate:visible').waitFor()
  assert.equal(await page.locator('#cfg-stage-title').innerText(),'Negro y Rojo Burdeos')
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
  await expectScene(page,'911 · Carrera de serie','992-carrera-wheel.webp')
  await toggle('rs-spyder')
  await expectScene(page,'911 · RS Spyder Design','992-carrera-profile.webp')
  assert.ok(await page.locator('.cfg-viewport .cfg-layer').evaluate(el => new DOMMatrixReadOnly(getComputedStyle(el).transform).a > 1))
  await toggle('carrera-s-jet')
  await expectScene(page,'911 · Carrera S sin fotografía')
  await page.locator('.cfg-art-missing .cfg-plate:visible').waitFor()
  assert.equal(await page.locator('#cfg-stage-title').innerText(),'Carrera S · Negro Jet')
  if (capture) await page.screenshot({path:capture + '/porsche-911-llanta.png'})
  await clickStage('Iluminación')
  await expectScene(page,'911 · óptica trasera de referencia','992-carrera-rear-light.webp')
  assert.match(await page.locator('.cfg-image-note').innerText(),/trasera/)
  await toggle('matrix-led')
  await page.locator('.cfg-art-missing .cfg-plate:visible').waitFor()
  await clickStage('Insignia trasera')
  await toggle('insignia-911')
  await expectScene(page,'911 · insignia','992-carrera-911.webp')
  await clickStage('Resumen')
  await expectScene(page,'911 · perfil después de la insignia','992-carrera-profile.webp')
  await page.goto(new URL(hash('lexus-ls300h'),base).href)
  await page.locator('#auto-ficha:visible').waitFor()
  assert.equal(new URL(page.url()).hash,hash('lexus-ls300h',false))
  await page.close()
  const motion = await browser.newPage({viewport:{width:1366,height:768}, reducedMotion:'no-preference'})
  motion.on('pageerror', error => errors.push(error.message))
  for (const [id,photo] of profiles) {
    await motion.goto('about:blank')
    await motion.goto(new URL(hash(id),base).href,{waitUntil:'domcontentloaded'})
    await motion.locator('.cfg-arriving').waitFor({state:'attached'})
    const viewport = motion.locator('.cfg-viewport')
    const car = viewport.locator('.cfg-profile-plane:not(.cfg-overhead-plane)')
    await car.waitFor({state:'attached'})
    const movement = await car.evaluate(async plane => {
      const deadline = performance.now() + 2300
      const wheels = [...plane.querySelectorAll('.cfg-profile-wheel')]
      const body = () => {
        const matrix = new DOMMatrixReadOnly(getComputedStyle(plane).transform)
        return wheels.length ? matrix.m41 : (1-matrix.a)*plane.offsetWidth
      }
      const readAngles = () => wheels.map(wheel => {
        const matrix = new DOMMatrixReadOnly(getComputedStyle(wheel).transform)
        return Math.atan2(matrix.b,matrix.a)
      })
      // Anchor each wheel to the exact region that it replaces in the photo.
      const centers = wheels.map(wheel => {
        const style = getComputedStyle(wheel)
        const frame = plane.getBoundingClientRect()
        if (!style.backgroundImage.includes(plane.querySelector('img').src)) throw Error('Llanta ajena a la foto')
        const center = (size,offset) => (size - wheel.offsetWidth) * parseFloat(offset) / 100 + wheel.offsetWidth / 2
        return {x:center(frame.width,style.backgroundPositionX),y:center(frame.height,style.backgroundPositionY)}
      })
      function checkRimCenters() {
        const frame = plane.getBoundingClientRect()
        for (const [i,wheel] of wheels.entries()) {
          const rim = wheel.getBoundingClientRect()
          const centerOffset = Math.hypot(rim.x + rim.width/2 - frame.x - centers[i].x,
            rim.y + rim.height/2 - frame.y - centers[i].y)
          if (centerOffset > .75) {
            throw Error('La llanta se desplazó ' + centerOffset.toFixed(2) + ' px respecto del centro del neumático.')
          }
        }
      }
      const initial = readAngles()
      const changed = wheels.map(()=>false)
      checkRimCenters()
      const before = body()
      let travelled = false
      for (;;) {
        await new Promise(requestAnimationFrame)
        const x = body()
        checkRimCenters()
        travelled ||= Math.abs(before-x) > 2
        readAngles().forEach((angle,i)=>{ changed[i] ||= Math.abs(angle-initial[i]) > .12 })
        if (Math.abs(x)<1 && travelled || performance.now()>deadline) break
      }
      return {travelled, changed, rested:Math.abs(body())<1}
    })
    assert.deepEqual(movement,{travelled:true,changed:id === 'bmw-serie-1' ? [] : [true,true],rested:true},id + ' · entrada, giro de los ejes visibles y reposo')
    const next = motion.locator('.cfg-next')
    await next.click()
    assert.equal(await elementCount(motion,'.cfg-arriving'),0,id + ' · la entrada no debe repetirse')
    await motion.getByRole('button',{name:'Resumen',exact:true}).click()
    await viewport.locator('.cfg-summary-slide').waitFor({state:'attached'})
    await viewport.locator('.cfg-summary-slide').waitFor({state:'detached'})
    await expectScene(motion,id + ' · Resumen',id === 'mercedes-a200-progressive' ? 'a200-overhead.webp' : photo)
    assert.equal(await elementCount(motion,'.cfg-viewport .cfg-layer'),1)
  }
  await motion.close()
  console.log('Entrada, giro de ruedas y resumen animado comprobados en', [...profiles.keys()].join(', '))
  assert.deepEqual(errors,[])
  console.log('Porsche · restricciones explicadas, ruedas, tapizados y paquetes. Lexus · acceso directo bloqueado.')
} finally {
  await browser.close()
}
