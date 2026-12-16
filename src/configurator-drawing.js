import gsap from 'gsap'
import { revealTiming } from './configurator-camera.js'

// Original technical illustrations in a 1200-unit longitudinal scale.
// Physical dimensions are separate from the illustrative contour and glass.
const scale = 1200, width = 1280, height = 600, ground = 515
const repeat = (count, draw) => Array.from({length:count}, (_,i) => draw(i)).join('')
const path = (d,fill,stroke='none',weight=1) => `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${weight}"/>`
const disc = (r,fill,stroke='none',weight=1) => `<circle r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${weight}"/>`

export function technicalProfile(data) {
  const [length,breadth,bodyHeight,base] = data.dimensions
  const k = scale/length
  const hubs = data.diameters.map((d,i) => {
    const radius = d*k/2
    return {x:40+(data.front+i*base)*k, y:ground-radius, radius}
  })
  const overhead = {width,height:Math.ceil(breadth*k+78)}
  return {...data, technical:true, src:data.identity.join('-'), overhead:{src:'roof-'+data.identity.join('-')},
    geometry:{width,height,hubs,headlight:data.light,overhead}, centerY:ground-bodyHeight*k/2,
    fit:width/(bodyHeight*k+75)}
}

function gradients() {
  const ramp = (id, stops, axis='x1="0" y1="0" x2="0" y2="1"') =>
    `<linearGradient id="${id}" ${axis}>${stops.map(([offset,color,alpha=1]) =>
      `<stop offset="${offset}" stop-color="${color}" stop-opacity="${alpha}"/>`).join('')}</linearGradient>`
  return ramp('metal',[[0,'#fff',.52],[.04,'#040817',.28],[.18,'#fff',.23],[.32,'#fff',.02],
    [.4,'#1e293b',.27],[.47,'#fff',.34],[.49,'#fff',.63],[.505,'#fff',.08],[.59,'#141820',.1],
    [.81,'#131926',.46],[.91,'#101420',.32],[.96,'#fff',.31],[1,'#151821',.57]])+
    ramp('glass',[[0,'#10151b'],[.33,'#363e46'],[.48,'#505c61'],[.52,'#343d42'],[1,'#0a1119']],'x1="0" y1="0" x2=".42" y2="1"')+
    ramp('alloy',[[0,'#5d656a'],[.23,'#e8eaec'],[.35,'#6d777f'],[.58,'#c4c9cc'],[.85,'#727678'],[1,'#fafbff']],'x1="0" y1="0" x2="1" y2=".35"')+
    ramp('dark',[[0,'#101316'],[.54,'#42474a'],[.65,'#151719'],[1,'#07090b']])+
    ramp('lens',[[0,'#11161b'],[.45,'#777f8b'],[.53,'#ecf6fb'],[.61,'#353b44'],[1,'#090c14']])+
    ramp('roof',[[0,'#090e19',.48],[.12,'white',.36],[.17,'white',.09],[.38,'#152034',.18],[.66,'#141621',.05],[.92,'#fff',.4],[1,'#141621',.05]])
}

// Rims rotate around their own hubs. The brake housing stays on the upright.
function wheel(hub,index,design,caliper) {
  const [inches,spokes,pattern,finish] = design
  const inch = Array.isArray(inches) ? inches[index] : inches
  const r = hub.radius, rim = inch*12.7*hub.units
  const metal = finish || 'url(#alloy)'
  const spoke = pattern === 'y' ? 'M-5 1L-5 -34L-16 -62L-10 -62L0 -42L10 -62L16 -62L5 -34L5 1Z'
    : pattern === 'twin' ? 'M-7 -6L-15 -62L-8 -62L-2 -12H2L8 -62L15 -62L7 -6Z'
    : 'M-5 -5L-4 -62H4L5 -5Z'
  const sculpt = pattern === 'hole' ? `<ellipse cx="0" cy="-38" rx="19" ry="20" fill="#161a1f" stroke="#a3a6a8"/>`
    : path(spoke,metal,'#ffffff75',.65)
  return `<g transform="translate(${hub.x} ${hub.y})">
    ${disc(r,'#111214','#0b0d10',2)}${disc(r*.965,'url(#dark)','#34363a',1)}
    ${disc(r*.914,'#16171a','#090b0c',2)}${disc(r*.89,'none','#2b2d32')}
    <g transform="scale(${rim/62})">
    ${disc(64,'#0c0e11',metal,2)}${disc(49,'#505459','#161a1c',2)}
    ${repeat(12,i=>disc(47-1.9*i,'none','#20252855',.8))}
    ${caliper ? `<rect x="30" y="-22" width="19" height="44" rx="6" fill="${caliper}" stroke="#1118"/>` : ''}
    <g class="cfg-profile-wheel cfg-drawn-wheel">
    ${disc(61,pattern==='hole'?metal:'none',metal,3)}
    ${spokes ? '' : '<circle r="54" fill="none" stroke="url(#alloy)" stroke-width="6" stroke-dasharray="3 2"/>'}
    ${repeat(spokes,i=>`<g transform="rotate(${360*i/spokes})">${sculpt}</g>`)}
    ${disc(16,metal,'#21272c',1)}
    ${repeat(5,i=>`<circle transform="rotate(${72*i})" cy="-11.5" r="2.2" fill="#22262d" stroke="none"/>`)}
    ${disc(8,'#212429','url(#alloy)',1.5)}
    </g></g></g>`
}

function side(art,choices) {
  const {body,glass,pillars,doors,lamp,tail,trim,geometry:{hubs}} = art
  const chosen = Object.keys(art.rims).find(id=>choices.has(id))
  const design = art.rims[chosen] || Object.values(art.rims)[0]
  const brake = Object.keys(art.brakes || {}).find(id=>choices.has(id))
  const [mx,my] = art.mirror
  const shadow = ['espejos-negros','espejos-carbono','6fq'].some(id=>choices.has(id))
  const mirror = shadow ? '#161a1f' : choices.has('6fc') ? 'url(#alloy)' : 'currentColor'
  const shade = choices.has('cristales-privacy') || choices.has(art.shadeId) ? '#0b0f14' : 'url(#glass)'
  return `<clipPath id="body">${path(body,'white')}</clipPath>
    ${path(body,'currentColor','#131c2955',1.5)}${path(body,'url(#metal)')}
    <g clip-path="url(#body)">
    ${path(art.flank,'#ffffff26','#ffffff66',1)}
    ${path(trim,'url(#dark)')}
    ${art.roofLine ? path(art.roofLine,'#1a1d24') : ''}
    ${path(doors,'none','#151b2399',1.4)}
    ${path(glass,shade,'#0c0f12',6)}${path(glass,'none','#a4b0b6',1)}
    ${path(pillars,'#171a1e')}
    ${path(lamp,choices.has('pdls-negro') || choices.has('matrix-negro') ? 'url(#dark)' : 'url(#lens)','#161a22',2)}
    ${path(tail,'#961425','#421920',2)}
    ${art.handles.map(([x,y])=>`<g transform="translate(${x},${y})"><rect width="55" height="10" rx="5" fill="#10161b77"/><rect width="54" height="7" rx="4" fill="currentColor" stroke="#ffffff70"/></g>`).join('')}
    <g transform="translate(${mx} ${my})">
      ${path('M0 4L-6 -12Q-4 -27 24 -27Q58 -27 55 -4L49 2H19L6 12Z','url(#dark)')}
      ${path('M-5 -13Q-3 -27 24 -27Q55 -27 55 -10Z',mirror,'#ffffffaa')}
    </g>
    ${hubs.map(({x,y,radius:r})=>`<g transform="translate(${x},${y})">${disc(r+9,'#0c0d0e','#ffffff52',3)}${disc(r+17,'none','#ffffff35',6)}</g>`).join('')}
    </g>
    ${hubs.map((hub,i)=>wheel({...hub,units:scale/art.dimensions[0]},i,design,art.brakes?.[brake] || art.caliper)).join('')}`
}

// The roof plan uses the same wheelbase and overhangs as the elevation.
// Each model defines the sweep of its windscreen, roof and rear glass.
function roof(art,choices) {
  const [hood,start,end,rear,nose,back] = art.plan
  const half = art.geometry.overhead.height/2
  const b = half-39
  const [front,rearHub] = art.geometry.hubs
  const top = `M40 0 Q40 ${-b+nose} ${40+nose} ${-b+14} Q${front.x} ${-b-6} ${hood} ${-b+9} Q650 ${-b+22} ${rearHub.x} ${-b} Q${1240-back} ${-b} 1224 ${-b+back} Q1240 ${-b*.55} 1240 0`
  const window = `M${hood} 0 Q${hood} ${-b*.51} ${hood+42} ${-b*.76} L${start+12} ${-b*.64} Q${start-23} ${-b*.4} ${start-22} 0`
  const rearWindow = `M${end} 0 L${end-23} ${-b*.65} L${rear-20} ${-b*.71} Q${rear} ${-b*.58} ${rear} 0`
  const sideGlass = `M${hood+42} ${-b*.81} Q${start+74} ${-b*.95} ${end-37} ${-b*.88} Q${rear-17} ${-b*.83} ${rear-44} ${-b*.77} L${end-24} ${-b*.68} L${start+15} ${-b*.67}Z`
  const mirror = `M${hood+70} ${-b*.82} q-40 -69 5 -62 l11 62Z`
  const light = `M94 ${-b+nose*.80} Q126 ${-b+31} ${nose+86} ${-b+31} Q${nose+67} ${-b+61} 94 ${-b+nose*.80}`
  const halfBody = [path(top,'currentColor'),path(top,'url(#roof)'),path(sideGlass,'url(#glass)','#0c141a',3),
    path(window,'url(#glass)','#0d151a',4),path(rearWindow,'url(#glass)','#13191f',3),
    path(mirror,'currentColor','#16202b88',2),path(light,'url(#lens)','#161b2077',2),
    path(`M1180 ${-b+36} Q1238 ${-b+60} 1227 -2 L1219 -2 Q1222 ${-b+66} 1167 ${-b+36}Z`,'#a51426'),
    path(`M143 ${-b*.59} L${hood+15} ${-b*.62} L${hood-12} ${-b*.54} Z`,'#ffffff65'),
    path(`M${start+30} ${-b*.58} L${end-35} ${-b*.58} L${end-25} ${-b*.55}Z`,'#ffffff77')].join('')
  const vinyl = Object.entries(art.stripes || {}).find(([id])=>choices.has(id))
  const stripes = vinyl ? [[46,hood-50],[start-19,end-start+15],[rear+1,1231-rear]].map(([x,w]) =>
    [-1,1].map(sign=>`<rect x="${x}" y="${sign===1 ? 4 : -48}" width="${w}" height="44" fill="${vinyl[1]}"/>`).join('')).join('') : ''
  const roofSkin = (art.blackRoof || choices.has(art.blackRoofId))
    ? `<rect x="${start-20}" y="${-b*.68}" width="${end-start+18}" height="${b*1.36}" rx="26" fill="#15171c"/>` : ''
  const roofPanel = choices.has(art.glassRoofId) || art.glassRoof ?
    `<rect x="${start}" y="${-b*.57}" width="${end-start-38}" height="${b*1.14}" rx="15" fill="url(#glass)"/>` : ''
  return `<g transform="translate(0 ${half})">${halfBody}<g transform="scale(1 -1)">${halfBody}</g>${roofSkin}${roofPanel}${stripes}</g>`
}

let serial = 0
export function drawVehicle(art, overhead, choices) {
  const {width:w,height:h} = overhead ? art.geometry.overhead : art.geometry
  const plane = document.createElement('div')
  plane.className = 'cfg-carrier cfg-profile-plane cfg-technical' + (overhead ? ' cfg-overhead-plane' : '')
  plane.style.aspectRatio = w+' / '+h
  plane.setAttribute('role','img')
  plane.setAttribute('aria-label',(overhead ? 'Plano cenital de ' : 'Perfil de ') + art.label)
  for (const [index,hub] of art.geometry.hubs.entries()) plane.style.setProperty('--hub'+index,hub.x*100/w+'%')
  const id = 'cm-car-'+(++serial)+'-'
  // Only reviewed path constants enter the SVG. Option IDs select local
  // drawings. Paint values are assigned to the color property separately.
  const graphic = overhead ? roof(art,choices) : side(art,choices)
  const content = `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true">
    <defs>${gradients()}<clipPath id="wipe"><circle cx="${w/2}" cy="${h/2}" r="0"/></clipPath></defs>
    <g id="drawing">${graphic}</g><use href="#drawing" clip-path="url(#wipe)"/></svg>`
  plane.innerHTML = content.replaceAll('id="','id="'+id).replaceAll('url(#','url(#'+id).replace('href="#','href="#'+id)
  const wheels = Array.from(plane.querySelectorAll('.cfg-drawn-wheel'), (rotor, index) => ({
    radius: art.geometry.hubs[index].radius,
    // The parent SVG group is already translated to the hub. Rotate about
    // its local origin so the rim stays concentric with the tyre.
    setRotation: angle => rotor.setAttribute('transform', `rotate(${angle} 0 0)`),
  }))
  const circle = plane.querySelector('clipPath circle')
  const next = plane.querySelector('use')
  let color, reveal
  function setPaint(value,immediate) {
    const paint = /^#[a-f0-9]{6}$/i.test(value) ? value : '#b9bfc4'
    if (color === paint) return
    reveal?.progress(1).kill()
    const animate = !immediate && color
    color = paint
    if (!animate) { plane.style.color = color; return }
    next.style.color = color
    reveal = gsap.fromTo(circle,{attr:{r:0}}, {attr:{r:Math.ceil(Math.hypot(w,h)/2)},...revealTiming,
      onComplete() { plane.style.color=color; circle.setAttribute('r','0') }})
  }
  return {plane,wheels,setPaint,ready:Promise.resolve(),settle:()=>reveal?.progress(1).kill()}
}
