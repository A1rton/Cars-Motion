import gsap from 'gsap'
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
  let layer, currentShot, lastStage, epoch = 0, transition, arrival, entered = false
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
  }
  const observer = new MutationObserver(() => { if (reduced()) settle() })
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
  const resize = new ResizeObserver(() => {
    if (arrival && arrival.progress() > 0 && arrival.progress() < 1) arrival.progress(1)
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
    const nextStage = stage?.id || 'summary'
    const stageChanged = nextStage !== lastStage
    lastStage = nextStage
    settle()
    host.dataset.scene = view
    host.classList.remove('cfg-art-missing')
    note.textContent = ''
    plate.hidden = true
    const active = lines[0]
    const title = stage ? (active?.label || stage.title) : definition.model
    const details = active?.facts?.slice(0, 3) || []
    function fallback() {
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
    if (!shot) { entered = true; fallback(); return }
    const key = (useRig ? 'rig:' : 'shot:') + shot.src
    const focus = !useRig && shot.focus || {x:50,y:50,scale:1}
    const position = {transformOrigin:focus.x + '% ' + focus.y + '%',scale:focus.scale,x:0,y:0}
    const credits = [...new Set((useRig ? rigParts : [shot]).map(a => a.rights))].join(' · ')
    const zoomWheel = useRig && kind === 'wheels'
    if (layer && key === currentShot) {
      const target = zoomWheel ? wheelCamera(layer.firstElementChild, rig) : position
      if (reduced()) gsap.set(layer, target)
      else transition = gsap.to(layer, {...target,duration:.85,ease:'power3.inOut'})
      note.textContent = credits
      return
    }

    const next = document.createElement('div')
    next.className = 'cfg-layer'
    const carrier = document.createElement('div')
    carrier.className = 'cfg-carrier'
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
    gsap.set(next, zoomWheel ? wheelCamera(carrier, rig) : position)
    if (!reduced() && previous) {
      const enteringCabin = view === 'interior' && stageChanged
      transition = gsap.timeline({onComplete:() => previous.remove()})
      const fromRig = previous.querySelector('.cfg-rig')
      const closeUp = kind === 'wheels' && fromRig && rig
      const exit = closeUp ? wheelCamera(fromRig, rig) : {
        scale: enteringCabin ? 2.45 : 1.08, x: 0, y: 0,
        transformOrigin: enteringCabin ? '48% 39%' : '50% 50%',
      }
      if (stageChanged) transition.to(previous, {...exit, duration:.65, ease:'power2.inOut'}, 0)
      const incomingScale = zoomWheel ? 2.3 : focus.scale
      transition.fromTo(next, {
        scale: enteringCabin ? .88 : incomingScale,
        clipPath: stageChanged ? 'inset(0 0 0 100%)' : 'inset(0)', opacity: stageChanged ? 1 : 0,
      }, {
        scale: incomingScale, clipPath:'inset(0)', opacity:1, duration:.55, ease:'power3.inOut',
      }, enteringCabin || closeUp ? .29 : 0)
    } else previous?.remove()
    if (!entered && useRig && !reduced()) {
      const wheels = rotors.map(rotor => ({rotor, radius:rotor.parentElement.getBoundingClientRect().height / 2}))
      if (wheels.every(w => w.radius > 0)) {
        const distance = (viewport.clientWidth + 40) * (rig.direction === 'right' ? -1 : 1)
        arrival = animateCarArrival(gsap, carrier, wheels, distance, 1.65)
      }
    }
    entered = true
    note.textContent = credits
  }
  return { show, destroy() { epoch++; settle(); observer.disconnect(); resize.disconnect(); viewport.replaceChildren() } }
}
