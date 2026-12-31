import gsap from 'gsap'
import { catalogIcon } from './catalog-icons.js'
import { revealContent } from './content-motion.js'
import { modelTitle } from '../backend/src/catalog-labels.ts'
import { imageUrl } from './catalog-data.js'
import { referenceShowcase } from './reference-vehicles.js'
import { connected } from './public-inventory.js'
import './showroom.css'

const slideHoldMs = 2500

// Switzer Variable, Indian Type Foundry. WOFF2 served directly by Fontshare
// (https://api.fontshare.com/v2/css?f[]=switzer@1&display=swap).
// The offline reference and the downloadable ZIP need no external assets.
let switzer
function loadAdFont() {
  if (switzer || !(connected || import.meta.env.DEV || location.protocol === 'https:')) return
  switzer = new FontFace('Switzer', 'url(https://cdn.fontshare.com/wf/HJHZ26OECMTXRH7JXPFC7EVIHDSLT2RA/LJRNLR7WCPF3PY3SZ7B2LHNUTQMFNCHL/4MCJYGQDIOOXHWSIIB2OYNDBEALJSOGN.woff2)', {
    weight:'100 900', display:'swap',
  })
  document.fonts.add(switzer)
}

// Studio cutouts have transparent corners, so they cannot fill a photo frame.
// Sample only two pixels from local uploads, never the full-resolution bitmap.
function framing(img) {
  const ratio = img.naturalWidth / img.naturalHeight
  if (ratio < 1.6) return 'portrait'
  if (location.protocol !== 'file:' && new URL(img.currentSrc).origin === location.origin) {
    const sample = document.createElement('canvas')
    sample.width = 2
    sample.height = 1
    const ctx = sample.getContext('2d')
    if (ctx) {
      ctx.drawImage(img, 0, 0, 1, 1, 0, 0, 1, 1)
      ctx.drawImage(img, img.naturalWidth-1, 0, 1, 1, 1, 0, 1, 1)
      const pixels = ctx.getImageData(0, 0, 2, 1).data
      if (!pixels[3] && !pixels[7]) return 'cutout'
    }
  }
  return ratio > 2.1 ? 'wide' : 'landscape'
}

export function demoShowcase(vehicles, maker) {
  return referenceShowcase.flatMap(ad => {
    const vehicle = vehicles.find(v => v.id === ad.id)
    return vehicle ? [{ ...ad, brandName: maker(vehicle), name: vehicle.name, version: vehicle.version,
      configuratorUrl: vehicle.configuratorUrl,
      photo: {src: imageUrl(ad.photo.src), small: imageUrl(ad.photo.small)} }] : []
  })
}

export function initCatalogShowcase(container, cards, slides, start = 0) {
  const hero = container.querySelector('.cm-hero')
  if (!slides.length) {
    hero.classList.add('cm-no-showcase')
    hero.innerHTML = '<h1 class="sr-only" tabindex="-1">Autos</h1>'
    return {show() {}, hide() {}, destroy() {}}
  }
  loadAdFont()
  hero.setAttribute('aria-label', 'Vehículos destacados')
  if (slides.length > 1) {
    hero.tabIndex = 0
    hero.setAttribute('aria-roledescription', 'carrusel')
    hero.setAttribute('aria-keyshortcuts', 'ArrowLeft ArrowRight')
  }
  hero.innerHTML = `
    <h1 class="sr-only" tabindex="-1">Autos</h1>
    <div class="cm-scene"></div>
    <div class="cm-hero-content"></div>`
  const find = selector => hero.querySelector(selector)
  const scene = find('.cm-scene')
  const content = find('.cm-hero-content')
  const media = matchMedia('(prefers-reduced-motion: reduce)')
  const reduced = () => media.matches || document.documentElement.classList.contains('motion-paused')
  let index = start, timer, sequence, navigation, phase = 'idle'
  let inView = false, active = false, touch, hovering = false
  const cardTweens = new Set()
  const pause = document.createElement('button')
  pause.type = 'button'
  pause.className = 'cm-pause'
  pause.dataset.motionPlain = ''
  pause.onclick = () => document.getElementById('motion-toggle').click()
  if (slides.length > 1) hero.insertBefore(pause,content)
  function syncPause() {
    pause.hidden = media.matches
    pause.setAttribute('aria-label', reduced() ? 'Reanudar animaciones' : 'Pausar animaciones')
    pause.dataset.paused = String(reduced())
  }
  syncPause()

  // All copies share a grid cell. Even the longest entry reserves its space.
  const views = slides.map((slide, i) => {
    const picture = document.createElement('picture')
    picture.className = 'cm-slide'
    const model = modelTitle(slide.name, slide.version)
    const source = document.createElement('source')
    source.media = '(max-width:480px) and (max-resolution:1.5dppx)'
    source.srcset = slide.photo.small || slide.photo.src
    const img = document.createElement('img')
    img.alt = slide.brandName + ' ' + model
    img.fetchPriority = i === index ? 'high' : 'low'
    img.onload = () => {
      picture.dataset.frame = framing(img)
      picture.style.setProperty('--road', 'url(' + JSON.stringify(img.currentSrc) + ')')
    }
    img.onerror = () => {
      const fallback = document.createElement('span')
      fallback.className = 'cm-slide-empty'
      fallback.textContent = 'Imagen no disponible'
      picture.replaceChildren(fallback)
    }
    picture.append(source, img)
    img.src = slide.photo.src
    scene.append(picture)
    const info = document.createElement('div')
    info.className = 'cm-ad'
    info.innerHTML = '<p class="cm-show-brand"></p><h2 class="cm-show-model"></h2><p class="cm-show-caption"></p><dl class="cm-show-specs"></dl>'
    info.querySelector('.cm-show-brand').textContent = slide.brandName
    info.querySelector('.cm-show-model').textContent = model
    info.querySelector('.cm-show-caption').textContent = slide.description
    const specs = info.querySelector('dl')
    for (const [label, value] of [['Potencia',slide.power],['Tracción',slide.drive],['Transmisión',slide.transmission]]) {
      if (!value) continue
      const group = document.createElement('div')
      const term = document.createElement('dt')
      const detail = document.createElement('dd')
      term.textContent = label
      detail.textContent = value
      group.append(term, detail)
      specs.append(group)
    }
    const actions = document.createElement('div')
    actions.className = 'cm-hero-actions'
    const href = '#autos/ficha/' + encodeURIComponent(slide.id)
    if (slide.configuratorUrl) {
      actions.innerHTML = `<a class="pill-button button-light cm-config">Configurar ${catalogIcon('arrow-right')}</a>`
      actions.firstElementChild.href = href + '/configurar'
    }
    const link = document.createElement('a')
    link.href = href
    link.className = slide.configuratorUrl ? 'text-link cm-feature-model' : 'pill-button button-light cm-feature-model'
    link.innerHTML = 'Ver ficha técnica ' + catalogIcon('arrow-up-right')
    actions.append(link)
    info.append(actions)
    content.append(info)
    picture.dataset.visible = String(i === index)
    picture.setAttribute('aria-hidden', String(i !== index))
    info.setAttribute('aria-hidden', String(i !== index))
    const lines = [...info.querySelectorAll('.cm-show-brand, .cm-show-model, .cm-show-caption'), actions, ...specs.children]
    return {picture, img, info, lines}
  })

  function canPlay() {
    // Route changes focus the hidden page heading, not a carousel control.
    return active && inView && !document.hidden && !container.hidden && !reduced() &&
      !touch && !hovering && !hero.matches(':focus-visible, :has(a:focus)')
  }

  function schedule() {
    clearTimeout(timer)
    if (navigation?.automatic) {
      navigation = null
      phase = 'idle'
    }
    if (phase !== 'idle' || slides.length < 2 || !canPlay()) return
    views[(index + 1) % views.length].img.decode().catch(() => {})
    timer = setTimeout(() => navigate(1, true), slideHoldMs)
  }

  async function navigate(direction, automatic = false) {
    if (phase === 'intro' && !automatic) sequence.progress(1)
    if (!active || phase !== 'idle' || (automatic && !canPlay())) return
    clearTimeout(timer)
    phase = 'loading'
    const request = {automatic}
    navigation = request
    for (let offset = 1; offset < views.length; offset++) {
      const target = (index + direction * offset + views.length) % views.length
      const {img} = views[target]
      try {
        await img.decode()
      } catch {
        if (request !== navigation) return
        if (!img.complete) break // The responsive source changed.
        continue
      }
      if (request !== navigation) return
      if (automatic && !canPlay()) break
      navigation = null
      return change(target, direction)
    }
    navigation = null
    phase = 'idle'
    schedule()
  }

  function select(target) {
    const old = views[index], next = views[target]
    old.picture.dataset.visible = 'false'
    old.picture.setAttribute('aria-hidden', 'true')
    old.info.setAttribute('aria-hidden', 'true')
    index = target
    next.picture.dataset.visible = 'true'
    next.picture.setAttribute('aria-hidden', 'false')
    next.info.setAttribute('aria-hidden', 'false')
  }

  function begin(state) {
    clearTimeout(timer)
    phase = state
    sequence = gsap.timeline({onComplete() {
      sequence = null
      phase = 'idle'
      content.inert = false
      schedule()
    }})
    return sequence
  }

  function change(target, direction) {
    if (reduced()) {
      select(target)
      phase = 'idle'
      return schedule()
    }
    const old = views[index], next = views[target]
    // Prime the incoming copy while its grid cell is still hidden. Never
    // expose a frame at full opacity before the stagger starts.
    content.inert = true
    gsap.set(next.lines, {opacity:0, y:8})
    gsap.set(next.picture, {xPercent:100 * direction})
    const travel = {duration:1.12, ease:'power3.inOut'}
    begin('exit')
      .to(old.lines, {y:-8, opacity:0, duration:.25, stagger:.018, ease:'power2.in'})
      .call(() => {
        phase = 'travel'
        old.info.setAttribute('aria-hidden','true')
        next.picture.dataset.visible = 'true'
      })
      .to(old.picture, {...travel, xPercent:-100 * direction})
      .to(next.picture, {...travel, xPercent:0}, '<')
      .call(() => {
        phase = 'entry'
        select(target)
        gsap.set(old.lines, {clearProps:'transform,opacity'})
      })
      .to(next.lines, {y:0, opacity:1, stagger:.055, duration:.48, ease:'power3.out'})
      .set([old.picture, next.picture, ...next.lines], {clearProps:'transform,opacity'})
  }
  if (slides.length > 1) {
    hero.addEventListener('keydown', event => {
      if (event.altKey || event.ctrlKey || event.metaKey || !['ArrowLeft','ArrowRight'].includes(event.key)) return
      event.preventDefault()
      if (event.repeat) return
      if (event.target.closest('a,button')) hero.focus({preventScroll:true})
      navigate(event.key === 'ArrowRight' ? 1 : -1)
    })
    hero.addEventListener('touchstart', event => {
      touch = event.touches.length === 1 ? event.touches[0] : null
      clearTimeout(timer)
    }, {passive:true})
    hero.addEventListener('touchend', event => {
      if (!touch) return schedule()
      const start = touch
      touch = null
      const end = event.changedTouches[0]
      const dx = end.clientX - start.clientX
      if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(end.clientY-start.clientY) * 1.5) navigate(dx < 0 ? 1 : -1)
      else schedule()
    }, {passive:true})
    hero.addEventListener('touchcancel', () => { touch = null; schedule() })
  }
  hero.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || hovering) return
    hovering = true
    schedule()
  })
  hero.addEventListener('pointerleave', () => { hovering = false; schedule() })
  hero.addEventListener('focusin', () => {
    content.setAttribute('aria-live', hero.matches(':focus-visible') ? 'polite' : 'off')
    schedule()
  })
  hero.addEventListener('focusout', () => queueMicrotask(schedule))
  const viewport = new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; schedule() })
  viewport.observe(hero)
  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue
      reveal.unobserve(entry.target)
      if (reduced()) continue
      const tween = revealContent(entry.target.firstElementChild, {
        clearProps: 'opacity,transform', onComplete: () => cardTweens.delete(tween),
      })
      cardTweens.add(tween)
    }
  }, {threshold: .14})
  for (const card of cards.values()) reveal.observe(card)
  function motionChanged() {
    syncPause()
    if (reduced()) {
      sequence?.progress(1)
      for (const tween of cardTweens) tween.progress(1)
    }
    schedule()
  }
  const settings = new MutationObserver(motionChanged)
  settings.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
  media.addEventListener('change', motionChanged)
  document.addEventListener('visibilitychange', schedule)
  return {
    watch(card) { reveal.observe(card) },
    forget(card) { reveal.unobserve(card) },
    show(fresh) {
      if (active) return
      active = true
      if (fresh && index !== 0) select(0)
      if (fresh && !reduced()) {
        begin('intro')
          .from(views[index].picture, {opacity:.25, scale:1.045, duration:1.65, ease:'power3.out', clearProps:'opacity,transform'})
          .from(views[index].lines, {opacity:0, y:8, duration:.7, stagger:.085, ease:'power3.out', clearProps:'opacity,transform'}, .28)
      } else schedule()
    },
    hide() {
      active = hovering = false
      touch = null
      navigation = null
      clearTimeout(timer)
      sequence?.progress(1)
      phase = 'idle'
    },
    destroy() {
      this.hide()
      for (const tween of cardTweens) tween.progress(1).kill()
      reveal.disconnect()
      viewport.disconnect()
      settings.disconnect()
      media.removeEventListener('change', motionChanged)
      document.removeEventListener('visibilitychange', schedule)
    },
  }
}
