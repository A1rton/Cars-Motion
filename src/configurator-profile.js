import gsap from 'gsap'
import { revealTiming } from './configurator-camera.js'
import './configurator-profile.css'

// No vehicle lookup. Only locally served photos and validated geometric data.
function vector(parent, tag, attributes) {
  const node = document.createElementNS('http://www.w3.org/2000/svg',tag)
  for (const [key,value] of Object.entries(attributes)) node.setAttribute(key,String(value))
  parent.append(node)
  return node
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
  if ((profile.reference || profile.paintMask != null || !profile.wheelFace) && !overhead) {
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
  // Build the SVG ourselves. No API field is ever interpreted as markup.
  const defs = vector(overlay,'defs',{})
  function clip(name, path) {
    const clipping = vector(defs,'clipPath',{id:id + '-' + name,clipPathUnits:'objectBoundingBox'})
    vector(clipping,'path',{transform:'scale(' + 1/w + ' ' + 1/h + ')',d:path})
    return 'url(#' + id + '-' + name + ')'
  }
  if (!overhead && outline) img.style.clipPath = overlay.style.clipPath = clip('outline',outline)
  const revealClip = vector(defs,'clipPath',{id:id+'-reveal'})
  const circle = vector(revealClip,'circle',{cx:w/2,cy:h/2,r:0})
  const bounds = {x:0,y:0,width:w,height:h}
  const mask = vector(defs,'mask',{id:id+'-mask',maskUnits:'userSpaceOnUse',...bounds})
  if (overhead) {
    if (overheadMask) vector(mask,'image',{href:overheadMask,...bounds})
  } else if (profile.paintMask != null) {
    if (profile.paintMask) vector(mask,'path',{fill:'white',d:profile.paintMask})
  } else if (exclusions.length) {
    vector(mask,'rect',{fill:'white',...bounds})
    vector(mask,'path',{fill:'black',d:exclusions.join(' ')})
    if (inclusions) vector(mask,'path',{fill:'white',d:inclusions})
  }
  const group = vector(overlay,'g',{mask:'url(#'+id+'-mask)'})
  const channels = []
  const images = [0,1].map(n => {
    const filter = vector(defs,'filter',{id:id+'-tone-'+n,'color-interpolation-filters':'sRGB',x:0,y:0,width:'100%',height:'100%'})
    vector(filter,'feColorMatrix',{type:'saturate',values:0})
    const transfer = vector(filter,'feComponentTransfer',{})
    for (const channel of 'RGB') vector(transfer,'feFunc'+channel,{type:'table'})
    channels.push(transfer)
    return vector(group,'image',{href:source,...bounds,...(n ? {'clip-path':'url(#'+id+'-reveal)'} : {})})
  })
  plane.append(overlay)
  const surfaces = Object.entries(overhead ? {} : profile.exteriorDetails || {}).map(([option,detail],i) => {
    const name = id + '-surface-' + i
    vector(vector(defs,'clipPath',{id:name}),'path',{d:detail.path})
    const node = vector(overlay,'g',{'clip-path':'url(#'+name+')',opacity:0})
    vector(node,'image',{href:source,...bounds,filter:'brightness('+(detail.light || 1)+')'})
    if (detail.paint) vector(node,'path',{d:detail.path,opacity:.68}).style.mixBlendMode = 'screen'
    return {option,node}
  })
  function setDetails(choices, swatch, immediate) {
    for (const {option,node} of surfaces) {
      node.querySelector('path')?.setAttribute('fill',swatch || '#fff')
      node.style.transition = immediate ? 'none' : 'opacity .32s ease'
      node.style.opacity = choices.has(option) ? '1' : '0'
    }
  }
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
    if (!hub.ratio) return {rotor, hub, radius:hub.radius}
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
    return {rotor, hub, radius:hub.radius, setRotation}
  })
  // An optional selection from the original photo stays fixed above the rotors.
  const brakes = !overhead && profile.staticMask ? img.cloneNode() : null
  if (brakes) {
    brakes.alt = ''
    brakes.className = 'cfg-static-detail'
    brakes.style.clipPath = clip('brakes',profile.staticMask)
    plane.append(brakes)
  }
  function setWheels(finish, replacement) {
    for (const {rotor,hub} of wheels) {
      wheelFinish(rotor,replacement ? null : finish)
      const previous = rotor.firstElementChild
      if (previous?.getAttribute('src') === replacement?.src) continue
      previous?.remove()
      if (replacement) {
        // Project the centered face once, then rotate in the hub's own axes.
        const face = new Image()
        face.alt = ''
        face.src = replacement.src
        face.style.transform = 'rotate(' + (hub.tilt || 0) + 'deg) scaleX(' + (hub.ratio || 1) + ')'
        const focus = replacement.focus
        if (focus) {
          face.style.objectPosition = focus.x + '% ' + focus.y + '%'
          face.style.transform += ' scale(' + focus.scale + ') translate(' + (50-focus.x) + '%, ' + (50-focus.y) + '%)'
        }
        rotor.append(face)
      }
    }
    if (brakes) brakes.hidden = !!replacement
  }
  let color, reveal
  function finish(n, swatch) {
    const image = images[n]
    if (!/^#[a-f0-9]{6}$/i.test(swatch || '') || swatch.toLowerCase() === profile.standardPaint?.toLowerCase()) {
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
  return { plane, width, rotation:profile.rotation, direction:profile.direction, ready:img.decode(), wheels, setWheels, setPaint, setDetails, settle:() => reveal?.progress(1).kill() }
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
  const wheel = kind === 'wheels' && hubs.length, lamp = kind === 'lighting' && headlight
  const focus = kind === 'summary' ? profile.overhead?.focus : profile.focus
  const point = wheel ? hubs[0] : lamp ? headlight : focus ? {x:focus.x*width/100,y:focus.y*height/100} : {x:width/2,y:kind === 'summary' ? height/2 : profile.centerY ?? height/2}
  const target = wheel ? Math.min(w*.68,available*.73,535) : Math.min(w*.44,available*.33,318)
  const center = top + available * (lamp ? .39 : .5)
  if (!wheel && !lamp) {
    // Also fit tiny landscape phones and the two-row mobile recap. Keep the
    // original frame ratio and account for transparent space around the tires.
    const roof = kind === 'summary' && profile.geometry.overhead
    const fit = (profile.reference || !profile.wheelFace) ? Math.min(profile.fit ?? width/height, .98 * width / height) : profile.fit ?? 2.48
    plane.style.maxWidth = available * (roof ? .84*roof.width/roof.height : fit) + 'px'
  }
  const scale = wheel || lamp ? target / (wheel ? hubs[0].radius*2 : headlight.span ?? 180) * width/Math.max(1,plane.offsetWidth) : focus?.scale ?? 1
  return {
    transformOrigin:'50% 50%',scale,
    x:(.5-point.x/width)*plane.offsetWidth*scale - (lamp ? w*.12*(profile.direction === 'right' ? -1 : 1) : 0),
    y:(.5-point.y/height)*plane.offsetHeight*scale + center - h/2,
  }
}
