import gsap from 'gsap'
import { money } from './public-inventory.js'

export function createPriceDisplay(root, reduced) {
  const label = root.querySelector('.cfg-price-label')
  const amount = root.querySelector('strong')
  const announcement = root.querySelector('[role="status"]')
  let confirmed, displayed, motion

  function paint(cents, currency) {
    displayed = cents
    amount.textContent = money(cents / 100, currency)
  }

  function stopMotion() {
    motion?.kill()
    motion = null
    root.classList.remove('cfg-price-gain')
    root.style.removeProperty('--price-glow')
    root.style.removeProperty('--price-sweep')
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
    const increase = previous?.currency === currency ? cents - previous.cents : 0
    const start = displayed ?? cents
    confirmed = {cents, currency, title}
    root.setAttribute('aria-busy', 'false')
    // Announce the confirmed total once. The intermediate digits are visual only.
    announcement.textContent = title + ' ' + money(total, currency)
    if (!fromSelection || increase <= 0 || start >= cents || reduced()) {
      settle()
      return
    }

    label.textContent = '+ ' + money(increase / 100, currency)
    root.classList.add('cfg-price-gain')
    const displayUnit = start % 100 || cents % 100 ? 1 : 100
    const counter = {cents:start}
    motion = gsap.timeline({onComplete:settle})
    motion.fromTo(root, {'--price-glow':0, '--price-sweep':'100%'}, {
      '--price-glow':1, '--price-sweep':'52%', duration:.26, ease:'power2.out',
    }, 0)
    motion.to(root, {'--price-glow':0, '--price-sweep':'0%', duration:.65, ease:'power2.out'}, .39)
    motion.to(counter, {
      cents, duration:.8, ease:'power2.out',
      onUpdate:() => paint(Math.floor(counter.cents / displayUnit) * displayUnit, currency),
    }, 0)
  }

  const observer = new MutationObserver(() => { if (reduced() && motion) settle() })
  observer.observe(document.documentElement, {attributes:true, attributeFilter:['class']})
  return {pending, confirm, unavailable, destroy() {
    observer.disconnect()
    stopMotion()
  }}
}
