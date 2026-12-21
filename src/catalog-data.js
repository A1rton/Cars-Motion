import { referenceVehicles, referencePhoto } from './reference-vehicles.js'

// Paths remain relative in both the HTTP preview and the portable offline copy.
export const imageUrl = path => `${import.meta.env.BASE_URL}media/${path}`

export const brands = [
  ['porsche', 'Porsche', 'porsche.svg'],
  ['lexus', 'Lexus', 'lexus.svg'],
  ['mercedes-benz', 'Mercedes-Benz', 'mercedes-benz.svg'],
  ['alfa-romeo', 'Alfa Romeo', 'alfa-romeo.svg'],
  ['bmw', 'BMW', 'bmw.svg'],
  ['volvo', 'Volvo', 'volvo.svg'],
  ['ds', 'DS Automobiles', 'ds.svg'],
  ['audi', 'Audi', 'audi.svg'],
  ['jeep', 'Jeep', 'jeep.svg'],
  ['ford', 'Ford', 'ford.svg'],
  ['toyota', 'Toyota', 'toyota.svg'],
  ['volkswagen', 'Volkswagen', 'volkswagen.svg'],
].map(([id, name, logo]) => ({ id, name, logo: logo && imageUrl('brands/' + logo) }))

const byId = new Map(__CATALOG_MODELS__)
export function demoDefinition(id) {
  const model = byId.get(id)
  return model && {...model, stages:[], sources:[], visuals:{}}
}
const configure = id => '#autos/ficha/' + encodeURIComponent(id) + '/configurar'

export const vehicles = referenceVehicles.map(vehicle => {
  const { id, brand, name } = vehicle
  const photo = referencePhoto(id)
  return { ...vehicle,
  condition:'new', mileage:0, configuratorUrl:byId.has(id) ? configure(id) : null,
  images: [{ src: imageUrl(photo.src), small: imageUrl(photo.small),
    width: photo.width, height: photo.height, alt: photo.alt || brands.find(item => item.id === brand).name + ' ' + name + ', vista de tres cuartos.' }],
  }
})

const demoId = 'mercedes-a200-progressive'
const a200 = demoDefinition(demoId)
vehicles.push({
  id: demoId, brand: 'mercedes-benz', name: 'A 200', version: a200.version,
  condition: 'new', year: a200.year, mileage: 0, category: 'Compacto', demo: true,
  currency: a200.currency, price: a200.basePrice, doors: 5, images: [],
  description: 'Configuración de demostración del hatchback argentino.',
  configuratorUrl: configure(demoId),
})

export function catalogCover(vehicle) {
  const cover = vehicle.images?.[0]
  // Apply the editorial crop only to the bundled GT3 Touring cover.
  const demoPorsche = vehicle.id === 'porsche-911' && vehicle.version === 'GT3 Touring' &&
    (vehicle.demo || vehicle.priceIllustrative || vehicle.internal_code === 'DEMO-' + vehicle.id) && cover?.alt === 'Porsche 911 GT3 Touring, vista lateral.'
  return demoPorsche ? {
    src: import.meta.env.BASE_URL + 'media/catalog/studio/porsche-911-gt3-touring-frontal-1600.webp',
    small: import.meta.env.BASE_URL + 'media/catalog/studio/porsche-911-gt3-touring-frontal-800.webp',
    alt: 'Porsche 911 GT3 Touring plateado, vista frontal de tres cuartos.',
  } : cover
}
