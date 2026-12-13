import gsap from 'gsap'
import { catalogIcon as icon } from './catalog-icons.js'
import { prepareButtonMotion } from './button-motion.js'
import { brands, configuratorDemo } from './catalog-data.js'
import { publicData, money } from './public-inventory.js'
import { standardSelection, changeSelection, previewQuote } from './configurator-selection.js'
import { createScene, optionPreview } from './configurator-scene.js'
import './configurator.css'

function element(tag, className, value) {
  const node = document.createElement(tag)
  if (className) node.className = className
  if (value != null) node.textContent = value
  return node
}

export function mountConfigurator(root, vehicle, { connected, reduced }) {
  const endpoint = 'vehicles/' + encodeURIComponent(vehicle.id) + '/configurator'
  let definition, revision, selected = [], index = 0, quote, quoteRequest, loadRequest, motion
  root.innerHTML = `<div class="cfg-shell">
    <div class="cfg-top">
      <a class="text-link cfg-back" aria-label="Volver a la ficha">${icon('arrow-left')} Ficha del vehículo</a>
      <div class="cfg-identity"><span class="cfg-maker"></span><h1 tabindex="-1"></h1></div>
      <div class="cfg-price"><span></span><strong aria-live="polite">—</strong></div>
    </div>
    <p class="cfg-notice" role="status" hidden></p>
    <div class="cfg-work" hidden>
      <nav class="cfg-nav" aria-label="Etapas de configuración"></nav>
      <div class="cfg-studio">
        <div class="cfg-shot-heading"><p class="cfg-index"></p><h2 id="cfg-stage-title" tabindex="-1"></h2></div>
        <p class="cfg-edition"></p>
        <section class="cfg-art" aria-label="Vista de la configuración">
          <div class="cfg-viewport"></div><div class="cfg-plate"><span class="cfg-sample" hidden></span>
            <strong class="cfg-plate-title"></strong><p class="cfg-plate-meta"></p></div>
          <p class="cfg-image-note"></p>
        </section>
      </div>
      <section class="cfg-choices" aria-labelledby="cfg-stage-title">
        <div class="cfg-dock">
          <div class="cfg-options"></div>
          <div class="cfg-controls"><button class="cfg-prev" type="button" aria-label="Etapa anterior">${icon('arrow-left')}</button>
            <button class="cfg-next pill-button button-dark" type="button"><span></span>${icon('arrow-right')}</button></div>
        </div>
        <div class="cfg-summary"></div>
        <details class="cfg-sources"><summary>Datos y fuentes</summary><div class="cfg-specs"></div><ul></ul></details>
      </section>
    </div></div>`
  const find = sel => root.querySelector(sel)
  const scene = createScene(find('.cfg-art'), reduced)
  find('.cfg-back').href = '#autos/ficha/' + encodeURIComponent(vehicle.id)
  find('h1').textContent = [vehicle.name, vehicle.version].filter(Boolean).join(' ')
  find('.cfg-maker').textContent = vehicle.brandName || brands.find(brand => brand.id === vehicle.brand)?.name || vehicle.brand
  const notice = find('.cfg-notice')
  const nav = find('.cfg-nav')
  const options = find('.cfg-options')
  const summary = find('.cfg-summary')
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
    const amount = find('.cfg-price strong')
    amount.textContent = quote ? format(quote.total) : 'Calculando…'
    const contact = summary.querySelector('.cfg-contact')
    if (!contact) return
    const valid = quote?.whatsappUrl && /^https:\/\/wa\.me\/\d+\?text=/.test(quote.whatsappUrl)
    const link = element('a', 'pill-button button-dark', 'Consultar por WhatsApp')
    if (valid) {
      link.href = quote.whatsappUrl
      link.target = '_blank'
      link.rel = 'noopener noreferrer'
      link.insertAdjacentHTML('beforeend', icon('arrow-up-right'))
    }
    const reason = !quote ? 'Esperando la cotización.' : connected
      ? 'El concesionario todavía no cargó su número de WhatsApp.' : 'La consulta por WhatsApp está disponible en el catálogo conectado al panel.'
    contact.replaceChildren(valid ? link : element('p', 'cfg-unavailable', reason))
    prepareButtonMotion(contact)
  }
  async function validate() {
    quoteRequest?.abort()
    const request = new AbortController()
    quoteRequest = request
    quote = null
    status('')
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
            status('La publicación cambió. Actualizá sus opciones para continuar.', refresh, 'Actualizar')
            return
          }
          throw Error('No se pudo validar la cotización.')
        }
        const result = await response.json()
        if (request.signal.aborted) return
        quote = result
      } else quote = previewQuote(definition, selected)
      if (index === definition.stages.length) renderSummary(quote)
      renderContact()
    } catch {
      if (!request.signal.aborted) status('No se pudo validar la cotización.', validate)
    }
  }
  function renderSummary(totals) {
    summary.replaceChildren()
    const grid = element('div', 'cfg-breakdown')
    for (const [i, stage] of definition.stages.entries()) {
      const card = element('button', 'cfg-review')
      card.type = 'button'
      const heading = element('span','cfg-review-heading', stage.title)
      heading.insertAdjacentHTML('beforeend', icon('arrow-up-right'))
      card.append(heading)
      const items = totals.lines.filter(line => line.stageId === stage.id)
      for (const item of items) {
        const row = element('span', 'cfg-review-line', item.label)
        row.append(element('small','',item.price ? '+ ' + format(item.price) : 'Incluido'))
        card.append(row)
        const option = stage.options.find(o => o.id === item.optionId)
        if (option?.facts?.length) card.append(element('span', 'cfg-facts', option.facts.join(' · ')))
      }
      if (!items.length) card.append(element('span', 'cfg-review-line', 'Sin adicionales'))
      card.setAttribute('aria-label', 'Editar ' + stage.title)
      card.onclick = () => go(i)
      grid.append(card)
    }
    const bill = element('dl', 'cfg-bill')
    for (const [label, amount] of [['Precio base', totals.basePrice], ['Adicionales', totals.extras], ['Total', totals.total]]) {
      const row = element('div')
      row.append(element('dt','',label), element('dd','',quote || !connected ? format(amount) : 'Calculando…'))
      bill.append(row)
    }
    summary.append(grid, bill, element('div','cfg-contact'))
    renderContact()
  }
  function go(to) {
    index = Math.max(0, Math.min(to, definition.stages.length))
    draw(true)
    const active = nav.children[index]
    nav.scrollTo({left:active.offsetLeft-nav.offsetLeft-(nav.clientWidth-active.offsetWidth)/2,
      behavior:reduced()?'instant':'smooth'})
    find('#cfg-stage-title').focus({preventScroll:true})
    if (root.getBoundingClientRect().top < -40) root.scrollIntoView({block:'start', behavior:reduced()?'instant':'smooth'})
  }
  find('.cfg-prev').onclick = () => go(index - 1)
  find('.cfg-next').onclick = () => go(index + 1)

  function draw(animate = false) {
    const stage = definition.stages[index]
    const preview = quote || previewQuote(definition, selected)
    Array.from(nav.children).forEach((b,i) => i === index ? b.setAttribute('aria-current','step') : b.removeAttribute('aria-current'))
    root.dataset.kind = stage?.kind || 'summary'
    const paint = definition.stages.find(s => s.kind === 'colors')?.options.find(o => preview.lines.some(l => l.optionId === o.id))
    root.style.setProperty('--cfg-paint', paint?.swatch || '#dde0db')
    find('.cfg-index').textContent = 'Configuración   /   ' + String(index + 1).padStart(2,'0') + ' de ' + String(definition.stages.length + 1).padStart(2,'0')
    find('#cfg-stage-title').textContent = stage?.title || 'Tu configuración'
    find('.cfg-prev').disabled = index === 0
    find('.cfg-next').hidden = !stage
    find('.cfg-next span').textContent = index === definition.stages.length - 1 ? 'Ver resumen' : 'Continuar'
    find('.cfg-controls').hidden = !stage
    summary.replaceChildren()
    options.replaceChildren()
    options.hidden = !stage
    summary.hidden = Boolean(stage)
    const sourceList = find('.cfg-sources ul')
    const specs = find('.cfg-specs')
    specs.replaceChildren()
    sourceList.replaceChildren()
    find('.cfg-sources').open = false
    find('.cfg-sources').hidden = !stage
    if (!stage) renderSummary(preview)
    else {
      const usedSources = new Set()
      for (const o of stage.options) {
        o.sources.forEach(id => usedSources.add(id))
        const chosen = preview.lines.some(line => line.optionId === o.id)
        const card = element('button', 'cfg-option')
        card.type = 'button'
        card.dataset.option = o.id
        card.setAttribute('aria-pressed', String(chosen))
        const top = element('span', 'cfg-option-top')
        if (o.swatch) {
          const swatch = element('span','cfg-swatch')
          swatch.style.backgroundColor = o.swatch
          top.append(swatch)
        }
        const previewImage = optionPreview(definition, stage, o)
        if (previewImage) top.append(previewImage)
        const check = element('span','cfg-check')
        if (chosen) check.innerHTML = icon('check')
        top.append(check)
        const line = preview.lines.find(item => item.optionId === o.id)
        const includedByPackage = line?.included && !o.standard
        let hint = o.standard ? 'De serie' : includedByPackage ? 'Incluido en el paquete' : o.price ? '+ ' + format(o.price) : 'Sin adicional'
        let next
        try {
          if (o.available === false) throw Error('Sin disponibilidad')
          if (includedByPackage && !selected.includes(o.id)) throw Error('Incluido en el paquete')
          next = changeSelection(definition, selected, stage, o)
        } catch (error) { card.disabled = true; hint = error.message }
        if (stage.mode === 'single' && stage.options.length === 1) card.disabled = true
        card.append(top, element('strong','',o.label), element('small','',hint))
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
          options.scrollLeft = scroll
          Array.from(options.children).find(button => button.dataset.option === o.id)?.focus({preventScroll:true})
          validate()
        }
        options.append(card)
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
    scene.show(definition, stage, preview)
    renderContact()
    if (animate && !reduced()) {
      motion?.kill()
      motion = gsap.fromTo(stage ? options : summary, {y:12,opacity:.48}, {y:0,opacity:1,duration:.4,ease:'power2.out',clearProps:'transform,opacity'})
    }
  }
  async function refresh() {
    loadRequest?.abort()
    quoteRequest?.abort()
    const request = new AbortController()
    loadRequest = request
    quote = null
    renderContact()
    find('.cfg-work').hidden = true
    status('Cargando configuración…')
    try {
      const payload = connected ? await publicData(endpoint, request.signal)
        : vehicle.id === configuratorDemo.id ? {revision:1,definition:configuratorDemo.definition} : null
      if (!payload) throw Error('Configuración inexistente.')
      if (request.signal.aborted) return
      const previous = definition
      const oldSelection = new Set(selected)
      const oldStage = previous?.stages[index]?.id
      definition = payload.definition
      revision = payload.revision
      selected = standardSelection(definition)
      if (previous) {
        for (const stage of definition.stages) for (const o of stage.options) {
          if (!oldSelection.has(o.id) || selected.includes(o.id)) continue
          try { selected = changeSelection(definition, selected, stage, o) } catch { /* Its prerequisite or availability changed. */ }
        }
        index = oldStage ? Math.max(0,definition.stages.findIndex(s => s.id === oldStage)) : definition.stages.length
      }
      find('.cfg-price span').textContent = definition.estimated ? 'Total estimado · Demo' : 'Precio configurado'
      find('.cfg-edition').textContent = [definition.market, definition.year, '0 km'].join(' · ')
      nav.replaceChildren(...[...definition.stages.map(s => s.title),'Resumen'].map((label,i) => {
        const short = { model:'Versión', colors:'Pintura', wheels:'Llantas', lighting:'Luces', interior:'Interior', equipment:'Equipo', packages:'Paquetes' }
        const button = element('button','',short[definition.stages[i]?.kind] || label)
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
      status(error.status === 404 ? 'Esta configuración dejó de estar disponible.' : 'No se pudo cargar la configuración.', refresh)
    }
  }
  prepareButtonMotion(root)
  refresh()
  return {refresh, destroy() {
    quoteRequest?.abort()
    loadRequest?.abort()
    motion?.kill()
    scene.destroy()
    root.replaceChildren()
  }}
}
