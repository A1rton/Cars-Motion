import gsap from 'gsap'

// Map a point in the source photograph into a cover-sized, edge-clamped view.
// The same projection drives the thumbnails and the full cabin.
export const cabinViews = {
  seats:     { x:.68, y:.45, scale:1.02 },
  fabric:    { x:.725, y:.64, scale:2.25 },
  stitching: { x:.81, y:.6, scale:2.65 },
  dashboard: { x:.43, y:.43, scale:1.01 },
  wheel:     { x:.205, y:.38, scale:1.52 },
  console:   { x:.49, y:.63, scale:1.48 },
  trim:      { x:.76, y:.345, scale:1.83 },
}

const compactCabin = window.matchMedia(
  '(max-width: 895px) and (orientation: portrait), (max-width: 960px) and (max-height: 500px)'
)

export function cabinCamera(viewport, img, focus) {
  const {x,y,scale} = cabinViews[focus]
  const w = viewport.clientWidth, h = viewport.clientHeight
  const factor = Math.max(w/img.naturalWidth, h/img.naturalHeight)
  const width = img.naturalWidth*factor, height = img.naturalHeight*factor
  // Size the uncropped plane, then move within it instead of enlarging a
  // portrait crop that has already lost the driver's seat or steering wheel.
  Object.assign(img.style,{width:width+'px',height:height+'px'})
  if (compactCabin.matches && (focus === 'seats' || focus === 'dashboard')) {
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

  const offset = (n,length,size) => gsap.utils.clamp(size-length,0,size/2-n*length)
  return {transformOrigin:'0 0',scale,x:offset(x,width*scale,w),y:offset(y,height*scale,h)}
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

// Both shots travel together. The incoming cabin occludes the trailing one
// along the same horizontal pan, without leaving a gap between photographs.
export function traverse(previous, next, direction) {
  const timeline = gsap.timeline({defaults:{ease:'power3.inOut',duration:.87},onComplete:() => {
    previous.remove()
    gsap.set(next,{clearProps:'transform,clipPath'})
  }})
  timeline.to(previous,{xPercent:-16*direction,scale:1.34},0)
    .fromTo(next,{clipPath:direction>0?'inset(0 0 0 100%)':'inset(0 100% 0 0)',scale:1.28,xPercent:13*direction},
      {scale:1,xPercent:0,clipPath:'inset(0% 0% 0% 0%)'},0)
  return timeline
}
