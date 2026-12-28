import { imageUrl } from './catalog-data.js'

// These scenes came from the original home. Each illustrates a model family;
// the listing keeps its published gallery and vehicle-specific information.
const scenes = [
  { brand: 'mercedes-benz', model: /^a\s*200$/i, asset: 'mercedes',
    alt: 'Mercedes-Benz oscuro en una carretera de montaña' },
  { brand: 'porsche', model: /^911$/i, asset: 'porsche-alpine',
    alt: 'Porsche plateado en una ruta alpina' },
  { brand: 'ford', model: /^mustang$/i, asset: 'mustang',
    alt: 'Ford Mustang en una avenida de Nueva York durante el invierno' },
  { brand: 'lexus', model: /^ls\s*300h$/i, asset: 'lexus',
    alt: 'Lexus plateado junto a la costa al atardecer' },
  { brand: 'bmw', model: /^x2$/i, asset: 'bmw',
    alt: 'SUV BMW en una avenida mojada al anochecer' },
]

export function editorialVehiclePhoto(vehicle) {
  const scene = scenes.find(({ brand, model }) => brand === vehicle.brand && model.test(vehicle.name))
  if (!scene) return null
  return { src: imageUrl(scene.asset + '-1600.webp'), small: imageUrl(scene.asset + '-800.webp'), alt: scene.alt }
}
