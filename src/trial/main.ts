import { Engine } from '@babylonjs/core/Engines/engine'
import { rupiah } from '../config/texts.ts'
import { praise } from '../config/conversations.ts'
import { sampleRate, volume } from '../config/sound.ts'
import type { Cue } from '../core/cues.ts'
import { effect, music } from '../core/synth.ts'
import { screen, village } from '../world.ts'
import { answer, choices, most, newTrial, rules, type Choice, type Happening, type Trial } from './rules.ts'
import { cookCard, endCard, intro, names, questionCard, resultCard } from './texts.ts'
import './style.css'
import '../feel.css'

// A separate three-day test. It never reads or writes the saves of the real game.
const get = <T extends HTMLElement>(selector:string)=>document.querySelector<T>(selector)!
const card = get('main'), head = get('header'), feel = get('#feel'), rain = get('#rain')
const range = get<HTMLInputElement>('#range')
const still = matchMedia('(prefers-reduced-motion: reduce)').matches
const seed = Number(new URLSearchParams(location.search).get('seed') ?? NaN)
const places = {home:0,stall:8}
const dawn = 200

let trial = newTrial(Number.isSafeInteger(seed) ? seed : Math.floor(Math.random()*2**31))
let started = false, hurry = false
const scene = {x:0,to:0,minute:dawn,until:dawn,visitors:0,sold:0,food:0,money:trial.money}

const engine = new Engine(get('canvas') as unknown as HTMLCanvasElement,true)
const render = village(engine,()=>({
  items:[],nenek:true,open:scene.minute>=360,year:1,minute:Math.floor(scene.minute),
  visitors:scene.visitors,sold:scene.sold,food:scene.food
}))
addEventListener('resize',()=>engine.resize())
let last = performance.now()
engine.runRenderLoop(()=>{
  const now = performance.now(), step = Math.min(.1,(now-last)/1000)*(hurry ? 3 : 1)
  last = now
  const before = {x:scene.x,z:0}
  const gap = scene.to-scene.x
  scene.x += Math.sign(gap)*Math.min(Math.abs(gap),step*6)
  scene.minute += Math.min(scene.until-scene.minute,step*170)
  render({x:scene.x,z:0},before)
})
const at = (place:keyof typeof places)=>screen(places[place],{x:scene.x,z:0})
const sleep = async (ms:number)=>{
  const end = performance.now()+ms
  while (performance.now()<end && !hurry) await new Promise(done=>setTimeout(done,30))
}
const arrive = async (place:keyof typeof places)=>{
  scene.to = places[place]
  while (Math.abs(scene.x-scene.to)>.05) await new Promise(done=>setTimeout(done,30))
}
// A tap while something plays makes it pass quickly.
addEventListener('pointerdown',()=>{ if (card.hidden) hurry = true })

let sound:AudioContext|null = null
const muted = ()=>{ try { return localStorage.getItem('mama-muted')==='1' } catch { return false } }
function play(samples:Float32Array<ArrayBuffer>, gain:number, loop=false) {
  if (!sound) return
  const buffer = sound.createBuffer(1,samples.length,sampleRate)
  buffer.copyToChannel(samples,0)
  const source = sound.createBufferSource(), out = sound.createGain()
  source.buffer = buffer
  source.loop = loop
  out.gain.value = gain
  source.connect(out).connect(sound.destination)
  source.start()
}
const cue = (name:Cue)=>play(effect(name),volume.cue)
document.addEventListener('visibilitychange',()=>void (document.hidden ? sound?.suspend() : sound?.resume()))

function show(kind:string, {x,y}:{x:number,y:number}, text='') {
  if (still && !text) return
  const part = document.createElement('span')
  part.className = kind
  part.textContent = text
  part.style.left = `${x}px`
  part.style.top = `${y}px`
  if (kind.includes('fly')) {
    const box = get('#money').getBoundingClientRect()
    part.style.setProperty('--x',`${box.x+box.width/2-x}px`)
    part.style.setProperty('--y',`${box.y+box.height/2-y}px`)
  }
  feel.append(part)
  setTimeout(()=>part.remove(),1500)
}
function status() {
  get('#day').textContent = names[trial.day-1]
  get('#money').textContent = rupiah(scene.money)
  get('#target').textContent = `/ ${rupiah(rules.goal)} 👟`
  get('#bar i').style.width = `${Math.min(100,scene.money/rules.goal*100)}%`
  get('#stock').textContent = scene.food ? `Kue ${scene.food}` : ''
}

async function perform(event:Happening) {
  switch (event.kind) {
    case 'cook':
      scene.money -= event.amount*rules.cost
      scene.food = event.amount
      scene.until = 365
      status()
      if (event.amount) cue('cook')
      for (let i=0;i<6;i++) { show('steam',{x:at('home').x-60+(i%3)*24,y:at('home').y-26}); await sleep(170) }
      await sleep(500)
      return
    case 'rain': rain.hidden = false; return sleep(1100)
    case 'care': case 'study':
      await arrive('home')
      cue('child')
      for (let i=0;i<3;i++) { show('heart',{x:at('home').x-50+i*18,y:at('home').y-12},'♥'); await sleep(220) }
      return sleep(500)
    case 'prepare':
      await arrive('home')
      cue('buy')
      return sleep(700)
    case 'home': scene.food = 0; status(); await arrive('home'); cue('child'); return sleep(500)
    case 'clears':
      scene.until = Math.max(scene.until,640)
      if (event.yes) rain.hidden = true
      return sleep(event.yes ? 900 : 1500)
    case 'sell': {
      await arrive('stall')
      const spot = at('stall')
      scene.until = Math.max(scene.until,scene.minute)+60
      for (let i=0;i<event.sold;i++) {
        scene.visitors = Math.min(3,event.sold-i)
        await sleep(430)
        scene.sold++
        scene.food--
        scene.money += event.price
        cue('sale')
        show('coin fly',{x:spot.x+(i%3-1)*18,y:spot.y})
        if (i%2===0) show('praise',{x:spot.x+[-78,74][i/2%2],y:spot.y-34},praise[i/2%praise.length])
        status()
      }
      // People who leave without a cake must be seen, not only read about.
      for (let i=0;i<Math.min(3,event.missed);i++) {
        scene.visitors = 1
        show('loss',{x:spot.x+[-70,72,0][i],y:spot.y-[30,44,66][i]},'Yah, habis…')
        await sleep(420)
      }
      scene.visitors = 0
      return sleep(500)
    }
  }
}

function fill(title:string, lines:string[]) {
  get('h1').textContent = title
  get('#lines').replaceChildren(...lines.map(text=>{
    const line = document.createElement('div')
    line.textContent = text
    return line
  }))
  get('#amount').hidden = true
  get('#options').replaceChildren()
  // Restart the entrance, so a new question is noticed.
  card.hidden = true
  void card.offsetWidth
  card.hidden = false
  card.scrollTop = 0
}
function option(id:string, label:string, note:string, run:()=>void) {
  const button = document.createElement('button')
  button.id = id
  button.textContent = label
  if (note) {
    const small = document.createElement('small')
    small.textContent = note
    button.append(small)
  }
  // Ignore a tap that was meant for the card before this one.
  const shown = performance.now()
  button.onclick = ()=>{ if (performance.now()-shown>350) run() }
  get('#options').append(button)
  return button
}
async function choose(value:number|Choice|'next') {
  const {next,happened} = answer(trial,value)
  card.hidden = true
  hurry = false
  trial = next
  if (value==='next' && next.question==='cook') {
    rain.hidden = true
    Object.assign(scene,{minute:dawn,until:dawn,to:0,x:0,food:0,visitors:0})
    cue('morning')
  }
  for (const event of happened) await perform(event)
  if (trial.question==='evening') { scene.food = 0; status(); scene.until = 1050; await arrive('home') }
  if (trial.question==='result') { scene.food = 0; scene.until = Math.max(scene.until,trial.day===2 ? 1170 : 780); await sleep(500) }
  scene.money = trial.money
  hurry = false
  status()
  ask()
}
function askAmount(t:Trial) {
  const {title,lines} = cookCard(t), limit = most(t)
  fill(title,lines)
  get('#amount').hidden = false
  range.max = String(limit)
  range.value = '0'
  const cook = option('cook','Buat kue','',()=>void choose(range.valueAsNumber))
  const update = ()=>{
    const amount = range.valueAsNumber
    const big = document.createElement('b')
    big.textContent = `${amount} kue`
    get('#count').replaceChildren(big,`Modal ${rupiah(amount*rules.cost)} · sisa uang ${rupiah(t.money-amount*rules.cost)}`)
    // There is no suggested amount. The player must pick one.
    cook.disabled = !amount
    get<HTMLButtonElement>('#less').disabled = !amount
    get<HTMLButtonElement>('#more').disabled = amount===limit
  }
  range.oninput = update
  get('#less').onclick = ()=>{ range.stepDown(); update() }
  get('#more').onclick = ()=>{ range.stepUp(); update() }
  update()
}
function ask() {
  if (trial.question==='cook') return askAmount(trial)
  if (trial.question==='result') {
    const {title,lines} = resultCard(trial)
    fill(title,lines)
    option('next',trial.day===3 ? 'Hari upacara' : `Ke hari ${trial.day+1}`,'',()=>void choose('next'))
    return
  }
  if (trial.question==='end') {
    const {title,lines} = endCard(trial)
    fill(title,lines)
    cue('night')
    option('again','Coba pilihan lain','',()=>{
      trial = newTrial(Math.floor(Math.random()*2**31))
      Object.assign(scene,{minute:dawn,until:dawn,to:0,x:0,food:0,visitors:0,money:trial.money})
      rain.hidden = true
      status()
      ask()
    })
    return
  }
  const {title,lines,options} = questionCard(trial)
  fill(title,lines)
  for (const {value,label,note} of options!) option(`pick-${value}`,label,note,()=>void choose(value))
}

fill(intro.title,intro.lines)
option('start',intro.start,'',()=>{
  if (started) return
  started = true
  if (!muted() && typeof AudioContext!=='undefined') {
    try { sound = new AudioContext(); play(music(),volume.music,true) } catch { sound = null }
  }
  head.hidden = false
  status()
  ask()
})
if (import.meta.env.MODE==='e2e') Object.defineProperty(window,'trial',{get:()=>({...trial,choices})})
