import { referenceVehicles } from './reference-vehicles.js'

// Paths remain relative in both the HTTP preview and the portable offline copy.
export const imageUrl = path => `${import.meta.env.BASE_URL}media/${path}`

export const brands = [
  ['porsche', 'Porsche', 'porsche.svg'],
  ['lexus', 'Lexus', 'lexus.svg'],
  ['mercedes-benz', 'Mercedes-Benz', 'mercedes-benz.svg'],
  ['alfa-romeo', 'Alfa Romeo', 'alfa-romeo.png'],
  ['bmw', 'BMW', 'bmw.svg'],
  ['volvo', 'Volvo', 'volvo.png'],
  ['ds', 'DS Automobiles', 'ds.png'],
  ['audi', 'Audi', 'audi.svg'],
  ['jeep', 'Jeep', 'jeep.png'],
  ['ford', 'Ford', 'ford.svg'],
  ['volkswagen', 'Volkswagen', 'volkswagen.svg'],
].map(([id, name, logo]) => ({ id, name, logo: logo && imageUrl('brands/' + logo) }))

export const vehicles = referenceVehicles.map(vehicle => {
  const { id, brand, name } = vehicle
  return { ...vehicle,
  images: [{ src: imageUrl('catalog/studio/' + id + '-1600.webp'), small: imageUrl('catalog/studio/' + id + '-800.webp'),
    width: 1600, height: 800, alt: brands.find(item => item.id === brand).name + ' ' + name + ', vista de tres cuartos.' }],
  }
})
