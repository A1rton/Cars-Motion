import gsap from 'gsap'
import { catalogIcon as icon } from './catalog-icons.js'
import { prepareButtonMotion } from './button-motion.js'
import { brands, demoDefinition } from './catalog-data.js'
import { publicData, money } from './public-inventory.js'
import { standardSelection, changeSelection, previewQuote } from './configurator-selection.js'
import { modelTitle } from '../backend/src/catalog-labels.ts'
import { customerOptions } from '../backend/src/commercial-options.ts'
import { createScene, wheelThumbnail } from './configurator-scene.js'
import { createPriceDisplay } from './configurator-price.js'
import './configurator.css'

function element(tag, className, value) {
  const node = document.createElement(tag)
  if (className) node.className = className
  if (value != null) node.textContent = value
  return node
}

export function mountConfigurator(root, vehicle, { connected, reduced, preview: draft }) {
  const endpoint = 'vehicles/' + encodeURIComponent(vehicle.id) + '/configurator'
  let paintChosen = false, renderedStage, failed = false
  let definition, revision, stages = [], selected = [], index = 0, quote, quoteRequest, loadRequest, motion
  root.innerHTML = `<div class="cfg-shell">
    <section class="cfg-art" aria-label="Vista de la configuración">
      <p class="cfg-image-note" role="status"></p>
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
  const scene = createScene(find('.cfg-art'), reduced)
  const price = createPriceDisplay(find('.cfg-price'), reduced)
  find('.cfg-back').href = '#autos/ficha/' + encodeURIComponent(vehicle.id)
  const notice = find('.cfg-notice')
  const nav = find('.cfg-nav')
  function showOverflow(strip) {
    strip.classList.toggle('cfg-more-left', strip.scrollLeft > 1)
    strip.classList.toggle('cfg-more-right', strip.scrollWidth - strip.clientWidth - strip.scrollLeft > 1)
  }
  nav.addEventListener('scroll', () => showOverflow(nav), {passive:true})
  function centerTab(animate) {
    showOverflow(nav)
    const tab = nav.children[index]
    if (!tab || nav.scrollWidth <= nav.clientWidth) return
    const dx = tab.getBoundingClientRect().left - nav.getBoundingClientRect().left
    nav.scrollBy({left:dx - (nav.clientWidth-tab.offsetWidth)/2,behavior:animate && !reduced() ? 'smooth' : 'instant'})
  }
  const navResize = new ResizeObserver(() => centerTab(false))
  navResize.observe(nav)
  const options = find('.cfg-options')
  const optionRow = find('.cfg-options-row')
  const arrows = [find('.cfg-options-row .brand-prev'), find('.cfg-options-row .brand-next')]
  function updateColorArrows() {
    showOverflow(options)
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
    if (event.deltaY < 0 ? strip.scrollLeft <= 0 : strip.scrollLeft + strip.clientWidth >= strip.scrollWidth - 1) return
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
      button.onclick = () => retry()
      notice.append(button)
    }
  }
  function renderBill() {
    const bill = summary.querySelector('.cfg-bill')
    if (!bill) return
    const contact = summary.querySelector('.cfg-contact')
    const rows = quote?.extras ? [['Precio base', quote.basePrice], ['Adicionales', quote.extras]] : []
    rows.push([(quote || definition).estimated ? 'Total estimado' : 'Total', quote?.total])
    bill.replaceChildren(...rows.map(([label, amount]) => {
      const row = element('div')
      const value = failed ? 'Sin cotización' : amount == null ? 'Calculando…' : format(amount)
      row.append(element('dt','',label), element('dd','',value))
      return row
    }))
    contact.replaceChildren()
    if (!quote) return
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
    if (valid) contact.append(link)
    else if (draft) contact.append(element('p', 'cfg-unavailable', 'Vista previa · Sin envío de consulta'))
    prepareButtonMotion(contact)
  }
  function unavailable(message, retry, label) {
    quote = null
    failed = true
    price.unavailable()
    renderBill()
    status(message, retry, label)
  }
  async function validate(fromSelection = false) {
    quoteRequest?.abort()
    const request = new AbortController()
    quoteRequest = request
    const timer = setTimeout(() => request.abort('timeout'), 15000)
    quote = null
    failed = false
    status('')
    price.pending()
    if (connected) renderBill()
    try {
      if (connected) {
        const response = await fetch('/api/public/' + endpoint + '/quote', {
          method:'POST', credentials:'omit', cache:'no-store', signal:request.signal,
          headers:{'Content-Type':'application/json'}, body:JSON.stringify({revision,selected}),
        })
        if (request.signal.aborted) return
        if (!response.ok) {
          if (response.status === 409 || response.status === 404) {
            unavailable('La publicación cambió. Actualizá sus opciones para continuar.', refresh, 'Actualizar')
            return
          }
          throw Error('No se pudo validar la cotización.')
        }
        const result = await response.json()
        if (request.signal.aborted) return
        if (result.revision !== revision || result.currency !== definition.currency || !Number.isFinite(result.total)) {
          throw Error('Cotización inválida.')
        }
        quote = result
      } else quote = previewQuote(definition, selected)
      price.confirm(quote, fromSelection)
      renderBill()
    } catch {
      if (request === quoteRequest && (!request.signal.aborted || request.signal.reason === 'timeout')) {
        unavailable('No se pudo validar la cotización.', validate)
      }
    } finally {
      clearTimeout(timer)
    }
  }
  // Keep the same menu vocabulary on short and extended configurations.
  // Distinct subgroups (e.g. brake calipers) retain their own names.
  function stageLabel(stage) {
    const labels = { 'Modelo y versión':'Versión', 'Pintura exterior':'Pintura',
      'Llantas y neumáticos':'Llantas', 'Iluminación':'Luces', 'Equipamiento':'Equipo' }
    return stage.kind === 'colors' && stage.title === 'Pintura exterior' ? 'Pintura' : Object.hasOwn(labels,stage.title) ? labels[stage.title] : stage.title
  }
  function renderSummary(totals) {
    summary.replaceChildren()
    const grid = element('div', 'cfg-breakdown')
    for (const [i, stage] of stages.entries()) {
      const items = totals.lines.filter(line => line.stageId === stage.id)
      if (!items.length) continue
      const editable = stage.options.some(option => !option.standard && option.available !== false)
      const card = element(editable ? 'button' : 'div', 'cfg-review')
      const title = stageLabel(stage)
      card.append(element('span','cfg-review-heading',title))
      for (const item of items) {
        const row = element('span', 'cfg-review-line', item.label)
        const option = stage.options.find(o => o.id === item.optionId)
        row.append(element('small', '', optionPrice(option, item)))
        card.append(row)
      }
      if (editable) {
        card.type = 'button'
        card.setAttribute('aria-label', 'Editar ' + stage.title)
        card.setAttribute('aria-description', items.map(item => item.label).join(', '))
        card.onclick = () => go(i)
      }
      grid.append(card)
    }
    grid.classList.add('cfg-scroll')
    const finish = element('div','cfg-finish')
    finish.append(element('dl','cfg-bill'), notice, element('div','cfg-contact'))
    if (grid.childElementCount) summary.append(grid)
    summary.append(finish)
    renderBill()
  }
  function go(to) {
    if (info.open) info.close()
    index = Math.max(0, Math.min(to, stages.length))
    draw(true)
    const target = index === stages.length ? nav.children[index] : find('#cfg-stage-title')
    target.focus({preventScroll:true})
    if (root.getBoundingClientRect().top < -1) root.scrollIntoView({block:'start', behavior:reduced()?'instant':'smooth'})
  }
  find('.cfg-prev').onclick = () => index ? go(index - 1) : find('.cfg-back').click()
  find('.cfg-next').onclick = () => go(index + 1)

  function optionPrice(option, line) {
    if (option.standard) return 'De serie'
    if (line?.included) return 'Incluido en el paquete'
    const amount = line?.price ?? option.price
    if (!Number.isFinite(amount)) return 'Precio pendiente'
    return amount === 0 ? 'Sin adicional' : '+ ' + format(amount)
  }

  function optionCard(stage, option) {
    const card = element('button', 'cfg-option')
    card.type = 'button'
    card.dataset.option = option.id
    if (stage.kind === 'colors' && option.swatch) {
      card.classList.add('cfg-color')
      card.style.setProperty('--swatch', option.swatch)
      card.append(element('span','cfg-swatch'))
    } else {
      if (stage.kind === 'wheels') {
        const thumb = wheelThumbnail(option)
        if (thumb) card.append(thumb)
      }
      card.append(element('strong','',option.label), element('small'))
      const text = [option.size, option.material, option.color, option.description].filter(Boolean).join(' · ')
      if (text) {
        if (text.length > 150) card.classList.add('cfg-detailed')
        const description = element('span', 'cfg-excerpt', text)
        description.id = 'cfg-excerpt-' + option.id
        card.setAttribute('aria-describedby', description.id)
        card.append(description)
      }
    }
    return card
  }

  function updateOptions(stage, lines) {
    // Keep the buttons, focus, swipe position and CSS transitions during a selection.
    for (const [i, option] of stage.options.entries()) {
      const card = options.children[i]
      const line = lines.get(option.id)
      const chosen = Boolean(line)
      const included = line?.included && !option.standard && !selected.includes(option.id)
      let hint = optionPrice(option, line)
      let next
      if (option.available === false) hint = 'Sin disponibilidad'
      else if (!included && !(option.standard && stage.mode === 'multiple')) {
        try { next = changeSelection(definition, selected, stage, option) }
        catch (error) { hint = error.message }
      }
      card.disabled = !next
      card.setAttribute('aria-pressed', String(chosen))
      card.setAttribute('aria-label', option.label + ' · ' + hint)
      if (card.classList.contains('cfg-color')) card.title = card.getAttribute('aria-label')
      else card.querySelector('small').textContent = hint
      card.onclick = () => {
        if (!next || (stage.mode === 'single' && chosen && !(stage.kind === 'colors' && option.image && !paintChosen))) return
        if (stage.kind === 'colors') paintChosen = true
        selected = next
        quote = null
        draw()
        if (!reduced()) motion = gsap.fromTo(find('.cfg-caption'),{opacity:.4,y:4},{opacity:1,y:0,duration:.32,overwrite:true})
        validate(true)
      }
    }
  }

  function renderSources(stage, cover) {
    const sourceList = find('.cfg-sources ul')
    const specs = find('.cfg-specs')
    specs.replaceChildren()
    sourceList.replaceChildren()
    const usedSources = new Set(Object.values(definition.visuals).filter(Array.isArray)
      .flat().map(asset => asset.sourceId))
    // Make every fact and source available before choosing an option.
    const fixed = definition.stages.filter(section => !stages.includes(section))
      .flatMap(section => section.options.filter(option => option.standard))
    for (const item of [...fixed, ...(stage?.options || [])]) {
      if (item.image) usedSources.add(item.image.sourceId)
      item.sources.forEach(id => usedSources.add(id))
      const details = element('div','cfg-option-facts')
      details.append(element('strong', '', item.label + ' · ' + optionPrice(item)))
      for (const fact of [item.description,item.material,item.color,item.size,...(item.facts || [])].filter(Boolean)) {
        details.append(element('p', '', fact))
      }
      specs.append(details)
    }
    if (cover?.src?.includes('media/configurator/')) {
      const attribution = element('a','','Créditos, cambios y licencias de las fotografías')
      attribution.href = import.meta.env.BASE_URL + 'media/configurator/creditos.txt'
      attribution.target = '_blank'
      attribution.rel = 'noopener noreferrer'
      const li = element('li')
      li.append(attribution)
      sourceList.append(li)
    }
    for (const src of definition.sources.filter(s => usedSources.has(s.id))) {
      const link = element(src.url ? 'a' : 'span','',src.title)
      if (src.url) {
        link.href = src.url
        link.target = '_blank'
        link.rel = 'noopener noreferrer'
      }
      const li = element('li')
      li.append(link, ' · ' + src.market + ' · ' + src.consulted)
      sourceList.append(li)
    }
  }

  function draw(animate = false) {
    motion?.progress(1).kill()
    const stage = stages[index]
    const preview = quote || previewQuote(definition, selected)
    const lines = new Map(preview.lines.map(line => [line.optionId, line]))
    const paint = definition.stages.find(s => s.kind === 'colors')?.options.find(o => lines.has(o.id))
    const cover = vehicle.images?.[0] || definition.visuals?.exterior?.find(image => !image.match?.length)
    const specific = paintChosen && paint?.image
    const title = modelTitle(vehicle.name, vehicle.version)
    scene.show(specific || cover, specific ? title + ' · ' + paint.label : title, !stage, specific && cover)
    const entering = !stage || renderedStage !== stage
    renderedStage = stage
    if (entering) {
      Array.from(nav.children).forEach((b,i) => i === index ? b.setAttribute('aria-current','step') : b.removeAttribute('aria-current'))
      centerTab(animate)
      root.dataset.kind = stage?.kind || 'summary'
      find('.cfg-prev').hidden = !index
      const nextButton = find('.cfg-next')
      nextButton.replaceChildren(index === stages.length - 1 ? 'Ver resumen' : 'Continuar')
      nextButton.insertAdjacentHTML('beforeend',icon('arrow-right'))
      prepareButtonMotion(find('.cfg-controls'))
      find('.cfg-dock').hidden = !stage
      find('.cfg-info').hidden = !stage && (!!stages.length || !definition.stages.length)
      summary.hidden = Boolean(stage)
      find('.cfg-shell').append(notice)
      summary.replaceChildren()
      optionRow.classList.toggle('cfg-color-row', stage?.kind === 'colors')
      options.replaceChildren(...(stage?.options || []).map(o => optionCard(stage, o)))
      options.scrollLeft = 0
      renderSources(stage, cover)
    }
    if (stage) {
      const current = stage.options.find(o => lines.has(o.id))
      const single = stage.mode === 'single' && current
      const count = preview.lines.filter(line => line.stageId === stage.id && !line.included).length
      find('.cfg-index').textContent = single ? stageLabel(stage) :
        count === 1 ? '1 extra seleccionado' : count ? count + ' extras seleccionados' : 'Opcionales'
      find('#cfg-stage-title').textContent = single ? current.label : stage.title
      find('.cfg-description').textContent = stage.kind === 'colors' && current
        ? [optionPrice(current, lines.get(current.id)),current.description].filter(Boolean).join(' · ') : ''
      updateOptions(stage, lines)
      if (entering && stage.kind === 'colors') {
        const active = options.querySelector('[aria-pressed=true]')
        if (active) options.scrollLeft = active.offsetLeft - options.offsetLeft - (options.clientWidth-active.offsetWidth)/2
      }
      updateColorArrows()
    } else {
      find('#cfg-stage-title').textContent = 'Tu configuración'
      renderSummary(preview)
    }
    if (animate && !reduced()) {
      motion = stage ? gsap.fromTo([find('.cfg-caption'),options],
        {y:12,opacity:0}, {y:0,opacity:1,delay:.08,duration:.47,ease:'power3.out',clearProps:'transform,opacity'}) :
        gsap.fromTo(summary,{opacity:0,x:40},{opacity:1,x:0,duration:.62,ease:'power3.out',clearProps:'transform,opacity'})
    }
  }
  async function refresh(updated) {
    const coverChanged = updated?.id === vehicle.id && updated.images?.[0]?.src !== vehicle.images?.[0]?.src
    if (updated?.id === vehicle.id) vehicle = updated
    loadRequest?.abort()
    quoteRequest?.abort()
    const request = new AbortController()
    loadRequest = request
    const timer = setTimeout(() => request.abort('timeout'), 15000)
    quote = null
    failed = false
    status('')
    price.pending()
    renderBill()
    if (!definition) find('.cfg-work').hidden = true
    if (!definition) status('Cargando configuración…')
    try {
      const payload = draft ? {revision:1,definition:draft} : connected ? await publicData(endpoint, request.signal)
        : {revision:1,definition:demoDefinition(vehicle.id)}
      if (!payload?.definition) throw Error('Configuración inexistente.')
      if (request.signal.aborted) return
      find('h1').textContent = modelTitle(vehicle.name, vehicle.version)
      if (definition && revision === payload.revision && definition.basePrice === payload.definition.basePrice) {
        if (coverChanged) draw()
        validate()
        return
      }
      const previous = definition
      const oldSelection = new Set(selected)
      const oldStage = stages[index]?.id
      definition = payload.definition
      if (!connected && !draft) definition = {...definition, stages:customerOptions(definition.stages)}
      stages = definition.stages.filter(stage => stage.options.length && (stage.kind !== 'model' || stage.options.some(o => !o.standard)))
      revision = payload.revision
      selected = standardSelection(definition)
      if (previous) {
        for (const stage of definition.stages) for (const o of stage.options) {
          if (!oldSelection.has(o.id) || selected.includes(o.id)) continue
          try { selected = changeSelection(definition, selected, stage, o) } catch { /* Its prerequisite or availability changed. */ }
        }
        index = oldStage ? Math.max(0,stages.findIndex(s => s.id === oldStage)) : stages.length
      }
      const market = /^local$/i.test(definition.market?.trim()) ? '' : definition.market
      find('.cfg-edition').textContent = [market, definition.year, '0 km'].filter(Boolean).join(' · ')
      find('.cfg-maker').textContent = [vehicle.brandName || brands.find(b => b.id === vehicle.brand)?.name || vehicle.brand,
        market, definition.year].filter(Boolean).join(' · ')
      nav.hidden = !stages.length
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
      if (request !== loadRequest || (request.signal.aborted && request.signal.reason !== 'timeout')) return
      unavailable(error.status === 404 ? 'Esta configuración dejó de estar disponible.' : 'No se pudo cargar la configuración.', refresh)
    } finally {
      clearTimeout(timer)
    }
  }
  prepareButtonMotion(root)
  refresh()
  return {refresh, destroy() {
    quoteRequest?.abort()
    loadRequest?.abort()
    motion?.kill()
    price.destroy()
    navResize.disconnect()
    optionResize.disconnect()
    if (info.open) info.close()
    scene.destroy()
    delete root.dataset.kind
    root.replaceChildren()
  }}
}
