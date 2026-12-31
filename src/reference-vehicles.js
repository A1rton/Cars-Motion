import { europeSpecs } from './specs-europe.js'
import { otherSpecs } from './specs-other.js'

const specs = { ...europeSpecs, ...otherSpecs }

// Demo prices, years and mileage represent example units. Real listings
// identify their condition ('new' or 'used') and use unit-specific data.
// Connected listings and their inquiry links are supplied by the public API.
export const referenceVehicles = [
  ["porsche-911", "porsche", "911", "Coupé", "Blanco", "GT3 Touring", 2, 2022, 0, 178500],
  ["audi-rs3", "audi", "RS 3", "Berlina", "Gris grafito", "Sedán quattro", 4, 2023, 19500, 94500],
  ["mercedes-a200", "mercedes-benz", "A 200", "Compacto", "Blanco", "Progressive", 5, 2021, 38600, 36500],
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
}))


// Shared demo examples. Commercial fields are copied only at installation.
export const referenceShowcase = [
  ['porsche-911', '911', 'La línea del 911. El bóxer del GT3.', '510 CV', 'Trasera', 'PDK de 7 marchas'],
  ['mercedes-a200-progressive', 'a200', 'El carácter del Clase A en formato compacto.', '163 CV', 'Delantera', '7G-DCT'],
  ['ford-mustang', 'mustang', 'La presencia de un gran turismo americano.', '492 CV', 'Trasera', 'Automática de 10 marchas'],
].map(([id, asset, description, power, drive, transmission]) => ({
  id, description, power, drive, transmission,
  photo: {src: 'showcase/' + asset + '-1600.webp', small: 'showcase/' + asset + '-800.webp'},
}))

export function referencePhoto(id) {
  if (id === 'porsche-911') return {
    src:'catalog/studio/porsche-911-gt3-touring-frontal-1600.webp', small:'catalog/studio/porsche-911-gt3-touring-frontal-800.webp',
    width:1600, height:666, alt:'Porsche 911 GT3 Touring plateado, vista frontal de tres cuartos.',
  }
  return {
    src:'catalog/studio/' + id + '-1600.webp', small:'catalog/studio/' + id + '-800.webp',
    width:1600, height:800,
  }
}
