import { europeSpecs } from './specs-europe.js'
import { otherSpecs } from './specs-other.js'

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

const specs = { ...europeSpecs, ...otherSpecs }

// Demo prices, years and mileage represent example units. Real listings
// identify their condition ('new' or 'used') and use unit-specific data.
// For a used listing, images must belong to that particular unit. Optional
// configuratorUrl and actions.{consult,reserve,finance,visit} identify real,
// public destinations for this listing; omit any unpublished service.
export const vehicles = [
  ["porsche-911", "porsche", "911", "Coupé", "Plateado", "Carrera", 2, 2022, 23800, 178500],
  ["audi-rs3", "audi", "RS 3", "Berlina", "Gris grafito", "Sedán quattro", 4, 2023, 19500, 94500],
  ["mercedes-a200", "mercedes-benz", "A 200", "Compacto", "Blanco", "Hatchback", 5, 2021, 38600, 36500],
  ["bmw-x2", "bmw", "X2", "SUV", "Azul", "sDrive20i M Sport", 5, 2020, 49700, 42000],
  ["lexus-ls300h", "lexus", "LS 300h", "Berlina", "Gris", null, 4, 2021, 34200, 59500],
  ["ford-mustang", "ford", "Mustang", "Coupé", "Azul", "GT Performance", 2, 2025, 7600, 89500],
  ["alfa-stelvio", "alfa-romeo", "Stelvio", "SUV", "Rojo", "Veloce", 5, 2021, 31500, 53000],
  ["bmw-serie-1", "bmw", "Serie 1", "Compacto", "Azul oscuro", "118i M Sport", 5, 2020, 46500, 33000],
  ["ds-4", "ds", "DS 4", "Compacto", "Gris", "Performance Line", 5, 2023, 25700, 39000],
  ["jeep-compass", "jeep", "Compass", "SUV", "Blanco", "Limited", 5, 2024, 18400, 34000]
].map(([id, brand, name, category, color, version, doors, year, mileage, price]) => ({
  id, brand, name, category, color, version, doors,
  demo: true, year, mileage, price, currency: 'USD',
  ...specs[id],
  images: [{ src: imageUrl('catalog/studio/' + id + '-1600.webp'), small: imageUrl('catalog/studio/' + id + '-800.webp'),
    width: 1600, height: 800, alt: brands.find(item => item.id === brand).name + ' ' + name + ', vista de tres cuartos.' }],
}))
