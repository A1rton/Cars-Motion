import { loadBrands, publicData } from './public-inventory.js'

export function mountPublicHome(signal, refreshLayout) {
  const selection = document.querySelector('#seleccion')
  const grid = selection.querySelector('.vehicle-grid')
  const filters = selection.querySelector('.filter-bar')
  const note = selection.querySelector('.selection-footer p')
  const track = document.querySelector('#brand-track')
  const menu = document.querySelector('#menu-brands')
  const footer = document.querySelector('.footer [data-whatsapp]')
  selection.querySelector('.section-heading p').hidden = true
  selection.querySelector('h2').textContent = 'Selección destacada'
  grid.replaceChildren()
  filters.replaceChildren()
  note.textContent = 'Cargando selección…'
  let controller

  function renderSelection(items) {
    const links = items.map(unit => {
      const link = document.createElement('a')
      link.className = 'vehicle-tile inventory-tile'
      link.href = '#autos/ficha/' + unit.id
      link.dataset.category = unit.category || ''
      link.innerHTML = '<span class="tile-media"><img loading="lazy"><span class="tile-expand" aria-hidden="true">↗</span></span><span class="tile-caption"><span></span><span></span></span>'
      const img = link.querySelector('img')
      const photo = unit.images?.[0]
      if (photo) {
        img.src = photo.small
        img.alt = photo.alt
      } else {
        img.replaceWith('Fotografía pendiente')
        link.querySelector('.tile-media').classList.add('cm-no-photo')
      }
      link.querySelector('.tile-caption span').textContent = unit.brandName + ' ' + unit.name
      link.querySelector('.tile-caption span:last-child').textContent = unit.version || ''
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
    note.textContent = items.length ? '' : 'Todavía no hay destacados publicados.'
    refreshLayout()
  }

  function renderBrands(brands) {
    track.replaceChildren()
    menu.replaceChildren()
    for (const brand of brands) {
      const link = document.createElement('a')
      link.href = '#autos/' + brand.id
      link.className = 'brand-button brand-' + brand.id
      link.setAttribute('aria-label', 'Ver autos ' + brand.name)
      if (brand.logo) {
        const img = document.createElement('img')
        img.src = brand.logo
        img.alt = ''
        link.append(img)
      } else link.textContent = brand.name
      track.append(link)
      const item = document.createElement('a')
      item.setAttribute('href', link.getAttribute('href'))
      const label = document.createElement('span')
      label.className = 'motion-underline'
      label.textContent = brand.name
      item.append(label)
      menu.append(item)
    }
    track.dispatchEvent(new Event('scroll'))
  }

  function renderContact(data) {
    const digits = data.whatsapp || data.branches?.find(branch => branch.whatsapp)?.whatsapp
    if (digits) {
      footer.href = 'https://wa.me/' + digits.slice(1)
      footer.removeAttribute('aria-disabled')
      footer.querySelector('small').textContent = ''
    } else {
      footer.removeAttribute('href')
      footer.setAttribute('aria-disabled', 'true')
      footer.querySelector('small').textContent = 'Sin configurar'
    }
    return footer.getAttribute('href')
  }

  async function refresh() {
    controller?.abort()
    controller = new AbortController()
    const current = controller.signal
    await Promise.allSettled([
      publicData('vehicles?featured=true&limit=6', current).then(data => renderSelection(data.items)).catch(() => {
        if (!current.aborted) { renderSelection([]); note.textContent = 'No se pudo cargar la selección.' }
      }),
      loadBrands(current).then(renderBrands).catch(() => { if (!current.aborted) renderBrands([]) }),
      publicData('contact', current).then(renderContact).catch(() => { if (!current.aborted) renderContact({}) }),
    ])
  }
  signal.addEventListener('abort', () => controller?.abort(), { once: true })
  return { refresh, async contact() { return renderContact(await publicData('contact', signal)) } }
}
