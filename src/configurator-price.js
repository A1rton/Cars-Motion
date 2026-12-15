import gsap from 'gsap'
import { money } from './public-inventory.js'

export function createPriceDisplay(root, reduced) {
  const label = root.querySelector('.cfg-price-label')
  const delta = root.querySelector('.cfg-price-delta')
  const amount = root.querySelector('strong')
  const announcement = root.querySelector('[role="status"]')
  let confirmed, displayed, motion

  function paint(cents, currency) {
    displayed = cents
    amount.textContent = money(cents / 100, currency)
  }

  function stopMotion() {
    if (!motion) return
    motion.kill()
    motion = null
    root.classList.remove('cfg-price-gain', 'cfg-price-loss')
    gsap.set([label, delta], {clearProps:'transform,opacity,visibility'})
    delta.textContent = ''
  }

  function settle() {
    stopMotion()
    label.textContent = confirmed.title
    paint(confirmed.cents, confirmed.currency)
  }

  function pending() {
    stopMotion()
    root.setAttribute('aria-busy', 'true')
    label.textContent = displayed == null ? 'Calculando…' : 'Actualizando…'
  }

  function unavailable() {
    stopMotion()
    confirmed = displayed = undefined
    label.textContent = 'Sin cotización'
    amount.textContent = '—'
    announcement.textContent = ''
    root.setAttribute('aria-busy', 'false')
  }

  function confirm(quote, fromSelection) {
    const previous = confirmed
    const {currency, total, estimated} = quote
    const cents = Math.round(total * 100)
    const title = estimated ? 'Total estimado' : 'Precio configurado'
    const change = previous?.currency === currency ? cents - previous.cents : 0
    const start = displayed ?? cents
    confirmed = {cents, currency, title}
    root.setAttribute('aria-busy', 'false')
    // Announce the confirmed total once. The intermediate digits are visual only.
    announcement.textContent = title + ' ' + money(total, currency)
    if (!fromSelection || !change || reduced()) {
      settle()
      return
    }

    const direction = Math.sign(change)
    const rising = direction > 0
    const offset = direction * 6
    label.textContent = title
    delta.textContent = (rising ? '+ ' : '− ') + money(Math.abs(change) / 100, currency)
    root.classList.add(rising ? 'cfg-price-gain' : 'cfg-price-loss')

    motion = gsap.timeline({defaults:{ease:'power2.out'}, onComplete:settle})
    motion.to(label, {y:-offset, autoAlpha:0, duration:.16}, 0)
    motion.fromTo(delta, {y:offset, autoAlpha:0}, {y:0, autoAlpha:1, duration:.24}, .07)
    motion.to(delta, {y:-offset, autoAlpha:0, duration:.22}, .78)
    motion.fromTo(label, {y:offset, autoAlpha:0}, {
      y:0, autoAlpha:1, duration:.24, immediateRender:false,
    }, .9)

    if (direction * (cents - start) <= 0) {
      // An interrupted counter may still be on the other side of the new total.
      paint(cents, currency)
      return
    }
    const displayUnit = start % 100 || cents % 100 ? 1 : 100
    const round = rising ? Math.floor : Math.ceil
    const counter = {cents:start}
    motion.to(counter, {
      cents, duration:.8,
      onUpdate:() => paint(round(counter.cents / displayUnit) * displayUnit, currency),
    }, 0)
  }

  const observer = new MutationObserver(() => { if (reduced() && motion) settle() })
  observer.observe(document.documentElement, {attributes:true, attributeFilter:['class']})
  return {pending, confirm, unavailable, destroy() {
    observer.disconnect()
    stopMotion()
  }}
}
