// Playwright against Vite. Intercept only this browser's public responses.
// SQL pagination, permissions and publication are tested separately in backend/test.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { mkdir, mkdtemp, writeFile, rm } from 'node:fs/promises'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
const { chromium } = createRequire(new URL('../backend/package.json', import.meta.url))('playwright')
const url = process.argv[2] || 'http://127.0.0.1:43261/'
if (!['localhost','127.0.0.1'].includes(new URL(url).hostname)) throw Error('La prueba usa un servidor local.')
const shots = join(process.env.ARTIFACTS_DIR || '.work/admin-captures','publico')
await mkdir(shots, { recursive:true })
const sizes = [[320,568],[390,844],[430,932],[768,1024],[844,390],[1024,768],[1366,768],[1440,900],[1920,1080]]
const failures = new Set()
const check = (value, message) => { if (!value) failures.add(message) }
const vehicle = (count, index=0) => ({
  id:'auto-'+count+'-'+index, name:index === 1 ? 'Modelo'.repeat(17) : 'Serie 1',
  brand:'bmw', brandName:'BMW', version:'Edición de prueba con paquete de asistencia',
  condition:index === 1 ? 'used' : 'new', price:999999999999.99, currency:'ARS',
  transmission:'Automática', doors:5, availabilityLabel:'Disponible', category:'Compactos',
  description:'Unidad de prueba de la galería.', mileage:5200, year:2023,
  safety:[{label:'Seguridad', value:'Equipamiento'.repeat(25)}],
  images:Array.from({length:count},(_,i)=>({
    alt:'Foto '+(i+1), src:'/media/catalog/studio/bmw-serie-1-1600.webp?full='+i,
    small:'/media/catalog/studio/bmw-serie-1-800.webp?thumb='+i
  })),
})
const items = [5,0,1,15,30].map((count,i)=>vehicle(count,i))
const brands = [
  {id:'bmw',name:'BMW'},{id:'prueba',name:'Marca'.repeat(16)},
  {id:'toyota-local',name:'Toyota',logo:null},{id:'marca-de-prueba',name:' da ',logo:null},
]
const facets = {
  models:[{brand:'bmw',name:'Serie 1',version:items[0].version}],
  choices:{currency:['ARS'],singleOwner:[],offer:['false'],doors:['5'],category:['Compactos']},
}
async function fixture(page) {
  const photos = new Set(), queries = []
  page.setDefaultTimeout(5500)
  page.on('pageerror', error=>failures.add(error.message))
  page.on('request',request=>{
    const photo=new URL(request.url()).searchParams.get('full')
    if(photo!==null) photos.add(photo)
  })
  await page.route(url,async route=>{
    const res=await route.fetch()
    await route.fulfill({response:res,body:(await res.text()).replace('<head>','<head><meta name="carsmotion-inventory" content="connected">')})
  })
  await page.route('**/api/public/**',async route=>{
    const {pathname,searchParams:query}=new URL(route.request().url())
    const id=pathname.split('/').at(-1)
    if(id==='contact') return route.fulfill({json:{}})
    if(id==='brands') return route.fulfill({json:brands})
    if(id!=='vehicles') return route.fulfill({json:items.find(item=>item.id===id)})
    queries.push(query)
    const second=query.get('page')==='2'
    const selected=query.get('search') || query.has('condition')
    const result=selected ? items.slice(1,2) : second ? items.slice(-1)
      : [...items,...Array.from({length:13},(_,i)=>vehicle(1,10+i))]
    await route.fulfill({json:{items:result,total:selected?1:19,page:second?2:1,limit:18,
      ...(query.has('facets') ? {facets,showcase:[{...items[0],photo:{src:'/media/mustang-1600.webp'}}]}:{})}})
  })
  return {photos,queries}
}

async function inspect(page, name, selectors) {
  await page.evaluate(()=>document.fonts.ready)
  if(name.endsWith('-ficha')) await page.locator('.vd-thumb img[src]').first().waitFor()
  await page.locator('.vd-photo[src], .vd-thumb img[src], .vd-lightbox[open] .vd-light-photo').evaluateAll(images=>Promise.all(images.map(img=>img.decode())))
  const issues=await page.locator(selectors).evaluateAll(nodes=>{
    const result=[]
    for(const el of nodes){
      const rect=el.getBoundingClientRect()
      if(!rect.width || !rect.height)continue
      const css=getComputedStyle(el)
      const bounds=el.closest('dialog[open]')?.getBoundingClientRect()
      if(rect.left < (bounds?.left ?? 0)-1 || rect.right > (bounds?.right ?? innerWidth)+1
        || el.scrollWidth>el.clientWidth+2 && css.display!=='inline'
        || el.scrollHeight>el.clientHeight+2 && ['hidden','clip'].includes(css.overflowY)
        || el.matches('button,input,a') && rect.height<39)
        result.push([el.className || el.tagName,Math.round(rect.width),Math.round(rect.height),el.scrollWidth,el.scrollHeight].join('/'))
    }
    return result
  })
  for(const issue of issues) failures.add(name+' '+issue)
  await page.screenshot({path:join(shots,name+'.png')})
}

async function exercise(page,label) {
  const {queries}=await fixture(page)
  await page.goto(url)
  await page.locator('.inventory-tile').first().waitFor()
  await inspect(page,label+'-inicio','.hero-copy h1,.hero-copy .pill-button,.inventory-tile,.value-card,.footer-signoff,.footer-links a')
  if(await page.locator('.menu-toggle').isVisible()){
    await page.locator('.menu-toggle').click()
    await page.locator('.mobile-navigation.is-open').waitFor()
    await inspect(page,label+'-menu','.menu-primary > *,.menu-marques a')
    await page.keyboard.press('Escape')
    check(await page.locator('.menu-toggle').evaluate(el=>el===document.activeElement), label+' foco del menú')
  }
  await page.locator('.footer').scrollIntoViewIfNeeded()
  await inspect(page,label+'-pie','.footer-columns,.footer button,.footer-links a,.footer-signoff')
  await page.locator('.footer [data-page=nosotros]').click()
  await page.locator('#experiencia:focus').waitFor()
  check(!await page.locator('[data-page=financiacion]:visible').count(),label+' destinos')
  await page.locator('.footer a[href="#autos"]').first().click()
  await page.locator('.catalog-card').first().waitFor()
  check(queries.filter(q=>q.has('facets')).length===1 && !queries.some(q=>q.get('page')==='2'),label+' inventario anticipado')
  await inspect(page,label+'-autos','.cm-show-brand,.cm-show-caption,.cm-hero,.cm-show-model,.cm-hero-actions a,.cm-show-specs,.cm-result-head,.cm-card-info,.cm-model,.cm-version,.cm-unit-price,.cm-choice')
  await page.locator('.cm-search').scrollIntoViewIfNeeded()
  await inspect(page,label+'-tarjetas','.cm-search input,.cm-search-row,.cm-brands,.cm-brand,.cm-page-controls')
  const mobile=await page.locator('.cm-open-filters').isVisible()
  if(mobile)await page.locator('.cm-open-filters').click()
  const toyota = page.locator('.cm-brands [data-brand="toyota-local"] img')
  assert.match(await toyota.getAttribute('src'), /\/brands\/toyota\.svg$/)
  assert.ok(await toyota.evaluate(async img=>{ await img.decode(); return img.naturalWidth > 0 }))
  assert.equal(await page.locator('.cm-brands [data-brand="marca-de-prueba"]').count(), 0)
  assert.equal(await page.locator('.cm-brands [data-brand="prueba"]').count(), 1)
  await inspect(page,label+'-filtros','.cm-brands,.cm-brand,.cm-choice,.cm-group summary,.cm-filter-done')
  if(label==='390x844'){
    await page.locator('.cm-group summary').filter({hasText:'Precio'}).click()
    const field=page.locator('#catalog-priceMin')
    await field.focus()
    await page.setViewportSize({width:390,height:370})
    await page.waitForFunction(()=>{
      const {left,top,width,height}=document.activeElement.getBoundingClientRect()
      return document.elementFromPoint(left+width/2,top+height/2)===document.activeElement
    })
    await inspect(page,label+'-teclado','.cm-range input')
    await page.setViewportSize({width:390,height:844})
  }
  await page.locator('[data-condition=used]').click()
  if(mobile)await page.locator('.cm-filter-done').click()
  await page.locator('.cm-count').getByText('1 modelo',{exact:true}).waitFor()
  check((await page.locator('.cm-category').first().innerText()).includes('Usado'),label+' condición')
  await page.locator('.cm-card-link').first().click()
  await page.locator('.vd-photo-empty').waitFor()
  await inspect(page,label+'-sin-foto','.vd-heading,.vd-info,.vd-fact,.vd-name,.vd-price strong,.vd-version')
  await page.locator('.vd-back').click()
  await page.locator('.cm-clear').click()
  await page.locator('.cm-pages button').last().click()
  await page.locator('.cm-pages span').filter({hasText:'2 de 2'}).waitFor()
  await page.locator('.cm-card-link').first().click()
  await page.locator('.vd-thumb').last().waitFor()
  await inspect(page,label+'-ficha','.vd-shell,.vd-heading,.vd-info,.vd-fact,.vd-price strong,.vd-page-controls,.vd-icon,.vd-strip')
  await page.locator('.vd-expand').click()
  await inspect(page,label+'-ampliada','.vd-light-inner,.vd-light-bar,.vd-light-bottom,.vd-light-controls,.vd-light-photo,.vd-lightbox button')
  await page.keyboard.press('Escape')
  await page.locator('.vd-back').click()
  await page.locator('.cm-pages span').filter({hasText:'2 de 2'}).waitFor()
}

async function gallery(browser) {
  for(const count of [1,5,15,30]){
    const page=await browser.newPage({viewport:{width:320,height:568},reducedMotion:'reduce'})
    const {photos}=await fixture(page)
    const model=items.find(item=>item.images.length===count)
    await page.goto(url+'#autos/ficha/'+model.id)
    await page.locator('.vd-photo').first().waitFor()
    await page.evaluate(()=>document.fonts.ready)
    assert.ok(photos.size<=3,'Descarga inicial de originales')
    assert.equal(await page.locator('.vd-thumb').count(),count===1?0:count)
    if(count>1) {
      const slider=page.locator('.vd-slider')
      await slider.press('ArrowLeft')
      await page.waitForFunction(()=>{
        const strip=document.querySelector('.vd-thumbs')
        return strip.lastElementChild.matches('[aria-pressed=true]')
          && strip.lastElementChild.getBoundingClientRect().right<=strip.getBoundingClientRect().right+1
      })
      await slider.press('ArrowRight')
      for(let i=0;i<count;i++) {
        await page.locator('.vd-thumb').nth(i).click()
        const active=page.locator('.vd-thumb[aria-pressed=true]')
        assert.equal(await active.getAttribute('data-index'),String(i))
        check(await active.evaluate(el=>{
          const a=el.getBoundingClientRect(), b=el.parentElement.getBoundingClientRect()
          return a.width>=44 && a.height>=44 && a.left>=b.left-1 && a.right<=b.right+1
        }),count+' miniaturas, selección '+i)
      }
      await page.locator('.vd-expand').click()
      await page.keyboard.press('ArrowRight')
      await page.locator('.vd-light-counter').getByText('1 / '+count,{exact:true}).waitFor()
      await page.keyboard.press('Escape')
      assert.equal(await page.locator('.vd-thumb[aria-pressed=true]').getAttribute('data-index'),'0')
    }
    await page.close()
  }
}
const executablePath=process.env.CM_BROWSER || undefined
const browser=await chromium.launch({executablePath})
try {
  for (const [width,height] of sizes) {
    const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'})
    console.log(width,height)
    await exercise(page,width+'x'+height)
    await page.close()
  }
  await gallery(browser)
} finally {await browser.close()}
for (const zoom of [1.25,1.5,2]) {
  const profile=await mkdtemp(join(tmpdir(),'carsmotion-zoom-'))
  await mkdir(join(profile,'Default'))
  await writeFile(join(profile,'Default','Preferences'),JSON.stringify({partition:{default_zoom_level:{x:Math.log(zoom)/Math.log(1.2)}}}))
  const context=await chromium.launchPersistentContext(profile,{executablePath,channel:executablePath?undefined:'chromium',viewport:{width:1440,height:900},reducedMotion:'reduce'})
  try {
    const page=context.pages()[0]
    await exercise(page,'zoom-'+zoom*100)
    assert.ok(Math.abs((await page.evaluate(()=>devicePixelRatio))-zoom)<0.01)
  } finally {await context.close();if(profile.startsWith(join(tmpdir(),'carsmotion-zoom-')))await rm(profile,{recursive:true,force:true,maxRetries:3})}
}
assert.deepEqual([...failures],[])
console.log('OK: navegación, catálogo y paginación, ficha, galerías, diálogos y zoom.')
