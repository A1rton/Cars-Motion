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
    await page.waitForURL(base.href + hash(id,false))
    const detail = page.locator('#auto-ficha')
    const photo = detail.locator('.vd-photo').first()
    const noCover = id === 'mercedes-a200-progressive'
    if (noCover) await detail.locator('.vd-photo-empty').waitFor()
    else await photo.evaluate(img=>img.decode())
    const total = money(previewQuote({...definition,stages:[]},[]))
    assert.equal(await detail.locator('.vd-price strong').textContent(),total,id)
    assert.equal(await detail.locator('a[href$="/configurar"]').count(),0,id)
    for(const [width,height] of [[1440,900],[768,1024],[390,844],[320,568],[844,390]]) {
      await page.setViewportSize({width,height})
      await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
      assert.ok(await detail.evaluate(root=>{
        const image=root.querySelector('.vd-photo')
        if (image && (!image.naturalWidth || getComputedStyle(image).objectFit!=='contain')) return false
        return document.documentElement.scrollWidth<=innerWidth+1
      }),id+' '+width)
      if(capture && [390,1440].includes(width)) await page.screenshot({path:capture+'/'+id+'-'+width+'.png'})
    }
    console.log(id,'sin opciones, total',total)
  }
  assert.deepEqual(errors,[])
} finally { await browser.close() }
