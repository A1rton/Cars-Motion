import gsap from 'gsap'
import { catalogIcon as icon } from './catalog-icons.js'
import { prepareButtonMotion } from './button-motion.js'
import { brands, configuratorDemo } from './catalog-data.js'
import { publicData, money } from './public-inventory.js'
import { standardSelection, changeSelection, previewQuote } from './configurator-selection.js'
import { componentPicture, inspectionViews, modelFigures } from './configurator-components.js'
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
  let focus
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
      <div class="cfg-price"><span></span><strong aria-live="polite">—</strong><small></small></div>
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
          <div class="cfg-options"></div>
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
  find('.cfg-back').href = '#autos/ficha/' + encodeURIComponent(vehicle.id)
  find('h1').textContent = [vehicle.name, vehicle.version].filter(Boolean).join(' ')
  find('.cfg-maker').textContent = vehicle.brandName || brands.find(brand => brand.id === vehicle.brand)?.name || vehicle.brand
  const notice = find('.cfg-notice')
  const nav = find('.cfg-nav')
  const options = find('.cfg-options')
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
    const amount = find('.cfg-price strong')
    const label = quote ? format(quote.total) : 'Calculando…'
    if (amount.textContent !== label) {
      amount.textContent = label
      if (quote && !reduced()) gsap.fromTo(amount, {y:4}, {y:0,duration:.32,overwrite:true,ease:'power2.out'})
    }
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
    const paint = definition.stages.find(s => s.kind === 'colors')?.options.find(o => totals.lines.some(l => l.optionId === o.id))
    for (const [i, stage] of definition.stages.entries()) {
      const card = element('button', 'cfg-review')
      card.type = 'button'
      const heading = element('span','cfg-review-heading', ({model:'Versión',wheels:'Llantas',colors:'Pintura'}[stage.kind]) || stage.title)
      heading.insertAdjacentHTML('beforeend', icon('arrow-up-right'))
      card.append(heading)
      const items = totals.lines.filter(line => line.stageId === stage.id)
      const option = stage.options.find(o => o.id === items[0]?.optionId)
      const picture = componentPicture(definition,stage,option,null,paint?.swatch)
      if (picture) card.append(picture)
      for (const item of items) {
        const row = element('span', 'cfg-review-line', item.label)
        row.append(element('small','',item.price ? '+ ' + format(item.price) : 'Incluido'))
        card.append(row)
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
    const finish = element('div','cfg-finish')
    const back = element('button','cfg-prev')
    back.type = 'button'
    back.dataset.motionIcon = ''
    back.setAttribute('aria-label','Volver al equipamiento')
    back.innerHTML = icon('arrow-left')
    back.onclick = () => go(definition.stages.length-1)
    finish.append(back,bill,element('div','cfg-contact'))
    summary.append(grid,finish)
    prepareButtonMotion(finish)
    renderContact()
  }
  function go(to) {
    if (info.open) info.close()
    focus = undefined
    index = Math.max(0, Math.min(to, definition.stages.length))
    draw(true)
    const target = index === definition.stages.length ? nav.children[index] : find('#cfg-stage-title')
    target.focus({preventScroll:true})
    if (root.getBoundingClientRect().top < -40) root.scrollIntoView({block:'start', behavior:reduced()?'instant':'smooth'})
  }
  find('.cfg-prev').onclick = () => index ? go(index - 1) : find('.cfg-back').click()
  find('.cfg-next').onclick = () => go(index + 1)

  function showIncluded(stage, option, paint, preview) {
    const views = inspectionViews(definition,stage)
    const figures = stage.kind === 'model' && modelFigures(option.facts)
    if (figures) { options.append(figures); return }
    if (views) {
      find('.cfg-index').textContent = stage.title + ' · De serie'
      if (stage.kind === 'equipment') {
        find('.cfg-description').textContent = 'Vista de referencia del W177 de 2018. El tablero de 2023 es diferente.'
      }
      const group = element('div','cfg-views')
      group.setAttribute('role','group')
      group.setAttribute('aria-label','Acercamientos del habitáculo')
      focus ||= views[0][0]
      for (const [key,label] of views) {
        const b = element('button','cfg-detail')
        b.type = 'button'
        b.dataset.focus = key
        b.setAttribute('aria-pressed', String(focus === key))
        b.append(componentPicture(definition,stage,option,key),element('span','',label))
        b.onclick = () => {
          if (focus === key) return
          focus = key
          for (const other of group.children) other.setAttribute('aria-pressed',String(other === b))
          scene.show(definition,stage,preview,focus)
        }
        group.append(b)
      }
      options.append(group)
      return
    }
    const picture = componentPicture(definition,stage,option,null,paint?.swatch)
    if (picture) options.append(picture)
    const facts = element('div','cfg-included')
    facts.insertAdjacentHTML('beforeend',icon('check'))
    facts.append('Incluido de serie')
    options.append(facts)
  }

  function draw(animate = false) {
    const stage = definition.stages[index]
    const preview = quote || previewQuote(definition, selected)
    Array.from(nav.children).forEach((b,i) => i === index ? b.setAttribute('aria-current','step') : b.removeAttribute('aria-current'))
    const cabinStages = ['interior', 'equipment', 'packages']
    const changingCabin = cabinStages.includes(root.dataset.kind) || cabinStages.includes(stage?.kind)
    root.dataset.kind = stage?.kind || 'summary'
    const paint = definition.stages.find(s => s.kind === 'colors')?.options.find(o => preview.lines.some(l => l.optionId === o.id))
    root.style.setProperty('--cfg-paint', paint?.swatch || '#dde0db')
    const current = stage?.options.find(o => preview.lines.some(line => line.optionId === o.id))
    const single = stage?.mode === 'single'
    const model = stage?.kind === 'model'
    find('.cfg-index').textContent = stage ? (model ? find('.cfg-maker').textContent : stage.title) : 'Resumen'
    find('#cfg-stage-title').textContent = stage ? (single && current ? current.label : stage.title) : 'Tu configuración'
    find('.cfg-description').textContent = model ? [definition.market, definition.year, '0 km'].join(' · ')
      : single && current ? current.description : ''
    const prev = find('.cfg-prev')
    prev.setAttribute('aria-label', index ? 'Etapa anterior' : 'Volver a la ficha')
    prev.hidden = !index
    const nextButton = find('.cfg-next')
    nextButton.replaceChildren(index === definition.stages.length - 1 ? 'Ver resumen' : 'Continuar')
    nextButton.insertAdjacentHTML('beforeend',icon('arrow-right'))
    prepareButtonMotion(find('.cfg-controls'))
    find('.cfg-dock').hidden = !stage
    find('.cfg-info').hidden = !stage
    summary.replaceChildren()
    options.replaceChildren()
    options.hidden = !stage
    options.classList.toggle('cfg-many',!!stage && stage.options.length > 1 && stage.kind !== 'colors')
    summary.hidden = Boolean(stage)
    const sourceList = find('.cfg-sources ul')
    const specs = find('.cfg-specs')
    specs.replaceChildren()
    sourceList.replaceChildren()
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
        if (o.swatch) {
          card.classList.add('cfg-color')
          card.style.setProperty('--swatch',o.swatch)
          card.title = o.label + ' · ' + hint
          card.innerHTML = '<span class="cfg-swatch"></span>'
          if (chosen) find('.cfg-description').textContent = [hint,o.description].filter(Boolean).join(' · ')
        } else {
          const previewImage = optionPreview(definition,stage,o)
          if (previewImage) card.append(previewImage)
          card.append(element('strong','',o.label), element('small','',hint))
        }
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
          validate()
        }
        if (fixed) showIncluded(stage,o,paint,preview)
        else options.append(card)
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
    scene.show(definition, stage, preview, focus)
    renderContact()
    motion?.progress(1).kill()
    if (animate && !reduced()) {
      motion = gsap.fromTo(stage ? [find('.cfg-caption'),options] : summary,
        {y:12,opacity:0}, {y:0,opacity:1,delay:!stage || changingCabin ? .46 : .18,duration:.47,ease:'power3.out',clearProps:'transform,opacity'})
    }
  }
  async function refresh() {
    loadRequest?.abort()
    quoteRequest?.abort()
    const request = new AbortController()
    loadRequest = request
    quote = null
    renderContact()
    if (!definition) find('.cfg-work').hidden = true
    if (!definition) status('Cargando configuración…')
    try {
      const payload = connected ? await publicData(endpoint, request.signal)
        : vehicle.id === configuratorDemo.id ? {revision:1,definition:configuratorDemo.definition} : null
      if (!payload) throw Error('Configuración inexistente.')
      if (request.signal.aborted) return
      if (definition && revision === payload.revision) {
        validate()
        return
      }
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
      find('.cfg-price small').textContent = 'Desde ' + format(definition.basePrice)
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
    gsap.killTweensOf(find('.cfg-price strong'))
    if (info.open) info.close()
    scene.destroy()
    root.replaceChildren()
  }}
}
