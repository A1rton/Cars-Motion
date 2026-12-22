import assert from 'node:assert/strict'
import { mkdir, readdir, readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { previewQuote } from '../src/configurator-selection.js'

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
const browser = await chromium.launch({executablePath:process.env.CM_BROWSER || undefined})
const errors = []
const capture = process.env.CM_SCREENSHOTS
try {
  if (capture) await mkdir(capture, {recursive:true})
  const page = await browser.newPage({reducedMotion:'reduce'})
  page.setDefaultTimeout(10000)
  page.on('pageerror', e => errors.push(e.message))
  page.on('request', r => { if (/^https?:/.test(r.url()) && new URL(r.url()).origin !== base.origin) errors.push(r.url()) })
  for (const [id,definition] of templates) {
    await page.setViewportSize({width:1440,height:900})
    await page.goto(base.href + hash(id))
    await page.waitForFunction(expected => document.querySelector('.cfg-back')?.hash === expected, hash(id,false))
    const studio = page.locator('#auto-configurador')
    const photo = studio.locator('.cfg-art img')
    const noCover = id === 'mercedes-a200-progressive'
    if (noCover) await studio.locator('.cfg-image-note').filter({hasText:'Sin imagen'}).waitFor()
    else await photo.waitFor()
    const total = money(previewQuote({...definition,stages:[]},[]))
    assert.equal(await studio.locator('.cfg-price strong').textContent(), total,id)
    const tabs = studio.locator('.cfg-nav button')
    assert.equal(await tabs.count(),1,id)
    assert.equal(await studio.locator('.cfg-option').count(),0,id)
    assert.ok(await tabs.last().isHidden())
    assert.equal(await studio.getByText('Equipamiento de serie').count(),0)
    assert.ok((await studio.locator('.cfg-bill').textContent()).includes(total),id)
    for(const [width,height] of [[1440,900],[768,1024],[390,844],[320,568],[844,390]]) {
      await page.setViewportSize({width,height})
      await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
      const problem = await studio.evaluate(root=>{
        const box=sel=>root.querySelector(sel).getBoundingClientRect()
        const car=root.querySelector('.cfg-art img')
        const art=box('.cfg-art'), top=box('.cfg-top'), summary=box('.cfg-summary')
        const nav=box('.cfg-nav'), active=box('.cfg-nav [aria-current]')
        if (car && (!car.complete || !car.naturalWidth || car.height < 30)) return 'foto faltante'
        if (car && (car.width>car.naturalWidth+1 || Math.abs(car.width/car.height-car.naturalWidth/car.naturalHeight)>.04 || car.getBoundingClientRect().bottom >= art.bottom)) return 'escala'
        if (art.y < top.bottom-1 || art.bottom > summary.y+1 || art.x<0 || art.right>innerWidth+1) return 'encuadre'
        if (document.documentElement.scrollWidth>innerWidth+1 || summary.bottom>innerHeight+1) return 'desborde'
        if (active.right>nav.right+1 || active.left<nav.left-1) return 'navegación'
        return null
      })
      assert.equal(problem,null,id+' '+width+' · '+problem)
      if(capture && [390,1440].includes(width)) await page.screenshot({path:capture+'/'+id+'-'+width+'.png'})
    }
    console.log(id,'sin opciones, total',total)
  }
  assert.deepEqual(errors,[])
} finally { await browser.close() }
