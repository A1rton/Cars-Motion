import { makeProfile } from './configurator-profile.js'
import { optionPreview } from './configurator-scene.js'

export function componentPicture(definition, stage, option, color, art) {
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
  if (!art || (!art.technical && stage.options.length !== 1) || definition.visuals.rig ||
      definition.visuals[stage.kind === 'model' ? 'exterior' : stage.kind]?.length) return
  const view = stage.kind
  const {hubs,headlight,width,height} = art.geometry
  const detail = view === 'wheels' ? hubs[0] : view === 'lighting' ? headlight : null
  if (art.technical && view === 'wheels' && !Object.hasOwn(art.rims,option.id)) return
  const src = view === 'wheels' ? art.src : art[view]?.src
  picture.dataset.part = view
  if (view === 'model' || view === 'lighting' || (art.technical && view === 'wheels')) {
    const profile = makeProfile(art,false,new Set([option.id]))
    profile.ready.catch(() => picture.remove())
    profile.setPaint(color,true)
    picture.append(profile.plane)
    if (view === 'model') return picture
  } else if (src) {
    const img = new Image()
    img.alt = ''
    img.src = src
    if (!detail) img.className = 'cfg-thumbnail'
    picture.append(img)
  } else return
  if (detail) {
    const x = detail.x*100/width, y = detail.y*100/height
    const zoom = width * 96 / (detail.radius ? 2*detail.radius : detail.span ?? 200)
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
