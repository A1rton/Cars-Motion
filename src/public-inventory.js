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
  return brands.map(brand => ({ ...brand, logo: brand.logo || demoBrands.find(item => item.id === brand.id)?.logo }))
}

export async function loadVehicles(signal) {
  const items = new Map()
  for (let page = 1; ; page++) {
    const result = await publicData('vehicles?limit=100&page=' + page, signal)
    for (const item of result.items) items.set(item.id, item)
    if (result.items.length < result.limit || page * result.limit >= result.total) return [...items.values()]
  }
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
