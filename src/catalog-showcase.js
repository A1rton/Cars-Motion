import gsap from 'gsap'
import { catalogIcon } from './catalog-icons.js'
import { revealContent } from './content-motion.js'
import { imageUrl } from './catalog-data.js'
import { referenceShowcase } from './reference-vehicles.js'
import './showroom.css'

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
  hero.setAttribute('aria-label', 'Más vendidos')
  hero.setAttribute('aria-roledescription', 'carrusel')
  hero.innerHTML = `
    <h1 class="cm-title" tabindex="-1">Más vendidos</h1>
    <div class="cm-slide-controls" role="group" aria-label="Vehículos destacados" ${slides.length < 2 ? 'hidden' : ''}>
      <span class="cm-progress" aria-hidden="true"><b></b> / ${String(slides.length).padStart(2, '0')}</span>
      <button type="button" class="cm-slide-prev" aria-label="Vehículo anterior">${catalogIcon('chevron-left')}</button>
      <button type="button" class="cm-slide-next" aria-label="Vehículo siguiente">${catalogIcon('chevron-right')}</button>
    </div>
    <div class="cm-scene"></div>
    <div class="cm-hero-content"></div>`
  const find = selector => hero.querySelector(selector)
  const scene = find('.cm-scene')
  const content = find('.cm-hero-content')
  const media = matchMedia('(prefers-reduced-motion: reduce)')
  const reduced = () => media.matches || document.documentElement.classList.contains('motion-paused')
  let index = start, timer, sequence, entrance, inView = false, manuallyNavigated = false
  const cardTweens = new Set()

  // All copies share a grid cell. Even the longest entry reserves its space.
  const views = slides.map((slide, i) => {
    const picture = document.createElement('picture')
    picture.className = 'cm-slide'
    const model = [slide.name, slide.version].filter(Boolean).join(' ')
    const source = document.createElement('source')
    source.media = '(max-width:600px)'
    source.srcset = slide.photo.small || slide.photo.src
    const img = document.createElement('img')
    img.alt = slide.brandName + ' ' + model
    img.fetchPriority = i === index ? 'high' : 'low'
    img.src = slide.photo.src
    img.onerror = () => {
      const fallback = document.createElement('span')
      fallback.className = 'cm-slide-empty'
      fallback.textContent = 'Imagen no disponible'
      picture.replaceChildren(fallback)
    }
    picture.append(source, img)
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
      actions.innerHTML = `<a class="pill-button button-dark cm-config">Configurar ${catalogIcon('arrow-right')}</a>`
      actions.firstElementChild.href = href + '/configurar'
    }
    const link = document.createElement('a')
    link.href = href
    link.className = slide.configuratorUrl ? 'text-link cm-feature-model' : 'pill-button button-dark cm-feature-model'
    link.innerHTML = 'Ver ficha técnica ' + catalogIcon('arrow-up-right')
    actions.append(link)
    info.append(actions)
    content.append(info)
    picture.dataset.visible = String(i === index)
    picture.setAttribute('aria-hidden', String(i !== index))
    info.setAttribute('aria-hidden', String(i !== index))
    return {picture, info, lines: [...info.children]}
  })

  function display() {
    find('.cm-progress b').textContent = String(index + 1).padStart(2, '0')
  }
  display()
  function schedule() {
    clearTimeout(timer)
    if (slides.length > 1 && !manuallyNavigated && !reduced() && !container.hidden && inView && !document.hidden &&
        !hero.matches(':focus-within') && !(matchMedia('(hover:hover)').matches && hero.matches(':hover'))) {
      timer = setTimeout(() => change(1), 5400)
    }
  }


  function change(step, animate = true) {
    entrance?.progress(1).kill()
    sequence?.progress(1).kill()
    const old = views[index]
    index = (index + step + slides.length) % slides.length
    const next = views[index]
    const direction = Math.sign(step)
    const swap = () => {
      for (const element of [old.picture, old.info]) element.setAttribute('aria-hidden', 'true')
      for (const element of [next.picture, next.info]) element.setAttribute('aria-hidden', 'false')
      display()
    }
    next.picture.dataset.visible = 'true'
    if (reduced() || !animate) {
      swap()
      old.picture.dataset.visible = 'false'
    } else {
      sequence = gsap.timeline({ onComplete: () => {
        old.picture.dataset.visible = 'false'
        gsap.set([old.picture, next.picture, ...next.lines, ...old.lines], {clearProps: 'transform,opacity'})
      } })
      const travel = {duration:.78, ease:'power3.inOut'}
      sequence.to(old.picture, {...travel, xPercent:-100 * direction}, 0)
        .fromTo(next.picture, {xPercent:100 * direction}, {...travel, xPercent:0}, 0)
        .to(old.lines, {x:-7 * direction, opacity:0, duration:.24, ease:'power2.in'}, .09)
        .call(swap, [], .39)
        .fromTo(next.lines, {x:10 * direction, opacity:0},
          {x:0, opacity:1, stagger:.04, duration:.32, ease:'power2.out', immediateRender:false}, .39)
    }
    schedule()
  }
  function navigate(step) {
    manuallyNavigated = true
    content.setAttribute('aria-live','polite')
    change(step)
  }
  find('.cm-slide-controls').addEventListener('click', event => {
    const button = event.target.closest('button')
    if (button) navigate(button.matches('.cm-slide-prev') ? -1 : 1)
  })
  if (slides.length > 1) {
    let touch
    scene.addEventListener('touchstart', event => {
      touch = event.touches.length === 1 ? event.touches[0] : null
      clearTimeout(timer)
    }, {passive:true})
    scene.addEventListener('touchend', event => {
      if (!touch) return
      const end = event.changedTouches[0]
      const dx = end.clientX - touch.clientX
      if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(end.clientY-touch.clientY) * 1.5) navigate(dx < 0 ? 1 : -1)
      else schedule()
      touch = null
    }, {passive:true})
    scene.addEventListener('touchcancel', schedule)
  }
  hero.addEventListener('pointerenter', schedule)
  hero.addEventListener('pointerleave', schedule)
  hero.addEventListener('focusin', schedule)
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
    if (reduced()) {
      sequence?.progress(1)
      entrance?.progress(1)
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
      if (fresh && index !== 0) change(-index, false)
      if (fresh && !reduced()) {
        entrance?.progress(1).kill()
        entrance = gsap.from(views[index].picture, {
          xPercent: 6, opacity: 0, duration: .62, ease: 'power3.out', clearProps: 'opacity,transform',
        })
      }
      schedule()
    },
    hide() {
      clearTimeout(timer)
      sequence?.progress(1).kill()
      entrance?.progress(1).kill()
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
