import gsap from 'gsap'
import { catalogIcon as icon } from './catalog-icons.js'
import { prepareButtonMotion } from './button-motion.js'
import { brands, demoDefinition } from './catalog-data.js'
import { publicData, money } from './public-inventory.js'
import { standardSelection, changeSelection, previewQuote } from './configurator-selection.js'
import { componentPicture, modelFigures } from './configurator-components.js'
import { findProfile } from './configurator-profile.js'
import { createScene, optionPreview } from './configurator-scene.js'
import { createPriceDisplay } from './configurator-price.js'
import './configurator.css'

function element(tag, className, value) {
  const node = document.createElement(tag)
  if (className) node.className = className
  if (value != null) node.textContent = value
  return node
}

export function mountConfigurator(root, vehicle, { connected, reduced }) {
  const endpoint = 'vehicles/' + encodeURIComponent(vehicle.id) + '/configurator'
  let definition, art, revision, stages = [], selected = [], index = 0, quote, quoteRequest, loadRequest, motion
  root.innerHTML = `<div class="cfg-shell">
    <section class="cfg-art" aria-label="Vista de la configuración">
      <div class="cfg-viewport"></div>
      <div class="cfg-plate" hidden><span class="cfg-sample" hidden></span>
        <strong class="cfg-plate-title"></strong><p class="cfg-plate-meta"></p></div>
      <p class="cfg-image-note"></p>
    </section>
    <div class="cfg-top">
      <div class="cfg-brand"><a class="cfg-back" data-motion-icon aria-label="Volver a la ficha" title="Volver a la ficha">${icon('arrow-left')}</a>
        <a href="#inicio" aria-label="CarsMotion, inicio"><img alt="CarsMotion" src="${import.meta.env.BASE_URL}media/logo.webp"></a>
      </div>
      <nav class="cfg-nav" aria-label="Etapas de configuración"></nav>
      <div class="cfg-price" aria-busy="true">
        <span class="cfg-price-caption" aria-hidden="true">
          <span class="cfg-price-label">Calculando…</span>
          <span class="cfg-price-delta"></span>
        </span>
        <strong aria-hidden="true">—</strong>
        <span class="sr-only" role="status"></span>
      </div>
    </div>
    <p class="cfg-notice" role="status" hidden></p>
    <div class="cfg-work" hidden>
      <div class="cfg-identity"><span class="cfg-maker"></span><h1 tabindex="-1"></h1></div>
      <section class="cfg-choices" aria-labelledby="cfg-stage-title">
        <div class="cfg-dock">
          <div class="cfg-caption">
            <p class="cfg-index"></p><h2 id="cfg-stage-title" tabindex="-1"></h2>
            <p class="cfg-description"></p>
          </div>
          <div class="cfg-options-row">
            <button class="brand-arrow brand-prev" type="button" aria-label="Colores anteriores" aria-controls="cfg-options" hidden>${icon('arrow-left')}</button>
            <div class="cfg-options" id="cfg-options"></div>
            <button class="brand-arrow brand-next" type="button" aria-label="Colores siguientes" aria-controls="cfg-options" hidden>${icon('arrow-right')}</button>
          </div>
          <div class="cfg-controls"><button class="cfg-prev" type="button" data-motion-icon aria-label="Etapa anterior">${icon('arrow-left')}</button>
            <button class="cfg-next pill-button button-dark" type="button"></button></div>
        </div>
        <div class="cfg-summary" hidden></div>
        <button class="cfg-info" type="button" aria-haspopup="dialog" data-motion-plain>Datos y fuentes</button>
        <dialog class="cfg-sources" aria-labelledby="cfg-info-title">
          <form method="dialog"><h3 id="cfg-info-title">Datos y fuentes</h3>
            <button type="submit" aria-label="Cerrar" data-motion-icon>${icon('x')}</button></form>
          <p class="cfg-edition"></p><div class="cfg-specs"></div><ul></ul>
        </dialog>
      </section>
    </div></div>`
  const find = sel => root.querySelector(sel)
  const scene = createScene(find('.cfg-art'), reduced, () => art)
  const price = createPriceDisplay(find('.cfg-price'), reduced)
  find('.cfg-back').href = '#autos/ficha/' + encodeURIComponent(vehicle.id)
  find('h1').textContent = [vehicle.name, vehicle.version].filter(Boolean).join(' ')
  find('.cfg-maker').textContent = vehicle.brandName || brands.find(brand => brand.id === vehicle.brand)?.name || vehicle.brand
  const notice = find('.cfg-notice')
  const nav = find('.cfg-nav')
  const options = find('.cfg-options')
  const optionRow = find('.cfg-options-row')
  const arrows = [find('.cfg-options-row .brand-prev'), find('.cfg-options-row .brand-next')]
  function updateColorArrows() {
    const max = options.scrollWidth - options.clientWidth
    const show = optionRow.classList.contains('cfg-color-row') && max > 1
    for (const [i, arrow] of arrows.entries()) {
      const available = show && (i === 0 ? options.scrollLeft > 1 : options.scrollLeft < max - 1)
      arrow.hidden = !show
      arrow.setAttribute('aria-disabled', String(!available))
      arrow.tabIndex = available ? 0 : -1
    }
  }
  arrows.forEach((arrow, i) => {
    arrow.onclick = () => {
      if (arrow.getAttribute('aria-disabled') === 'true') return
      options.scrollBy({left: (i === 0 ? -1 : 1) * options.clientWidth, behavior: reduced() ? 'instant' : 'smooth'})
    }
  })
  options.addEventListener('scroll', updateColorArrows, {passive:true})
  const optionResize = new ResizeObserver(updateColorArrows)
  optionResize.observe(options)

  // A mouse wheel can pan long option lists and the stage selector.
  for (const strip of [nav, options]) strip.addEventListener('wheel', event => {
    if (event.ctrlKey || event.shiftKey || event.deltaX || strip.scrollWidth <= strip.clientWidth) return
    event.preventDefault()
    strip.scrollLeft += event.deltaY
  }, {passive:false})
  const summary = find('.cfg-summary')
  const info = find('.cfg-sources')
  find('.cfg-info').onclick = () => info.showModal()
  const format = amount => money(amount, definition.currency)
  function status(message, retry, label = 'Reintentar') {
    notice.replaceChildren()
    notice.hidden = !message
    if (!message) return
    notice.append(document.createTextNode(message + ' '))
    if (retry) {
      const button = element('button', 'text-link', label)
      button.type = 'button'
      button.onclick = retry
      notice.append(button)
    }
  }
  function renderContact() {
    const contact = summary.querySelector('.cfg-contact')
    if (!contact) return
    const valid = quote?.whatsappUrl && /^https:\/\/wa\.me\/\d+\?text=/.test(quote.whatsappUrl)
    const link = element('a', 'pill-button button-dark', 'Consultar por WhatsApp')
    if (valid) {
      const url = new URL(quote.whatsappUrl)
      // An address on the portable server only works on the buyer's computer.
      if (location.protocol === 'https:' && !/^(localhost|127\.|\[::1\]|192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(location.hostname)) {
        const page = new URL(find('.cfg-back').hash, location.origin + location.pathname)
        url.searchParams.set('text', url.searchParams.get('text') + '\n' + page.href)
      }
      link.href = url.href
      link.target = '_blank'
      link.rel = 'noopener noreferrer'
    }
    const reason = !quote ? 'Calculando…' : 'WhatsApp no disponible'
    contact.replaceChildren(valid ? link : element('p', 'cfg-unavailable', reason))
    prepareButtonMotion(contact)
  }
  async function validate(fromSelection = false) {
    quoteRequest?.abort()
    const request = new AbortController()
    quoteRequest = request
    quote = null
    status('')
    price.pending()
    renderContact()
    try {
      if (connected) {
        const response = await fetch('/api/public/' + endpoint + '/quote', {
          method:'POST', credentials:'omit', cache:'no-store', signal:request.signal,
          headers:{'Content-Type':'application/json'}, body:JSON.stringify({revision,selected}),
        })
        if (request.signal.aborted) return
        if (!response.ok) {
          if (response.status === 409 || response.status === 404) {
            price.unavailable()
            status('La publicación cambió. Actualizá sus opciones para continuar.', refresh, 'Actualizar')
            return
          }
          throw Error('No se pudo validar la cotización.')
        }
        const result = await response.json()
        if (request.signal.aborted) return
        quote = result
      } else quote = previewQuote(definition, selected)
      price.confirm(quote, fromSelection)
      if (index === stages.length) renderSummary(quote)
      renderContact()
    } catch {
      if (!request.signal.aborted) {
        price.unavailable()
        status('No se pudo validar la cotización.', validate)
      }
    }
  }
  // Keep the same menu vocabulary on short and extended configurations.
  // Distinct subgroups (e.g. brake calipers) retain their own names.
  function stageLabel(stage) {
    const labels = { 'Modelo y versión':'Versión', 'Pintura exterior':'Pintura',
      'Llantas y neumáticos':'Llantas', 'Iluminación':'Luces', 'Equipamiento':'Equipo' }
    return stage.kind === 'colors' ? 'Pintura' : labels[stage.title] ?? stage.title
  }
  function renderSummary(totals) {
    summary.replaceChildren()
    const grid = element('div', 'cfg-breakdown')
    const paint = definition.stages.find(s => s.kind === 'colors')?.options.find(o => totals.lines.some(l => l.optionId === o.id))
    for (const [i, stage] of stages.entries()) {
      const items = totals.lines.filter(line => line.stageId === stage.id)
      if (!items.length) continue
      const editable = stage.options.some(option => !option.standard && option.available !== false)
      const card = element(editable ? 'button' : 'div', 'cfg-review')
      const title = stageLabel(stage)
      card.append(element('span','cfg-review-heading',title))
      const option = stage.options.find(o => o.id === items[0]?.optionId)
      const picture = componentPicture(definition,stage,option,paint?.swatch,art)
      if (picture) card.append(picture)
      for (const item of items) {
        const row = element('span', 'cfg-review-line', item.label)
        if (item.price) row.append(element('small','', '+ ' + format(item.price)))
        card.append(row)
      }
      if (editable) {
        card.type = 'button'
        card.setAttribute('aria-label', 'Editar ' + stage.title)
        card.onclick = () => go(i)
      }
      grid.append(card)
    }
    grid.classList.toggle('cfg-scroll',grid.childElementCount > 5 || !!grid.querySelector('.cfg-review-line + .cfg-review-line'))
    const bill = element('dl', 'cfg-bill')
    const rows = totals.extras ? [['Precio base', totals.basePrice], ['Adicionales', totals.extras]] : []
    rows.push([totals.estimated ? 'Total estimado' : 'Total', totals.total])
    for (const [label, amount] of rows) {
      const row = element('div')
      row.append(element('dt','',label), element('dd','',quote || !connected ? format(amount) : 'Calculando…'))
      bill.append(row)
    }
    const finish = element('div','cfg-finish')
    finish.append(bill,element('div','cfg-contact'))
    if (grid.childElementCount) summary.append(grid)
    summary.append(finish)
    renderContact()
  }
  function go(to) {
    if (info.open) info.close()
    index = Math.max(0, Math.min(to, stages.length))
    draw(true)
    const target = index === stages.length ? nav.children[index] : find('#cfg-stage-title')
    target.focus({preventScroll:true})
    if (root.getBoundingClientRect().top < -40) root.scrollIntoView({block:'start', behavior:reduced()?'instant':'smooth'})
  }
  find('.cfg-prev').onclick = () => index ? go(index - 1) : find('.cfg-back').click()
  find('.cfg-next').onclick = () => go(index + 1)

  function showIncluded(stage, option, paint) {
    const figures = stage.kind === 'model' && modelFigures(option.facts)
    if (figures) { options.append(figures); return }
    const picture = componentPicture(definition,stage,option,paint?.swatch,art)
    if (picture) options.append(picture)
    const facts = element('div','cfg-included')
    facts.insertAdjacentHTML('beforeend',icon('check'))
    facts.append('Incluido de serie')
    options.append(facts)
  }

  function draw(animate = false) {
    const stage = stages[index]
    const preview = quote || previewQuote(definition, selected)
    Array.from(nav.children).forEach((b,i) => i === index ? b.setAttribute('aria-current','step') : b.removeAttribute('aria-current'))
    const tab = nav.children[index]
    if (tab && nav.scrollWidth > nav.clientWidth) {
      nav.scrollTo({left:tab.offsetLeft - nav.offsetLeft - (nav.clientWidth-tab.offsetWidth)/2,behavior:reduced() ? 'instant' : 'smooth'})
    }
    const cabinStages = ['interior', 'equipment', 'packages']
    const changingCabin = cabinStages.includes(root.dataset.kind) || cabinStages.includes(stage?.kind)
    root.dataset.kind = stage?.kind || 'summary'
    const paint = definition.stages.find(s => s.kind === 'colors')?.options.find(o => preview.lines.some(l => l.optionId === o.id))
    root.style.setProperty('--cfg-paint', paint?.swatch || '#dde0db')
    const current = stage?.options.find(o => preview.lines.some(line => line.optionId === o.id))
    const single = stage?.mode === 'single'
    const model = stage?.kind === 'model'
    const includedCabin = cabinStages.includes(stage?.kind) && stage.options.every(option => option.standard)
    const heading = model ? find('.cfg-maker').textContent : stage ? stageLabel(stage) : 'Resumen'
    find('.cfg-index').textContent = includedCabin ? heading + ' · De serie' : heading
    find('#cfg-stage-title').textContent = stage ? (single && current ? current.label : stage.title) : 'Tu configuración'
    if (stage?.mode === 'multiple' && !includedCabin && heading === stage.title) {
      const count = preview.lines.filter(line => line.stageId === stage.id && !line.included).length
      find('.cfg-index').textContent = count === 1 ? '1 extra seleccionado' : count ? count + ' extras seleccionados' : 'Opcionales'
    }
    find('.cfg-description').textContent = model ? [definition.market, definition.year, '0 km'].join(' · ')
      : single && current ? current.description : ''
    if (stage?.kind === 'equipment' && includedCabin && art?.equipment?.caption &&
        !definition.visuals.equipment?.length && !definition.visuals.rig) {
      find('.cfg-description').textContent = art.equipment.caption
    }
    const prev = find('.cfg-prev')
    prev.setAttribute('aria-label', index ? 'Etapa anterior' : 'Volver a la ficha')
    prev.hidden = !index
    const nextButton = find('.cfg-next')
    nextButton.replaceChildren(index === stages.length - 1 ? 'Ver resumen' : 'Continuar')
    nextButton.insertAdjacentHTML('beforeend',icon('arrow-right'))
    prepareButtonMotion(find('.cfg-controls'))
    find('.cfg-dock').hidden = !stage
    find('.cfg-info').hidden = !stage
    summary.replaceChildren()
    options.replaceChildren()
    options.classList.toggle('cfg-strip', !!stage && (stage.options.length > 7 || (stage.options.length > 1 && stage.kind !== 'colors')))
    optionRow.classList.toggle('cfg-color-row', stage?.kind === 'colors' && stage.options.length > 7)
    options.classList.toggle('cfg-many',!!stage && stage.options.length > 1 && stage.kind !== 'colors')
    summary.hidden = Boolean(stage)
    const sourceList = find('.cfg-sources ul')
    const specs = find('.cfg-specs')
    specs.replaceChildren()
    sourceList.replaceChildren()
    if (!stage) renderSummary(preview)
    else {
      const usedSources = new Set(Object.values(definition.visuals).filter(Array.isArray)
        .flat().map(asset => asset.sourceId))
      // Fixed model data remains accessible without adding a navigation step.
      for (const hidden of definition.stages.filter(section => !stages.includes(section))) {
        for (const item of hidden.options.filter(option => option.standard)) {
          item.sources.forEach(source => usedSources.add(source))
          const group = element('div','cfg-option-facts')
          group.append(element('strong','',item.label))
          for (const fact of [item.description,...(item.facts || [])].filter(Boolean)) group.append(element('p','',fact))
          specs.append(group)
        }
      }
      for (const o of stage.options) {
        o.sources.forEach(id => usedSources.add(id))
        const chosen = preview.lines.some(line => line.optionId === o.id)
        const card = element('button', 'cfg-option')
        card.type = 'button'
        card.dataset.option = o.id
        card.setAttribute('aria-pressed', String(chosen))
        const line = preview.lines.find(item => item.optionId === o.id)
        const includedByPackage = line?.included && !o.standard
        let hint = o.standard ? 'De serie' : includedByPackage ? 'Incluido en el paquete' : o.price ? '+ ' + format(o.price) : 'Sin adicional'
        let next
        try {
          if (o.available === false) throw Error('Sin disponibilidad')
          if (includedByPackage && !selected.includes(o.id)) throw Error('Incluido en el paquete')
          next = changeSelection(definition, selected, stage, o)
        } catch (error) { card.disabled = true; hint = error.message }
        const fixed = single && stage.options.length === 1
        card.setAttribute('aria-label', o.label + ' · ' + hint)
        if (o.swatch && stage.kind === 'colors') {
          card.classList.add('cfg-color')
          card.style.setProperty('--swatch',o.swatch)
          card.title = o.label + ' · ' + hint
          card.innerHTML = '<span class="cfg-swatch"></span>'
          if (chosen) find('.cfg-description').textContent = [hint,o.description].filter(Boolean).join(' · ')
        } else {
          const previewImage = optionPreview(definition,stage,o)
          if (previewImage) card.append(previewImage)
          else if (o.swatch || art?.wheelFinishes?.[o.id]) {
            const thumb = componentPicture(definition,stage,o,paint?.swatch,art)
            if (thumb) card.append(thumb)
          }
          card.append(element('strong','',o.label), element('small','',hint))
        }
        if (card.disabled && !chosen) card.title = hint
        if (chosen && (o.description || o.facts?.length)) {
          const details = element('div', 'cfg-option-facts')
          details.append(element('strong', '', o.label))
          if (o.description) details.append(element('p', '', o.description))
          for (const fact of o.facts || []) details.append(element('p', '', fact))
          specs.append(details)
        }
        card.onclick = () => {
          if (!next || (stage.mode === 'single' && chosen)) return
          selected = next
          quote = null
          const scroll = options.scrollLeft
          draw()
          if (!reduced()) gsap.fromTo(find('.cfg-caption'),{opacity:.4,y:4},{opacity:1,y:0,duration:.32,overwrite:true})
          options.scrollLeft = scroll
          Array.from(options.children).find(button => button.dataset.option === o.id)?.focus({preventScroll:true})
          validate(true)
        }
        if (includedCabin) continue
        if (fixed) showIncluded(stage,o,paint)
        else options.append(card)
      }
      if (art?.reference) {
        const attribution = element('a','','Créditos, cambios y licencias de las fotografías')
        attribution.href = import.meta.env.BASE_URL + 'media/configurator/creditos.txt'
        attribution.target = '_blank'
        attribution.rel = 'noopener noreferrer'
        const li = element('li')
        li.append(attribution)
        sourceList.append(li)
      }
      for (const src of definition.sources.filter(s => usedSources.has(s.id))) {
        const link = element('a','',src.title)
        link.href = src.url
        link.target = '_blank'
        link.rel = 'noopener noreferrer'
        const li = element('li')
        li.append(link, ' · ' + src.market + ' · ' + src.consulted)
        sourceList.append(li)
      }
    }
    options.hidden = !options.childElementCount
    if (animate) options.scrollLeft = 0
    updateColorArrows()
    scene.show(definition, stage, preview)
    renderContact()
    motion?.progress(1).kill()
    if (animate && stage && !reduced()) {
      motion = gsap.fromTo([find('.cfg-caption'),options],
        {y:12,opacity:0}, {y:0,opacity:1,delay:changingCabin ? .46 : .18,duration:.47,ease:'power3.out',clearProps:'transform,opacity'})
    }
  }
  async function refresh() {
    loadRequest?.abort()
    quoteRequest?.abort()
    const request = new AbortController()
    loadRequest = request
    quote = null
    price.pending()
    renderContact()
    if (!definition) find('.cfg-work').hidden = true
    if (!definition) status('Cargando configuración…')
    try {
      const payload = connected ? await publicData(endpoint, request.signal)
        : {revision:1,definition:demoDefinition(vehicle.id)}
      if (!payload?.definition) throw Error('Configuración inexistente.')
      if (request.signal.aborted) return
      if (definition && revision === payload.revision) {
        validate()
        return
      }
      const previous = definition
      const oldSelection = new Set(selected)
      const oldStage = stages[index]?.id
      definition = payload.definition
      art = findProfile(vehicle, definition)
      // Existing demo databases retain their prices and selections. Supplement
      // only empty media lists of the same edition, without writing to the API.
      if (connected && art?.reference && !Object.values(definition.visuals).some(v => Array.isArray(v) ? v.length : v)) {
        const bundled = demoDefinition(vehicle.id)
        if (bundled && findProfile(vehicle,bundled) === art) {
          const ids = new Set(definition.stages.flatMap(s => s.options.map(o => o.id)))
          const visuals = Object.fromEntries(Object.entries(bundled.visuals).filter(([,list]) => Array.isArray(list))
            .map(([key,list]) => [key,list.filter(asset => asset.match.every(id => ids.has(id)))]))
          const photos = bundled.sources.filter(src => Object.values(visuals).flat().some(asset => asset.sourceId === src.id))
          definition = {...definition,visuals,sources:[...definition.sources,...photos.filter(src => !definition.sources.some(s => s.id === src.id))]}
        }
      }
      stages = definition.stages.filter(stage =>
        stage.kind !== 'model' || stage.options.some(option => !option.standard && option.available !== false))
      revision = payload.revision
      selected = standardSelection(definition)
      if (previous) {
        for (const stage of definition.stages) for (const o of stage.options) {
          if (!oldSelection.has(o.id) || selected.includes(o.id)) continue
          try { selected = changeSelection(definition, selected, stage, o) } catch { /* Its prerequisite or availability changed. */ }
        }
        index = oldStage ? Math.max(0,stages.findIndex(s => s.id === oldStage)) : stages.length
      }
      find('.cfg-edition').textContent = [definition.market, definition.year, '0 km'].join(' · ')
      const multi = stages.length > 6 || stages.some((s,i) => stages.findIndex(other => s.kind === other.kind) !== i)
      root.classList.toggle('cfg-extended',multi)
      find('.cfg-maker').textContent = [vehicle.brandName || brands.find(b => b.id === vehicle.brand)?.name || vehicle.brand,
        definition.market, definition.year].join(' · ')
      nav.replaceChildren(...[...stages.map(s => s.title),'Resumen'].map((label,i) => {
        const button = element('button','',stages[i] ? stageLabel(stages[i]) : label)
        button.setAttribute('aria-label',label)
        button.type = 'button'
        button.onclick = () => go(i)
        return button
      }))
      find('.cfg-work').hidden = false
      draw()
      validate()
    } catch (error) {
      if (request.signal.aborted) return
      price.unavailable()
      status(error.status === 404 ? 'Esta configuración dejó de estar disponible.' : 'No se pudo cargar la configuración.', refresh)
    }
  }
  prepareButtonMotion(root)
  refresh()
  return {refresh, destroy() {
    quoteRequest?.abort()
    loadRequest?.abort()
    motion?.kill()
    price.destroy()
    optionResize.disconnect()
    if (info.open) info.close()
    scene.destroy()
    root.replaceChildren()
  }}
}
