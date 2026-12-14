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

export function cabinCamera(viewport, img, focus) {
  const {x,y,scale} = cabinViews[focus]
  const w = viewport.clientWidth, h = viewport.clientHeight
  const factor = Math.max(w/img.naturalWidth, h/img.naturalHeight)
  const width = img.naturalWidth*factor, height = img.naturalHeight*factor
  // Size the uncropped plane, then move within it instead of enlarging a
  // portrait crop that has already lost the driver's seat or steering wheel.
  Object.assign(img.style,{width:width+'px',height:height+'px'})
  const offset = (n,length,size) => gsap.utils.clamp(size-length,0,size/2-n*length)
  return {transformOrigin:'0 0',scale,x:offset(x,width*scale,w),y:offset(y,height*scale,h)}
}

export function throughWindow(viewport, outside, inside, geometry, reverse) {
  const plane = outside.firstElementChild
  const w = viewport.clientWidth, h = viewport.clientHeight
  const unit = plane.offsetWidth/geometry.width
  const {windowFocus:point} = geometry
  const offsetX = plane.offsetLeft - w/2 + point.x*unit
  const offsetY = plane.offsetTop - h/2 + point.y*unit
  const start = {
    x:Number(gsap.getProperty(outside,'x')),y:Number(gsap.getProperty(outside,'y')),
    scale:Number(gsap.getProperty(outside,'scale')),
  }
  const atWindow = Math.min(5.5, Math.max(2.8, w/(unit*410)))
  const approach = { x:-offsetX*atWindow, y:-offsetY*atWindow, scale:atWindow }
  const state = { progress:reverse ? 1 : 0 }
  const position = gsap.utils.interpolate(start,approach)
  const move = gsap.quickSetter(outside,'css')
  const depth = gsap.quickSetter(inside,'css')
  const extent = Math.max(w/85,h/36)/(unit*atWindow)
  const frame = () => {
    const t = state.progress
    const shot = position(gsap.parseEase('power2.inOut')(Math.min(1,t/.94)))
    move(shot)
    const centerX = w/2 + shot.x + offsetX*shot.scale
    const centerY = h/2 + shot.y + offsetY*shot.scale
    const cross = gsap.utils.clamp(0,1,(t-.57)/.43)
    const size = unit*shot.scale*(1+cross**3*extent)
    // The cabin is visible only through the painted A/B pillars until we
    // cross the plane of the glass. Its slower scale creates depth.
    const shape = geometry.window.map(([x,y]) =>
      (centerX+(x-point.x)*size)+'px '+(centerY+(y-point.y)*size)+'px').join(',')
    inside.style.clipPath = 'polygon('+shape+')'
    inside.style.filter = 'brightness('+(.38+.62*t)+')'
    depth({scale:1.19-.19*t,x:w*.038*(1-t),rotationY: -8*(1-t),transformPerspective:1150})
  }
  inside.style.zIndex = '1'
  const end = () => {
    gsap.set(inside,{clearProps:'transform,clipPath,filter,zIndex'})
    if (reverse) gsap.set(outside,start)
    const outgoing = reverse ? inside : outside
    outgoing.remove()
  }
  frame()
  return gsap.to(state,{progress:reverse ? 0 : 1,duration:1.42,ease:'none',onUpdate:frame,onComplete:end})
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
