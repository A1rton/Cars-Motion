import { modelTitle, publicVersion } from '../backend/src/catalog-labels.ts'
import Swiper from 'swiper'
import 'swiper/css'
import { money, offerText } from './public-inventory.js'
import { catalogIcon as icon } from './catalog-icons.js'
import gsap from 'gsap'
import { prepareButtonMotion } from './button-motion.js'
import './vehicle-detail.css'

function element(tag, className, text) {
  const node = document.createElement(tag)
  node.className = className
  if (text) node.textContent = text
  return node
}

function setCredit(node, image) {
  node.replaceChildren()
  node.hidden = !image.credit
  if (!image.credit) return
  const source = element('a', '', image.credit)
  source.href = image.source
  const license = element('a', '', 'CC BY-SA 4.0')
  license.href = image.licenseUrl
  for (const link of [source, license]) {
    link.target = '_blank'
    link.rel = 'noopener noreferrer'
  }
  node.append('Fotografía de ', source, ' · ', license)
}

function reduced() {
  return matchMedia('(prefers-reduced-motion: reduce)').matches ||
    document.documentElement.classList.contains('motion-paused')
}

const numbers = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 2 })

function display(value) {
  if (typeof value === 'boolean') return value ? 'Sí' : 'No'
  if (typeof value === 'number' && Number.isFinite(value)) return numbers.format(value)
  return typeof value === 'string' ? value.trim() : ''
}

function withUnit(value, unit) {
  return Number.isFinite(value) && value >= 0 ? numbers.format(value) + ' ' + unit : ''
}

function factList(fields) {
  const list = element('dl', 'vd-facts')
  for (const [label, value] of fields) {
    const formatted = display(value)
    if (!formatted) continue
    const row = element('div', 'vd-fact')
    row.append(element('dt', '', label), element('dd', '', formatted))
    list.append(row)
  }
  return list
}

// Destinations come from a verified listing. A URL is optional even when the
// vehicle has a published price or financing terms.
function destination(value) {
  if (typeof value !== 'string' || !value.trim()) return null
  try {
    const url = new URL(value)
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : null
  } catch {
    return null
  }
}

function renderSpecifications(section, vehicle) {
  section.replaceChildren()
  const groups = []
  if (vehicle.demo) {
    groups.push(['Unidad de ejemplo', [
      ['Año', String(vehicle.year)], ['Kilometraje', withUnit(vehicle.mileage, 'km')],
    ]])
  }
  if (vehicle.condition === 'used') {
    groups.push(['Estado e historial', [
      ['Año', vehicle.year?.toString()], ['Kilometraje', withUnit(vehicle.mileage, 'km')],
      ['Estado de la unidad', vehicle.unitState], ['Mantenimiento', vehicle.maintenance],
      ['Services registrados', vehicle.serviceRecords], ['Único dueño', vehicle.singleOwner],
      ['Garantía', vehicle.warranty],
    ]])
  }
  groups.push(['Especificaciones', [
    ['Denominación', vehicle.reference], ['Carrocería', vehicle.category], [vehicle.condition ? 'Color' : 'Color de la imagen', vehicle.color], ['Combustible', vehicle.fuel],
    ['Motor', vehicle.engine], ['Potencia', withUnit(vehicle.power, 'CV')],
    ['Transmisión', vehicle.transmission], ['Tracción', vehicle.drive],
    ['Control de tracción', vehicle.tractionControl], ['Dirección', vehicle.steering],
    ['Torque', vehicle.torque], ['Consumo', vehicle.consumption],
    ['Puertas', vehicle.doors], ['Plazas', vehicle.seats],
  ]])
  // Extended groups are optional arrays of documented { label, value } pairs.
  for (const [title, key] of [
    ['Rendimiento', 'performance'], ['Equipamiento exterior', 'exterior'],
    ['Equipamiento interior', 'interior'], ['Seguridad', 'safety'],
    ['Tecnología', 'technology'], ['Dimensiones', 'dimensions'],
  ]) {
    if (Array.isArray(vehicle[key])) groups.push([title, vehicle[key].map(fact => [fact.label, fact.value])])
  }
  groups.push(['Información comercial', [
    ['Año', vehicle.condition === 'new' && !vehicle.demo ? vehicle.year?.toString() : null],
    ['Garantía', vehicle.condition === 'new' ? vehicle.warranty : null],
    ['Disponibilidad', vehicle.availabilityLabel], ['Sucursal', vehicle.location],
    ['Financiación', vehicle.financing], ['Entrega inmediata', vehicle.immediate],
  ]])
  for (const [title, fields] of groups) {
    const list = factList(fields)
    if (!list.childElementCount) continue
    const block = element('section', 'vd-spec-group')
    block.append(element('h2', '', title), list)
    section.append(block)
  }
  if (vehicle.source) {
    const link = element('a', 'vd-source text-link', 'Ver documentación del fabricante')
    link.href = vehicle.source
    link.target = '_blank'
    link.rel = 'noopener noreferrer'
    link.insertAdjacentHTML('beforeend', icon('arrow-up-right'))
    section.append(link)
  }
}

export function initDetail(container, { back }) {
  container.innerHTML = `
    <div class="vd-shell">
      <div class="vd-nav">
        <a class="vd-back" href="#autos">${icon('arrow-left')}<span class="motion-underline">Volver a Autos</span></a>
        <button type="button" class="vd-expand vd-icon" data-motion-round aria-label="Ampliar fotografía">${icon('expand')}</button>
      </div>
      <div class="vd-layout">
        <h1 class="vd-heading" tabindex="-1"><span class="vd-maker"><img alt=""><span></span></span><span class="vd-name"></span><span class="vd-version"></span></h1>
        <p class="vd-photo-empty" hidden>Sin imagen</p>
        <section class="vd-gallery" aria-label="Fotografías del modelo" aria-roledescription="carrusel">
          <div class="vd-frame">
            <div class="swiper vd-slider" tabindex="0" aria-label="Galería del modelo">
              <div class="swiper-wrapper"></div>
            </div>
          </div>
          <div class="vd-strip">
            <div class="vd-thumbs" aria-label="Seleccionar fotografía" role="group"></div>
            <div class="vd-page-controls">
              <button class="vd-icon vd-prev" type="button" aria-label="Fotografía anterior">${icon('chevron-left')}</button>
              <span class="vd-counter" aria-live="polite" aria-atomic="true"></span>
              <button class="vd-icon vd-next" type="button" aria-label="Fotografía siguiente">${icon('chevron-right')}</button>
            </div>
          </div>
          <small class="vd-credit"></small>
        </section>
        <div class="vd-info">
          <p class="vd-condition"></p>
          <div class="vd-price"><span class="vd-price-label"></span><strong aria-hidden="true"></strong><span class="sr-only"></span></div>
          <p class="vd-offer"></p>
          <p class="vd-description"></p>
          <div class="vd-actions"></div>
        </div>
      </div>
      <div class="vd-specs"></div>
    </div>
    <dialog class="vd-lightbox" aria-labelledby="vd-view-title">
      <div class="vd-light-inner">
        <div class="vd-light-bar"><h2 id="vd-view-title"></h2>
          <button class="vd-icon vd-close" type="button" aria-label="Cerrar fotografía">${icon('x')}</button>
        </div>
        <img class="vd-light-photo" alt=""/>
        <div class="vd-light-bottom">
          <small class="vd-light-credit"></small>
          <div class="vd-light-controls">
            <button type="button" class="vd-icon vd-light-prev" aria-label="Fotografía anterior">${icon('chevron-left')}</button>
            <span class="vd-light-counter" aria-live="polite"></span>
            <button type="button" class="vd-icon vd-light-next" aria-label="Fotografía siguiente">${icon('chevron-right')}</button>
          </div>
        </div>
      </div>
    </dialog>`

  const find = (selector) => container.querySelector(selector)
  const dialog = find('.vd-lightbox')
  const slides = find('.swiper-wrapper')
  const thumbs = find('.vd-thumbs')
  const expand = find('.vd-expand')
  let model
  let slider
  let priceAnimation
  const thumbObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue
      const preview = entry.target
      preview.src = preview.dataset.src
      thumbObserver.unobserve(preview)
    }
  }, { root: thumbs, rootMargin:'0px 70px' })

  function revealThumb() {
    const selected = thumbs.querySelector('[aria-pressed="true"]')
    if (!selected) return
    const strip = thumbs.getBoundingClientRect()
    const item = selected.getBoundingClientRect()
    // Move only the strip, never the page behind the lightbox.
    if (item.left < strip.left || item.right > strip.right) {
      thumbs.scrollLeft += (item.left + item.right - strip.left - strip.right) / 2
    }
  }
  const resized = new ResizeObserver(revealThumb)
  resized.observe(thumbs)

  function syncPhoto(index) {
    const image = model.images[index]
    const label = `${index + 1} / ${model.images.length}`
    find('.vd-counter').textContent = label
    const current = thumbs.querySelector('[aria-pressed="true"]')
    if (current) current.setAttribute('aria-pressed', 'false')
    const selected = thumbs.children[index]
    if (selected) {
      selected.setAttribute('aria-pressed', 'true')
      if (thumbs.contains(document.activeElement)) selected.focus({ preventScroll:true })
      revealThumb()
    }
    // Native lazy loading can start all requests in a wide viewport.
    for (const offset of [0,1,-1]) {
      const count = model.images.length
      const i = (index + offset + count) % count
      const photo = slides.children[i].firstElementChild
      if (photo.hasAttribute('src')) continue
      photo.fetchPriority = offset ? 'low' : 'high'
      photo.src = model.images[i].src
    }
    setCredit(find('.vd-credit'), image)
    if (dialog.open) {
      find('.vd-light-photo').src = slides.children[index].firstElementChild.src
      find('.vd-light-photo').alt = image.alt
      find('.vd-light-counter').textContent = label
      setCredit(find('.vd-light-credit'), image)
    }
  }

  function go(index) {
    if (!slider) return
    const count = model.images.length
    slider.slideTo((index + count) % count, reduced() ? 0 : 320)
  }

  thumbs.addEventListener('click', event => {
    const thumb = event.target.closest('button')
    if (thumb) go(Number(thumb.dataset.index))
  })
  for (const selector of ['.vd-prev', '.vd-light-prev']) find(selector).onclick = () => go(slider.activeIndex - 1)
  for (const selector of ['.vd-next', '.vd-light-next']) find(selector).onclick = () => go(slider.activeIndex + 1)
  for (const target of [find('.vd-gallery'), dialog]) target.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    event.preventDefault()
    go(slider.activeIndex + (event.key === 'ArrowRight' ? 1 : -1))
  })
  expand.onclick = () => {
    dialog.showModal()
    syncPhoto(slider.activeIndex)
    find('.vd-close').focus({ preventScroll: true })
  }
  find('.vd-close').onclick = () => dialog.close()
  find('.vd-back').onclick = event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    back()
  }

  function hide() {
    priceAnimation?.kill()
    thumbObserver.disconnect()
    if (dialog.open) dialog.close()
    slider?.destroy(true, true)
    slider = undefined
    model = undefined
  }

  function show(vehicle, brands) {
    hide()
    model = vehicle
    const brand = brands.find(brand => brand.id === model.brand)
    const maker = vehicle.brandName || brand?.name || vehicle.brand
    find('.vd-maker img').hidden = !brand?.logo
    if (brand?.logo) find('.vd-maker img').src = brand.logo
    find('.vd-maker span').textContent = maker
    const title = modelTitle(model.name,model.version)
    const combined = model.reference?.toLowerCase().startsWith(model.name.toLowerCase() + ' ')
    const heading = combined ? title : model.name
    find('.vd-name').textContent = heading
    find('.vd-name').classList.toggle('vd-long-name', heading.length > 28)
    find('#vd-view-title').textContent = maker + ' ' + title
    const isNew = model.condition === 'new'
    const isUsed = model.condition === 'used'
    const isListing = isNew || isUsed
    const version = combined ? '' : publicVersion(model.version)
    find('.vd-version').textContent = version || ''
    find('.vd-version').hidden = !version
    find('.vd-condition').textContent = isListing ? [isNew ? 'Nuevo' : 'Usado', model.availabilityLabel].filter(Boolean).join(' · ') : 'Modelo de referencia'
    const price = find('.vd-price')
    price.hidden = !((model.demo || isListing) && Number.isFinite(model.price) && model.price >= 0 && ['ARS','USD'].includes(model.currency))
    if (!price.hidden) {
      const amount = price.querySelector('strong')
      const format = value => vehicle.currency + ' ' + numbers.format(value)
      const finalAmount = format(vehicle.price)
      amount.classList.toggle('vd-large-price', finalAmount.length > 17)
      price.querySelector('.vd-price-label').textContent = model.demo || model.priceIllustrative ? 'Precio de ejemplo' : isNew ? 'Precio base' : 'Precio'
      price.querySelector('.sr-only').textContent = finalAmount
      amount.textContent = finalAmount
      if (!reduced()) {
        const counter = { value: 0 }
        amount.textContent = format(0)
        priceAnimation = gsap.to(counter, {
          value: vehicle.price, duration: .82, ease: 'power3.out',
          onUpdate() {
            if (reduced()) {
              amount.textContent = finalAmount
              this.kill()
              return
            }
            amount.textContent = format(Math.round(counter.value))
          },
          onComplete() { amount.textContent = finalAmount },
        })
      }
    }
    const offer = find('.vd-offer')
    offer.hidden = !model.offer
    offer.textContent = offerText(model)
    if (model.offer && !price.hidden && model.previousPrice > model.price) {
      const previous = element('del', '', money(model.previousPrice, model.currency))
      offer.append(' · Antes ', previous)
    }
    const description = find('.vd-description')
    description.textContent = model.description || (isListing ? '' : 'La imagen presenta el modelo. Consultá por unidades, precios y disponibilidad.')
    description.hidden = !description.textContent
    const actions = find('.vd-actions')
    actions.replaceChildren()
    function addAction(label, url) {
      const href = destination(url)
      if (!href) return false
      const link = element('a', actions.childElementCount ? 'vd-secondary text-link' : 'pill-button button-dark', label)
      link.href = href
      link.insertAdjacentHTML('beforeend', icon('arrow-up-right'))
      actions.append(link)
      return true
    }
    const consult = destination(model.actions?.consult)
    if (isNew && model.configuratorUrl) {
      const configure = element('a', 'pill-button button-dark', 'Configurar vehículo')
      configure.href = '#autos/ficha/' + encodeURIComponent(model.id) + '/configurar'
      configure.insertAdjacentHTML('beforeend', icon('arrow-right'))
      actions.append(configure)
    } else if (consult && isNew && model.configurations?.length) {
      const options = document.createElement('select')
      const label = element('label', 'vd-configuration', 'Configurar vehículo')
      options.add(new Option('Elegí una combinación', ''))
      for (const option of model.configurations) options.add(new Option(option, option))
      label.append(options)
      actions.append(label)
      options.onchange = () => {
        if (!consult) return
        const url = new URL(consult)
        if (options.value) url.searchParams.set('text', (url.searchParams.get('text') || '') + '\nConfiguración: ' + options.value)
        actions.querySelector('a').href = url.href
      }
    }
    if (consult) addAction('Consultar por WhatsApp', consult)
    actions.hidden = !actions.childElementCount
    renderSpecifications(find('.vd-specs'), model)
    prepareButtonMotion(container)
    slides.replaceChildren()
    thumbs.replaceChildren()
    thumbs.scrollLeft = 0
    const hasImages = Boolean(model.images?.length)
    expand.hidden = !hasImages
    find('.vd-gallery').hidden = !hasImages
    find('.vd-photo-empty').hidden = hasImages
    find('.vd-layout').classList.toggle('vd-text-only', !hasImages)
    if (!hasImages) return
    const multiple = model.images.length > 1
    find('.vd-strip').hidden = !multiple
    find('.vd-light-controls').hidden = !multiple
    find('.vd-slider').tabIndex = multiple ? 0 : -1
    model.images.forEach((image, index) => {
      const photo = element('img', 'vd-photo')
      photo.alt = image.alt
      photo.decoding = 'async'
      photo.onerror = () => {
        if (model !== vehicle || !slides.contains(photo)) return
        if (image.small && image.small !== image.src && photo.getAttribute('src') !== image.small) {
          photo.src = image.small
          return
        }
        // Drop only the unusable view for this visit. Leave the stored gallery untouched.
        const remaining = model.images.filter(item => item !== image)
        const active = model.images[slider.activeIndex]
        show({...vehicle,images:remaining},brands)
        if (remaining.includes(active)) slider.slideTo(remaining.indexOf(active),0)
      }
      if (image.width && image.height) { photo.width = image.width; photo.height = image.height }
      const slide = element('div', 'swiper-slide')
      slide.setAttribute('role', 'group')
      slide.setAttribute('aria-label', `Fotografía ${index + 1} de ${model.images.length}`)
      slide.append(photo)
      slides.append(slide)
      if (!multiple) return
      const thumb = element('button', 'vd-thumb')
      thumb.type = 'button'
      thumb.dataset.index = index
      thumb.setAttribute('aria-pressed', 'false')
      thumb.setAttribute('aria-label', 'Mostrar fotografía ' + (index + 1))
      const preview = element('img', '')
      preview.alt = ''
      preview.dataset.src = image.small || image.src
      preview.decoding = 'async'
      preview.style.objectPosition = image.position || 'center'
      thumb.append(preview)
      thumbs.append(thumb)
      thumbObserver.observe(preview)
    })
    slider = new Swiper(find('.vd-slider'), {
      slidesPerView: 1, speed: reduced() ? 0 : 320, grabCursor: multiple,
      allowTouchMove: multiple, watchOverflow: true,
      on: {
        touchStart(swiper) { swiper.params.speed = reduced() ? 0 : 320 },
        slideChange(swiper) { syncPhoto(swiper.activeIndex) },
      },
    })
    syncPhoto(0)
  }
  function destroy() {
    hide()
    resized.disconnect()
    container.replaceChildren()
  }
  return { show, hide, destroy }
}
