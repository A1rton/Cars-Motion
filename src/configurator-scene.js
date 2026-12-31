import gsap from 'gsap'

function localPhoto(src) {
  return src?.startsWith('media/') ? import.meta.env.BASE_URL + src : src
}

export function wheelThumbnail(option) {
  if (!option.image) return
  const img = new Image()
  img.src = localPhoto(option.image.src)
  img.alt = option.label
  img.className = 'cfg-thumbnail'
  return img
}

// Keep the last decoded photo visible until the next one is ready, even on a
// slow phone. A late decode must never undo a more recent selection.
export function createScene(view, reduced) {
  let current, pending, serial = 0, summary = false, motion
  const note = view.querySelector('p')
  function show(photo, title, review, fallback) {
    const src = localPhoto(photo?.src)
    const slide = review !== summary
    summary = review
    if (pending && pending === src) return
    const turn = ++serial
    pending = null
    motion?.progress(1).kill()
    if (current && current.getAttribute('src') === src) {
      current.alt = title
      note.textContent = ''
      if (slide && !reduced()) motion = gsap.fromTo(current,{xPercent:12,opacity:.68},
        {xPercent:0,opacity:1,duration:.74,ease:'power3.out'})
      return
    }
    current?.removeAttribute('aria-hidden')
    const fail = () => {
      if (turn !== serial) return
      pending = null
      if (fallback?.src && localPhoto(fallback.src) !== src) return show(fallback, 'Portada del vehículo', review)
      current?.remove()
      current = null
      view.classList.add('cfg-no-photo')
      note.textContent = src ? 'No se pudo cargar la fotografía.' : 'Sin imagen'
    }
    if (!src) return fail()
    pending = src
    const img = new Image()
    img.alt = title
    img.src = src
    img.decode().then(() => {
      if (turn !== serial) return
      pending = null
      note.textContent = ''
      view.classList.remove('cfg-no-photo')
      const previous = current
      current = img
      view.append(img)
      if (reduced()) { previous?.remove(); return }
      previous?.setAttribute('aria-hidden','true')
      motion = gsap.timeline({onComplete:()=>previous?.remove()})
      if (previous) motion.to(previous,{opacity:0,duration:.38,ease:'power2.inOut'},0)
      motion.fromTo(img,{opacity:0,xPercent:previous?0:12},
        {opacity:1,xPercent:0,duration:previous ? .48 : .85,ease:'power2.out'},0)
    }, fail)
  }
  return {show, destroy(){ serial++; motion?.kill() }}
}
