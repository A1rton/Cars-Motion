import gsap from 'gsap'
import './configurator-profile.css'

export const profileSrc = import.meta.env.BASE_URL + 'media/configurator/a200-profile.webp'
export const seatSrc = import.meta.env.BASE_URL + 'media/configurator/a200-cabin-seats.webp'
export const cabinSrc = import.meta.env.BASE_URL + 'media/configurator/a200-w177-cockpit.webp'
export const overheadSrc = import.meta.env.BASE_URL + 'media/configurator/a200-overhead.webp'
export const overheadMask = import.meta.env.BASE_URL + 'media/configurator/a200-overhead-paint.webp'

// Camera, paint and rolling contact all use the original photograph's coordinates.
export const profileGeometry = {
  width: 1774, height: 887,
  hubs: [{ x:361, y:640, radius:144.5 }, { x:1477, y:640, radius:144.5 }],
  headlight: { x:146, y:481 },
  window: [
    [710,310], [739,293], [780,272], [821,254], [863,241], [905,233], [952,228],
    [965,228], [974,231], [978,238], [976,247], [949,341], [721,353], [717,329],
  ],
  windowFocus: { x:854, y:301 },
  overhead: { width:1500, height:614 },
}
const {width,height,hubs} = profileGeometry
let serial = 0

// Follow the inner edge of the bodywork. The original WebP contains isolated
// low-alpha pixels outside the roof, including rectangular compression residue.
const outline = `M37 469 Q42 450 99 426 Q243 366 466 340 L517 346
  C605 298 731 212 787 195 C911 147 1275 151 1458 185 L1573 209 Q1583 215 1556 224
  Q1560 239 1570 247 L1660 321 Q1719 364 1710 402 Q1711 460 1734 484
  Q1758 506 1744 598 Q1757 629 1721 656 L1634 682 L1613 679
  C1578 805 1395 824 1345 701 L1307 699 Q959 698 522 709 L488 708
  C434 810 293 811 234 707 L198 711 Q63 695 31 665 Q28 657 41 643
  L32 616 L36 557 Q24 520 39 483 Z`

export function isDemoProfile(definition) {
  return /^A\s*200$/i.test(definition.model) && /^Progressive$/i.test(definition.version) &&
    definition.year === 2023 && definition.market === 'Argentina'
}

// Restrict paint to the sheet metal. The original unfiltered photograph remains
// visible through glass, wheels, lamps, grilles, mirror base and the wheel arches.
const exclusions = [
  'M567 377 C578 354 642 295 763 240 Q851 190 1042 187 Q1271 187 1347 221 Q1450 275 1454 344 Q1117 338 711 362 Q706 376 684 372 L681 387 Q647 392 638 383 L637 371Z',
  'M516 345 Q691 232 783 195 L798 202 Q706 241 579 327 L545 344Z',
  'M1002 662 L1286 651 L1307 651 L1307 655 L523 680 L523 676Z M1639 680 Q1708 650 1746 600 L1764 656 L1640 695Z',
  'M1456 193 Q1509 195 1580 209 L1555 224 Q1578 265 1669 332 L1621 329 Q1537 270 1456 193Z',
  'M65 479 C73 466 145 446 184 447 Q219 446 240 468 Q126 506 81 530 Q69 512 65 479Z',
  'M1607 371 Q1616 349 1668 352 Q1703 355 1713 379 Q1718 419 1683 431 Q1659 434 1606 384Z',
  'M204 708 Q185 599 245 521 C322 434 455 460 502 561 Q532 631 521 715 L520 800 L190 800Z',
  'M1308 704 Q1303 600 1349 533 C1409 455 1528 455 1592 530 Q1645 590 1640 680 L1635 795 L1308 795Z',
  'M75 589 Q76 565 100 574 Q119 582 142 637 Q151 663 114 654 Q102 652 79 611 Q73 600 75 589Z',
  'M31 479 L45 492 L47 557 L35 567Z M33 576 L43 574 L44 628 L31 628Z M1735 524 L1748 517 L1747 530 L1734 534Z',
]

export function makeProfile(overhead = false) {
  const source = overhead ? overheadSrc : profileSrc
  const {width:w,height:h} = overhead ? profileGeometry.overhead : profileGeometry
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
  const pass = n => `
    <filter id="${id}-tone-${n}" color-interpolation-filters="sRGB" x="0" y="0" width="100%" height="100%">
      <feColorMatrix type="saturate" values="0"/>
      <feComponentTransfer><feFuncR type="table"/><feFuncG type="table"/><feFuncB type="table"/></feComponentTransfer>
    </filter>`
  overlay.innerHTML = `<defs>
    <clipPath id="${id}-outline" clipPathUnits="objectBoundingBox"><path transform="scale(${1/w} ${1/h})" d="${outline}"/></clipPath>
    <clipPath id="${id}-reveal"><circle cx="${w/2}" cy="${h/2}" r="0"/></clipPath>
    ${pass(0)}${pass(1)}
    <mask id="${id}-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="${w}" height="${h}">${maskContent}</mask>
    </defs>
    <g mask="url(#${id}-mask)">
      <image href="${source}" width="${w}" height="${h}"/>
      <image href="${source}" width="${w}" height="${h}" clip-path="url(#${id}-reveal)"/>
    </g>`
  plane.append(overlay)
  if (!overhead) img.style.clipPath = overlay.style.clipPath = 'url(#' + id + '-outline)'
  const images = overlay.querySelectorAll('g image')
  const circle = overlay.querySelector('circle')
  const channels = overlay.querySelectorAll('feComponentTransfer')
  const wheels = (overhead ? [] : hubs).map(hub => {
    const rotor = document.createElement('span')
    rotor.className = 'cfg-profile-wheel'
    const face = 115
    const d = face * 2
    Object.assign(rotor.style, {
      width:d/width*100+'%', left:(hub.x-face)/width*100+'%', top:(hub.y-face)/height*100+'%',
      backgroundImage:'url("'+profileSrc+'")',backgroundSize:width/d*100+'% auto',
      backgroundPosition:(hub.x-face)/(width-d)*100+'% '+(hub.y-face)/(height-d)*100+'%',
    })
    plane.append(rotor)
    return {rotor, radius:hub.radius}
  })
  let color, reveal
  function finish(n, swatch) {
    const image = images[n]
    if (!/^#[a-f0-9]{6}$/i.test(swatch || '') || swatch.toLowerCase() === '#f2f3ef') {
      image.removeAttribute('filter')
      return
    }
    for (const [i, start] of [1,3,5].entries()) {
      const tone = parseInt(swatch.slice(start,start+2),16)/255
      // Keep the specular end of the luminance curve bright, even on black.
      const values = [0,tone*.22,tone*.5,tone*.85,tone*1.08+.055,1]
      channels[n].children[i].setAttribute('tableValues',values.map(v => Math.min(1,v).toFixed(3)).join(' '))
    }
    image.setAttribute('filter','url(#' + id + '-tone-' + n + ')')
  }
  function setPaint(swatch, immediate) {
    if (color === swatch) return
    reveal?.kill()
    const previous = color
    color = swatch
    if (immediate || !previous) {
      finish(0,color)
      circle.setAttribute('r','0')
      return
    }
    finish(0,previous)
    finish(1,color)
    reveal = gsap.fromTo(circle,{attr:{r:0}},{attr:{r:Math.ceil(Math.hypot(w,h)/2)},duration:.68,ease:'power2.inOut'})
  }
  return { plane, img, wheels, setPaint, settle:() => reveal?.progress(1).kill() }
}

export function profileCamera(viewport, plane, kind) {
  const w = viewport.clientWidth, h = viewport.clientHeight
  const shell = viewport.closest('.cfg-shell')
  const header = shell.querySelector('.cfg-top')
  const controls = shell.querySelector(kind === 'summary' ? '.cfg-summary' : '.cfg-dock')
  const top = header.offsetTop + header.offsetHeight
  const available = Math.max(120, controls.offsetTop - top)
  const wheel = kind === 'wheels', lamp = kind === 'lighting'
  const point = wheel ? hubs[0] : lamp ? profileGeometry.headlight : {x:width/2,y:kind === 'summary' ? height/2 : 470}
  const target = wheel ? Math.min(w*.68,available*.73,535) : Math.min(w*.44,available*.33,318)
  const center = top + available * (lamp ? .39 : .5)
  if (!wheel && !lamp) {
    // Also fit tiny landscape phones and the two-row mobile recap. Keep the
    // original frame ratio and account for transparent space around the tires.
    plane.style.maxWidth = available * (kind === 'summary' ? 2.04 : 2.48) + 'px'
  }
  const scale = wheel || lamp ? target / (wheel ? hubs[0].radius*2 : 180) * width/plane.offsetWidth : 1
  return {
    transformOrigin:'50% 50%',scale,
    x:(.5-point.x/width)*plane.offsetWidth*scale - (lamp ? w*.12 : 0),
    y:(.5-point.y/height)*plane.offsetHeight*scale + center - h/2,
  }
}
