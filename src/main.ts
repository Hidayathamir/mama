import './style.css'
import { Engine } from '@babylonjs/core/Engines/engine'
import { spawn } from './config/balance.ts'
import { texts } from './config/texts.ts'
import { move, nearby } from './core/map.ts'
import { joystick } from './input.ts'
import { village } from './world.ts'

const aside = document.querySelector('aside')!
aside.textContent = texts.rotate

function start() {
  const engine = new Engine(document.querySelector('canvas')!, true)
  const render = village(engine)
  const stick = joystick()
  const button = document.querySelector('button')!
  const message = document.querySelector('output')!
  const stats = document.querySelector('small')!
  const profile = new URLSearchParams(location.search).has('fps')
  let position = spawn
  let clearMessage = 0
  function interact() {
    const site = nearby(position)
    if (!site) return
    message.textContent = texts[site.id][1]
    clearTimeout(clearMessage)
    clearMessage = window.setTimeout(()=>message.textContent='',1800)
  }
  // Chrome can omit click for a second finger while the stick is held.
  button.onpointerup = event => {
    if (document.elementFromPoint(event.clientX,event.clientY)===button) interact()
  }
  button.onclick = event => {
    if (event.detail===0) interact()
  }
  let last = 0
  let sample = 0
  let frames = 0
  function reset() {
    stick.reset()
    last = sample = frames = 0
  }
  window.addEventListener('blur',reset)
  window.addEventListener('pagehide',reset)
  document.addEventListener('visibilitychange',reset)
  window.addEventListener('resize',()=>{
    reset()
    engine.resize()
  })
  engine.runRenderLoop(()=>{
    if (document.hidden || innerHeight>=innerWidth) return
    const now = performance.now()
    const previous = position
    position = move(position,stick.axis,last ? (now-last)/1000 : 0)
    last = now
    const site = nearby(position)
    const label = site ? texts[site.id][0] : texts.idle
    if (button.textContent!==label) {
      button.textContent=label
      button.disabled=!site
    }
    render(position,previous)
    if (profile) {
      if (!sample) sample=now
      else frames++
      const elapsed = now-sample
      if (elapsed>=2000) {
        stats.textContent=`${(frames*1000/elapsed).toFixed(1)} FPS · ${(elapsed/frames).toFixed(1)} ms`
        frames=0
        sample=now
      }
    }
  })
}
try {
  start()
} catch (error) {
  console.error(error)
  aside.className='error'
  aside.textContent=texts.error
}
