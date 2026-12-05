import gsap from 'gsap'
import { vehicles as references, brands } from './catalog-data.js'
import { catalogIcon } from './catalog-icons.js'
import { revealContent } from './content-motion.js'
import './showroom.css'

const selection = ['mercedes-a200', 'porsche-911', 'ford-mustang']
const caption = {
  'mercedes-a200': 'El carácter del Clase A, en formato compacto.',
  'porsche-911': 'La silueta del Carrera. El carácter de un bóxer.',
  'ford-mustang': 'La presencia de un gran turismo americano.',
}

function showroomSlides(vehicles, maker, connected) {
  const published = vehicles.filter(v => v.images?.[0]?.src)
  const liveMercedes = connected && published.find(v => maker(v).toLowerCase().includes('mercedes') &&
    /^a\s*200\b/i.test(v.name) && /progressive/i.test(v.version || ''))
  const featured = connected ? published.filter(v => v.featured && v !== liveMercedes) : []
  const reference = id => references.find(v => v.id === id)
  const lead = liveMercedes || reference(selection[0])
  const models = [lead, ...(featured.length ? featured : selection.slice(1).map(reference))]
  return models.map(v => {
    const example = references.includes(v)
    const brand = example ? brands.find(b => b.id === v.brand).name : maker(v)
    return {
      photo: v.images[0], brand, model: [v.name, v.version].filter(Boolean).join(' '),
      text: caption[v.id] || v.category || '',
      href: '#autos/' + (connected && example ? 'referencia/' : 'ficha/') + encodeURIComponent(v.id),
      specs: [['Potencia', v.power ? v.power + ' CV' : ''], ['Tracción', v.drive],
        ['Transmisión', v.transmission?.includes('7G-DCT') ? '7G-DCT' : v.transmission], ['Carrocería', v.category], ['Puertas', v.doors]]
        .filter(([,value]) => value).slice(0, 3),
    }
  })
}

export function initCatalogShowcase(container, cards, vehicles, maker, connected) {
  const slides = showroomSlides(vehicles, maker, connected)
  const hero = container.querySelector('.cm-hero')
  hero.innerHTML = `
    <h1 class="cm-title" tabindex="-1">MÁS VENDIDOS</h1>
    <div class="cm-scene"></div>
    <div class="cm-hero-content">
      <div class="cm-identity"><p class="cm-show-brand"></p><h2 class="cm-show-model"></h2><p class="cm-show-caption"></p></div>
      <div class="cm-hero-actions"><a class="pill-button button-dark cm-config">Configurar ${catalogIcon('arrow-right')}</a>
        <a class="text-link cm-feature-model">Ver ficha técnica ${catalogIcon('arrow-up-right')}</a></div>
    </div>
    <div class="cm-show-foot"><dl class="cm-show-specs"></dl>
      <div class="cm-slide-controls" role="group" aria-label="Controles del carrusel">
        <button type="button" data-back aria-label="Modelo anterior">${catalogIcon('chevron-left')}</button>
        <span class="cm-counter" aria-hidden="true"></span>
        <button type="button" data-next aria-label="Modelo siguiente">${catalogIcon('chevron-right')}</button>
        <button type="button" data-pause aria-label="Pausar presentación"><span aria-hidden="true">Ⅱ</span></button>
      </div>
    </div><span class="sr-only" role="status"></span>`
  const find = selector => hero.querySelector(selector)
  const scene = find('.cm-scene')
  const pictures = slides.map(({photo}, index) => {
    const picture = document.createElement('picture')
    picture.className = 'cm-slide'
    picture.dataset.visible = String(index === 0)
    const source = document.createElement('source')
    source.media = '(max-width:600px)'
    source.srcset = photo.small || photo.src
    const img = document.createElement('img')
    img.alt = photo.alt || ''
    img.src = photo.src
    picture.append(source, img)
    scene.append(picture)
    return picture
  })
  const specs = find('.cm-show-specs')
  function display(index) {
    const slide = slides[index]
    find('.cm-show-brand').textContent = slide.brand
    find('.cm-show-model').textContent = slide.model
    find('.cm-show-caption').textContent = slide.text
    find('.cm-feature-model').href = slide.href
    find('.cm-config').href = slide.href + '/configurar'
    find('.cm-counter').textContent = [index + 1, slides.length].map(n => String(n).padStart(2, '0')).join(' / ')
    specs.replaceChildren(...slide.specs.map(([label, value]) => {
      const group = document.createElement('div')
      const term = document.createElement('dt')
      const detail = document.createElement('dd')
      term.textContent = label
      detail.textContent = value
      group.append(term, detail)
      return group
    }))
  }
  display(0)
  const pause = hero.querySelector('[data-pause]')
  const media = matchMedia('(prefers-reduced-motion: reduce)')
  const reduced = () => media.matches || document.documentElement.classList.contains('motion-paused')
  let index = 0, timer, sequence, entrance, inView = false, paused = false, hovered = false
  const cardTweens = new Set()

  function schedule() {
    clearTimeout(timer)
    pause.hidden = reduced()
    if (slides.length > 1 && !reduced() && !container.hidden && inView && !document.hidden && !paused && !hovered) {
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
    display(index)
    if (manual) hero.querySelector('[role=status]').textContent = slide.brand + ' ' + slide.model
    if (reduced() || !animate) old.dataset.visible = 'false'
    else {
      sequence = gsap.timeline({ onComplete: () => {
        old.dataset.visible = 'false'
        gsap.set([old, next], { clearProps: 'transform,opacity' })
      } })
      sequence.to(old, { xPercent: 9, opacity: 0, duration: .32, ease: 'power2.in' }, 0)
      sequence.fromTo(next, { xPercent: -16, opacity: 0 }, { xPercent: 0, opacity: 1, duration: .68, ease: 'power3.out' }, .13)
      sequence.fromTo([find('.cm-identity'), ...specs.children], { y: 8, opacity: 0 },
        { y: 0, opacity: 1, stagger: .045, duration: .45, ease: 'power3.out', clearProps: 'opacity,transform' }, .04)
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
      if (pictures.length && fresh && !reduced()) {
        entrance = gsap.from(pictures[index].querySelector('img'), {
          xPercent: -9, opacity: 0, duration: .95, ease: 'power3.out', clearProps: 'opacity,transform',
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
