import { materialView } from './configurator-materials.js'
import gsap from 'gsap'
import { makeProfile, profileCamera } from './configurator-profile.js'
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

export function createScene(host, reduced, getProfile = () => null) {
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
  let width = viewport.clientWidth, height = viewport.clientHeight
  const resize = new ResizeObserver(() => {
    const nextWidth = viewport.clientWidth, nextHeight = viewport.clientHeight
    // The first observation reports the current dimensions, even after the
    // arrival has started. Only settle the animation on a real size change.
    if (nextWidth === width && nextHeight === height) return
    width = nextWidth
    height = nextHeight
    if (arrival && arrival.progress() < 1) arrival.progress(1)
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
    const art = getProfile()
    const rig = definition.visuals.rig
    const rigParts = rig ? [rig.body, ...rig.wheels.map(w => w.asset)] : []
    const rigMatch = rigParts.flatMap(asset => asset.match || [])
    const rigReady = rig && matches({match:rigMatch}, choices, exteriorOptions)
    const best = (assets, required) => (assets || []).filter(asset => matches(asset, choices, required))
      .sort((a, b) => (b.match?.length || 0) - (a.match?.length || 0))[0]
    const overheadShot = kind === 'summary' && best(definition.visuals.overhead, exteriorOptions)
    let shot = overheadShot || best(definition.visuals[view], isExterior ? exteriorOptions : stageOptions)
    // A calibrated wheel on the complete car permits a genuinely continuous close-up.
    const useRig = !overheadShot && rigReady && (isExterior || (kind === 'wheels' && !shot))
    if (useRig) shot = rig.body
    const illustrated = !shot && art && !rig && !definition.visuals[view]?.length
    const material = illustrated && art.technical && materialView(art,stage,definition,choices)
    const profileView = !material && illustrated && (art.technical || ((isExterior || kind === 'wheels' || kind === 'lighting') &&
      (kind === 'colors' || !stageOptions.length || kind === 'summary')))
    const cabin = illustrated && art[view]
    if (illustrated && kind === 'lighting' && art.interior && !definition.visuals.interior?.length) preload(art.interior.src)
    if (cabin && stageOptions.length === 0) {
      shot = cabin
      if (kind === 'interior' && art.equipment && !definition.visuals.equipment?.length) preload(art.equipment.src)
      if (kind !== 'interior' && art.overhead) {
        preload(art.overhead.src)
        preload(art.overhead.mask)
      }
    }
    const cabinView = !!shot && (view === 'interior' || view === 'equipment')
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
    if (material) {
      const key = 'material:' + material.key
      if (key !== currentShot) {
        const previous = layer
        layer = document.createElement('div')
        layer.className = 'cfg-layer'
        layer.append(material.plane)
        viewport.append(layer)
        if (previous && !reduced()) transition = revealScene(previous,layer)
        else previous?.remove()
        currentShot = key
      }
      note.textContent = material.note
      entered = true
      return
    }
    if (profileView) {
      const previous = layer
      const roof = art.technical && (stage?.id === 'bandas' || stage?.id === 'techo' ||
        lines.some(o=>[art.glassRoofId,art.blackRoofId].includes(o.id)))
      const overhead = (kind === 'summary' || roof) && !!art.overhead
      const variant = art.technical ? [...choices].filter(id => Object.hasOwn(art.rims,id) || Object.hasOwn(art.brakes || {},id) ||
        [art.glassRoofId,art.blackRoofId,art.shadeId,'cristales-privacy','espejos-negros','espejos-carbono','6fc','6fq','pdls-negro','matrix-negro'].includes(id) || Object.hasOwn(art.stripes || {},id)).join('/') : ''
      const shotKey = (kind === 'summary' ? 'summary:' : '') + (overhead ? art.overhead.src : art.src) + variant
      if (!profile || currentShot !== shotKey) {
        const candidate = makeProfile(art, overhead, choices)
        const next = document.createElement('div')
        next.className = 'cfg-layer'
        next.append(candidate.plane)
        if (!entered && !reduced()) host.classList.add('cfg-arriving')
        try { await candidate.ready } catch {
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
      cameraTarget = () => profileCamera(viewport, plane, kind, art)
      const target = cameraTarget()
      if (previous !== layer) {
        gsap.set(layer,target)
        if (previous && !reduced()) {
          if (overhead) {
            transition = kind === 'summary' ? slideIntoSummary(previous, layer, summary, plane) : revealScene(previous,layer)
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
          const scale = plane.offsetWidth / art.geometry.width
          const wheels = profile.wheels.map(wheel => ({ ...wheel, radius: wheel.radius * scale }))
          arrival = animateCarArrival(gsap, plane, wheels, ((viewport.clientWidth + plane.offsetWidth)/2+40) * (art.direction === 'right' ? -1 : 1), 1.35,
            () => host.classList.remove('cfg-arriving'))
        } else host.classList.remove('cfg-arriving')
      } else if (reduced()) gsap.set(layer,target)
      else transition = gsap.to(layer,{...target,duration:.82,ease:'power3.inOut'})
      if (art.technical) {
        const unavailable = kind !== 'colors' && !(kind === 'wheels' && lines.some(o => art.rims[o.id]?.[1] || art.brakes?.[o.id]))
        note.textContent = unavailable ? 'Esquema orientativo · Sin imagen exacta de la selección.' : 'Ilustración técnica · Colores y detalles orientativos.'
        if (!paint?.swatch && kind === 'colors') note.textContent = 'Tono ilustrativo · Pintura exacta pendiente.'
      } else note.textContent = 'Representación ilustrativa · ' + art.label
      entered = true
      return
    }
    if (!shot) { entered = true; fallback(); return }
    const layout = useRig ? 'rig' : overheadShot ? 'overhead' : cabinView ? 'cabin' : 'shot'
    const key = (kind === 'summary' ? 'summary:' : '') + layout + ':' + (useRig ? JSON.stringify(rig) : shot.src)
    const framing = !useRig && shot.focus || {x:50,y:50,scale:1}
    const position = {transformOrigin:framing.x + '% ' + framing.y + '%',scale:framing.scale,x:0,y:0}
    const credits = [...new Set((useRig ? rigParts : [shot]).map(a => a.rights))].join(' · ')
    const showCredits = () => {
      note.textContent = credits
      for (const [label, url] of shot.credits || []) {
        const link = document.createElement('a')
        link.textContent = label
        link.href = url
        link.target = '_blank'
        link.rel = 'noopener noreferrer'
        note.append(' · ',link)
      }
      if (shot.adaptation) note.append(' · ',shot.adaptation)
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
    if (overheadShot) carrier.classList.add('cfg-overhead-photo')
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
        transition = slideIntoSummary(previous, next, summary, overheadShot ? carrier : null)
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
