import './tutorial.css'
import { clock, hours, reach, sites } from './config/balance.ts'
import { texts } from './config/texts.ts'
import { guide, guideDays, places, type Step } from './core/guide.ts'
import type { Point } from './core/map.ts'
import type { Session } from './core/session.ts'
import { formatTime } from './summary.ts'
import { screen } from './world.ts'

const key = 'mama-guide'
// Private browsing may refuse storage. The tutorial must never stop the game.
function stored() {
  try { return localStorage.getItem(key) } catch { return null }
}
function store(value:string|null) {
  try {
    if (value) localStorage.setItem(key,value)
    else localStorage.removeItem(key)
  } catch { /* Keep the choice for this visit. */ }
}
// The next new game shows the welcome pages again.
export const forgetTutorial = ()=>store(null)

export function tutorial(session:Session, refresh:()=>void) {
  let on = stored()!=='off'
  const hint = document.querySelector<HTMLElement>('#guide')!
  const arrow = document.querySelector<HTMLElement>('#arrow')!
  const toggle = document.querySelector<HTMLButtonElement>('#hints')!
  const welcome = document.querySelector<HTMLElement>('#welcome')!
  let step:Step|null = null
  let placed = ''
  // This runs on every frame, so touch the page only when something changes.
  function mark(name:'step'|'near', value:string) {
    if (document.body.dataset[name]!==value) document.body.dataset[name] = value
  }

  function set(value:boolean) {
    on = value
    store(on ? 'on' : 'off')
    refresh()
  }
  toggle.onclick = ()=>set(!on)

  function open() {
    const pages = texts.welcome(!!session.story,formatTime(clock.startMinute),formatTime(hours.open),formatTime(hours.close))
    const next = document.querySelector<HTMLButtonElement>('#welcome-next')!
    const skip = document.querySelector<HTMLButtonElement>('#welcome-skip')!
    let page = 0
    const draw = ()=>{
      const [title,...lines] = pages[page]
      document.querySelector('#welcome-title')!.textContent = title
      document.querySelector('#welcome-page')!.textContent = `${page+1}/${pages.length}`
      document.querySelector('#welcome-text')!.replaceChildren(...lines.map(text=>{
        const line = document.createElement('p')
        line.textContent = text
        return line
      }))
      next.textContent = page===pages.length-1 ? texts.startPlaying : texts.next
    }
    const close = (value:boolean)=>{
      welcome.hidden = true
      session.interrupt('welcome',false)
      set(value)
    }
    next.onclick = ()=>{
      if (++page===pages.length) close(true)
      else draw()
    }
    skip.textContent = texts.skip
    skip.onclick = ()=>close(false)
    draw()
    welcome.hidden = false
    session.interrupt('welcome',true)
  }
  if (stored()===null && session.dayNumber===1 && !session.dayFinished) open()

  return {
    get welcoming() { return !welcome.hidden },
    get step() { return step },
    update() {
      step = on && !session.manual && !session.inactive ? guide(session) : null
      hint.hidden = !step || !!session.menu
      // Announce a step once. The clock refreshes the controls every minute.
      if (step && hint.textContent!==texts.guide[step]) hint.textContent = texts.guide[step]
      mark('step',step ?? '')
      toggle.textContent = on ? texts.hintsOn : texts.hintsOff
      toggle.setAttribute('aria-pressed',String(on))
      toggle.hidden = session.dayNumber>guideDays
    },
    // Point at the next place. At the edge of the view, point the way to it.
    point(position:Point) {
      const site = step && sites.find(({id})=>id===places[step!])
      const near = !!site && Math.abs(site.x-position.x)<=reach
      mark('near',site ? near ? 'yes' : 'no' : '')
      const hidden = !site || near || !!session.menu
      if (arrow.hidden!==hidden) arrow.hidden = hidden
      if (hidden || !site) return
      const {x,y} = screen(site.x,position)
      const edge = 60
      const left = Math.max(edge,Math.min(innerWidth-edge,x))
      const turn = left===x ? 0 : x<left ? 90 : -90
      const place = `translate(${left.toFixed(1)}px,${y.toFixed(1)}px) rotate(${turn}deg)`
      if (place!==placed) arrow.style.transform = placed = place
    }
  }
}
