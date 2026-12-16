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

// The Windows launcher cannot import modules from file://. Delay parsing each
// order sheet and loading its media until the buyer visits that model.
const sheets = import.meta.glob('../shared/configurators/*.json', {eager:true,query:'?raw',import:'default'})
const byId = new Map(Object.entries(sheets).map(([file,raw]) => [file.split('/').pop().slice(0,-5),raw]))
export function demoDefinition(id) {
  const raw = byId.get(id)
  if (typeof raw !== 'string') return raw
  const sheet = JSON.parse(raw)
  byId.set(id, sheet)
  return sheet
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
