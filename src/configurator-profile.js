import gsap from 'gsap'
import './configurator-profile.css'

const profileSrc = import.meta.env.BASE_URL + 'media/configurator/a200-profile.webp'
export const seatSrc = import.meta.env.BASE_URL + 'media/configurator/a200-cabin-seats.webp'
export const cabinSrc = import.meta.env.BASE_URL + 'media/configurator/a200-w177-cockpit.webp'
const overheadSrc = import.meta.env.BASE_URL + 'media/configurator/a200-overhead.webp'
const overheadMask = import.meta.env.BASE_URL + 'media/configurator/a200-overhead-paint.webp'
const width = 1774, height = 887
// Wheel hubs, alloy faces and tire radii in the original profile's coordinate system.
const hubs = [{x:361,y:640,face:109,radius:146}, {x:1477,y:640,face:109,radius:146}]
let serial = 0

export function isDemoProfile(definition) {
  return /^A\s*200$/i.test(definition.model) && /^Progressive$/i.test(definition.version) &&
    definition.year === 2023 && definition.market === 'Argentina'
}

// Restrict paint to the sheet metal. The original unfiltered photograph remains
// visible through glass, wheels, lamps, grilles, mirror base and the wheel arches.
const exclusions = [
  'M568 374 Q597 329 677 274 Q801 175 1019 189 Q1204 182 1315 207 Q1389 225 1452 324 L1453 343 L716 361 L700 382 L654 390 L636 382 L637 372 Z',
  'M1456 193 Q1509 195 1580 209 L1555 224 Q1578 265 1669 332 L1621 329 Q1537 270 1456 193Z',
  'M66 476 Q140 445 204 447 Q226 453 241 469 L97 521 L83 531 Q69 518 66 476Z',
  'M1607 371 Q1616 349 1668 352 Q1703 355 1713 379 Q1718 419 1683 431 Q1659 434 1606 384Z',
  'M202 711 Q190 612 237 537 Q287 466 363 470 Q441 470 490 537 Q524 586 525 665 L524 798 L196 800Z',
  'M1308 710 Q1306 615 1347 546 Q1393 474 1473 474 Q1557 473 1603 543 Q1641 602 1642 681 L1651 801 L1308 800Z',
  'M75 579 Q92 559 111 577 L143 631 Q154 659 132 657 Q88 654 76 624Z',
  'M31 479 L45 492 L47 557 L35 567Z M33 576 L43 574 L44 628 L31 628Z M1735 524 L1748 517 L1747 530 L1734 534Z',
]

export function makeProfile(overhead = false) {
  const source = overhead ? overheadSrc : profileSrc
  const dimensions = overhead ? [1500,614] : [width,height]
  const [w,h] = dimensions
  const plane = document.createElement('div')
  plane.className = 'cfg-carrier cfg-profile-plane' + (overhead ? ' cfg-overhead-plane' : '')
  const img = new Image()
  img.alt = overhead ? 'Vista cenital ilustrativa del A 200 Progressive' : 'Vista lateral ilustrativa del Mercedes-Benz A 200 Progressive'
  img.src = source
  img.decoding = 'async'
  plane.append(img)
  const id = 'cfg-finish-' + (++serial)
  const overlay = document.createElementNS('http://www.w3.org/2000/svg','svg')
  overlay.setAttribute('viewBox', '0 0 ' + w + ' ' + h)
  overlay.setAttribute('aria-hidden','true')
  overlay.setAttribute('class','cfg-profile-finish')
  const maskContent = overhead ? `<image href="${overheadMask}" width="${w}" height="${h}"/>` : `
      <rect width="${w}" height="${h}" fill="white"/>
      <path fill="black" d="${exclusions.join(' ')}"/>
      <path fill="white" d="M638 351 Q633 324 674 312 Q704 301 709 321 L712 342 Q680 339 638 354Z"/>`
  overlay.innerHTML = `<defs>
    <mask id="${id}-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="${w}" height="${h}">${maskContent}</mask>
    <filter id="${id}" color-interpolation-filters="sRGB" x="0" y="0" width="100%" height="100%">
      <feColorMatrix type="saturate" values="0"/>
      <feComponentTransfer><feFuncR type="table"/><feFuncG type="table"/><feFuncB type="table"/></feComponentTransfer>
    </filter></defs>
    <image href="${source}" width="${w}" height="${h}" filter="url(#${id})" mask="url(#${id}-mask)"/>`
  plane.append(overlay)
  const channels = [...overlay.querySelector('feComponentTransfer').children]
  const wheels = (overhead ? [] : hubs).map(hub => {
    const rotor = document.createElement('span')
    rotor.className = 'cfg-profile-wheel'
    const d = hub.face * 2
    Object.assign(rotor.style, {
      width:d/width*100+'%', left:(hub.x-hub.face)/width*100+'%', top:(hub.y-hub.face)/height*100+'%',
      backgroundImage:'url("'+profileSrc+'")',backgroundSize:width/d*100+'% auto',
      backgroundPosition:(hub.x-hub.face)/(width-d)*100+'% '+(hub.y-hub.face)/(height-d)*100+'%',
    })
    plane.append(rotor)
    return {rotor, radius:hub.radius}
  })
  let color
  function setPaint(swatch, immediate) {
    if (color === swatch) return
    const tinted = /^#[a-f0-9]{6}$/i.test(swatch || '') && swatch.toLowerCase() !== '#f2f3ef'
    const first = color === undefined
    color = swatch
    if (tinted) {
      const target = [1,3,5].map(start => parseInt(swatch.slice(start,start+2),16)/255)
      target.forEach((tone,i) => {
        const values = [0,tone*.20,tone*.46,tone*.80,tone*1.1+.035,1].map(v=>Math.min(1,v).toFixed(3)).join(' ')
        if (immediate || first || !channels[i].hasAttribute('tableValues')) channels[i].setAttribute('tableValues',values)
        else gsap.to(channels[i],{attr:{tableValues:values},duration:.38,overwrite:true,ease:'power2.out'})
      })
    }
    gsap.to(overlay,{opacity:tinted?1:0,duration:immediate || first ? 0 : .38,overwrite:true})
  }
  return { plane, img, wheels, setPaint }
}

export function profileCamera(viewport, plane, kind) {
  const focus = kind === 'wheels' ? {x:361,y:592,k:2.25}
    : kind === 'lighting' ? {x:186,y:435,k:2.6}
    : kind === 'window' ? {x:808,y:337,k:3.5}
    : {x:width/2,y:height/2,k:1}
  return {
    transformOrigin: '50% 50%', scale:focus.k,
    x:(viewport.clientWidth/2-plane.offsetLeft-plane.offsetWidth*focus.x/width)*focus.k +
      (['wheels','lighting'].includes(kind) ? viewport.clientWidth*.09 : 0),
    y:(viewport.clientHeight/2-plane.offsetTop-plane.offsetHeight*focus.y/height)*focus.k,
  }
}
