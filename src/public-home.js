import { publicVersion } from '../backend/src/catalog-labels.ts'
import { loadBrands, publicData } from './public-inventory.js'
import { editorialVehiclePhoto } from './editorial-vehicle-photo.js'

export function mountPublicHome(signal, refreshLayout, renderEmblems) {
  const selection = document.querySelector('#seleccion')
  const grid = selection.querySelector('.vehicle-grid')
  const filters = selection.querySelector('.filter-bar')
  const note = selection.querySelector('.selection-footer p')
  const menu = document.querySelector('#menu-brands')
  const footer = document.querySelector('.footer [data-whatsapp]')
  selection.querySelector('.section-heading p').hidden = true
  selection.querySelector('h2').textContent = 'Selección destacada'
  grid.replaceChildren()
  filters.replaceChildren()
  note.textContent = 'Cargando selección…'
  let controller

  function renderSelection(items) {
    let hasIllustrations = false
    const links = items.map(unit => {
      const link = document.createElement('a')
      link.className = 'vehicle-tile inventory-tile'
      link.href = '#autos/ficha/' + unit.id
      link.dataset.category = unit.category || ''
      link.innerHTML = '<span class="tile-media"><span class="tile-expand" aria-hidden="true">↗</span></span><span class="tile-caption"><span></span><span></span></span>'
      const media = link.querySelector('.tile-media')
      const illustration = editorialVehiclePhoto(unit)
      const photo = illustration || unit.images[0]
      if (photo) {
        const img = document.createElement('img')
        img.loading = 'lazy'
        img.src = photo.small || photo.src
        img.alt = photo.alt
        if (illustration) {
          hasIllustrations = true
          img.className = 'tile-editorial'
          img.srcset = illustration.small + ' 800w, ' + illustration.src + ' 1600w'
          img.sizes = '(max-width: 600px) 90vw, (max-width: 1000px) 44vw, 29vw'
        }
        media.prepend(img)
      } else {
        const placeholder = document.createElement('span')
        placeholder.className = 'cm-photo-empty'
        placeholder.textContent = 'Sin imagen'
        media.prepend(placeholder)
      }
      link.querySelector('.tile-caption span').textContent = unit.brandName + ' ' + unit.name
      link.querySelector('.tile-caption span:last-child').textContent = publicVersion(unit.version)
      return link
    })
    grid.replaceChildren(...links)
    const categories = [...new Set(items.map(unit => unit.category).filter(Boolean))]
    filters.replaceChildren()
    if (categories.length > 1) for (const category of [null, ...categories]) {
      const button = document.createElement('button')
      button.type = 'button'
      button.className = category ? 'filter' : 'filter active'
      button.textContent = category || 'Todos'
      button.setAttribute('aria-pressed', String(!category))
      button.onclick = () => {
        for (const tab of filters.children) {
          tab.classList.toggle('active', tab === button)
          tab.setAttribute('aria-pressed', String(tab === button))
        }
        for (const tile of links) tile.hidden = Boolean(category && tile.dataset.category !== category)
        refreshLayout()
      }
      filters.append(button)
    }
    note.textContent = hasIllustrations ? 'La selección incluye imágenes ilustrativas.' : ''
    if (!items.length) note.textContent = 'Todavía no hay destacados publicados.'
    refreshLayout()
  }

  function renderBrands(brands) {
    renderEmblems(brands)
    menu.replaceChildren()
    for (const brand of brands) {
      const item = document.createElement('a')
      item.href = '#autos/' + brand.id
      const label = document.createElement('span')
      label.className = 'motion-underline'
      label.textContent = brand.name
      item.append(label)
      menu.append(item)
    }
  }

  function renderContact(data) {
    const validPhone = number => /^\+[1-9]\d{7,14}$/.test(number)
    const digits = [data.whatsapp,...(data.branches || []).map(b => b.whatsapp)].find(validPhone)
    const url = digits ? 'https://wa.me/' + digits.slice(1)
      : validPhone(data.phone) ? 'tel:' + data.phone
      : /^[^\s@?]+@[^\s@?]+\.[^\s@?]+$/.test(data.email || '') ? 'mailto:' + data.email : null
    footer.hidden = !digits
    if (digits) {
      footer.href = url
    }
    else footer.removeAttribute('href')
    for (const action of document.querySelectorAll('[data-page="contacto"]')) action.hidden = !url
    return url
  }

  async function refresh({ initial = false } = {}) {
    controller?.abort()
    controller = new AbortController()
    const current = controller.signal
    await Promise.allSettled([
      !initial && publicData('vehicles?view=catalog&featured=true&limit=6', current).then(data => renderSelection(data.items)).catch(() => {
        if (!current.aborted) { renderSelection([]); note.textContent = 'No se pudo cargar la selección.' }
      }),
      !initial && loadBrands(current).then(renderBrands).catch(() => { if (!current.aborted) renderBrands([]) }),
      publicData('contact', current).then(data => { if (!current.aborted) renderContact(data) }),
    ])
  }
  signal.addEventListener('abort', () => controller?.abort(), { once: true })
  return { refresh, renderBrands, async contact() { return renderContact(await publicData('contact', signal)) } }
}
