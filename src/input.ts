export function joystick() {
  const stick = document.querySelector<HTMLElement>('#stick')!
  const knob = document.querySelector('i')!
  const axis = {x:0,z:0}
  let owner:number|undefined
  function drag(e:PointerEvent) {
    if (owner !== e.pointerId) return
    const rect = stick.getBoundingClientRect()
    const dx = e.clientX-rect.left-rect.width/2
    const dy = e.clientY-rect.top-rect.height/2
    const range = rect.width*.28
    const length = Math.max(range,Math.hypot(dx,dy))
    axis.x = dx/length
    axis.z = -dy/length
    knob.style.transform = `translate(${axis.x*range}px,${-axis.z*range}px)`
  }
  function reset() {
    owner = undefined
    axis.x = axis.z = 0
    knob.style.transform = ''
  }
  stick.onpointerdown = e => {
    if (owner !== undefined) return
    owner = e.pointerId
    stick.setPointerCapture(owner)
    drag(e)
  }
  stick.onpointermove = drag
  stick.onpointercancel = stick.onpointerup = stick.onlostpointercapture = e => {
    if (owner === e.pointerId) reset()
  }
  return {axis,reset}
}
