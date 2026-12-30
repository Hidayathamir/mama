import './style.css'
import { loadGame, SaveConflict } from './storage.ts'
import { formatTime, showSummary } from './summary.ts'
import { Engine } from '@babylonjs/core/Engines/engine'
import { clock, family, sales as demand, wellness } from './config/balance.ts'
import { cost } from './core/economy.ts'
import { rupiah, texts } from './config/texts.ts'
import { feedback, showOrders } from './orders.ts'
import { nearby } from './core/map.ts'
import { Session, type Choice } from './core/session.ts'
import { joystick } from './input.ts'
import { village } from './world.ts'

const aside = document.querySelector('aside')!
aside.textContent = texts.rotate

function newSession() {
  return new Session(import.meta.env.MODE==='e2e' ? 3 : Math.floor(Math.random()*2**32))
}

function start(storage:Awaited<ReturnType<typeof loadGame>>) {
  const engine = new Engine(document.querySelector('canvas')!, true)
  const render = village(engine)
  const stick = joystick()
  const button = document.querySelector<HTMLButtonElement>('#action')!
  const pause = document.querySelector<HTMLButtonElement>('#pause')!
  const speed = document.querySelector<HTMLButtonElement>('#speed')!
  const time = document.querySelector('time')!
  const cash = document.querySelector('#cash')!
  const energy = document.querySelector<HTMLElement>('#energy')!
  const rest = document.querySelector<HTMLElement>('#rest')!
  const talk = document.querySelector<HTMLButtonElement>('#talk')!
  const sleep = document.querySelector<HTMLButtonElement>('#sleep')!
  const day = document.querySelector('#day')!
  const dialogue = document.querySelector<HTMLElement>('#dialogue')!
  talk.textContent = texts.talk
  const sales = document.querySelector<HTMLElement>('#sales')!
  const orders = document.querySelector<HTMLElement>('#orders')!
  const panel = document.querySelector('section')!
  const inspect = document.querySelector<HTMLButtonElement>('#inspect')!
  const cancel = document.querySelector<HTMLButtonElement>('#cancel')!
  const description = document.querySelector('p')!
  const session = storage.restored ?? newSession()
  const saveButton = document.querySelector<HTMLButtonElement>('#save')!
  const saveDay = document.querySelector<HTMLButtonElement>('#saveDay')!
  let restarting = false
  let conflict = false
  let pending = 0
  function status(label:string, failed=false) {
    for (const control of [saveButton,saveDay]) {
      control.textContent = label
      control.classList.toggle('failed',failed)
    }
  }
  async function save(restart=false) {
    if (conflict || restarting) return
    restarting = restart
    const id = ++pending
    status(texts.saving)
    try {
      await storage.save(restart ? newSession() : session)
      if (restart) return location.reload()
      if (id===pending) status(texts.saved)
    } catch (error) {
      if (error instanceof SaveConflict) {
        conflict = true
        session.interrupt('hidden',true)
        aside.className='error'
        aside.textContent=texts.conflict
      }
      if (id===pending) {
        restarting = false
        status(texts.saveFailed,true)
      }
    }
  }
  status(texts.save)
  saveButton.onclick = saveDay.onclick = ()=>void save()
  saveButton.hidden = false
  const morning = texts.morning(formatTime(family.from),formatTime(family.until))
  const rush = texts.rush(formatTime(demand.peakStart),formatTime(demand.peakEnd))
  cancel.textContent = texts.cancel
  inspect.textContent = texts.inspect(clock.inspectMinutes)
  const message = document.querySelector('output')!
  const stats = document.querySelector('small')!
  const profile = new URLSearchParams(location.search).has('fps')
  let clearMessage = 0
  function notify(text:string) {
    message.textContent = text
    clearTimeout(clearMessage)
    clearMessage = window.setTimeout(()=>message.textContent='',1800)
  }
  function updateControls() {
    saveButton.hidden = session.dayFinished || !!session.menu
    day.textContent = texts.day(session.dayNumber)
    const site = nearby(session.position)
    const label = site ? texts[site.id][0] : texts.idle
    if (button.textContent!==label) button.textContent=label
    button.disabled = session.paused || !site
    speed.disabled = session.paused || session.minute===clock.lastMinute
    pause.disabled = session.inactive || !!session.menu || session.dayFinished
    sleep.disabled = session.inactive
    pause.textContent = session.manual ? texts.resume : texts.pause
    speed.textContent = `${session.rate}×`
    panel.hidden = !session.menu
    cash.textContent = rupiah(session.stock.cash)
    energy.textContent = texts.energyLevel(session.wellness.energy)
    energy.classList.toggle('low',session.wellness.energy<=wellness.low)
    rest.inert = session.inactive
    dialogue.inert = session.inactive
    talk.disabled = session.inactive
    sales.hidden = !session.stall.open || !!session.menu
    if (!sales.hidden) {
      sales.textContent = site?.id!=='stall' ? texts.away :
        session.stock.portions ? texts.serving(session.stock.portions) : texts.empty
    }
    orders.inert = session.inactive
    inspect.disabled = cancel.disabled = session.inactive
    document.querySelector<HTMLElement>('#stick')!.inert = session.paused
  }
  function displaySummary() {
    const summary = session.summary
    if (!summary) return
    showSummary(summary,()=>{
      if (conflict || restarting || !session.continueDay(summary.day)) return
      document.querySelector<HTMLElement>('#summary')!.hidden = true
      reset()
      sold = revenue = 0
      previousEnergy = session.wellness.energy
      previousHealth = session.wellness.health
      childAvailable = false
      time.textContent = formatTime(session.minute)
      displayed = session.minute
      updateControls()
      void save()
    },()=>{
      if (confirm(texts.confirmRestart)) void save(true)
    })
  }
  function interact() {
    const site = nearby(session.position)
    if (!site || session.paused) return
    const opened = session.open(site.id)
    if (!opened) return
    let menu:NonNullable<Session['menu']> = opened
    panel.classList.remove('talking','confirming')
    panel.querySelector('article')!.scrollTop = 0
    sleep.hidden = site.id!=='home'
    sleep.textContent = texts.sleep
    dialogue.hidden = true
    talk.hidden = site.id!=='home' || !session.childAvailable
    const reminder = session.reply ? '' : session.minute>=family.until ? texts.missed : morning
    document.querySelector('#schedule')!.textContent = [reminder,rush].join(' ')
    reset()
    message.textContent = ''
    document.querySelector('#site')!.textContent = texts[site.id][0]
    description.textContent = texts[site.id][1]
    const {energy:before,health} = session.wellness
    const warning = health<=wellness.healthWarning ? texts.warning : before<=wellness.low ? texts.low : ''
    const relation = `${texts.bond}: ${texts.levels[session.relationship]}`
    document.querySelector('#health')!.textContent = `${texts.health(health)} · ${texts.energyLevel(before)} · ${relation} ${warning}`
    if (site.id==='home' && session.reply) description.textContent = texts.answers[session.reply]
    const choose = (action:Choice) => {
      const result = session.choose(menu,action)
      if (result!=='done' && result!=='cancelled') {
        description.textContent = texts[result]
        return
      }
      reset()
      time.textContent = formatTime(session.minute)
      updateControls()
      if (result==='done') void save()
      if (session.dayFinished) {
        displaySummary()
        return
      }
      if (result==='done') {
        if (typeof action==='object' && action.task==='reply')
          notify(texts.answers[action.reply])
        else if (typeof action==='object' && action.task==='rest')
          notify(texts.rested(session.wellness.energy-before,session.wellness.health-health))
        else if (typeof action==='object') notify(feedback(action))
        else if (action==='inspect') notify(texts.done(clock.inspectMinutes))
        else if (action==='close') notify(texts.closed)
      }
    }
    showOrders(site.id,session.stock,session.stall,choose)
    sleep.onclick = () => {
      panel.classList.add('confirming')
      description.textContent = texts.bedtime
      sleep.textContent = texts.confirmSleep
      sleep.onclick = ()=>choose('sleep')
    }
    talk.onclick = () => {
      const next = session.talk(menu)
      if (!next) return
      menu = next
      panel.classList.add('talking')
      talk.hidden = true
      document.querySelector('#site')!.textContent = texts.child
      description.textContent = texts.question
      dialogue.replaceChildren()
      dialogue.hidden = false
      const prep = cost('prepare',family.prepare.quantity)
      const details = {
        together:`${texts.duration(family.together.minutes)} · ${texts.energyCost(family.together.energy)}`,
        prepare:`${texts.prepCount(family.prepare.quantity)} · ${texts.duration(prep.minutes)} · ${texts.energyCost(prep.energy)}`,
        explain:`${texts.duration(family.explain.minutes)} · ${texts.rested(
          Math.min(wellness.max-before,wellness.energyPerHour*family.explain.minutes/60),
          Math.min(wellness.max-health,wellness.healthPerHour*family.explain.minutes/60))}`
      }
      for (const reply of ['together','prepare','explain'] as const) {
        const option = document.createElement('button')
        option.id = `reply-${reply}`
        option.textContent = `${texts.replies[reply]}\n${details[reply]}`
        option.onclick = ()=>choose({task:'reply',reply})
        dialogue.append(option)
      }
    }
    rest.replaceChildren()
    if (site.id==='home') {
      for (const minutes of wellness.restMinutes) {
        const option = document.createElement('button')
        option.id = `rest-${minutes}`
        option.textContent = texts.rest(minutes/60,Math.min(wellness.max-before,minutes/60*wellness.energyPerHour))
        option.onclick = ()=>choose({task:'rest',minutes})
        rest.append(option)
      }
    }
    cancel.onclick = () => choose('cancel')
    inspect.onclick = () => choose('inspect')
    updateControls()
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
  pause.onclick = () => {
    session.togglePause()
    reset()
    updateControls()
    void save()
  }
  speed.onclick = () => {
    session.toggleSpeed()
    updateControls()
  }
  function interrupt(reason:Parameters<Session['interrupt']>[0], active:boolean) {
    if (active && !session.inactive && !session.dayFinished) void save()
    session.interrupt(reason,active)
    reset()
    updateControls()
  }
  window.addEventListener('blur',()=>interrupt('blur',true))
  window.addEventListener('focus',()=>interrupt('blur',false))
  window.addEventListener('pagehide',()=>interrupt('pagehide',true))
  window.addEventListener('pageshow',()=>interrupt('pagehide',false))
  document.addEventListener('visibilitychange',()=>interrupt('hidden',document.hidden))
  window.addEventListener('resize',()=>{
    interrupt('portrait',innerHeight>=innerWidth)
    engine.resize()
  })
  interrupt('portrait',innerHeight>=innerWidth)
  interrupt('hidden',document.hidden)
  let displayed = -1
  let sold = session.stall.sold
  let revenue = session.stall.revenue
  let previousEnergy = session.wellness.energy
  let previousHealth = session.wellness.health
  let childAvailable = false
  time.textContent = formatTime(session.minute)
  if (session.dayFinished) displaySummary()
  else if (storage.restored) notify(texts.resumed)
  window.setInterval(()=>{
    if (!session.paused && !conflict) void save()
  },5000)
  engine.runRenderLoop(()=>{
    if (conflict || session.inactive || session.dayFinished) return
    const now = performance.now()
    const previous = session.position
    session.tick(last ? now-last : 0,stick.axis)
    if (session.stall.sold !== sold) {
      notify(texts.sale(session.stall.sold-sold,session.stall.revenue-revenue))
      sold = session.stall.sold
      revenue = session.stall.revenue
      void save()
    }
    last = now
    const minute = session.minute
    if (displayed !== minute) {
      time.textContent = formatTime(minute)
      displayed = minute
      if (minute===clock.lastMinute) notify(texts.limit)
      updateControls()
    }
    const healthDrop = previousHealth>wellness.healthWarning && session.wellness.health<=wellness.healthWarning
    const energyDrop = previousEnergy>wellness.low && session.wellness.energy<=wellness.low
    const warning = healthDrop ? texts.warning : energyDrop ? texts.low : ''
    const reminder = !childAvailable && session.childAvailable ? morning : ''
    if (warning || reminder) notify([warning,reminder].filter(Boolean).join(' '))
    previousEnergy = session.wellness.energy
    previousHealth = session.wellness.health
    childAvailable = session.childAvailable
    if (nearby(previous)!==nearby(session.position)) updateControls()
    render(session.position,previous)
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
loadGame().then(storage=>{
  try {
    start(storage)
  } catch (error) {
    console.error(error)
    aside.className='error'
    aside.textContent=texts.error
  }
},()=>{
  aside.className='error'
  aside.textContent=texts.loadFailed
})
