import gsap from 'gsap'
import { catalogIcon } from './catalog-icons.js'
import { revealContent } from './content-motion.js'
import './showroom.css'

const selection = ['mercedes-a200-progressive', 'porsche-911', 'ford-mustang']
const caption = {
  'mercedes-a200': 'El carácter del Clase A, en formato compacto.',
  'porsche-911': 'La línea del 911. El bóxer del GT3.',
  'ford-mustang': 'La presencia de un gran turismo americano.',
}

function showroomSlides(vehicles, maker, connected) {
  const published = vehicles.filter(v => v.images?.[0]?.src || v.configuratorUrl)
  const liveMercedes = connected && (published.find(v => v.id === selection[0] && v.condition === 'new' && v.configuratorUrl) || published.find(v => v.configuratorUrl && v.condition === 'new' && maker(v).toLowerCase().includes('mercedes') &&
    /^a\s*200\b/i.test(v.name) && /progressive/i.test(v.version || '')))
  const findVehicle = id => vehicles.find(v => v.id === id)
  const featured = [
    liveMercedes || findVehicle(selection[0]) || findVehicle('mercedes-a200'),
    ...selection.slice(1).map(findVehicle),
  ].filter(Boolean)
  const models = featured.length ? featured : published.filter(v => v.images?.[0]?.src).slice(0, 3)
  return models.map(v => {
    const brand = maker(v)
    return {
      photo: v.images?.[0], configurator: v.condition === 'new' && v.configuratorUrl,
      brand, model: [v.name, v.version].filter(Boolean).join(' '),
      text: (v.id === 'porsche-911' && v.version !== 'GT3 Touring' ? '' : caption[v.id]) || v.category || '',
      href: '#autos/ficha/' + encodeURIComponent(v.id),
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
    <h1 class="cm-title" tabindex="-1">Más vendidos</h1>
    <div class="cm-slide-controls" role="group" aria-label="Vehículos destacados" ${slides.length < 2 ? 'hidden' : ''}>
      <button type="button" class="cm-slide-prev" aria-label="Vehículo anterior">${catalogIcon('chevron-left')}</button>
      <button type="button" class="cm-slide-next" aria-label="Vehículo siguiente">${catalogIcon('chevron-right')}</button>
    </div>
    <div class="cm-scene"></div>
    <div class="cm-hero-content">
      <div class="cm-identity"><p class="cm-show-brand"></p><h2 class="cm-show-model"></h2><p class="cm-show-caption"></p></div>
      <div class="cm-hero-actions"><a class="pill-button button-dark cm-config">Configurar ${catalogIcon('arrow-right')}</a>
        <a class="text-link cm-feature-model">Ver ficha técnica ${catalogIcon('arrow-up-right')}</a></div>
    </div>
    <div class="cm-hero-details"><dl class="cm-show-specs"></dl></div>`
  const find = selector => hero.querySelector(selector)
  const scene = find('.cm-scene')
  const pictures = slides.map(({ photo }, index) => {
    const picture = document.createElement('picture')
    picture.className = 'cm-slide'
    picture.dataset.visible = String(index === 0)
    picture.setAttribute('aria-hidden', String(index !== 0))
    if (photo?.src) {
      const source = document.createElement('source')
      source.media = '(max-width:600px)'
      source.srcset = photo.small || photo.src
      const img = document.createElement('img')
      img.alt = photo.alt || [slides[index].brand, slides[index].model].join(' ')
      img.src = photo.src
      picture.append(source, img)
    } else {
      const empty = document.createElement('span')
      empty.className = 'cm-slide-empty'
      empty.textContent = 'Sin imagen'
      picture.append(empty)
    }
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
    const configure = find('.cm-config')
    configure.hidden = !slide.configurator
    if (slide.configurator) configure.href = slide.configurator
    else configure.removeAttribute('href')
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
  if (slides.length) display(0)
  else {
    hero.innerHTML = '<h1 class="cm-title" tabindex="-1">Autos</h1>'
    return { show() {}, hide() {}, destroy() {}, watch() {}, forget() {} }
  }
  const media = matchMedia('(prefers-reduced-motion: reduce)')
  const reduced = () => media.matches || document.documentElement.classList.contains('motion-paused')
  let index = 0, timer, sequence, entrance, inView = false, manuallyNavigated = false
  const cardTweens = new Set()

  function schedule() {
    clearTimeout(timer)
    if (slides.length > 1 && !manuallyNavigated && !reduced() && !container.hidden && inView && !document.hidden &&
        !hero.matches(':focus-within, :hover')) {
      timer = setTimeout(() => change(1), 5400)
    }
  }

  function change(step, animate = true) {
    sequence?.progress(1).kill()
    const old = pictures[index]
    index = (index + step + slides.length) % slides.length
    const next = pictures[index]
    const direction = Math.sign(step)
    const details = [find('.cm-hero-content'), specs]
    const swap = () => {
      old.setAttribute('aria-hidden', 'true')
      next.setAttribute('aria-hidden', 'false')
      display(index)
    }
    next.dataset.visible = 'true'
    if (reduced() || !animate) {
      swap()
      old.dataset.visible = 'false'
    } else {
      sequence = gsap.timeline({ onComplete: () => {
        old.dataset.visible = 'false'
        gsap.set([old, next, ...details], { clearProps: 'transform,opacity' })
      } })
      sequence.to(old, { xPercent: -34 * direction, opacity: 0, duration: .31, ease: 'power2.inOut' }, 0)
      sequence.to(details, { x: -5 * direction, opacity: 0, duration: .24, ease: 'power2.in' }, 0)
      sequence.call(swap, [], .27)
      sequence.fromTo(next, { xPercent: 34 * direction, opacity: 0 },
        { xPercent: 0, opacity: 1, duration: .46, ease: 'power2.out' }, .27)
      sequence.fromTo(details, { x: 9 * direction, opacity: 0 },
        { x: 0, opacity: 1, stagger: .05, duration: .34, ease: 'power2.out', immediateRender: false }, .3)
    }
    schedule()
  }
  find('.cm-slide-controls').addEventListener('click', event => {
    const button = event.target.closest('button')
    if (!button) return
    manuallyNavigated = true
    change(button.matches('.cm-slide-prev') ? -1 : 1)
  })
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
      if (pictures.length && fresh && !reduced()) {
        entrance?.progress(1).kill()
        entrance = gsap.from(pictures[index], {
          xPercent: -9, opacity: 0, duration: .62, ease: 'power3.out', clearProps: 'opacity,transform',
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
