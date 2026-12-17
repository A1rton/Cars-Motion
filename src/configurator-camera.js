import gsap from 'gsap'

const compactCabin = window.matchMedia(
  '(orientation: portrait), (max-width: 960px) and (max-height: 500px)'
)

export function cabinCamera(viewport, img, {x,y,scale,tabletX}) {
  const w = viewport.clientWidth, h = viewport.clientHeight
  const factor = Math.max(w/img.naturalWidth, h/img.naturalHeight)
  const width = img.naturalWidth*factor, height = img.naturalHeight*factor
  Object.assign(img.style,{width:width+'px',height:height+'px'})
  // A landscape photo cannot fill a portrait screen and preserve both sides.
  if (compactCabin.matches) {
    const shell = viewport.closest('.cfg-shell')
    const header = shell.querySelector('.cfg-top')
    const identity = shell.querySelector('.cfg-identity')
    const controls = shell.querySelector('.cfg-dock')
    const gap = 12
    const top = Math.max(header.offsetTop + header.offsetHeight, identity.offsetTop + identity.offsetHeight) + gap
    const available = Math.max(1, controls.offsetTop - gap - top)
    const fit = Math.min(w / width, available / height)
    return {
      transformOrigin:'0 0',
      scale:fit,
      x:(w - width * fit) / 2,
      y:top + (available - height * fit) / 2,
    }
  }

  // A 4:3 screen needs a different center to keep both seats or the wheel
  // and center console in view. Fit the viewport without extra magnification.
  const narrowLandscape = w / h <= 1.5
  const center = narrowLandscape ? tabletX ?? x : x
  const zoom = narrowLandscape ? 1 : scale
  const offset = (n,length,size) => gsap.utils.clamp(size-length,0,size/2-n*length)
  return {transformOrigin:'0 0',scale:zoom,x:offset(center/100,width*zoom,w),y:offset(y/100,height*zoom,h)}
}

// Paint and cabin changes expand at the same speed, from center to corner.
export const revealTiming = { duration: .68, ease: 'power2.inOut' }

export function revealScene(previous, next) {
  // The car layer can be translated and scaled for headlights or wheels.
  // Clip its stationary studio background, keeping both shots at their final size.
  const frame = document.createElement('div')
  frame.className = 'cfg-reveal'
  next.replaceWith(frame)
  frame.append(next)
  const radius = Math.ceil(Math.hypot(frame.clientWidth, frame.clientHeight) / 2)
  return gsap.fromTo(frame, { clipPath: 'circle(0px at 50% 50%)' }, {
    clipPath: `circle(${radius}px at 50% 50%)`,
    ...revealTiming,
    onComplete() {
      previous.remove()
      frame.replaceWith(next)
    },
  })
}

// Reveal a stationary studio from the right while the car brakes independently.
export function slideIntoSummary(previous, next, summary, car, side) {
  const frame = document.createElement('div')
  frame.className = 'cfg-summary-slide'
  next.replaceWith(frame)
  frame.append(next)

  const timeline = gsap.timeline({onComplete() {
    previous.remove()
    frame.replaceWith(next)
    gsap.set(summary, {clearProps:'transform,opacity,visibility,clipPath'})
    if (car) gsap.set(car, {clearProps:'transform'})
  }})
  timeline.fromTo([frame,summary], {clipPath:'inset(0% 0% 0% 100%)'}, {
    clipPath:'inset(0% 0% 0% 0%)', duration:1.04, ease:'power3.inOut',
  }, 0)
  timeline.to(previous, {xPercent:-7, duration:1.04, ease:'power3.inOut'}, 0)
  if (car) {
    const distance = ((frame.clientWidth + car.offsetWidth) / 2 + 16) * (side?.direction === 'right' ? -1 : 1)
    const scale = car.offsetWidth / (side?.width || 1)
    if (side && (!side.wheels.length || side.rotation === false)) {
      timeline.fromTo(car,{scale:.88},{scale:1,duration:1.24,ease:'power3.out'},.22)
    } else timeline.fromTo(car, {x:distance}, {x:0, duration:1.36, ease:'power2.out',onUpdate() {
      if (!side || !scale) return
      const x = Number(gsap.getProperty(car, 'x'))
      for (const wheel of side.wheels) {
        const angle = x / (wheel.radius * scale) * 180 / Math.PI
        if (wheel.setRotation) wheel.setRotation(angle)
        else gsap.set(wheel.rotor,{rotation:angle})
      }
    }}, .18)
  }
  timeline.fromTo(summary, {x:22,autoAlpha:0}, {
    x:0, autoAlpha:1, duration:.52, ease:'power2.out',
  }, .62)
  return timeline
}

// Move the frame so the camera framing of the incoming asset survives the pan.
export function traverse(previous, next, direction) {
  const frame = document.createElement('div')
  frame.className = 'cfg-reveal'
  next.replaceWith(frame)
  frame.append(next)
  const duration = .87
  const ease = 'power3.inOut'
  return gsap.timeline({defaults:{ease,duration},onComplete:() => {
    previous.remove()
    frame.replaceWith(next)
  }})
    .to(previous,{xPercent:-16*direction,scale:1.34},0)
    .fromTo(frame,{clipPath:direction>0?'inset(0 0 0 100%)':'inset(0 100% 0 0)',scale:1.12,xPercent:13*direction},
      {scale:1,xPercent:0,clipPath:'inset(0% 0% 0% 0%)'},0)
}
