import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {readFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {build} from 'vite'

const require = createRequire(new URL('../backend/package.json',import.meta.url))
const {chromium} = require('playwright')
const sharp = require('sharp')

// Run the real TypeScript editor against local licensed photos. No inventory,
// credentials, network service or filesystem writes are required for the test.
const bundle = await build({
  configFile:false, logLevel:'error',
  build:{write:false, lib:{
    entry:fileURLToPath(new URL('../admin/src/calibration.ts',import.meta.url)),
    name:'Editor', formats:['iife'],
  }},
})
const output = [bundle].flat()[0].output
const browser = await chromium.launch({executablePath:process.env.CM_BROWSER || undefined,headless:true})
try {
  const page = await browser.newPage({viewport:{width:1050,height:930}})
  const errors = []
  page.on('pageerror',e => errors.push(e.message))
  page.setDefaultTimeout(5000)
  const click = name => page.getByRole('button',{name,exact:true}).click()
  const state = () => page.evaluate(() => window.profile)
  const canvas = page.locator('canvas')
  async function open(profile, body) {
    await page.unrouteAll()
    await page.route('**/*',route => route.request().resourceType() === 'document'
      ? route.fulfill({contentType:'text/html',body:'<!doctype html><html lang="es"><body></body></html>'})
      : route.fulfill({body,contentType:'image/webp'}))
    await page.goto('http://127.0.0.1/admin/')
    await page.addStyleTag({content:await readFile(new URL('../admin/src/style.css',import.meta.url),'utf8')})
    await page.addStyleTag({content:output.find(a => a.fileName.endsWith('.css')).source})
    await page.addScriptTag({content:output.find(a => a.type==='chunk').code})
    await page.evaluate(profile => {
      window.profile = profile
      document.body.append(window.Editor.calibration(profile,true,() => [['mirror','Espejos pintados']]))
    },profile)
    await canvas.waitFor()
  }
  for (const id of ['mercedes-a200-progressive','porsche-911']) {
    const data = JSON.parse(await readFile(new URL('../shared/configurators/'+id+'.json',import.meta.url),'utf8'))
    const profile = data.visuals.profile
    const body = await readFile(new URL('../public/'+profile.src,import.meta.url))
    const {width,height,hubs} = profile.geometry
    await open(profile,body)
    await click('Pintura')
    await click('Ruedas')
    assert.deepEqual(await state(),profile,'Opening the calibrated views must preserve original data')
    const fresh = {src:profile.src, geometry:{width,height,hubs:[]}, rotation:false}
    await open(fresh,body)
    await click('Preparar vehículo')
    const result = await state()
    assert.equal(result.direction,'left')
    assert.equal(result.rotation,true)
    assert(result.paintMask?.startsWith('M') && result.paintMask.length <= 120000)
    assert.equal(result.geometry.hubs.length,2)
    for (const [i,hub] of result.geometry.hubs.entries()) {
      assert(Math.hypot(hub.x-hubs[i].x,hub.y-hubs[i].y) < width*.01, JSON.stringify(hub))
      assert(Math.abs(hub.radius-hubs[i].radius) < width*.02)
      assert(hub.face < hub.radius)
    }
    assert(Math.abs(result.geometry.headlight.x-profile.geometry.headlight.x) < width*.065)
    const rect = await canvas.boundingBox()
    const {x,y} = result.geometry.hubs[0]
    await page.mouse.move(rect.x+x/width*rect.width,rect.y+y/height*rect.height)
    await page.mouse.down()
    await page.mouse.move(rect.x+x/width*rect.width+10,rect.y+y/height*rect.height)
    await page.mouse.up()
    assert((await state()).geometry.hubs[0].x > x+5)
    await click('Deshacer')
    assert.deepEqual(await state(),result)
    await click('Pintura')
    await click('Borrar')
    await canvas.click({position:{x:rect.width*.5,y:rect.height*.6}})
    const edited = await state()
    assert(edited.paintMask && edited.paintMask !== result.paintMask)
    await click('Pinzas')
    await click('Agregar')
    await canvas.click({position:{x:x/width*rect.width,y:y/height*rect.height}})
    assert((await state()).staticMask?.startsWith('M'))
    await click('Exterior')
    await canvas.click({position:{x:rect.width*.4,y:rect.height*.45}})
    assert((await state()).exteriorDetails.mirror.path.startsWith('M'))
    await page.getByRole('checkbox',{name:'Usar el tono de carrocería'}).check()
    assert((await state()).exteriorDetails.mirror.paint)
    await click('Encuadre')
    await canvas.click({position:{x:rect.width*.4,y:rect.height*.6}})
    assert(Math.abs((await state()).focus.x-40) < 1)
    if (id === 'mercedes-a200-progressive') {
      const opaque = await sharp(body).flop().flatten({background:'#88afce'}).webp().toBuffer()
      await open(fresh,opaque)
      await click('Preparar vehículo')
      const flipped = await state()
      assert.equal(flipped.direction,'right')
      assert(flipped.outline?.startsWith('M'))
      assert(flipped.geometry.hubs[0].x > flipped.geometry.hubs[1].x)
    }
  }
  const blank = await sharp({create:{width:600,height:300,channels:3,background:'#eee'}}).webp().toBuffer()
  await page.setViewportSize({width:390,height:844})
  await open({src:'media/blank.webp',geometry:{width:600,height:300,hubs:[]}},blank)
  await click('Preparar vehículo')
  const empty = await state()
  assert.deepEqual(empty.geometry.hubs,[])
  assert.equal(empty.rotation,false)
  assert(!empty.paintMask && !empty.outline && !empty.geometry.headlight && !empty.direction)
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  await canvas.click({position:{x:60,y:90}})
  await canvas.click({position:{x:270,y:90}})
  assert.equal((await state()).geometry.hubs.length,2)
  await click('Recorte')
  await click('Delimitar auto')
  const rect = await canvas.boundingBox()
  await page.mouse.move(rect.x+20,rect.y+20)
  await page.mouse.down()
  await page.mouse.move(rect.x+90,rect.y+20)
  await page.mouse.move(rect.x+90,rect.y+90)
  await page.mouse.move(rect.x+20,rect.y+90)
  await page.mouse.up()
  assert((await state()).outline?.startsWith('M'))
  await click('Deshacer')
  assert(!(await state()).outline)
  assert.deepEqual(errors,[])
  console.log('Calibración local verificada en dos perfiles, un recorte invertido y una toma sin información.')
} finally {
  await browser.close()
}
