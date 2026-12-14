import { isDemoProfile, profileSrc, seatSrc, cabinSrc, makeProfile } from './configurator-profile.js'
import { optionPreview } from './configurator-scene.js'

// Coordinates refer to the full image. Only use these crops for the matching
// Argentine sample; cars with their own photos keep the API's matching rules.
const details = {
  seats: [seatSrc,68,45,145], fabric: [seatSrc,70,61,440], stitching:[seatSrc,82,64,520],
  dashboard:[cabinSrc,40,36,130], wheel:[cabinSrc,20,38,235],
  console:[cabinSrc,49,70,260], trim:[cabinSrc,75,37,295],
  wheels:[profileSrc,20.35,72.15,600], lighting:[profileSrc,8.6,54.2,850],
}
const areas = {
  interior:[['seats','Asientos'],['fabric','Tapizado'],['stitching','Costuras']],
  equipment:[['dashboard','Tablero'],['wheel','Volante'],['console','Consola'],['trim','Molduras']],
}

export function componentPicture(definition, stage, option, focus, color) {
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
  const view = focus || ({interior:'fabric',equipment:'seats'}[stage.kind]) || stage.kind
  picture.dataset.part = view
  if (view === 'model' || view === 'lighting') {
    const profile = makeProfile()
    profile.setPaint(color,true)
    picture.append(profile.plane)
    if (view === 'model') return picture
  } else if (details[view]) {
    const img = new Image()
    img.alt = ''
    img.src = details[view][0]
    picture.append(img)
  } else return
  const [,x,y,zoom] = details[view]
  Object.assign(picture.firstChild.style,{width:zoom+'%',left:'50%',top:'50%',transform:'translate(-'+x+'%,-'+y+'%)'})
  return picture
}

export function inspectionViews(definition,stage) {
  if (!isDemoProfile(definition) || definition.visuals[stage.kind]?.length || definition.visuals.rig) return
  return areas[stage.kind]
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
