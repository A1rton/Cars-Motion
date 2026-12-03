import gsap from 'gsap'
import { imageUrl } from './catalog-data.js'
import { catalogIcon } from './catalog-icons.js'
import { revealContent } from './content-motion.js'

const slides = [
  { file: 'porsche-sunset', name: 'Porsche 911', id: 'porsche-911', position: '68% 68%' },
  { file: 'mercedes', name: 'Mercedes-Benz A 200', id: 'mercedes-a200', position: '69% 62%' },
  { file: 'mustang', name: 'Ford Mustang', id: 'ford-mustang', position: '70% 62%' },
]

export function initCatalogShowcase(container, cards) {
  const hero = container.querySelector('.cm-hero')
  hero.innerHTML = `
    <div class="cm-scene" aria-hidden="true">${slides.map((slide, i) => `
      <picture class="cm-slide" style="--framing:${slide.position}" data-visible="${i === 0}">
        <source media="(max-width:600px)" srcset="${imageUrl(slide.file + '-800.webp')}">
        <img src="${imageUrl(slide.file + '-1600.webp')}" alt="" decoding="async">
      </picture>`).join('')}</div>
    <div class="cm-hero-content">
      <h1 class="cm-title" tabindex="-1">Más vendidos</h1>
      <a class="cm-feature-model" href="#autos/ficha/${slides[0].id}"><span>${slides[0].name}</span>${catalogIcon('arrow-up-right')}</a>
      <small>Selección ilustrativa</small>
    </div>
    <div class="cm-slide-controls" role="group" aria-label="Controles del carrusel">
      <button type="button" data-back aria-label="Modelo anterior">${catalogIcon('chevron-left')}</button>
      <span class="cm-counter" aria-hidden="true">01 / 03</span>
      <button type="button" data-next aria-label="Modelo siguiente">${catalogIcon('chevron-right')}</button>
      <button type="button" data-pause aria-label="Pausar presentación"><span aria-hidden="true">Ⅱ</span></button>
    </div>
    <span class="sr-only" role="status"></span>`
  const pictures = [...hero.querySelectorAll('picture')]
  const model = hero.querySelector('.cm-feature-model')
  const pause = hero.querySelector('[data-pause]')
  const media = matchMedia('(prefers-reduced-motion: reduce)')
  const reduced = () => media.matches || document.documentElement.classList.contains('motion-paused')
  let index = 0, timer, sequence, entrance, inView = false, paused = false, hovered = false
  const cardTweens = new Set()

  function schedule() {
    clearTimeout(timer)
    pause.hidden = reduced()
    if (!reduced() && !container.hidden && inView && !document.hidden && !paused && !hovered) {
      timer = setTimeout(() => change(1, false), 6000)
    }
  }
  function setPaused(value) {
    paused = value
    pause.setAttribute('aria-label', paused ? 'Reanudar presentación' : 'Pausar presentación')
    pause.firstElementChild.textContent = paused ? '▶' : 'Ⅱ'
    schedule()
  }
  function change(step, manual, animate = true) {
    sequence?.progress(1).kill()
    const old = pictures[index]
    index = (index + step + slides.length) % slides.length
    const next = pictures[index]
    const slide = slides[index]
    next.dataset.visible = 'true'
    model.href = '#autos/ficha/' + slide.id
    model.querySelector('span').textContent = slide.name
    hero.querySelector('.cm-counter').textContent = String(index + 1).padStart(2, '0') + ' / 03'
    if (manual) hero.querySelector('[role=status]').textContent = slide.name
    if (reduced() || !animate) old.dataset.visible = 'false'
    else {
      next.style.zIndex = '1'
      sequence = gsap.timeline({ onComplete: () => {
        old.dataset.visible = 'false'
        gsap.set([old, next], { clearProps: 'transform,zIndex' })
      } })
      sequence.fromTo(next, { xPercent: -100 }, { xPercent: 0, duration: .8, ease: 'power3.inOut' }, 0)
      sequence.to(old, { xPercent: 20, duration: .8, ease: 'power3.inOut' }, 0)
    }
    schedule()
  }
  hero.querySelector('[data-next]').onclick = () => change(1, true)
  hero.querySelector('[data-back]').onclick = () => change(-1, true)
  // Keyboard users can read and activate the model link without it changing.
  hero.addEventListener('focusin', event => {
    if (event.target.matches('button:focus-visible, a:focus-visible')) setPaused(true)
  })
  pause.onclick = () => setPaused(!paused)
  hero.onpointerenter = e => { if (e.pointerType === 'mouse') { hovered = true; schedule() } }
  hero.onpointerleave = () => { hovered = false; schedule() }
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
    show(fresh) {
      if (fresh && index !== 0) change(-index, false, false)
      if (fresh && !reduced()) {
        entrance = gsap.from(pictures[index].querySelector('img'), {
          scale: 1.075, duration: 1.15, ease: 'power3.out', clearProps: 'transform',
        })
      }
      schedule()
    },
    hide() {
      clearTimeout(timer)
      sequence?.progress(1).kill()
      entrance?.progress(1).kill()
      hovered = false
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
