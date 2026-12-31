import './style.css'
import { loadGame, SaveConflict } from './storage.ts'
import { formatTime, showSummary } from './summary.ts'
import { healthStatus, householdReport, householdWarning, showHousehold } from './household.ts'
import { condition, restedHealth } from './core/health.ts'
import { Engine } from '@babylonjs/core/Engines/engine'
import { clock, consignment, family, hours, sales as demand, wellness, sites } from './config/balance.ts'
import { rupiah, texts } from './config/texts.ts'
import { feedback, showOrders } from './orders.ts'
import { goalTexts, showEvents } from './events.ts'
import { settle } from './core/household.ts'
import { lastDay } from './core/snapshot.ts'
import './recovery.css'
import { backupPanel, showRecovery } from './recovery.ts'
import { failure } from './core/recovery.ts'
import { suggested, usual } from './core/guide.ts'
import { forgetTutorial, tutorial } from './tutorial.ts'
import { defaultYear } from './core/look.ts'
import { nearby } from './core/map.ts'
import { visitors } from './core/visitors.ts'
import { Session, type Choice } from './core/session.ts'
import { due } from './core/cakes.ts'
import { joystick } from './input.ts'
import { fullscreenButton, rotateCover } from './fullscreen.ts'
import { feelings } from './feel.ts'
import './feel.css'
import { soundPlayer } from './sound.ts'
import { screen, village } from './world.ts'
import { conversation, familyNews, showStory } from './story.ts'
import { serviceRules, wishes } from './config/customers.ts'
import { orderRules } from './config/news.ts'
import { milestone, schoolDays } from './core/story.ts'

const aside = document.querySelector('aside')!
const mode = new URLSearchParams(location.search).get('scenario')
const storyMode = mode==='story'
// The story begins with Nenek, then can move to Mama's own stall.
const cakeBusiness = mode==='cakes' || storyMode
rotateCover(aside)

function newSession() {
  return new Session(import.meta.env.MODE==='e2e' ? 3 : Math.floor(Math.random()*2**32),cakeBusiness,storyMode)
}

function start(storage:Awaited<ReturnType<typeof loadGame>>) {
  const engine = new Engine(document.querySelector('canvas')!, true)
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
  const render = village(engine,()=>({
    nenek:!!session.batch, open:session.batch ? session.minute>=hours.open && session.minute<hours.close : session.stall.open,
    items:session.events.items, minute:session.minute, visitors:visitors(session),
    sold:(session.batch?.sold ?? session.stall.sold)+session.service.right, food:session.stock.portions,
    year:session.story ? Math.ceil(session.dayNumber/schoolDays) : defaultYear
  }))
  const scenario = document.querySelector<HTMLButtonElement>('#scenario')!
  scenario.textContent = cakeBusiness ? texts.stallMode : texts.cakeMode
  const storyButton = document.querySelector<HTMLButtonElement>('#story-mode')!
  storyButton.textContent = texts.storyMode
  async function change(search:string) {
    if (!session.manual || session.inactive || conflict) return
    scenario.disabled = storyButton.disabled = true
    if (await save()) location.search = search
    else scenario.disabled = storyButton.disabled = false
  }
  scenario.onclick = ()=>void change(cakeBusiness ? '' : '?scenario=cakes')
  storyButton.onclick = ()=>void change('?scenario=story')
  const saveButton = document.querySelector<HTMLButtonElement>('#save')!
  const saveDay = document.querySelector<HTMLButtonElement>('#saveDay')!
  const retry = document.querySelector<HTMLButtonElement>('#retry')!
  const pausedMenu = document.querySelector<HTMLElement>('#paused')!
  document.querySelector('#paused-title')!.textContent = texts.pause
  const newGame = document.querySelector<HTMLButtonElement>('#new-game')!
  newGame.textContent = texts.newGame
  newGame.onclick = ()=>{
    if (!confirm(texts.confirmRestart)) return
    forgetTutorial()
    void save(true)
  }
  let restarting = false
  let conflict = false
  let pending = 0
  function status(label:string, failed=false) {
    // A failed save is the only save news a player must see while playing.
    if (failed || label===texts.saved) retry.hidden = !failed
    for (const control of [saveButton,saveDay]) {
      control.textContent = label
      control.classList.toggle('failed',failed)
    }
  }
  async function replace(next:Session) {
    if (conflict || restarting || !(session.manual || session.dayFinished)) throw new Error('Busy')
    restarting = true
    try {
      await storage.save(next)
      location.reload()
    } catch (error) {
      restarting = false
      throw error
    }
  }
  const updateBackup = backupPanel(session,replace)
  async function save(restart=false) {
    if (conflict || restarting) return
    restarting = restart
    const id = ++pending
    status(texts.saving)
    try {
      await storage.save(restart ? newSession() : session)
      if (restart) return location.reload()
      if (id===pending) status(texts.saved)
      return true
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
  retry.textContent = texts.saveFailed
  retry.onclick = saveButton.onclick = saveDay.onclick = ()=>void save()
  const morning = ()=>session.special
    ? texts.bigDay(milestone(session.dayNumber).name,family.special.minutes/60)
    : texts.morning(formatTime(family.from),formatTime(family.until))
  const rush = texts.rush(formatTime(hours.open),formatTime(hours.close),formatTime(demand.peakStart),formatTime(demand.peakEnd))
  cancel.textContent = texts.cancel
  inspect.textContent = texts.inspect(clock.inspectMinutes)
  const message = document.querySelector('output')!
  const stats = document.querySelector('small')!
  const profile = new URLSearchParams(location.search).has('fps')
  let clearMessage = 0
  function notify(text:string, duration=1800) {
    message.textContent = text
    clearTimeout(clearMessage)
    clearMessage = window.setTimeout(()=>message.textContent='',duration)
  }
  const amountKey = 'mama-amounts'
  let amounts:Partial<Record<string,number>> = {}
  try {
    const stored = JSON.parse(localStorage.getItem(amountKey) ?? '{}')
    for (const id of ['market','home']) if (Number.isSafeInteger(stored[id]) && stored[id]>0) amounts[id] = stored[id]
  } catch { /* Start from one. */ }
  const waitButton = document.querySelector<HTMLButtonElement>('#wait')!
  waitButton.onclick = ()=>{
    const reason = session.waiting
    const count = ()=>session.batch ? session.batch.sold : session.stall.sold+(session.stall.tray?.sold ?? 0)
    const before = count()
    const child = session.childAvailable
    const stage = condition(session.wellness.health)
    if (conflict || !session.wait()) return
    resumeDay()
    childAvailable = child
    const parts = [formatTime(session.minute)]
    if (reason==='sales') parts.push(`Terjual ${count()-before}`)
    if (reason==='sales' && session.minute>=hours.close) parts.push(texts.gone)
    if (session.wellness.energy<=wellness.low && !tutor.step) parts.push(texts.low)
    if (condition(session.wellness.health)!==stage) parts.push(healthStatus[condition(session.wellness.health)])
    notify(parts.join(' · '),3500)
  }
  const soundButton = document.querySelector<HTMLButtonElement>('#sound')!
  const updateSound = soundPlayer(soundButton,session)
  const updateFeelings = feelings(session,id=>screen(sites.find(site=>site.id===id)!.x,session.position))
  fullscreenButton(document.querySelector<HTMLButtonElement>('#fullscreen')!,document.querySelector<HTMLButtonElement>('#leave-fullscreen')!)
  const tutor = tutorial(session,()=>updateControls())
  const requestBox = document.querySelector<HTMLElement>('#request')!
  let shownRequest = ''
  function updateRequest() {
    const asked = session.menu || session.inactive ? null : session.request
    requestBox.hidden = !asked
    const key = asked ? `${session.dayNumber}-${session.service.asked}` : ''
    if (asked) requestBox.querySelector<HTMLElement>('b')!.style.width = `${session.patience*100}%`
    if (key===shownRequest) return
    shownRequest = key
    if (!asked) return
    const {name,line,options,right,product} = asked
    // The first correct answer shows that the player understands it.
    const help = session.service.known.length ? '' : ` ${texts.requestHelp}`
    document.querySelector('#request-line')!.textContent = `${name}: “${line}”${help}`
    document.querySelector('#request-options')!.replaceChildren(...options.map(choice=>{
      const {icon,label} = wishes[product][choice]
      const option = document.createElement('button')
      option.textContent = `${icon} ${label}`
      option.dataset.wish = String(choice)
      option.onclick = ()=>{
        const good = session.serve(choice)
        if (good===null) return
        notify(good ? texts.requestRight(serviceRules.tip) : texts.requestWrong(name,wishes[product][right].label),3000)
        updateControls()
        void save()
      }
      return option
    }))
  }
  function updateControls() {
    tutor.update()
    updateRequest()
    pausedMenu.hidden = !session.manual || !!session.menu || session.dayFinished
    waitButton.hidden = !session.waiting
    if (session.waiting) waitButton.textContent = session.request ? texts.letGo : texts.waitFor[session.waiting]
    storyButton.hidden = storyMode
    updateBackup(!!failure(session.risk))
    updateSound()
    updateFeelings()
    day.textContent = texts.day(session.dayNumber)
    const site = nearby(session.position)
    const label = session.batch && site?.id==='stall' ? texts.nenek[0] : site ? texts[site.id][0] : texts.idle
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
    if (session.batch) {
      const batch = session.batch
      sales.hidden = !!session.menu || session.dayFinished || batch.settled || (!batch.delivered && !due(batch))
      sales.textContent = texts.cakeStatus(batch.sold,batch.delivered,due(batch))
    } else if (!sales.hidden) {
      sales.textContent = site?.id!=='stall' ? texts.away :
        session.stock.portions ? texts.serving(session.stock.portions) : texts.empty
      const left = session.stall.available(session.dayNumber)
      if (site?.id==='stall' && left && session.minute<consignment.until)
        sales.textContent = `${texts.serving(session.stock.portions)} · Titipan ${left}`
    }
    orders.inert = session.inactive
    inspect.disabled = cancel.disabled = session.inactive
    document.querySelector<HTMLElement>('#stick')!.inert = session.paused
  }
  function displaySummary() {
    const summary = session.summary
    if (!summary) return
    showSummary(summary,householdReport(session),()=>{
      if (conflict || restarting || !session.continueDay(summary.day)) return
      resumeDay()
    },()=>{
      if (confirm(texts.confirmRestart)) void save(true)
    },conversation(session).replies)
    showRecovery(session.risk,session.mornings,day=>replace(session.rollback(day)),storyMode ? schoolDays : 0)
    showStory(session,()=>{
      if (session.dayFinished) {
        updateControls()
        void save()
        displaySummary()
        return
      }
      // A routine can stop during a day when it needs a decision.
      const report = session.story!.summary
      session.story!.summary = ''
      resumeDay()
      notify(report,6000)
    },()=>conflict || restarting || session.inactive)
    if (session.dayNumber===lastDay && !failure(session.risk)) {
      document.querySelector<HTMLButtonElement>('#continue')!.hidden = true
      document.querySelector('#tomorrow')!.textContent = 'Batas hari tercapai. Mulai permainan baru.'
    }
    // While the story goes on, starting again stays in the pause menu.
    document.querySelector<HTMLElement>('#restart')!.hidden = !failure(session.risk) &&
      !session.story?.education.ending && session.dayNumber!==lastDay
  }
  function resumeDay() {
    document.querySelector<HTMLElement>('#summary')!.hidden = true
    reset()
    sold = session.stall.sold
    revenue = session.stall.revenue
    earned = session.dailyCommission
    cakeSold = session.batch?.sold ?? 0
    previousEnergy = session.wellness.energy
    previousHealth = session.wellness.health
    childAvailable = session.childAvailable
    time.textContent = formatTime(session.minute)
    displayed = session.minute
    updateControls()
    if (session.orderToday) notify(texts.orderNotice(session.orderToday),6000)
    void save()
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
    const reminder = session.reply ? '' : session.minute>=family.until ? texts.missed : morning()
    document.querySelector('#schedule')!.textContent = [reminder,session.orderToday ? texts.orderNotice(session.orderToday) : site.id==='home' && reminder ? '' : rush].filter(Boolean).join(' ')
    reset()
    message.textContent = ''
    const info = session.batch && site.id==='stall' ? texts.nenek : texts[site.id]
    document.querySelector('#site')!.textContent = info[0]
    description.textContent = info[1]
    const {energy:before,health} = session.wellness
    const warning = condition(health)!=='healthy' ? '' : health<=wellness.healthWarning ? texts.warning : before<=wellness.low ? texts.low : ''
    const relation = `${texts.bond}: ${texts.levels[session.relationship]}`
    const status = document.querySelector<HTMLElement>('#health')!
    const wellbeing = `${texts.health(health)} · ${healthStatus[condition(health)]} · ${relation}`
    const risk = householdWarning(session)
    status.textContent = [wellbeing,warning,risk].filter(Boolean).join(' ')
    // Good news needs no line of its own while Mama decides what to do.
    status.classList.toggle('calm',condition(health)==='healthy' && !warning && !risk && session.relationship!=='distant')
    if (site.id==='home' && session.reply) description.textContent = conversation(session).answers[session.reply]
    const choose = (action:Choice) => {
      const cashBefore = session.stock.cash
      const result = session.choose(menu,action)
      if (result==='done' && typeof action==='object' && 'quantity' in action) {
        amounts[site.id] = action.quantity
        try { localStorage.setItem(amountKey,JSON.stringify(amounts)) } catch { /* Keep it for this visit. */ }
      }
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
          notify(conversation(session).answers[action.reply])
        else if (typeof action==='object' && action.task==='rest')
          notify(texts.rested(session.wellness.energy-before,session.wellness.health-health))
        else if (typeof action==='object' && action.task==='improve')
          notify(`${goalTexts[action.item].name} · ${goalTexts[action.item].use}`,3500)
        else if (typeof action==='object') notify(feedback(action,!!session.batch))
        else if (action==='deliver') notify(texts.delivered)
        else if (action==='collect') notify(texts.paid(session.stock.cash-cashBefore))
        else if (action==='inspect') notify(texts.done(clock.inspectMinutes))
        else if (action==='close') notify(texts.closed)
        else if (action==='order') {
          // These are no walk-in customers, so no sale message follows.
          sold = session.stall.sold
          revenue = session.stall.revenue
          notify(texts.orderGiven,3500)
        }
      }
    }
    showOrders(site.id,session.stock,session.stall,session.batch,choose,session.canAccept,session.events,suggested(session,tutor.step) || usual(session,site.id,amounts[site.id] ?? 1),before)
    if (session.household.rentClosure) {
      description.textContent = 'Warung tutup hari ini karena sewa kemarin tidak dibayar.'
      const open = document.querySelector<HTMLButtonElement>('#open')
      if (open) open.disabled = true
    }
    if (site.id==='stall' && !session.batch && !session.trusted)
      description.textContent += ' Penitip belum percaya. Bangun reputasi dulu.'
    if (site.id==='stall' && session.orderToday) {
      const give = document.createElement('button')
      give.id = 'give-order'
      give.textContent = texts.orderGive(session.orderToday,session.orderToday*orderRules.price)
      give.onclick = ()=>choose('order')
      document.querySelector('#orders')!.prepend(give)
    }
    const plans = showEvents(session.events,session.dayNumber,site.id,session.stock.cash,()=>choose('upgrade'),
      session.offered,item=>choose({task:'improve',item}))
    sleep.onclick = () => {
      panel.classList.add('confirming')
      description.textContent = settle(session).missedRent
        ? `Sewa belum dibayar. Warung tutup besok jika Mama tidur sekarang. ${texts.bedtime}`
        : texts.bedtime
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
      const talkTexts = conversation(session)
      description.textContent = talkTexts.question
      dialogue.replaceChildren()
      dialogue.hidden = false
      const care = session.attention('together')
      const details = {
        together:`${texts.duration(care.minutes)} · ${texts.energyCost(care.energy)}`,
        prepare:texts.straight,
        explain:`${texts.duration(family.explain.minutes)} · ${texts.rested(
          Math.min(wellness.max-before,wellness.energyPerHour*family.explain.minutes/60),
          restedHealth(health,health+wellness.healthPerHour*family.explain.minutes/60)-health)}`
      }
      for (const reply of ['together','prepare','explain'] as const) {
        const option = document.createElement('button')
        option.id = `reply-${reply}`
        option.textContent = `${talkTexts.replies[reply]}\n${details[reply]}`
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
      // One fold open at a time keeps the menu short.
      const folds = document.createElement('div')
      folds.id = 'folds'
      folds.append(plans!,showHousehold(session,choose),familyNews(session,wellbeing))
      for (const fold of folds.querySelectorAll('details')) {
        fold.name = 'home'
        // On a short screen the content would open below the edge.
        fold.querySelector('summary')!.onclick = ()=>requestAnimationFrame(()=>{
          if (fold.open) fold.scrollIntoView({block:'start'})
        })
      }
      rest.append(folds)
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
  let cakeSold = session.batch?.sold ?? 0
  let revenue = session.stall.revenue
  let earned = session.dailyCommission
  let previousEnergy = session.wellness.energy
  let previousHealth = session.wellness.health
  let previousRisk = ''
  let childAvailable = false
  time.textContent = formatTime(session.minute)
  if (session.dayFinished) displaySummary()
  else if (storage.restored) notify(texts.resumed)
  window.setInterval(()=>{
    if (!session.paused && !conflict) void save()
  },5000)
  engine.runRenderLoop(()=>{
    // Show the village behind the welcome pages.
    if (tutor.welcoming && !document.hidden) render(session.position,session.position)
    if (conflict || session.inactive || session.dayFinished) return
    const now = performance.now()
    const previous = session.position
    const wasOpen = session.stall.open
    session.tick(last ? now-last : 0,stick.axis)
    const noon = wasOpen && !session.stall.open && session.minute>=hours.close
    if (session.batch && session.batch.sold!==cakeSold) {
      cakeSold = session.batch.sold
      void save()
    }
    if (session.stall.sold !== sold || session.dailyCommission!==earned) {
      const meal = session.stall.sold!==sold ? texts.sale(session.stall.sold-sold,session.stall.revenue-revenue) : ''
      const cake = session.dailyCommission!==earned ? `Komisi +${rupiah(session.dailyCommission-earned)}` : ''
      notify([meal,cake].filter(Boolean).join(' · '))
      earned = session.dailyCommission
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
      if (noon) notify(texts.gone,3500)
      updateControls()
    }
    const healthDrop = previousHealth>wellness.healthWarning && session.wellness.health<=wellness.healthWarning
    const energyDrop = previousEnergy>wellness.low && session.wellness.energy<=wellness.low
    const risk = householdWarning(session)
    const stage = condition(session.wellness.health)
    const warning = stage!==condition(previousHealth) ? healthStatus[stage]
      : risk && risk!==previousRisk ? risk : healthDrop ? texts.warning
      // The tutorial already says when to rest. Two different orders confuse.
      : energyDrop && !tutor.step ? texts.low : ''
    previousRisk = risk
    const reminder = !childAvailable && session.childAvailable ? morning() : ''
    // The child may wake up just as a task ends. Keep the result of the task too.
    const result = reminder && !warning ? message.textContent : ''
    if (warning || reminder) notify([result,warning,reminder].filter(Boolean).join(' '),result ? 3500 : undefined)
    previousEnergy = session.wellness.energy
    previousHealth = session.wellness.health
    childAvailable = session.childAvailable
    if (nearby(previous)!==nearby(session.position)) updateControls()
    render(session.position,previous)
    tutor.point(session.position)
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
loadGame(cakeBusiness,storyMode).then(storage=>{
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
