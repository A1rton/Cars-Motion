import gsap from 'gsap'
import { revealTiming } from './configurator-camera.js'
import './configurator-profile.css'

// Keep calibrated paths in reviewed modules. Never inject a path or markup from an API response.
const profiles = Object.values(import.meta.glob('./configurator-profiles/*.js', {eager:true, import:'default'}))
const normalize = value => String(value ?? '').toLowerCase().replace(/[\s-]/g,'')

export function findProfile(vehicle, definition) {
  const identity = [vehicle.brand, vehicle.name, definition.version, definition.year, definition.market]
  return profiles.find(profile => profile.identity.every((field,i) => normalize(field) === normalize(identity[i])))
}

let serial = 0

// Apply a finish only to the photographed wheel faces, including their
// close-ups in the dock and recap. The tire and center lock stay untouched.
export function wheelFinish(node, finish) {
  node.classList.toggle('cfg-rim',!!finish)
  node.style.setProperty('--rim-tone',finish?.tone || 'sepia(0)')
  node.style.setProperty('--rim-light',String(finish?.brightness ?? 1))
  node.style.setProperty('--rim-lip',finish?.lip || 'transparent')
}

export function makeProfile(profile, overhead = false) {
  const {geometry, src:profileSrc, outline, exclusions = [], inclusions = ''} = profile
  const {width,height,hubs} = geometry
  const {src:overheadSrc, mask:overheadMask} = profile.overhead || {}
  const source = overhead ? overheadSrc : profileSrc
  const {width:w,height:h} = overhead ? geometry.overhead : geometry
  const plane = document.createElement('div')
  plane.className = 'cfg-carrier cfg-profile-plane' + (overhead ? ' cfg-overhead-plane' : '')
  if (profile.reference && !overhead) {
    plane.classList.add('cfg-photo')
    if (profile.shadow) plane.dataset.angle = profile.shadow
    if (profile.ground) plane.style.setProperty('--ground',profile.ground)
    hubs.forEach(({x,y,radius},i) => {
      plane.style.setProperty('--contact-'+i, x/w*100+'% '+(y+radius)/h*100+'%')
    })
  }
  plane.style.aspectRatio = w + ' / ' + h
  const img = new Image()
  img.alt = (overhead ? 'Vista cenital' : profile.angle || 'Vista lateral') + ' ilustrativa · ' + profile.label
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
      <path fill="white" d="${inclusions}"/>`
  const pass = n => `
    <filter id="${id}-tone-${n}" color-interpolation-filters="sRGB" x="0" y="0" width="100%" height="100%">
      <feColorMatrix type="saturate" values="0"/>
      <feComponentTransfer><feFuncR type="table"/><feFuncG type="table"/><feFuncB type="table"/></feComponentTransfer>
    </filter>`
  overlay.innerHTML = `<defs>
    <clipPath id="${id}-outline" clipPathUnits="objectBoundingBox"><path transform="scale(${1/w} ${1/h})" d="${outline || ''}"/></clipPath>
    <clipPath id="${id}-reveal"><circle cx="${w/2}" cy="${h/2}" r="0"/></clipPath>
    ${pass(0)}${pass(1)}
    <mask id="${id}-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="${w}" height="${h}">${maskContent}</mask>
    </defs>
    <g mask="url(#${id}-mask)">
      <image href="${source}" width="${w}" height="${h}"/>
      <image href="${source}" width="${w}" height="${h}" clip-path="url(#${id}-reveal)"/>
    </g>`
  plane.append(overlay)
  if (!overhead && outline) img.style.clipPath = overlay.style.clipPath = 'url(#' + id + '-outline)'
  const images = overlay.querySelectorAll('g image')
  const surfaces = Object.entries(overhead ? {} : profile.exteriorDetails || {}).map(([option,detail]) => {
    const clip = id + '-' + option
    overlay.insertAdjacentHTML('beforeend', `<clipPath id="${clip}"><path d="${detail.path}"/></clipPath>
      <g clip-path="url(#${clip})" opacity="0"><image href="${source}" width="${w}" height="${h}"
        filter="brightness(${detail.light || 1})"/>${detail.paint ? '<path d="'+detail.path+'" opacity=".68"/>' : ''}</g>`)
    if (detail.paint) overlay.lastElementChild.lastElementChild.style.mixBlendMode = 'screen'
    return {option, node:overlay.lastElementChild}
  })
  function setDetails(choices, swatch, immediate) {
    for (const {option,node} of surfaces) {
      node.querySelector('path')?.setAttribute('fill',swatch || '#fff')
      node.style.transition = immediate ? 'none' : 'opacity .32s ease'
      node.style.opacity = choices.has(option) ? '1' : '0'
    }
  }
  const circle = overlay.querySelector('circle')
  const channels = overlay.querySelectorAll('feComponentTransfer')
  const wheels = (overhead ? [] : hubs).map(hub => {
    const rotor = document.createElement('span')
    rotor.className = 'cfg-profile-wheel'
    const face = hub.face ?? profile.wheelFace
    const d = face * 2
    Object.assign(rotor.style, {
      width:d/width*100+'%', left:(hub.x-face)/width*100+'%', top:(hub.y-face)/height*100+'%',
      backgroundImage:'url("'+profileSrc+'")',backgroundSize:width/d*100+'% auto',
      backgroundPosition:(hub.x-face)/(width-d)*100+'% '+(hub.y-face)/(height-d)*100+'%',
    })
    plane.append(rotor)
    if (!hub.ratio) return {rotor, radius:hub.radius}
    // Conjugate the rotation by the perspective of each wheel face. The
    // unmodified pixels line up with the original photograph when stopped.
    const {ratio, tilt = 0} = hub
    const transform = angle => `rotate(${tilt}deg) scaleX(${ratio}) rotate(${angle}deg) scaleX(${1/ratio}) rotate(${-tilt}deg)`
    const setRotation = angle => { rotor.style.transform = angle ? transform(angle) : '' }
    // Clip in the very same axes as the spinning photo, including camber.
    const a = tilt * Math.PI / 180
    const points = Array.from({length:80}, (_,i) => {
      const t = i * Math.PI / 40
      const x = 50 * ratio * Math.cos(t), y = 50 * Math.sin(t)
      return (50 + x*Math.cos(a) - y*Math.sin(a))+'% '+(50 + x*Math.sin(a) + y*Math.cos(a))+'%'
    })
    rotor.style.clipPath = 'polygon(' + points.join(',') + ')'
    rotor.style.borderRadius = '0'
    return {rotor, radius:hub.radius, setRotation}
  })
  let color, reveal
  function finish(n, swatch) {
    const image = images[n]
    if (!/^#[a-f0-9]{6}$/i.test(swatch || '') || swatch.toLowerCase() === profile.standardPaint) {
      image.removeAttribute('filter')
      return
    }
    for (const [i, start] of [1,3,5].entries()) {
      const tone = parseInt(swatch.slice(start,start+2),16)/255
      // Keep the specular end of the luminance curve bright, even on black.
      const values = profile.tones
        ? profile.tones.map((v,j) => {
          const highlight = (j / (profile.tones.length - 1)) ** 3
          return v * tone * (1 - highlight) + highlight
        })
        : [0,tone*.22,tone*.5,tone*.85,tone*1.08+.055,1]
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
    reveal = gsap.fromTo(circle,{attr:{r:0}},{attr:{r:Math.ceil(Math.hypot(w,h)/2)},...revealTiming})
  }
  return { plane, width, direction:profile.direction, ready:img.decode(), wheels, setPaint, setDetails, settle:() => reveal?.progress(1).kill() }
}

export function profileCamera(viewport, plane, kind, profile) {
  const {width,height,hubs,headlight} = profile.geometry
  const w = viewport.clientWidth, h = viewport.clientHeight
  const shell = viewport.closest('.cfg-shell')
  const header = shell.querySelector('.cfg-top')
  const controls = shell.querySelector(kind === 'summary' ? '.cfg-summary' : '.cfg-dock')
  const identity = shell.querySelector('.cfg-identity')
  const top = Math.max(header.offsetTop + header.offsetHeight,
    profile.reference && !['wheels','lighting'].includes(kind) ? identity.offsetTop + identity.offsetHeight : 0)
  const available = Math.max(32, controls.offsetTop - top)
  const wheel = kind === 'wheels', lamp = kind === 'lighting'
  const point = wheel ? hubs[0] : lamp ? headlight : {x:width/2,y:kind === 'summary' ? height/2 : profile.centerY ?? height/2}
  const target = wheel ? Math.min(w*.68,available*.73,535) : Math.min(w*.44,available*.33,318)
  const center = top + available * (lamp ? .39 : .5)
  if (!wheel && !lamp) {
    // Also fit tiny landscape phones and the two-row mobile recap. Keep the
    // original frame ratio and account for transparent space around the tires.
    const roof = kind === 'summary' && profile.geometry.overhead
    const fit = profile.reference ? Math.min(profile.fit ?? width/height, .98 * width / height) : profile.fit ?? 2.48
    plane.style.maxWidth = available * (roof ? .84*roof.width/roof.height : fit) + 'px'
  }
  const scale = wheel || lamp ? target / (wheel ? hubs[0].radius*2 : headlight.span ?? 180) * width/plane.offsetWidth : 1
  return {
    transformOrigin:'50% 50%',scale,
    x:(.5-point.x/width)*plane.offsetWidth*scale - (lamp ? w*.12*(profile.direction === 'right' ? -1 : 1) : 0),
    y:(.5-point.y/height)*plane.offsetHeight*scale + center - h/2,
  }
}
