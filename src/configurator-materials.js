// Sample only the documented surface. No stock cabin or upholstery photo
// is reused for a different edition. An exact admin asset has priority.
import './configurator-materials.css'

const finishes = {
  carbono:['carbon','#3f4345'], '7tn':['carbon','#44484a'], '5mb':['carbon','#343638'],
  aluminio:['metal','#9da3a6'], cepillado:['metal','#a2a5a6'], diamar:['metal','#5d626a'],
  nogal:['wood','#684337'], roble:['wood','#6e6056'], paldao:['wood','#705743'], fineline:['wood','#5f4737'],
  brillo:['gloss','#17181c'],
}
const twoTone = {'negro-burdeos':'#191b20','negro-island':'#151719','negro-mojave':'#171619','pizarra-tiza':'#50555b','pizarra-ventilado':'#50555b'}
const thread = {'cuero-negro-tiza':'#eee9dc','sport-tex':'#efeade','cuero-gt':'#b9b9b9'}
export function materialView(art, stage, definition, choices) {
  if (stage?.kind !== 'interior') return
  const item = stage.options.find(o=>choices.has(o.id))
  const trim = item && finishes[item.id]
  const seat = ['tapizado','tapizados','habitaculo','asientos'].includes(stage.id)
  if (!trim && !seat) return
  const upholstery = definition.stages.find(s => s.kind === 'interior' && s.options.some(o=>o.swatch))
    ?.options.find(o => choices.has(o.id))
  const id = upholstery?.id || item?.id
  const finish = trim?.[0] || (['fleron','sport-tex','alcantara-cuero','n7s'].includes(id) ? 'fabric' : 'leather')
  const tone = trim?.[1] || upholstery?.swatch || '#333537'
  const accent = art.stitches?.[id] || thread[id]
  const label = (trim ? item : upholstery || item)?.label || stage.title
  const plane = document.createElement('div')
  plane.className = 'cfg-carrier cfg-cabin-plane cfg-material'
  plane.dataset.surface = finish
  plane.setAttribute('role','img')
  plane.setAttribute('aria-label','Muestra orientativa de material · ' + label)
  plane.style.setProperty('--sample',tone)
  plane.style.setProperty('--bolster',twoTone[id] || tone)
  if (accent) plane.style.setProperty('--seam',accent)
  if (id?.includes('ventilado') || art.stitches?.[id] && id.startsWith('negro-')) plane.classList.add('cfg-perforated')
  plane.innerHTML = '<div class="cfg-grain"></div><div class="cfg-seam"></div>'
  const partial = !trim && (!upholstery?.swatch || stage.id === 'asientos')
  return {plane, key:stage.id + '/' + id + '/' + item?.id, note:partial
    ? 'Muestra ilustrativa · Falta la vista exacta del asiento.'
    : 'Muestra ilustrativa · Tono y textura orientativos.'}
}
