import { brands as demoBrands } from './catalog-data.js'

// Fastify explicitly marks its index, including when it runs on localhost.
// Explicit demo builds can also be previewed on a phone through a public URL.
export const connected = Boolean(document.querySelector('meta[name="carsmotion-inventory"][content="connected"]')) ||
  (location.protocol !== 'file:' && import.meta.env.MODE !== 'demo' && !['localhost', '127.0.0.1', '[::1]', ''].includes(location.hostname))

export async function publicData(path, signal) {
  const response = await fetch('/api/public/' + path, { signal, cache: 'no-store', credentials: 'omit' })
  if (!response.ok) {
    const error = new Error('No se pudo cargar el inventario.')
    error.status = response.status
    throw error
  }
  return response.json()
}

export async function loadBrands(signal) {
  const brands = await publicData('brands', signal)
  const nameKey = name => name.trim().toLowerCase()
  return brands.filter(brand => nameKey(brand.name) !== 'da').map(brand => {
    const emblem = demoBrands.find(item => item.id === brand.id) ||
      demoBrands.find(item => nameKey(item.name) === nameKey(brand.name))
    return { ...brand, logo: brand.logo || emblem?.logo }
  })
}

export function loadVehicles(signal, state) {
  const query = new URLSearchParams({ view:'catalog', limit:'18' })
  if (!state) query.set('facets', 'true')
  else {
    const { page, order, search, filters, priceCurrency } = state
    query.set('page', page)
    query.set('order', order)
    if (search.trim()) query.set('search', search.trim())
    for (const [key,value] of Object.entries(filters)) query.set(key, value)
    if (filters.priceMin || filters.priceMax) query.set('currency', priceCurrency)
    // Values outside the valid range in the permissive direction mean "no limit".
    if (filters.yearMin < 1900) query.set('yearMin', '1900')
    if (filters.yearMax > 2200) query.set('yearMax', '2200')
    if (filters.mileageMax > 10000000) query.set('mileageMax', '10000000')
  }
  return publicData('vehicles?' + query, signal)
}

export function offerText(vehicle) {
  if (!vehicle.offer) return ''
  if (!(Number.isFinite(vehicle.price) && Number.isFinite(vehicle.previousPrice) && vehicle.previousPrice > vehicle.price)) return 'Oferta'
  const percent = Math.floor(100 * (vehicle.previousPrice - vehicle.price) / vehicle.previousPrice)
  return percent ? 'Oferta · ' + percent + '% de descuento' : 'Oferta'
}

export function money(amount, currency) {
  return currency + ' ' + amount.toLocaleString('es-AR', { maximumFractionDigits: 2 })
}
