import { brands as emblems } from './catalog-data.js'

// Inventory IDs belong to the dealer. Match by name too, so older Toyota
// records keep their own catalog link even when their ID is different.
export function mountBrandStrip(track, signal, updateArrows) {
  const observer = new IntersectionObserver(entries => {
    let order = 0
    for (const entry of entries) {
      if (!entry.isIntersecting) continue
      const link = entry.target
      link.style.setProperty('--arrival-delay', (order++ * 45) + 'ms')
      link.classList.add('is-arriving')
      observer.unobserve(link)
    }
  }, { threshold: .2 })
  signal.addEventListener('abort', () => observer.disconnect(), { once: true })
  let previous

  return function render(inventory) {
    const links = []
    for (const emblem of emblems) {
      const brand = inventory.find(item => item.id === emblem.id) ||
        inventory.find(item => item.name.trim().toLowerCase() === emblem.name.toLowerCase())
      if (brand) links.push({ emblem, brand })
    }
    const signature = JSON.stringify(links.map(({ emblem, brand }) => [emblem.id, brand.id]))
    if (signature === previous) return
    previous = signature
    observer.disconnect()
    track.style.setProperty('--brand-count', String(links.length || 1))
    track.replaceChildren(...links.map(({ emblem, brand }) => {
      const link = document.createElement('a')
      link.href = '#autos/' + encodeURIComponent(brand.id)
      link.dataset.page = brand.id
      link.dataset.emblem = emblem.id
      link.className = 'brand-button'
      link.setAttribute('aria-label', 'Ver autos ' + emblem.name)
      const image = document.createElement('img')
      image.src = emblem.logo
      image.alt = ''
      link.append(image)
      observer.observe(link)
      return link
    }))
    track.closest('.brand-strip').hidden = links.length === 0
    updateArrows()
  }
}
