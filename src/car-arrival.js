// The contact patch rolls through the same eased distance as the body.
export function animateCarArrival(gsap, car, wheels, distance, duration, onComplete) {
  const rotors = wheels.map(({ rotor, radius }) => {
    gsap.set(rotor, { rotation: distance / radius * 180 / Math.PI })
    return { rotate: gsap.quickSetter(rotor, 'rotation', 'deg'), radius }
  })
  return gsap.fromTo(car, { x: distance }, {
    x: 0, duration, delay: .2, ease: 'power2.inOut', overwrite: 'auto',
    onUpdate() {
      const x = Number(gsap.getProperty(car, 'x'))
      for (const wheel of rotors) wheel.rotate(x / wheel.radius * 180 / Math.PI)
    },
    onComplete() {
      for (const wheel of rotors) wheel.rotate(0)
      onComplete?.()
    },
  })
}
