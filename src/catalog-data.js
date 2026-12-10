import a200 from '../shared/configurators/mercedes-a200-progressive.json'
import { referenceVehicles } from './reference-vehicles.js'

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

export const vehicles = referenceVehicles.map(vehicle => {
  const { id, brand, name } = vehicle
  return { ...vehicle,
  images: [{ src: imageUrl('catalog/studio/' + id + '-1600.webp'), small: imageUrl('catalog/studio/' + id + '-800.webp'),
    width: 1600, height: 800, alt: brands.find(item => item.id === brand).name + ' ' + name + ', vista de tres cuartos.' }],
  }
})

const demoId = 'mercedes-a200-progressive'
export const configuratorDemo = { id: demoId, definition: a200 }
vehicles.push({
  id: demoId, brand: 'mercedes-benz', name: 'A 200', version: a200.version,
  condition: 'new', year: a200.year, mileage: 0, category: 'Compacto', demo: true,
  currency: a200.currency, price: a200.basePrice, doors: 5, images: [],
  description: 'Configuración de demostración del hatchback argentino.',
  configuratorUrl: '#autos/ficha/' + demoId + '/configurar',
})
