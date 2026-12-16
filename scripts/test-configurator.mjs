import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
const { chromium } = createRequire(new URL('../backend/package.json', import.meta.url))('playwright')
const url = process.argv[2] || 'http://127.0.0.1:43261/'
if (!['127.0.0.1', 'localhost'].includes(new URL(url).hostname)) throw Error('Usá una vista de desarrollo local.')
const browser = await chromium.launch({executablePath:process.env.CM_BROWSER || undefined, headless:true})
const failures = []
try {
  for (const [width,height] of [[1440,900],[1366,768],[390,844],[768,1024],[1024,768],[1024,1366],[320,568],[844,390],[667,375]]) {
    const page = await browser.newPage({viewport:{width,height}, reducedMotion:'reduce'})
    page.setDefaultTimeout(10000)
    page.on('pageerror', e => failures.push(e.message))
    await page.goto(url + '#autos')
    await page.locator('.cm-config:visible').click()
    const studio = page.locator('#auto-configurador')
    async function expectArt(filename) {
      const image = studio.locator('.cfg-viewport img[src$="' + filename + '"]').first()
      await image.waitFor({state:'visible'})
      assert(await image.evaluate(img => img.complete && img.naturalWidth > 0))
    }
    async function expectCabinOverview() {
      const compact = width <= height || (width <= 960 && height <= 500)
      const image = studio.locator('.cfg-viewport .cfg-cabin-plane img')
      if (!compact) {
        const photo = await image.boundingBox()
        assert(photo.x <= 1 && photo.y <= 1 && photo.x + photo.width >= width - 1 && photo.y + photo.height >= height - 1)
        if (width / height <= 1.5) {
          const seats = (await image.getAttribute('src')).endsWith('a200-cabin-seats.webp')
          const [left, right] = seats ? [.30,.83] : [.06,.65]
          assert(photo.x + left * photo.width >= 0 && photo.x + right * photo.width <= width,
            'La vista horizontal debe conservar las dos butacas o el volante y la consola')
        }
        return
      }
      const fits = await image.evaluate(img => {
        const shell = img.closest('.cfg-shell')
        const header = shell.querySelector('.cfg-top').getBoundingClientRect()
        const identity = shell.querySelector('.cfg-identity').getBoundingClientRect()
        const controls = shell.querySelector('.cfg-dock').getBoundingClientRect()
        const frame = shell.getBoundingClientRect()
        const photo = img.getBoundingClientRect()
        const preservesRatio = Math.abs(photo.width - photo.height * img.naturalWidth / img.naturalHeight) < 1
        return preservesRatio && photo.width >= frame.width * .5 &&
          photo.left >= frame.left - 1 && photo.right <= frame.right + 1 &&
          photo.top >= Math.max(header.bottom, identity.bottom) && photo.bottom <= controls.top
      })
      assert(fits, 'La foto completa debe quedar entre la navegación y los controles a ' + width + ' px')
    }
    await expectArt('a200-profile.webp')
    assert.equal(await studio.getByRole('button',{name:'Modelo y versión',exact:true}).count(),0)
    if (width <= 640 && height >= 501) {
      const tabs = await studio.locator('.cfg-nav button').evaluateAll(buttons =>
        buttons.map(button => ({ width: button.offsetWidth, row: button.offsetTop })))
      assert.equal(tabs.length, 6)
      assert(tabs.every(tab => Math.abs(tab.width - tabs[0].width) <= 1))
      assert.deepEqual(tabs.map(tab => tab.row), [tabs[0].row,tabs[0].row,tabs[0].row,tabs[3].row,tabs[3].row,tabs[3].row])
      assert(tabs[0].row < tabs[3].row)
    }
    assert.equal(await page.locator('.header:visible,.footer:visible').count(),0)
    const fillsViewport = () => studio.locator('.cfg-art').evaluate(el => {
      const rect = el.getBoundingClientRect()
      return rect.top === 0 && rect.left === 0 && rect.width === innerWidth && rect.height === innerHeight
    })
    assert(await fillsViewport())
    await studio.locator('.cfg-info').focus()
    await page.keyboard.press('Enter')
    await studio.locator('.cfg-sources[open]').waitFor()
    await page.keyboard.press('Escape')
    assert.equal(await studio.locator('.cfg-sources[open]').count(),0)
    await studio.getByRole('button',{name:'Pintura exterior',exact:true}).click()
    await studio.locator('[data-option=azul-denim]').click()
    assert.match(await studio.locator('.cfg-price strong').innerText(), /52.850/)
    await studio.locator('.cfg-next').click()
    await studio.getByRole('button',{name:'Interior',exact:true}).click()
    await expectArt('a200-cabin-seats.webp')
    await expectCabinOverview()
    assert.equal(await studio.locator('.cfg-options button').count(), 0)
    await studio.locator('.cfg-next').click()
    await expectArt('a200-w177-cockpit.webp')
    await expectCabinOverview()
    assert.equal(await studio.locator('.cfg-options button').count(), 0)
    assert.match(await studio.locator('.cfg-image-note').innerText(), /2018/)
    await studio.getByRole('button',{name:'Ver resumen',exact:true}).click()
    await expectArt('a200-overhead.webp')
    assert.equal(await studio.locator('video').count(), 0)
    assert.equal(await studio.locator('.cfg-summary-slide').count(), 0)
    assert.equal(await studio.locator('.cfg-review .cfg-picture').count(),5)
    assert.equal(await studio.locator('.cfg-review-heading svg').count(),0)
    assert.equal(await studio.locator('button.cfg-review').count(),1)
    assert(await fillsViewport())
    const car = await studio.locator('.cfg-overhead-plane').boundingBox()
    const grid = await studio.locator('.cfg-breakdown').boundingBox()
    const nav = await studio.locator('.cfg-top').boundingBox()
    assert(car.y + car.height <= grid.y + 1 && car.y >= nav.y + nav.height - 1,'El resumen debe dejar libre la vista cenital a ' + width + ' px')
    assert.match(await studio.locator('.cfg-summary').innerText(), /Azul denim metalizado/)
    const bill = studio.locator('.cfg-bill')
    assert.match(await bill.innerText(), /52.850/)
    const amounts = await bill.locator('dd').evaluateAll(items => items.map(item => item.getBoundingClientRect().top))
    assert(amounts.length === 3 && amounts[0] < amounts[1] && amounts[1] < amounts[2])
    assert(await studio.locator('.cfg-summary').evaluate(el => el.getBoundingClientRect().bottom <= innerHeight))
    await studio.getByRole('button',{name:'Editar Pintura exterior'}).click()
    await studio.locator('[data-option=polar]').click()
    assert.match(await studio.locator('.cfg-price strong').innerText(), /52.000/)
    await studio.getByRole('button',{name:'Resumen',exact:true}).click()
    assert.equal(await bill.locator('dd').count(),1)
    assert.match(await bill.innerText(), /52.000/)
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    await studio.locator('.cfg-back').click()
    await page.locator('.header:visible').waitFor()
    await page.locator('#auto-ficha').getByRole('link',{name:'Configurar vehículo'}).click()
    await studio.locator('.cfg-options').waitFor()
    await page.goto(url + '#autos/ficha/lexus-ls300h/configurar')
    await page.locator('#auto-ficha:visible').waitFor()
    assert.equal(await page.locator('#auto-ficha .vd-actions a[href$="/configurar"]').count(),0)
    await page.goto(url + '#autos/ficha/mercedes-a200-progressive/configurar')
    await expectArt('a200-profile.webp')
    console.log(width + ' px: entradas, cambio y retiro de pintura, total, resumen y acceso restringido correctos.')
    await page.close()
  }

  // Cabin changes reveal the incoming full-size scene, including when returning
  // to a translated close-up. Never project a photograph into the side glass.
  {
    const page = await browser.newPage({viewport:{width:1280,height:800},reducedMotion:'no-preference'})
    page.on('pageerror', e => failures.push(e.message))
    page.setDefaultTimeout(7000)
    await page.goto(url+'#autos/ficha/mercedes-a200-progressive/configurar')
    const studio = page.locator('#auto-configurador')
    await studio.locator('.cfg-arriving').waitFor()
    await studio.locator('.cfg-arriving').waitFor({state:'detached'})
    assert.equal(await studio.locator('.cfg-viewport .cfg-profile-wheel').count(),2)
    const viewport = studio.locator('.cfg-viewport')
    for (const step of ['Interior', 'Iluminación', 'Equipamiento', 'Interior', 'Llantas y neumáticos']) {
      await studio.getByRole('button', { name: step, exact: true }).click()
      const frame = viewport.locator('.cfg-reveal')
      await frame.waitFor({ state: 'attached' })
      assert(await frame.evaluate(el => {
        const clip = getComputedStyle(el).clipPath
        const rect = el.getBoundingClientRect()
        return clip.startsWith('circle(') && rect.width === innerWidth && rect.height === innerHeight &&
          !el.querySelector('.cfg-layer').style.clipPath
      }))
      await frame.waitFor({ state: 'detached' })
      assert.equal(await viewport.locator('.cfg-layer').count(), 1)
      assert.equal(await studio.locator('.cfg-arriving').count(), 0)
    }
    // Interrupt a reveal by changing orientation, then navigate back immediately.
    await studio.getByRole('button', { name: 'Equipamiento', exact: true }).click()
    await viewport.locator('.cfg-reveal').waitFor({ state: 'attached' })
    await page.setViewportSize({width:390,height:844})
    await viewport.locator('.cfg-reveal').waitFor({ state: 'detached' })
    await studio.locator('.cfg-prev').click()
    await viewport.locator('.cfg-reveal').waitFor({ state: 'attached' })
    await studio.locator('.cfg-prev').click()
    await viewport.locator('.cfg-reveal .cfg-profile-plane').waitFor({ state: 'attached' })
    await viewport.locator('.cfg-reveal').waitFor({ state: 'detached' })
    assert.equal(await viewport.locator('.cfg-layer').count(), 1)
    assert.equal(await viewport.locator('.cfg-cabin-plane').count(), 0)
    await studio.getByRole('button',{name:'Resumen',exact:true}).click()
    await studio.getByRole('button',{name:'Pintura exterior',exact:true}).click()
    await page.waitForFunction(() => document.querySelectorAll('.cfg-viewport .cfg-layer').length === 1 &&
      document.querySelector('.cfg-viewport .cfg-profile-plane:not(.cfg-overhead-plane)'))
    await page.close()
  }

  // The summary enters sideways and the overhead car brakes at the center.
  for (const [width,height] of [[1280,800],[390,844]]) {
    const page = await browser.newPage({viewport:{width,height},reducedMotion:'no-preference'})
    page.on('pageerror', error => failures.push(error.message))
    await page.goto(url + '#autos/ficha/mercedes-a200-progressive/configurar')
    const studio = page.locator('#auto-configurador')
    await studio.getByRole('button',{name:'Equipamiento',exact:true}).click()
    await studio.locator('.cfg-cabin-equipment img').waitFor()
    if (width < 500) await studio.locator('.cfg-next').click()
    else await studio.getByRole('button',{name:'Resumen',exact:true}).click()
    const slide = studio.locator('.cfg-summary-slide')
    await slide.waitFor({state:'attached'})
    const car = studio.locator('.cfg-overhead-plane')
    const start = await car.boundingBox()
    assert(start.x + start.width / 2 > width / 2 + 20)
    assert.match(await slide.evaluate(el => getComputedStyle(el).clipPath), /^inset\(/)
    assert.equal(await studio.locator('.cfg-reveal').count(), 0)
    await page.waitForFunction(() => {
      const car = document.querySelector('.cfg-overhead-plane')
      const rect = car.getBoundingClientRect()
      const remaining = rect.x + rect.width / 2 - innerWidth / 2
      return remaining > 1 && remaining < innerWidth / 4
    })
    await slide.waitFor({state:'detached'})
    const stopped = await car.boundingBox()
    assert(Math.abs(stopped.x + stopped.width / 2 - width / 2) < 1)
    await studio.locator('.cfg-bill').waitFor()
    assert.equal(await studio.locator('.cfg-viewport .cfg-layer').count(),1)
    await page.close()
  }

  // A confirmed change uses a signed amount, then restores the total label.
  {
    const page = await browser.newPage({viewport:{width:390,height:844},reducedMotion:'no-preference'})
    page.on('pageerror', error => failures.push(error.message))
    await page.goto(url + '#autos/ficha/mercedes-a200-progressive/configurar')
    const studio = page.locator('#auto-configurador')
    const price = studio.locator('.cfg-price')
    const total = price.locator('strong')
    const delta = price.locator('.cfg-price-delta')
    const label = price.locator('.cfg-price-label')
    const choose = id => studio.locator('[data-option="' + id + '"]').click()
    const isAnimating = el => el.matches('.cfg-price-gain,.cfg-price-loss')
    const waitForPrice = async value => {
      await page.waitForFunction(expected => {
        const price = document.querySelector('.cfg-price')
        return price.querySelector('strong').textContent === expected &&
          !price.matches('.cfg-price-gain,.cfg-price-loss')
      }, value)
      assert.equal(await label.textContent(), 'Total estimado')
      assert.equal(await label.evaluate(el => getComputedStyle(el).opacity), '1')
      assert.equal(await delta.textContent(), '')
    }
    const waitForCounter = async (direction, signedAmount) => {
      await page.waitForFunction(direction => {
        const price = document.querySelector('.cfg-price')
        const number = Number(price.querySelector('strong').textContent.replace(/[^0-9]/g,''))
        return price.classList.contains('cfg-price-' + direction) && number > 52000 && number < 52850
      }, direction)
      assert.equal(await delta.textContent(), signedAmount)
      assert.equal(await price.evaluate(el => getComputedStyle(el, '::before').content), 'none')
    }

    await waitForPrice('USD 52.000')
    await choose('azul-denim')
    await waitForCounter('gain', '+ USD 850')
    assert.equal(await price.locator('[role=status]').textContent(), 'Total estimado USD 52.850')
    await choose('polar')
    await waitForPrice('USD 52.000')

    await choose('azul-denim')
    await waitForPrice('USD 52.850')
    await choose('oro-rosado')
    assert.equal(await price.evaluate(isAnimating), false)
    assert.equal(await total.textContent(), 'USD 52.850')

    await choose('polar')
    await waitForCounter('loss', '− USD 850')
    assert.equal(await price.locator('[role=status]').textContent(), 'Total estimado USD 52.000')
    await waitForPrice('USD 52.000')

    await choose('azul-denim')
    await page.emulateMedia({reducedMotion:'reduce'})
    await waitForPrice('USD 52.850')
    await choose('polar')
    await choose('azul-denim')
    assert.equal(await price.evaluate(isAnimating), false)
    assert.equal(await total.textContent(), 'USD 52.850')
    console.log('Precio: suma y resta progresivas, rótulo restaurado, selección interrumpida y movimiento reducido.')
    await page.close()
  }

  // The absence of zoom buttons must not hide genuine configurable options.
  {
    const page = await browser.newPage({viewport:{width:390,height:844}, reducedMotion:'reduce'})
    page.on('pageerror', error => failures.push(error.message))
    await page.goto(url)
    await page.evaluate(async () => {
      const { demoDefinition } = await import('/src/catalog-data.js')
      const definition = demoDefinition('mercedes-a200-progressive')
      for (const [kind,id,label,price] of [
        ['interior','asientos-prueba','Asientos de prueba',250],
        ['equipment','pantalla-prueba','Pantalla de prueba',500],
      ]) {
        const stage = definition.stages.find(stage => stage.kind === kind)
        stage.options.push({...stage.options[0],id,label,price,standard:false})
      }
    })
    await page.evaluate(() => { location.hash = '#autos/ficha/mercedes-a200-progressive/configurar' })
    const studio = page.locator('#auto-configurador')
    await studio.getByRole('button',{name:'Interior',exact:true}).click()
    await studio.getByRole('button',{name:/Asientos de prueba/}).click()
    assert.match(await studio.locator('.cfg-price strong').innerText(), /52.250/)
    await studio.getByRole('button',{name:'Equipamiento',exact:true}).click()
    await studio.getByRole('button',{name:/Pantalla de prueba/}).click()
    assert.match(await studio.locator('.cfg-price strong').innerText(), /52.750/)
    await studio.getByRole('button',{name:'Resumen',exact:true}).click()
    assert.match(await studio.locator('.cfg-summary').innerText(), /Asientos de prueba/)
    assert.match(await studio.locator('.cfg-summary').innerText(), /Pantalla de prueba/)
    await page.close()
  }

  // Exercise the artwork contract independently of the Mercedes demo. These
  // are the existing Porsche layers, calibrated only for the Porsche fixture.
  const page = await browser.newPage({viewport:{width:1200,height:900}})
  await page.goto(url)
  const result = await page.evaluate(async () => {
    const { createScene } = await import('/src/configurator-scene.js')
    const host = document.createElement('section')
    host.className = 'cfg-art'
    host.innerHTML = '<div class="cfg-viewport"></div><div class="cfg-plate"><span class="cfg-sample"></span><strong class="cfg-plate-title"></strong><p class="cfg-plate-meta"></p></div><p class="cfg-image-note"></p>'
    document.body.prepend(host)
    let reduced = false
    const scene = createScene(host,() => reduced)
    const photo = src => ({src:'/media/hero/' + src, alt:'Capas del Porsche de ensayo', rights:'Ensayo local', sourceId:'ensayo'})
    const car = photo('porsche-911.webp'), wheel = photo('porsche-wheel.webp')
    const option = {id:'base',label:'Serie',standard:true}
    const model = {id:'modelo',kind:'model',options:[option]}
    const wheels = {id:'llantas',kind:'wheels',options:[option]}
    const cabin = {id:'cabina',kind:'interior',options:[option]}
    const def = {model:'Porsche 911',version:'Ensayo',stages:[model,wheels,cabin],visuals:{
      rig:{width:1935,height:813,body:car,wheels:[
        {x:443,y:506,radius:150,radiusX:140,asset:wheel},{x:1474,y:506,radius:153,radiusX:145,asset:wheel},
      ]},
    }}
    const q = {lines:[{optionId:'base'}]}
    await scene.show(def,model,q)
    const carrier = host.querySelector('.cfg-carrier')
    const rotor = host.querySelector('.cfg-rotor')
    const matrix = el => new DOMMatrixReadOnly(getComputedStyle(el).transform)
    const samples = []
    const start = performance.now()
    while (performance.now()-start < 2350) {
      await new Promise(requestAnimationFrame)
      const m = matrix(rotor)
      samples.push({x:matrix(carrier).m41, angle:Math.atan2(m.b,m.a), r:rotor.parentElement.getBoundingClientRect().height/2})
    }
    const frame = carrier.getBoundingClientRect(), bounds = host.getBoundingClientRect()
    const complete = frame.left >= bounds.left-1 && frame.right <= bounds.right+1
    await scene.show(def,wheels,q)
    await new Promise(r => setTimeout(r,1000))
    const zoom = matrix(host.querySelector('.cfg-layer')).a
    await scene.show(def,cabin,q)
    await new Promise(r => setTimeout(r,950))
    const honestFallback = !host.querySelector('.cfg-carrier') && !!host.querySelector('.cfg-details .cfg-plate:not([hidden])')
    scene.destroy()
    reduced = true
    const stationary = createScene(host,() => reduced)
    await stationary.show(def,model,q)
    const reducedX = matrix(host.querySelector('.cfg-carrier')).m41
    stationary.destroy()
    host.remove()
    return {samples,complete,zoom,honestFallback,reducedX}
  })
  const {samples,complete,zoom,honestFallback,reducedX} = result
  assert(complete && honestFallback && zoom > 1.9 && reducedX === 0)
  assert(Math.max(...samples.map(s=>s.x)) > 350 && Math.abs(samples.at(-1).x) < .01)
  const wrap = angle => Math.atan2(Math.sin(angle),Math.cos(angle))
  let count = 0
  for (let i=1;i<samples.length;i++) {
    const a=samples[i-1], b=samples[i], dx=b.x-a.x
    if (dx >= -1 || dx < -60) continue
    assert(Math.abs(wrap(b.angle-a.angle-dx/b.r)) < .04)
    count++
  }
  assert(count >= 3)
  // Frame animation must preserve the framing saved for a new photograph.
  const scale = await page.evaluate(async () => {
    const { createScene } = await import('/src/configurator-scene.js')
    const host = document.createElement('section')
    host.className = 'cfg-art'
    host.innerHTML = '<div class="cfg-viewport"></div><div class="cfg-plate"><span class="cfg-sample"></span><strong class="cfg-plate-title"></strong><p class="cfg-plate-meta"></p></div><p class="cfg-image-note"></p>'
    document.body.prepend(host)
    const stage = {id:'color',kind:'colors',options:[{id:'first'},{id:'second'}]}
    const shot = (src,id,scale) => ({src:'/media/configurator/' + src,alt:'Imagen de ensayo',rights:'Prueba local',match:[id],focus:{x:53,y:55,scale}})
    const definition = {stages:[stage],visuals:{exterior:[
      shot('a200-profile.webp','first',1),shot('a200-overhead.webp','second',1.5),
    ]}}
    const scene = createScene(host,() => false)
    try {
      await scene.show(definition,stage,{lines:[{optionId:'first'}]})
      await scene.show(definition,stage,{lines:[{optionId:'second'}]})
      const deadline = performance.now() + 2500
      while (host.querySelector('.cfg-reveal') && performance.now() < deadline) {
        await new Promise(requestAnimationFrame)
      }
      return new DOMMatrixReadOnly(getComputedStyle(host.querySelector('.cfg-layer')).transform).a
    } finally {
      scene.destroy()
      host.remove()
    }
  })
  assert.equal(scale,1.5,'El cambio de foto debe conservar el encuadre cargado desde el panel')
  assert.deepEqual(failures,[])
  console.log('Banco de prueba Porsche: carrocería completa, ambas capas calibradas, rodadura sin deslizamiento, acercamiento, falta de interior y movimiento reducido.')
} finally { await browser.close() }
