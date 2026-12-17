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
  if (stage.kind !== 'wheels') return
  const assets = definition.visuals.wheels
  const image = option.image || assets?.find(a => a.match?.length === 1 && a.match[0] === option.id)
  if (!image) return
  const img = makeImage(image)
  img.alt = ''
  img.loading = 'lazy'
  img.className = 'cfg-thumbnail'
  if (image.focus) img.style.objectPosition = image.focus.x + '% ' + image.focus.y + '%'
  img.addEventListener('error', () => img.remove(), { once: true })
  return img
}

export function createScene(host, reduced, getProfile = () => null) {
  const viewport = host.querySelector('.cfg-viewport')
  const plateTemplate = host.querySelector('.cfg-plate')
  const note = host.querySelector('.cfg-image-note')
  const summary = host.closest('.cfg-shell')?.querySelector('.cfg-summary')
  const shell = host.closest('.cfg-shell')
  // Leave the same space between the fixed controls for photography and facts.
  function fitDetail(el, kind) {
    const controls = shell?.querySelector(kind === 'summary' ? '.cfg-summary' : '.cfg-dock')
    const bottom = node => node ? node.offsetTop + node.offsetHeight : 0
    const top = Math.max(bottom(shell?.querySelector('.cfg-top')),bottom(shell?.querySelector('.cfg-identity')))
    const height = Math.max(1, (controls?.offsetTop ?? viewport.clientHeight) - top)
    el.style.top = top + 'px'
    el.style.height = height + 'px'
    return {x:0,y:0,scale:1}
  }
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
    const paintStage = definition.stages.find(s => s.kind === 'colors')
    const paint = paintStage?.options.find(o => choices.has(o.id))
    const rimStage = definition.stages.find(s => s.kind === 'wheels')
    const rim = rimStage?.options.find(o => choices.has(o.id))
    const descriptive = (group,option) => group?.representation === 'descriptive' || option?.representation === 'descriptive'
    const artwork = (group,option) => !descriptive(group,option) && option?.image && matches(option.image,choices,[]) ? option.image : null
    const art = definition.visuals.profile ?? getProfile()
    const color = !descriptive(paintStage,paint) ? paint?.swatch : null
    const rimPhoto = rim?.representation === 'visual' && art?.geometry.hubs.length === 2 && artwork(rimStage,rim)
    const finish = !descriptive(rimStage,rim) && art?.wheelFinishes?.[rim?.id]
    const activeDetails = new Set(definition.stages.flatMap(s =>
      s.options.filter(o => choices.has(o.id) && !descriptive(s,o)).map(o => o.id)))
    const isExterior = view === 'exterior'
    const exteriorOptions = relevantOptions(definition, choices, exteriorKinds)
    const stageOptions = lines.map(o => o.id)
    const rig = definition.visuals.rig
    const rigParts = rig ? [rig.body, ...rig.wheels.map(w => w.asset)] : []
    const rigMatch = rigParts.flatMap(asset => asset.match || [])
    const rigReady = rig && matches({match:rigMatch}, choices, exteriorOptions)
    const best = (assets, required) => (assets || []).filter(asset => matches(asset, choices, required))
      .sort((a, b) => (b.match?.length || 0) - (a.match?.length || 0))[0]
    const roof = kind === 'summary' && definition.visuals.overhead
    const exactRoof = roof && best(roof,exteriorOptions)
    const overheadShot = exactRoof || (roof && !art?.overhead && best(roof,[]))
    // An option image is a close-up for its stage. Wheel faces are never
    // substituted unless an editor explicitly selected visual integration.
    const descriptiveOnly = descriptive(stage) || lines.some(o => descriptive(stage,o))
    const optionShot = kind !== 'wheels' && lines.map(o => artwork(stage,o)).find(Boolean)
    const exactPaint = artwork(paintStage,paint)
    const shots = definition.visuals[view]?.filter(a => a.src !== art?.src)
    const required = isExterior ? exteriorOptions : stage?.options.length > 1 ? stageOptions : []
    const combination = !descriptiveOnly && best(shots,required)
    let shot = overheadShot || (combination?.match?.length ? combination : optionShot || combination) ||
      (isExterior && !art?.overhead && kind === 'summary' && exactPaint)
    const useRig = !shot && rigReady && (isExterior || kind === 'wheels')
    if (useRig) shot = rig.body
    const illustrated = !shot && art
    const hasHubs = art?.geometry.hubs.length === 2
    const zoomLight = kind === 'lighting' && art?.geometry.headlight &&
      (art.details ? art.details.includes(lines[0]?.id) : lines[0]?.standard)
    const profileView = illustrated && (isExterior || kind === 'wheels' ||
      (kind === 'lighting' && (zoomLight || descriptiveOnly)))
    const cabin = illustrated && ['interior','equipment'].includes(view) && art[view]
    if (illustrated && kind === 'lighting' && art.interior && !definition.visuals.interior?.length) preload(art.interior.src)
    let referenceOnly = (overheadShot && !exactRoof) || (optionShot && shot === optionShot && lines.length > 1 &&
      lines.some(o => !o.standard && o.image !== optionShot && !optionShot?.match?.includes(o.id)))
    if (cabin && matches(cabin,choices,[]) && (lines.every(o => o.standard) || descriptiveOnly || lines.length === 1)) {
      shot = cabin
      referenceOnly = descriptiveOnly || lines.some(o => !o.standard && !cabin.match?.includes(o.id))
      if (kind === 'interior' && art.equipment && !definition.visuals.equipment?.length) preload(art.equipment.src)
      if (kind !== 'interior' && art.overhead) {
        preload(art.overhead.src)
        if (art.overhead.mask) preload(art.overhead.mask)
      }
    }
    if (!shot && !profileView) {
      const reference = shots?.find(a => !a.match?.length) || ((isExterior || kind === 'wheels') && definition.visuals.exterior?.find(a => !a.match?.length))
      if (reference) { shot = reference; referenceOnly = !!lines.length }
    }
    const disclaimer = 'Foto de referencia · La imagen no refleja esta selección'
    const cabinView = !!shot && (view === 'interior' || view === 'equipment')
    const nextStage = stage?.id || 'summary'
    const stageChanged = nextStage !== lastStage
    lastStage = nextStage
    settle()
    if (kind === 'summary' && layer && stageChanged && !reduced()) host.classList.add('cfg-summary-pending')
    host.dataset.scene = view
    host.classList.remove('cfg-art-missing')
    note.textContent = ''
    plateTemplate.hidden = true
    function fallback() {
      const previous = layer
      const plate = plateTemplate.cloneNode(true)
      const chip = plate.querySelector('.cfg-sample')
      plate.hidden = false
      host.classList.add('cfg-art-missing')
      host.classList.remove('cfg-show-profile','cfg-summary-pending')
      chip.hidden = !['colors', 'summary'].includes(kind) || !paint?.swatch
      if (!chip.hidden) chip.style.backgroundColor = paint.swatch
      const active = lines[0]
      const details = lines.length > 1 ? lines.map(o => o.label) : active?.facts?.slice(0, 3)
      plate.querySelector('.cfg-plate-title').textContent = !stage
        ? [definition.model,definition.version].join(' ') : lines.length > 1 ? stage.title : active?.label || stage.title
      plate.querySelector('.cfg-plate-meta').textContent = !stage
        ? [paint?.label,definition.year,definition.market].filter(Boolean).join(' · ')
        : details?.length ? [lines.length === 1 && active.description,...details].filter(Boolean).join(' · ')
        : active?.description || (active ? '' : stage.options.map(o => o.label).join(' · '))
      note.textContent = !chip.hidden ? 'Color orientativo · Foto pendiente' : 'Sin foto de esta selección'
      const next = document.createElement('div')
      next.className = 'cfg-layer cfg-details'
      next.append(plate)
      viewport.append(next)
      layer = next
      currentShot = undefined
      cameraTarget = () => fitDetail(plate,kind)
      cameraTarget()
      if (!reduced() && previous) {
        transition = kind === 'summary' && summary ? slideIntoSummary(previous,next,summary)
          : stageChanged ? revealScene(previous,next) : gsap.fromTo(next,{autoAlpha:0},{autoAlpha:1,duration:.28,onComplete:() => previous.remove()})
      } else {
        previous?.remove()
        if (!reduced()) transition = gsap.fromTo(plate,{y:16,autoAlpha:0},{y:0,autoAlpha:1,duration:.54,ease:'power3.out'})
      }
    }
    host.classList.toggle('cfg-show-profile', !!profileView)
    cameraTarget = cameraPlane = null
    if (profileView) {
      const previous = layer
      const overhead = kind === 'summary' && !!art.overhead
      const shotKey = (kind === 'summary' ? 'summary:' : '') + (overhead ? art.overhead.src : art.src)
      if (!profile || currentShot !== shotKey) {
        const candidate = makeProfile(art, overhead)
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
      profile.setPaint(color, reduced())
      profile.setDetails(activeDetails, color, reduced())
      profile.setWheels(finish, rimPhoto)
      const plane = profile.plane
      cameraTarget = () => profileCamera(viewport, plane, kind, art)
      const target = cameraTarget()
      if (previous !== layer) {
        gsap.set(layer,target)
        if (previous && !reduced()) {
          if (kind === 'summary') {
            transition = slideIntoSummary(previous, layer, summary, plane, overhead ? null : profile)
          } else if (kind === 'colors' || previous.querySelector('.cfg-cabin-plane')) {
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
        if (!overhead && !entered && !reduced() && (!profile.wheels.length || art.rotation === false)) {
          arrival = gsap.fromTo(plane,{autoAlpha:0,scale:.88},{autoAlpha:1,scale:1,duration:1.1,ease:'power3.out',
            onComplete:() => host.classList.remove('cfg-arriving')})
        } else if (!overhead && !entered && !reduced() && plane.offsetWidth > 0) {
          const scale = plane.offsetWidth / art.geometry.width
          const wheels = profile.wheels.map(wheel => ({ ...wheel, radius: wheel.radius * scale }))
          arrival = animateCarArrival(gsap, plane, wheels, ((viewport.clientWidth + plane.offsetWidth)/2+40) * (art.direction === 'right' ? -1 : 1), art.duration ?? 1.35,
            () => host.classList.remove('cfg-arriving'))
        } else host.classList.remove('cfg-arriving')
      } else if (reduced()) gsap.set(layer,target)
      else transition = gsap.to(layer,{...target,duration:.82,ease:'power3.inOut'})
      note.textContent = art.reference || (art.src.startsWith('/media/') ? art.rights : 'Representación ilustrativa · ' + art.label)
      if (art.exteriorDetails && kind === 'exterior') note.textContent = 'Simulación lateral · Solo se muestran las superficies calibradas'
      if (art.reference && kind === 'colors' && !paint?.swatch) note.textContent = 'Foto de referencia · Tono por confirmar'
      if (art.reference && kind === 'wheels' && lines.length && !rimPhoto) note.textContent = 'Diseño de referencia · ' + lines[0].label
      const mask = overhead ? art.overhead.mask : art.paintMask ?? art.exclusions?.length
      const paintMissing = paint && (!color || (!mask && color.toLowerCase() !== art.standardPaint?.toLowerCase()))
      const rimMissing = rim && !finish && !rimPhoto && (descriptive(rimStage,rim) || !rim.standard || !hasHubs)
      if (descriptiveOnly || (kind === 'summary' && definition.stages.some(s => s.options.some(o => choices.has(o.id) && descriptive(s,o)))) ||
          (paintMissing && ['summary','colors'].includes(kind)) ||
          (rimMissing && ['wheels','summary'].includes(kind)) ||
          (kind === 'exterior' && lines.some(o => !o.standard && !art.exteriorDetails?.[o.id]))) note.textContent = disclaimer
      entered = true
      return
    }
    if (!shot) { entered = true; fallback(); return }
    const detail = !useRig && ['wheels','lighting'].includes(kind)
    const layout = useRig ? 'rig' : overheadShot ? 'overhead' : cabinView ? 'cabin' : detail ? 'detail' : 'shot'
    const key = (kind === 'summary' ? 'summary:' : '') + layout + ':' + (useRig ? JSON.stringify(rig) : shot.src)
    const framing = !useRig && shot.focus || {x:50,y:50,scale:1}
    const position = {transformOrigin:framing.x + '% ' + framing.y + '%',scale:framing.scale,x:0,y:0}
    function detailCamera(carrier) {
      fitDetail(carrier,kind)
      const image = carrier.firstElementChild
      image.style.transformOrigin = position.transformOrigin
      image.style.transform = 'scale(' + framing.scale + ')'
      return {x:0,y:0,scale:1}
    }
    const credits = [...new Set((useRig ? rigParts : [shot]).map(a => a.rights))].join(' · ')
    const showCredits = () => {
      note.textContent = referenceOnly ? disclaimer : credits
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
        : detail ? detailCamera(layer.firstElementChild) : zoomWheel ? wheelCamera(layer.firstElementChild, rig) : position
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
    if (detail) carrier.classList.add('cfg-detail-photo')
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
    cameraTarget = () => cabinView ? cabinCamera(viewport,img,framing) : detail ? detailCamera(carrier) : zoomWheel ? wheelCamera(carrier,rig) : position
    gsap.set(cameraPlane,cameraTarget())
    if (!reduced() && previous) {
      if (kind === 'summary' && summary) {
        transition = slideIntoSummary(previous, next, summary, overheadShot ? carrier : null)
      } else if (detail) {
        transition = gsap.timeline().add(revealScene(previous,next),0)
          .fromTo(carrier,{scale:.78},{scale:1,duration:.8,ease:'power3.out'},0)
      } else if (kind === 'colors' || cabinView || previous.querySelector('.cfg-cabin-plane')) {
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
