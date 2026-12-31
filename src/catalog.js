import { modelTitle, publicVersion, searchTerms } from '../backend/src/catalog-labels.ts'
import { prepareButtonMotion } from './button-motion.js'
import { fields, ranges, conditionNames, known, validPrice, matchesFilters, labelFor, normalize, collator } from './catalog-filters.js'
import { Flip } from 'gsap/Flip'
import { loadVehicles, money, offerText } from './public-inventory.js'
import { demoShowcase, initCatalogShowcase } from './catalog-showcase.js'
import { catalogIcon as icon } from './catalog-icons.js'
import './catalog.css'

function el(tag, className, text) {
  const node = document.createElement(tag)
  node.className = className
  if (text) node.textContent = text
  return node
}

function buildCard(vehicle, maker) {
  const photo = vehicle.images?.[0]
  const card = el('article', 'catalog-card')
  card.dataset.id = vehicle.id
  const link = el('a', 'cm-card-link')
  link.href = '#autos/ficha/' + vehicle.id
  const version = publicVersion(vehicle.version)
  const identity = [maker, modelTitle(vehicle.name, version), vehicle.year].filter(Boolean).join(' ')
  link.setAttribute('aria-label', 'Ver ficha de ' + identity)
  const frame = el('div', 'cm-card-frame')
  if (photo) {
    const img = el('img', 'cm-photo')
    img.onerror = () => {
      if (img.hasAttribute('srcset') && photo.small && photo.small !== photo.src) {
        const alternate = img.currentSrc === new URL(photo.src, document.baseURI).href ? photo.small : photo.src
        img.removeAttribute('srcset')
        img.src = alternate
      } else frame.replaceChildren(el('span', 'cm-photo-empty', 'Sin imagen'))
    }
    img.src = photo.small || photo.src
    img.srcset = (photo.small || photo.src) + ' 800w, ' + photo.src + ' 1600w'
    img.sizes = '(min-width: 1450px) 22vw, (min-width: 901px) 32vw, (min-width: 620px) 45vw, 95vw'
    img.alt = photo.alt
    img.loading = 'lazy'
    img.decoding = 'async'
    img.style.objectPosition = photo.position || '50% 50%'
    frame.append(img)
  } else frame.append(el('span', 'cm-photo-empty', 'Sin imagen'))
  const info = el('div', 'cm-card-info')
  info.append(el('p', 'cm-maker', maker), el('h3','cm-model',vehicle.name))
  const subtitle = [version,vehicle.year].filter(Boolean).join(' · ')
  if (subtitle) info.append(el('p', 'cm-version', subtitle))
  const gearbox = vehicle.transmission
  const drivetrain = [conditionNames[vehicle.condition], gearbox, vehicle.doors && vehicle.doors + '\u00a0puertas'].filter(Boolean).join(' · ')
  if (drivetrain) info.append(el('p', 'cm-category', drivetrain))
  if (!vehicle.demo) {
    const summary = [vehicle.condition === 'used' && Number.isFinite(vehicle.mileage) && vehicle.mileage.toLocaleString('es-AR') + ' km',
      vehicle.availability === 'out_of_stock' && vehicle.availabilityLabel].filter(Boolean)
    if (summary.length) info.append(el('p', 'cm-category', summary.join(' · ')))
    if (validPrice(vehicle)) info.append(el('strong', 'cm-unit-price', money(vehicle.price, vehicle.currency) + (vehicle.priceIllustrative ? ' · Demo' : '')))
    if (vehicle.offer) info.append(el('span', 'cm-offer', offerText(vehicle)))
  }
  link.append(frame, info)
  card.append(link)
  if (vehicle.condition === 'new' && vehicle.configuratorUrl) {
    const configure = el('a', 'cm-card-config text-link', 'Configurar')
    configure.href = '#autos/ficha/' + encodeURIComponent(vehicle.id) + '/configurar'
    configure.setAttribute('aria-label', 'Configurar ' + identity)
    configure.insertAdjacentHTML('beforeend', icon('arrow-right'))
    card.append(configure)
  }
  return card
}


export function initCatalog(container, { navigateBrand, brands, vehicles, inventory, connected, initialState }) {
  const facets = inventory?.facets
  let page = facets ? initialState?.page || 1 : 1
  let request, timer
  const brandName = new Map(brands.map(brand => [brand.id, brand.name]))
  const maker = vehicle => vehicle.brandName || brandName.get(vehicle.brand) || vehicle.brand
  const fullName = vehicle => maker(vehicle) + ' ' + vehicle.name
  const filters = { ...initialState?.filters }
  let animation
  const smallViewport = matchMedia('(max-width: 900px)')
  container.innerHTML = `
    <header class="cm-hero"></header>
    <div class="cm-content"><div class="cm-layout">
      <section class="cm-results" aria-labelledby="cm-models">
        <header class="cm-result-head"><div><h2 id="cm-models">Modelos</h2><span class="cm-count" role="status"></span></div>
          <label class="cm-order"><span>Ordenar por</span><select id="catalog-order"><option value="featured">Destacados</option><option value="asc">Marca A–Z</option><option value="desc">Marca Z–A</option></select></label>
        </header>
        <div class="cm-search-row">
          <div class="cm-search"><label for="cm-query">${icon('search')}<span class="sr-only">Buscar marca o modelo</span></label><input id="cm-query" type="search" maxlength="150" placeholder="Marca o modelo" autocomplete="off">
            <button type="button" class="cm-query-clear" aria-label="Borrar búsqueda" hidden>${icon('x')}</button>
          </div>
          <button type="button" class="cm-open-filters cm-filter-open pill-button button-dark" aria-haspopup="dialog" aria-controls="cm-dialog">${icon('sliders-horizontal')} Filtros <span data-filter-count hidden></span></button>
        </div>
        <div class="cm-active cm-chips" role="group" aria-label="Filtros activos" hidden><button type="button" class="cm-clear text-link" data-catalog-reset>Limpiar todo</button></div>
        <div class="cm-grid"></div>
        <nav class="cm-pages" aria-label="Páginas del catálogo" hidden>
          <button type="button" aria-label="Página anterior">${icon('chevron-left')}</button>
          <span role="status"></span><button type="button" aria-label="Página siguiente">${icon('chevron-right')}</button>
        </nav>
        <div class="cm-failed" role="alert" hidden>No se pudieron cargar los resultados. <button type="button">Reintentar</button></div>
        <div class="catalog-empty" hidden><h3></h3><p></p></div>
      </section>
      <aside class="cm-sidebar" aria-label="Filtrar catálogo"><div class="cm-filter-panel">
        <div class="cm-panel-head"><h2 id="cm-filter-title">Filtros</h2>
          <span role="status" data-mobile-results></span>
          <button type="button" class="text-link cm-remove" hidden>Quitar filtros</button>
          <button type="button" data-motion-icon class="cm-close-filters button-light" aria-label="Cerrar filtros">${icon('x')}</button></div>
        <div class="cm-filter-groups"></div>
        <button type="button" class="cm-filter-done pill-button button-dark">Ver resultados ${icon('arrow-right')}</button>
      </div></aside>
    </div></div>
    <dialog id="cm-dialog" class="cm-filter-dialog" aria-labelledby="cm-filter-title"></dialog>`

  const find = selector => container.querySelector(selector)
  function createCard(vehicle) {
    const card = buildCard(vehicle, maker(vehicle))
    prepareButtonMotion(card)
    return card
  }
  const cards = new Map(vehicles.map(vehicle => [vehicle.id, createCard(vehicle)]))
  let currentItems = vehicles
  const slides = connected ? inventory?.showcase || [] : demoShowcase(vehicles, maker)
  const showcase = initCatalogShowcase(container, cards, slides)
  const pages = find('.cm-pages')
  const failed = find('.cm-failed')
  const grid = find('.cm-grid')
  const search = find('input[type=search]')
  const order = find('#catalog-order')
  search.value = initialState?.search || ''
  order.value = initialState?.order || 'featured'
  const active = find('.cm-active')
  const clear = find('.cm-clear')
  const dialog = find('.cm-filter-dialog')
  const panel = find('.cm-filter-panel')
  const controls = new Map()

  function group(title, expanded = false) {
    const group = el('details', 'cm-filter-group cm-group')
    group.open = expanded
    const summary = el('summary', '', title)
    summary.insertAdjacentHTML('beforeend', icon('chevron-down'))
    const content = el('div', 'cm-fields')
    group.append(summary, content)
    find('.cm-filter-groups').append(group)
    return content
  }

  function choices(parent, key, options) {
    const buttons = el('div', key === 'brand' ? 'cm-brands' : 'cm-conditions')
    buttons.setAttribute('role', 'group')
    buttons.setAttribute('aria-label', fields[key])
    for (const {id, name, logo} of options) {
      const button = el('button', key === 'brand' ? 'cm-brand' : 'cm-choice')
      button.type = 'button'
      button.dataset[key] = id
      button.setAttribute('aria-label', name)
      if (logo) {
        const img = el('img', '')
        img.alt = ''
        img.src = logo
        button.title = name
        button.append(img)
      } else {
        if (key === 'brand' && name.length > 18) button.classList.add('cm-brand-long')
        button.textContent = name
        button.dataset.motionPlain = ''
      }
      button.onclick = () => change(key, id === 'all' ? '' : id)
      buttons.append(button)
    }
    parent.append(buttons)
  }

  function addSelect(parent, key) {
    const field = el('label', 'cm-field')
    const select = el('select', '')
    select.id = key === 'category' ? 'catalog-body' : 'catalog-' + key
    select.setAttribute('aria-label', fields[key])
    select.onchange = () => change(key, select.value)
    field.append(el('span', '', fields[key]), select)
    parent.append(field)
    controls.set(key, select)
  }

  function addRange(parent, minKey, maxKey) {
    const pair = el('div', 'cm-range')
    for (const key of [minKey, maxKey]) {
      const field = el('label', 'cm-field')
      const input = el('input', '')
      input.type = 'number'
      input.id = 'catalog-' + key
      input.min = '0'
      input.step = ranges[key] !== 'price' ? '1' : 'any'
      input.inputMode = ranges[key] !== 'price' ? 'numeric' : 'decimal'
      input.placeholder = 'Sin límite'
      input.oninput = () => {
        if (!input.validity.valid) { input.reportValidity(); return }
        change(key, input.value)
      }
      field.append(el('span', '', fields[key]), input)
      pair.append(field)
      controls.set(key, input)
    }
    parent.append(pair)
  }

  const conditions = facets?.choices.condition || (facets ? ['new','used'] : [...new Set(vehicles.map(v => v.condition).filter(Boolean))])
  const hasUsed = conditions.includes('used')
  const offers = facets?.choices.offer?.includes('true') || vehicles.some(v => v.offer)
  const owners = facets?.choices.singleOwner?.length || vehicles.some(v => v.condition === 'used' && known(v.singleOwner))
  if (conditions.length > 1 || filters.condition || offers || owners) {
    const condition = group('Condición', true)
    if (conditions.length > 1 || filters.condition) {
      choices(condition, 'condition', [{id:'all',name:'Todos'}, {id:'new',name:'Nuevos'}, {id:'used',name:'Usados'}])
    }
    if (offers) addSelect(condition, 'offer')
    if (owners) addSelect(condition, 'singleOwner')
  }
  const models = group('Marca y modelo', true)
  choices(models, 'brand', [{id:'all',name:'Todas'}, ...brands])
  for (const key of ['name', 'category', 'version']) addSelect(models, key)
  const amounts = group(hasUsed ? 'Precio, año y kilómetros' : 'Precio y año')
  const currencies = facets?.choices.currency || [...new Set(vehicles.filter(validPrice).map(v => v.currency))]
  let priceCurrency = currencies.includes(initialState?.priceCurrency) ? initialState.priceCurrency : currencies.includes('ARS') ? 'ARS' : currencies[0] || 'ARS'
  if (currencies.length > 1) {
    const label = el('label', 'cm-field', 'Moneda del precio')
    const unit = el('select', '')
    for (const code of currencies) unit.add(new Option(code, code))
    unit.value = priceCurrency
    unit.onchange = () => { priceCurrency = unit.value; render() }
    label.append(unit)
    amounts.append(label)
  }
  addRange(amounts, 'priceMin', 'priceMax')
  addRange(amounts, 'yearMin', 'yearMax')
  if (hasUsed || filters.mileageMin || filters.mileageMax) addRange(amounts, 'mileageMin', 'mileageMax')
  const specs = group('Características técnicas')
  for (const key of ['fuel','tractionControl','doors','transmission','steering']) addSelect(specs, key)

  function updateControls() {
    const models = facets?.models || vehicles
    const withinBrand = filters.brand ? models.filter(v => v.brand === filters.brand) : models
    for (const [key, control] of controls) {
      if (ranges[key]) {
        control.placeholder = ranges[key] === 'price' ? priceCurrency : 'Sin límite'
        if (control.value !== (filters[key] || '')) control.value = filters[key] || ''
        continue
      }
      let source = vehicles
      if (key === 'singleOwner') source = vehicles.filter(v => v.condition === 'used')
      if (key === 'name') source = withinBrand
      if (key === 'version') source = withinBrand.filter(v => publicVersion(v.version) && (!filters.name || v.name === filters.name))
      const values = (facets?.choices[key] || [...new Set(source.map(v => v[key]).filter(known).map(String))]).sort(collator.compare)
      const signature = JSON.stringify(values)
      if (control.dataset.options !== signature) {
        control.replaceChildren(new Option(values.length ? 'Todos' : 'Sin datos publicados',''))
        for (const value of values) control.add(new Option(labelFor(key, value, brandName), value))
        control.dataset.options = signature
      }
      control.disabled = !values.length || (key === 'singleOwner' && filters.condition === 'new')
      control.value = filters[key] || ''
    }
    for (const button of panel.querySelectorAll('[data-brand], [data-condition]')) {
      const key = button.hasAttribute('data-brand') ? 'brand' : 'condition'
      button.setAttribute('aria-pressed', String(button.dataset[key] === (filters[key] || 'all')))
    }
  }

  function setBrand(value) {
    if ((filters.brand || '') !== value) {
      delete filters.name
      delete filters.version
    }
    if (value) filters.brand = value
    else delete filters.brand
  }

  function change(key, value) {
    if (key === 'brand') { setBrand(value); navigateBrand(value || 'all') }
    else if (value) filters[key] = value
    else delete filters[key]
    if (key === 'name') delete filters.version
    if (key === 'condition' && value === 'new') delete filters.singleOwner
    render(!ranges[key], Boolean(ranges[key]))
  }

  function chips() {
    active.querySelectorAll('.cm-chip').forEach(chip => chip.remove())
    const entries = Object.entries(filters).map(([key, value]) => [key, fields[key] + ' · ' + labelFor(key, value, brandName) + (ranges[key] === 'price' ? ' ' + priceCurrency : '')])
    find('.cm-query-clear').hidden = !search.value
    for (const [key, label] of entries) {
      const chip = el('button', 'cm-chip', label)
      chip.type = 'button'
      chip.setAttribute('aria-label', 'Quitar filtro ' + label)
      chip.insertAdjacentHTML('beforeend', icon('x'))
      chip.onclick = () => {
        change(key, '')
        const nextFocus = active.querySelector('.cm-chip') || search
        nextFocus.focus({preventScroll:true})
      }
      active.insertBefore(chip, clear)
    }
    active.hidden = !entries.length
    const count = find('[data-filter-count]')
    count.hidden = !entries.length
    count.textContent = entries.length || ''
  }

  function state() {
    return { filters: { ...filters }, search: search.value, order: order.value, priceCurrency, page }
  }

  function cancelRequest() {
    clearTimeout(timer)
    request?.abort()
    grid.removeAttribute('aria-busy')
  }

  function render(animate = false, debounce = false, targetPage = 1, initial = false) {
    cancelRequest()
    page = targetPage
    updateControls()
    chips()
    failed.hidden = true
    if (facets) {
      if (initial && page === 1 && !search.value && !Object.keys(filters).length && order.value === 'featured') {
        displayPage(inventory)
        return
      }
      request = new AbortController()
      grid.setAttribute('aria-busy', 'true')
      find('[data-mobile-results]').textContent = 'Buscando…'
      find('.cm-remove').hidden = true
      if (debounce) timer = setTimeout(() => fetchPage(request.signal), 220)
      else return fetchPage(request.signal)
      return
    }
    const tokens = searchTerms(normalize(search.value))
    const selected = vehicles.filter(v => {
      if (!matchesFilters(v, filters, priceCurrency)) return false
      const fields = [maker(v), v.name, v.category, publicVersion(v.version)].map(value => normalize(value).replace(/[\s-]/g, ''))
      return tokens.every(token => fields.some(field => field.includes(token)))
    })
    if (connected && order.value === 'featured') selected.sort((a,b) => Number(b.featured) - Number(a.featured))
    if (order.value !== 'featured') {
      const direction = order.value === 'asc' ? 1 : -1
      selected.sort((a,b) => direction * collator.compare(fullName(a), fullName(b)))
    }
    display(selected, selected.length, animate)
  }

  async function fetchPage(signal) {
    try {
      const result = await loadVehicles(signal, state())
      if (signal.aborted) return
      if (!result.items.length && page > 1) return render(false, false, Math.max(1, Math.ceil(result.total / result.limit)))
      displayPage(result)
    } catch {
      if (signal.aborted) return
      grid.replaceChildren()
      find('.cm-count').textContent = 'Sin conexión'
      find('[data-mobile-results]').textContent = 'Sin conexión'
      find('.catalog-empty').hidden = pages.hidden = true
      failed.hidden = false
    } finally {
      if (!signal.aborted) grid.removeAttribute('aria-busy')
    }
  }

  function displayPage(result) {
    if (currentItems !== result.items) {
      for (const card of cards.values()) showcase.forget?.(card)
      cards.clear()
      currentItems = result.items
      for (const item of currentItems) {
        const card = createCard(item)
        cards.set(item.id, card)
        showcase.watch?.(card)
      }
    }
    display(currentItems, result.total, false)
  }

  function display(selected, total, animate) {
    animation?.progress(1).kill()
    const canMove = animate && !container.hidden && !matchMedia('(prefers-reduced-motion: reduce)').matches &&
      !document.documentElement.classList.contains('motion-paused')
    const survivors = selected.map(v => cards.get(v.id)).filter(card => grid.contains(card))
    const before = canMove && survivors.length ? Flip.getState(survivors) : null
    const next = selected.map(v => cards.get(v.id))
    if (grid.childElementCount !== next.length || next.some((card, i) => card !== grid.children[i])) {
      grid.replaceChildren(...next)
    }
    if (before) animation = Flip.from(before, { targets:survivors, duration:.5, ease:'power2.inOut' })
    find('.cm-count').textContent = total === 1 ? '1 modelo' : total + ' modelos'
    find('[data-mobile-results]').textContent = find('.cm-count').textContent
    find('.cm-remove').hidden = total > 0 || !Object.keys(filters).length
    const pageCount = facets ? Math.ceil(total / inventory.limit) : 1
    pages.hidden = pageCount <= 1
    pages.firstElementChild.disabled = page <= 1
    pages.lastElementChild.disabled = page >= pageCount
    pages.querySelector('span').textContent = 'Página ' + page + ' de ' + pageCount
    const empty = find('.catalog-empty')
    empty.hidden = selected.length > 0
    if (!selected.length) {
      empty.querySelector('h3').textContent = vehicles.length ? 'Sin resultados para esta selección.' : 'Todavía no hay vehículos publicados.'
      empty.querySelector('p').hidden = !vehicles.length
      empty.querySelector('p').textContent = Object.keys(filters).length
        ? 'Probá quitar un filtro o cambiar la búsqueda.' : 'Revisá cómo está escrito o probá con otra marca o modelo.'
    }
  }

  function clearAll() {
    controls.forEach(control => { if (control.tagName === 'INPUT') control.value = '' })
    page = 1
    Object.keys(filters).forEach(key => delete filters[key])
    search.value = ''
    order.value = 'featured'
  }
  function reset() {
    clearAll()
    navigateBrand('all')
    render(true)
    search.focus({preventScroll:true})
  }

  function mountPanel() {
    if (!smallViewport.matches && dialog.open) dialog.close()
    const host = smallViewport.matches ? dialog : find('.cm-sidebar')
    if (panel.parentElement !== host) host.append(panel)
  }
  mountPanel()
  smallViewport.addEventListener('change', mountPanel)
  function sizeDialog() {
    if (!dialog.open || !window.visualViewport) return
    dialog.style.setProperty('--visible-height', window.visualViewport.height + 'px')
    if (dialog.contains(document.activeElement) && document.activeElement.matches('input')) {
      document.activeElement.scrollIntoView({ block: 'nearest', behavior: 'instant' })
    }
  }
  window.visualViewport?.addEventListener('resize', sizeDialog)
  find('.cm-open-filters').onclick = () => {
    dialog.showModal()
    sizeDialog()
  }
  find('.cm-close-filters').onclick = find('.cm-filter-done').onclick = () => dialog.close()
  dialog.onclick = event => { if (event.target === dialog) dialog.close() }
  async function jump(step) {
    if (grid.hasAttribute('aria-busy')) return
    await render(false, false, page + step)
    if (!container.isConnected || container.hidden || dialog.open || grid.hasAttribute('aria-busy')) return
    const target = failed.hidden ? find('.cm-card-link') || search : failed.querySelector('button')
    target.focus({preventScroll:true})
    target.scrollIntoView({ block:'start', behavior:'instant' })
  }
  pages.firstElementChild.onclick = () => jump(-1)
  pages.lastElementChild.onclick = () => jump(1)
  failed.querySelector('button').onclick = () => jump(0)
  search.oninput = () => render(false, true)
  order.onchange = () => render(true)
  clear.onclick = reset
  find('.cm-query-clear').onclick = () => {
    search.value = ''
    search.focus({preventScroll:true})
    render()
  }
  find('.cm-remove').onclick = () => {
    for (const key of Object.keys(filters)) delete filters[key]
    navigateBrand('all')
    render()
    find('.cm-close-filters').focus()
  }
  prepareButtonMotion(container)
  return {
    getState: state,
    show(brand, fresh) {
      if (fresh) clearAll()
      const requested = brandName.has(brand) ? brand : ''
      if ((filters.brand || '') !== requested) page = 1
      setBrand(requested)
      const rendered = render(false, false, page, true)
      showcase.show(fresh)
      return rendered
    },
    hide() { cancelRequest(); showcase.hide() },
    destroy() {
      cancelRequest()
      window.visualViewport?.removeEventListener('resize', sizeDialog)
      showcase.destroy()
      smallViewport.removeEventListener('change', mountPanel)
      if (dialog.open) dialog.close()
      animation?.kill()
      container.replaceChildren()
    }
  }
}
