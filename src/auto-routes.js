import { modelTitle } from '../backend/src/catalog-labels.ts'
import { revealContent } from './content-motion.js'
import { initCatalog } from './catalog.js'
import { initCatalogShowcase } from './catalog-showcase.js'
import { prepareButtonMotion } from './button-motion.js'
import { mountConfigurator } from './configurator.js'
import { initDetail } from './vehicle-detail.js'
import { connected, loadBrands, loadVehicles, publicData } from './public-inventory.js'
import { brands as demoBrands, vehicles as demoVehicles } from './catalog-data.js'

export function mountAutoRoutes({ signal, closeOverlays, reduced, refreshHome, updateBrands }) {
  const home = document.querySelector('#home-content')
  const listing = document.querySelector('#autos-catalogo')
  const detail = document.querySelector('#auto-ficha')
  const studio = document.querySelector('#auto-configurador')
  const views = [home, listing, detail, studio]
  let configurator
  if (window.parent !== window && location.search === '?showcase-preview=1' && location.hash === '#autos/preview') {
    for (const view of views) view.hidden = view !== listing
    document.body.classList.add('cm-preview')
    const origin = location.origin
    let preview
    window.addEventListener('message', event => {
      if (event.origin !== origin || event.source !== window.parent || event.data?.type !== 'showcase-preview' || preview) return
      listing.innerHTML = '<header class="cm-hero"></header>'
      preview = initCatalogShowcase(listing, new Map(), event.data.slides, event.data.index)
      prepareButtonMotion(listing)
      for (const link of listing.querySelectorAll('a')) {
        link.target = '_blank'
        link.rel = 'noopener'
      }
      preview.show(false)
    }, {signal})
    window.addEventListener('keydown', event => {
      if (event.key === 'Escape') window.parent.postMessage({type:'showcase-close'},origin)
    }, {signal})
    signal.addEventListener('abort', () => preview?.destroy(), {once:true})
    window.parent.postMessage({type:'showcase-ready'},origin)
    return
  }
  // Preview receives only the server-validated draft from its own admin frame.
  // It never queries a public vehicle, writes storage or creates a shareable URL.
  if (window.parent !== window && location.search === '?cfg-preview=1' && location.hash === '#autos/preview') {
    for (const view of views) view.hidden = view !== studio
    const origin = location.origin
    const close = () => window.parent.postMessage({type:'cfg-close'},origin)
    window.addEventListener('message', event => {
      if (event.origin !== origin || event.source !== window.parent || event.data?.type !== 'cfg-preview') return
      const {vehicle,definition} = event.data
      configurator?.destroy()
      configurator = mountConfigurator(studio, {...vehicle,brandName:vehicle.brand_name || vehicle.brandName},
        {connected:false,reduced,preview:definition})
    }, {signal})
    studio.addEventListener('click', event => {
      if (!event.target.closest('.cfg-brand a')) return
      event.preventDefault()
      close()
    }, {signal})
    window.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !studio.querySelector('dialog[open]')) close()
    },{signal})
    signal.addEventListener('abort', () => configurator?.destroy(), {once:true})
    window.parent.postMessage({type:'cfg-ready'},origin)
    return
  }
  const homeTitle = document.title
  const skip = document.querySelector('.skip-link')
  const navItems = document.querySelectorAll('.navigation a, .menu-primary a')
  let catalog, fiche, current = home, transition
  let request, snapshot, detailSnapshot, pendingAuto = false
  const status = document.createElement('section')
  status.className = 'inventory-status'
  status.setAttribute('role', 'status')
  status.hidden = true
  listing.before(status)
  const catalogHash = brand => brand && brand !== 'all' ? '#autos/' + brand : '#autos'
  function go(hash) {
    if (location.hash !== hash) {
      history.replaceState({ ...history.state, viewScroll: scrollY }, '')
      history.pushState({ fromCatalog: current === listing }, '', hash)
    }
    render()
  }
  function chooseBrand(brand) {
    const hash = catalogHash(brand)
    if (location.hash !== hash) history.pushState({}, '', hash)
  }
  async function render({ initial = false, restore = false, update = false } = {}) {
    const [, key, slug, section] = location.hash.split('/')
    const isCatalog = /^#autos(?:\/|$)/.test(location.hash)
    request?.abort()
    request = new AbortController()
    const active = request.signal
    let brands = demoBrands, vehicles = demoVehicles, model, catalogState, inventory
    pendingAuto = isCatalog
    const reference = isCatalog && key === 'referencia'
    const isDetail = isCatalog && (key === 'ficha' || reference)
    const configuring = isDetail && !reference && section === 'configurar'
    const view = configuring ? studio : isDetail ? detail : isCatalog ? listing : home
    const background = update && view === current && !view.hidden && status.hidden
    if (!background) status.hidden = true
    const experience = view === home && location.hash === '#experiencia'
    if (initial && view === home && !experience) return
    if (configurator && (view !== studio || !background)) {
      configurator.destroy()
      configurator = null
    }
    if (!background) closeOverlays()
    if (current === listing && view !== listing) catalog?.hide()
    if (current === detail && view !== detail) fiche?.hide?.()
    if (!background) transition?.revert()
    if (connected && isCatalog && !reference) {
      if (!background) {
        for (const element of views) element.hidden = true
        status.hidden = false
        status.textContent = 'Cargando ' + (isDetail ? 'la ficha…' : 'los vehículos…')
      }
      try {
        const [makers, data] = await Promise.all([loadBrands(active),
          isDetail ? publicData('vehicles/' + encodeURIComponent(slug || ''), active) : loadVehicles(active)])
        if (active.aborted) return
        brands = makers
        updateBrands?.(brands)
        if (isDetail) {
          model = data
          const updated = JSON.stringify([brands, model])
          if (background && updated === detailSnapshot && !configuring) return
          detailSnapshot = updated
        }
        else {
          inventory = data
          vehicles = data.items
          const updated = JSON.stringify([brands, data])
          if (background && updated === snapshot && !data.facets) return
          if (updated !== snapshot) {
            catalogState = catalog?.getState()
            catalog?.destroy()
            catalog = undefined
          }
          snapshot = updated
        }
      } catch (error) {
        if (active.aborted) return
        const missing = error.status === 404 && isDetail
        if (background && !missing) return
        configurator?.destroy()
        configurator = null
        for (const element of views) element.hidden = true
        status.hidden = false
        status.textContent = missing ? 'Esta publicación ya no está disponible. ' : 'No se pudo conectar con el inventario. '
        const action = document.createElement(missing ? 'a' : 'button')
        action.textContent = missing ? 'Volver a Autos' : 'Reintentar'
        if (missing) action.href = '#autos'
        else action.onclick = () => render()
        status.append(action)
        current = view
        document.title = 'Inventario | CarsMotion'
        window.scrollTo({ top: 0, behavior: 'instant' })
        return
      }
      status.hidden = true
    } else if (isDetail) {
      model = vehicles.find(item => item.id === slug)
      if (reference && model) model = { ...model, demo: false, condition:null, configuratorUrl:null, year: null, mileage: null, price: null }
      if (!model) { history.replaceState({}, '', '#autos'); return render() }
    }
    for (const element of views) {
      element.hidden = element !== view
    }
    let title = homeTitle
    if (view === listing) {
      catalog ??= initCatalog(listing, { navigateBrand: chooseBrand, brands, vehicles, inventory, connected, initialState: catalogState })
      await catalog.show(brands.some(brand => brand.id === key) ? key : 'all', current === home && !restore)
      if (active.aborted) return
      title = 'Autos | CarsMotion'
    } else if (view === studio) {
      if (model?.condition !== 'new' || !model.configuratorUrl) {
        history.replaceState(history.state, '', '#autos/ficha/' + encodeURIComponent(model.id))
        return render()
      }
      if (background && configurator) {
        configurator.refresh(model)
        return
      }
      configurator = mountConfigurator(studio, model, { connected, reduced })
      title = 'Configurar ' + modelTitle(model.name,model.version) + ' | CarsMotion'
    } else if (view === detail) {
      fiche ??= initDetail(detail, {
        back: () => history.state?.fromCatalog ? history.back() : go('#autos'),
      })
      fiche.show(model, brands)
      title = (model.brandName || brands.find(brand => brand.id === model.brand)?.name || model.brand) + ' ' + modelTitle(model.name,model.version) + ' | CarsMotion'
    } else {
      refreshHome()
    }
    document.title = title
    navItems.forEach(link => {
      const active = link.hash === (experience ? '#experiencia' : view === home ? '#inicio' : '#autos')
      if (active) link.setAttribute('aria-current', 'page')
      else link.removeAttribute('aria-current')
    })
    skip.href = view === home ? '#seleccion' : '#' + view.id
    skip.textContent = view === home ? 'Saltar a la selección' : 'Saltar al contenido'
    if (view !== home && view !== current && !restore && !reduced()) {
      const heading = view.querySelector('h1')
      if (heading) transition = revealContent(heading, { clearProps: 'opacity,transform' })
    }
    current = view
    if (background) return
    if (experience && !(restore && history.state?.viewScroll != null)) {
      const section = document.getElementById('experiencia')
      section.focus({ preventScroll: true })
      section.scrollIntoView({ block:'start', behavior:reduced() || initial ? 'instant' : 'smooth' })
      return
    }
    if (!initial) {
      const focusTarget = view.querySelector('h1[tabindex="-1"]') || view
      focusTarget.focus({ preventScroll: true })
    }
    window.scrollTo({ top: restore ? history.state?.viewScroll || 0 : 0, behavior: 'instant' })
  }
  // Keep native links for copying URLs, opening new tabs and keyboard activation.
  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    const link = event.target.closest('a[href^="#"]')
    if (!link) return
    if (link === skip) {
      event.preventDefault()
      const target = current === home ? document.getElementById('seleccion') : current
      target.focus({ preventScroll: true })
      target.scrollIntoView({ block: 'start', behavior: reduced() ? 'instant' : 'smooth' })
      return
    }
    if (link.matches('.footer-up') && current !== home) {
      event.preventDefault()
      current.focus({ preventScroll: true })
      window.scrollTo({ top: 0, behavior: reduced() ? 'instant' : 'smooth' })
      return
    }
    if (link.hash.startsWith('#autos') || link.hash === '#experiencia' || link.hash === '#inicio') {
      event.preventDefault()
      go(link.hash)
    }
  }, { signal })
  window.addEventListener('hashchange', () => {
    if (pendingAuto || current !== home || ['#experiencia','#inicio',''].includes(location.hash) || location.hash.startsWith('#autos')) render({ restore: true })
  }, { signal })
  if (connected && typeof BroadcastChannel === 'function') {
    const updates = new BroadcastChannel('carsmotion-inventory')
    updates.addEventListener('message', event => {
      if (event.data !== 'updated') return
      if (/^#autos(?:\/|$)/.test(location.hash)) {
        refreshHome({initial:true})
        render({ update: true })
      }
      else refreshHome()
    }, { signal })
    signal.addEventListener('abort', () => updates.close(), { once: true })
  }
  signal.addEventListener('abort', () => {
    request?.abort()
    configurator?.destroy()
    status.remove()
    transition?.kill()
    catalog?.destroy()
    fiche?.destroy()
  }, { once: true })
  render({ initial: true })
}
