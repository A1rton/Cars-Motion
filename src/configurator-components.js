import { isDemoProfile, profileSrc, seatSrc, cabinSrc, makeProfile } from './configurator-profile.js'
import { optionPreview } from './configurator-scene.js'

// Default photos belong to the Argentine demo. An exact option match takes
// precedence when an administrator provides photos for another configuration.
const demoPhotos = {interior:seatSrc, equipment:cabinSrc, wheels:profileSrc}
const detailCrops = {wheels:[20.35,72.15,600], lighting:[8.6,54.2,850]}

export function componentPicture(definition, stage, option, color) {
  const picture = document.createElement('span')
  picture.className = 'cfg-picture'
  picture.setAttribute('aria-hidden','true')
  if (option?.swatch) {
    picture.classList.add('cfg-swatch')
    picture.style.setProperty('--swatch',option.swatch)
    return picture
  }
  if (!option) return
  const custom = optionPreview(definition,stage,option)
  if (custom) { picture.append(custom); return picture }
  if (!isDemoProfile(definition) || stage.options.length !== 1 || definition.visuals.rig ||
      definition.visuals[stage.kind === 'model' ? 'exterior' : stage.kind]?.length) return
  const view = stage.kind
  picture.dataset.part = view
  if (view === 'model' || view === 'lighting') {
    const profile = makeProfile()
    profile.setPaint(color,true)
    picture.append(profile.plane)
    if (view === 'model') return picture
  } else if (demoPhotos[view]) {
    const img = new Image()
    img.alt = ''
    img.src = demoPhotos[view]
    if (!detailCrops[view]) img.className = 'cfg-thumbnail'
    picture.append(img)
  } else return
  if (detailCrops[view]) {
    const [x,y,zoom] = detailCrops[view]
    Object.assign(picture.firstChild.style,{width:zoom+'%',left:'50%',top:'50%',transform:'translate(-'+x+'%,-'+y+'%)'})
  }
  return picture
}

export function modelFigures(facts) {
  const stats = document.createElement('dl')
  stats.className = 'cfg-stats'
  for (const [title,unit] of [['Cilindrada','cm³'],['Potencia','CV'],['Torque','Nm']]) {
    const measure = facts?.join(' ').match(new RegExp('[0-9.]+ ' + unit))
    if (!measure) continue
    const row = document.createElement('div')
    const dt = document.createElement('dt'), dd = document.createElement('dd')
    dt.textContent = title
    dd.textContent = measure[0]
    row.append(dt,dd)
    stats.append(row)
  }
  if (stats.childElementCount) return stats
}
