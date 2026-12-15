import gsap from 'gsap'
import { profileGeometry, overheadSrc, overheadMask, cabinSrc, seatSrc, isDemoProfile, makeProfile, profileCamera } from './configurator-profile.js'
import { cabinCamera, revealScene, slideIntoSummary, traverse } from './configurator-camera.js'
import { animateCarArrival } from './car-arrival.js'

const exteriorKinds = ['model', 'exterior', 'colors', 'wheels', 'lighting', 'packages']
const shotKind = kind => ({model:'exterior', colors:'exterior', packages:'equipment', summary:'exterior'}[kind] || kind)

function matches(asset, choices, visibleOptions) {
  const match = asset.match || []
  return match.every(id => choices.has(id)) && visibleOptions.every(id => match.includes(id))
}

function relevantOptions(definition, choices, kinds) {
  return definition.stages.filter(s => kinds.includes(s.kind) && s.options.length > 1)
    .flatMap(s => s.options.filter(o => choices.has(o.id)).map(o => o.id))
}

function makeImage(asset) {
  const img = new Image()
  img.alt = asset.alt
  img.decoding = 'async'
  img.src = asset.src.startsWith('/media/') && location.protocol === 'file:'
    ? '.' + asset.src : asset.src
  return img
}

export function optionPreview(definition, stage, option) {
  if (!['wheels', 'lighting', 'interior', 'equipment', 'packages'].includes(stage.kind)) return
  const assets = definition.visuals[shotKind(stage.kind)]
  const image = assets?.find(a => a.match?.length === 1 && a.match[0] === option.id)
  if (!image) return
  const img = makeImage(image)
  img.alt = ''
  img.loading = 'lazy'
  img.className = 'cfg-thumbnail'
  img.addEventListener('error', () => img.remove(), { once: true })
  return img
}

export function createScene(host, reduced) {
  const viewport = host.querySelector('.cfg-viewport')
  const plate = host.querySelector('.cfg-plate')
  const chip = host.querySelector('.cfg-sample')
  const note = host.querySelector('.cfg-image-note')
  const summary = host.closest('.cfg-shell')?.querySelector('.cfg-summary')
  let layer, currentShot, lastStage, epoch = 0, transition, arrival, entered = false
  let profile, cameraTarget, cameraPlane
  const warmed = new Set()
  function preload(src) {
    if (warmed.has(src)) return
    warmed.add(src)
    const image = new Image()
    image.fetchPriority = 'low'
    image.src = src
    image.decode().catch(() => {})
  }
  // Only layer content moves. Local geometry stays independent of camera scale.
  function wheelCamera(carrier, rig) {
    const front = rig.wheels[0]
    const x = carrier.offsetLeft + carrier.offsetWidth * front.x / rig.width
    const y = carrier.offsetTop + carrier.offsetHeight * front.y / rig.height
    const scale = 2.3
    return {
      transformOrigin: '50% 50%', scale,
      x: (viewport.clientWidth / 2 - x) * scale,
      y: (viewport.clientHeight / 2 - y) * scale,
    }
  }

  function settle() {
    transition?.progress(1).kill()
    arrival?.progress(1).kill()
    profile?.settle()
    host.classList.remove('cfg-arriving','cfg-summary-pending')
  }
  const observer = new MutationObserver(() => { if (reduced()) settle() })
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
  const resize = new ResizeObserver(() => {
    if (arrival && arrival.progress() > 0 && arrival.progress() < 1) arrival.progress(1)
    if (cameraTarget) {
      transition?.progress(1).kill()
      gsap.set(cameraPlane || layer, cameraTarget())
    }
  })
  resize.observe(viewport)

  async function show(definition, stage, quote) {
    const run = ++epoch
    const kind = stage?.kind || 'summary'
    const view = shotKind(kind)
    const choices = new Set(quote.lines.map(o => o.optionId))
    const lines = stage ? stage.options.filter(o => choices.has(o.id)) : []
    const paint = definition.stages.find(s => s.kind === 'colors')?.options.find(o => choices.has(o.id))
    const isExterior = view === 'exterior'
    const exteriorOptions = relevantOptions(definition, choices, exteriorKinds)
    const stageOptions = relevantOptions(definition, choices, [kind])
    const rig = definition.visuals.rig
    const rigParts = rig ? [rig.body, ...rig.wheels.map(w => w.asset)] : []
    const rigMatch = rigParts.flatMap(asset => asset.match || [])
    const rigReady = rig && matches({match:rigMatch}, choices, exteriorOptions)
    const best = (assets, required) => (assets || []).filter(asset => matches(asset, choices, required))
      .sort((a, b) => (b.match?.length || 0) - (a.match?.length || 0))[0]
    let shot = best(definition.visuals[view], isExterior ? exteriorOptions : stageOptions)
    // A calibrated wheel on the complete car permits a genuinely continuous close-up.
    const useRig = rigReady && (isExterior || (kind === 'wheels' && !shot))
    if (useRig) shot = rig.body
    const illustrated = !shot && isDemoProfile(definition) && !rig &&
      !definition.visuals[view]?.length && (stageOptions.length === 0 || kind === 'colors')
    const profileView = illustrated && (isExterior || kind === 'wheels' || kind === 'lighting')
    const cabinView = illustrated && (kind === 'interior' || view === 'equipment')
    if (illustrated && kind === 'lighting' && !definition.visuals.interior?.length) preload(seatSrc)
    if (cabinView) {
      if (kind !== 'interior') {
        preload(overheadSrc)
        preload(overheadMask)
      } else if (!definition.visuals.equipment?.length) preload(cabinSrc)
    }
    if (cabinView && kind === 'interior') shot = {src:seatSrc, alt:'Vista ilustrativa de los asientos delanteros con tapizado negro de tela y símil cuero',
      rights:'Representación ilustrativa del habitáculo',focus:{x:68,y:45,scale:1.02,tabletX:57}}
    else if (cabinView) shot = {src:cabinSrc, alt:'Tablero y puesto de conducción del Mercedes-Benz A 200 W177',
      rights:'Interior de referencia · A 200 W177 (2018) · Alexander Migl / CC BY-SA 4.0',
      focus:{x:43,y:43,scale:1.01,tabletX:35}}
    const nextStage = stage?.id || 'summary'
    const stageChanged = nextStage !== lastStage
    lastStage = nextStage
    settle()
    if (kind === 'summary' && layer && stageChanged && !reduced()) host.classList.add('cfg-summary-pending')
    host.dataset.scene = view
    host.classList.remove('cfg-art-missing')
    note.textContent = ''
    plate.hidden = true
    const active = lines[0]
    const title = stage ? (active?.label || stage.title) : definition.model
    const details = active?.facts?.slice(0, 3) || []
    function fallback() {
      host.classList.remove('cfg-summary-pending')
      layer?.remove()
      layer = currentShot = undefined
      plate.hidden = false
      host.classList.add('cfg-art-missing')
      chip.hidden = !['colors', 'summary'].includes(kind) || !paint?.swatch
      if (!chip.hidden) chip.style.backgroundColor = paint.swatch
      plate.querySelector('.cfg-plate-title').textContent = title
      plate.querySelector('.cfg-plate-meta').textContent = details.length
        ? details.join('   ·   ') : (stage ? active?.description || '' : [definition.version, paint?.label].filter(Boolean).join(' · '))
      note.textContent = !chip.hidden
        ? 'Muestra de color orientativa. Fotografía de esta combinación pendiente.'
        : 'Fotografía de esta configuración pendiente.'
      if (!reduced() && stageChanged) transition = gsap.fromTo(plate, {y:14}, {y:0,duration:.42,ease:'power3.out'})
    }
    host.classList.toggle('cfg-show-profile', profileView)
    cameraTarget = cameraPlane = null
    if (profileView) {
      const previous = layer
      const overhead = kind === 'summary'
      const shotKey = overhead ? 'a200-overhead' : 'a200-profile'
      if (!profile || currentShot !== shotKey) {
        const candidate = makeProfile(overhead)
        const next = document.createElement('div')
        next.className = 'cfg-layer'
        next.append(candidate.plane)
        if (!entered && !reduced()) host.classList.add('cfg-arriving')
        try { await candidate.img.decode() } catch {
          if (run === epoch) { host.classList.remove('cfg-arriving'); fallback() }
          return
        }
        if (run !== epoch) return
        viewport.append(next)
        profile = candidate
        layer = next
        currentShot = shotKey
      }
      profile.setPaint(paint?.swatch, reduced())
      const plane = profile.plane
      cameraTarget = () => profileCamera(viewport, plane, kind)
      const target = cameraTarget()
      if (previous !== layer) {
        gsap.set(layer,target)
        if (previous && !reduced()) {
          if (overhead) {
            transition = slideIntoSummary(previous, layer, summary, plane)
          } else if (previous.querySelector('.cfg-cabin-plane')) {
            transition = revealScene(previous, layer)
          } else {
            // Wipe the whole viewport independently of the car's off-centre pose.
            // Otherwise the old cabin peeks out below a raised overhead view.
            const wipe = document.createElement('div')
            wipe.className = 'cfg-lift'
            viewport.append(wipe)
            wipe.append(layer)
            transition = gsap.timeline({onComplete:() => {
              wipe.replaceWith(layer)
              previous.remove()
            }})
            transition.to(previous,{scale:1.15,yPercent:6,duration:.7,ease:'power2.inOut'},0)
              .fromTo(wipe,{clipPath:'inset(0 0 100% 0)'},
                {clipPath:'inset(0 0 0% 0)',duration:.73,ease:'power3.inOut'},0)
              .fromTo(layer,{scale:target.scale*.9},{scale:target.scale,duration:.82,ease:'power3.out'},0)
          }
        } else previous?.remove()
        host.classList.remove('cfg-summary-pending')
        if (!overhead && !entered && !reduced() && plane.offsetWidth > 0) {
          const wheels = profile.wheels.map(w => ({rotor:w.rotor, radius:w.radius*plane.offsetWidth/profileGeometry.width}))
          arrival = animateCarArrival(gsap, plane, wheels, (viewport.clientWidth + plane.offsetWidth)/2+40, 1.35,
            () => host.classList.remove('cfg-arriving'))
        } else host.classList.remove('cfg-arriving')
      } else if (reduced()) gsap.set(layer,target)
      else transition = gsap.to(layer,{...target,duration:.82,ease:'power3.inOut'})
      note.textContent = 'Representación ilustrativa · A 200 Progressive'
      entered = true
      return
    }
    if (!shot) { entered = true; fallback(); return }
    const key = (kind === 'summary' ? 'summary:' : '') + (useRig ? 'rig:' : 'shot:') + shot.src
    const framing = !useRig && shot.focus || {x:50,y:50,scale:1}
    const position = {transformOrigin:framing.x + '% ' + framing.y + '%',scale:framing.scale,x:0,y:0}
    const credits = [...new Set((useRig ? rigParts : [shot]).map(a => a.rights))].join(' · ')
    const showCredits = () => {
      if (shot.src !== cabinSrc) { note.textContent = credits; return }
      note.textContent = 'Tablero de referencia · A 200 W177 (2018) · '
      for (const [label, url] of [
        ['Alexander Migl', 'https://commons.wikimedia.org/wiki/File:Mercedes-Benz_A_200_Monrepos_2018_IMG_0081.jpg'],
        ['CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0/'],
      ]) {
        const link = document.createElement('a')
        link.textContent = label
        link.href = url
        link.target = '_blank'
        link.rel = 'noopener noreferrer'
        note.append(link, ' · ')
      }
      note.append('Recorte')
    }
    const zoomWheel = useRig && kind === 'wheels'
    if (layer && key === currentShot) {
      cameraPlane = cabinView ? layer.querySelector('img') : layer
      cameraTarget = () => cabinView ? cabinCamera(viewport,cameraPlane,framing)
        : zoomWheel ? wheelCamera(layer.firstElementChild, rig) : position
      const target = cameraTarget()
      if (reduced()) gsap.set(cameraPlane,target)
      else transition = gsap.to(cameraPlane,{...target,duration:.76,ease:'power3.inOut'})
      showCredits()
      return
    }

    const next = document.createElement('div')
    next.className = 'cfg-layer'
    const carrier = document.createElement('div')
    carrier.className = cabinView ? 'cfg-carrier cfg-cabin-plane cfg-cabin-' + kind : 'cfg-carrier'
    const img = makeImage(shot)
    carrier.append(img)
    const ready = [img]
    const rotors = []
    if (useRig) {
      carrier.classList.add('cfg-rig')
      carrier.style.aspectRatio = rig.width + ' / ' + rig.height
      carrier.style.setProperty('--rig-ratio', rig.width / rig.height)
      for (const wheel of rig.wheels) {
        const rotor = makeImage(wheel.asset)
        rotor.className = 'cfg-rotor'
        rotor.alt = ''
        const plane = document.createElement('div')
        plane.className = 'cfg-wheel-plane'
        Object.assign(plane.style, {
          left: (wheel.x - wheel.radius) * 100 / rig.width + '%',
          top: (wheel.y - wheel.radius) * 100 / rig.height + '%',
          width: wheel.radius * 200 / rig.width + '%',
          transform: 'scaleX(' + (wheel.radiusX || wheel.radius) / wheel.radius + ')',
        })
        plane.append(rotor)
        carrier.append(plane)
        ready.push(rotor)
        rotors.push(rotor)
      }
    }
    next.append(carrier)
    try { await Promise.all(ready.map(image => image.decode())) }
    catch { if (run === epoch) { entered = true; fallback() } return }
    if (run !== epoch) return
    const previous = layer
    layer = next
    currentShot = key
    viewport.append(next)
    cameraPlane = cabinView ? img : next
    cameraTarget = () => cabinView ? cabinCamera(viewport,img,framing) : zoomWheel ? wheelCamera(carrier,rig) : position
    gsap.set(cameraPlane,cameraTarget())
    if (!reduced() && previous) {
      if (kind === 'summary' && summary) {
        transition = slideIntoSummary(previous, next, summary)
      } else if (cabinView || previous.querySelector('.cfg-cabin-plane')) {
        transition = revealScene(previous, next)
      } else {
        transition = traverse(previous,next,view === 'equipment' ? 1 : -1)
      }
    } else previous?.remove()
    host.classList.remove('cfg-summary-pending')
    if (!entered && useRig && !reduced()) {
      const wheels = rotors.map(rotor => ({rotor, radius:rotor.parentElement.getBoundingClientRect().height / 2}))
      if (wheels.every(w => w.radius > 0)) {
        const distance = (viewport.clientWidth + 40) * (rig.direction === 'right' ? -1 : 1)
        arrival = animateCarArrival(gsap, carrier, wheels, distance, 1.65)
      }
    }
    entered = true
    showCredits()
  }
  return { show, destroy() { epoch++; settle(); observer.disconnect(); resize.disconnect(); viewport.replaceChildren() } }
}
