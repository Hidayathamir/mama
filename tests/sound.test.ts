import { test } from 'node:test'
import assert from 'node:assert/strict'
import { clock } from '../src/config/balance.ts'
import { cueNotes, eighth, sampleRate, scale, tune } from '../src/config/sound.ts'
import { cues, heard, type Cue } from '../src/core/cues.ts'
import { Session, type Choice } from '../src/core/session.ts'
import { effect, music } from '../src/core/synth.ts'
import { soundPlayer } from '../src/sound.ts'

const peak = (sound:Float32Array)=>sound.reduce((top,value)=>Math.max(top,Math.abs(value)),0)

test('the music is a full, clean loop without clipping, gaps or a click at the seam',()=>{
  for (const [,notes] of tune) assert.match(notes,/^[0-9.]{8}$/)
  assert.equal(scale.length,10)
  const loop = music()
  assert.equal(loop.length,Math.round(eighth*sampleRate)*8*tune.length)
  assert.ok(loop.every(Number.isFinite))
  assert.ok(peak(loop)<=.901 && peak(loop)>.89)
  for (let at=0;at+sampleRate<=loop.length;at+=sampleRate) assert.ok(peak(loop.subarray(at,at+sampleRate))>.02,`silent at ${at}`)
  let step = 0
  for (let i=1;i<loop.length;i++) step = Math.max(step,Math.abs(loop[i]-loop[i-1]))
  assert.ok(Math.abs(loop[0]-loop.at(-1)!)<=step)
})

test('every effect is short, audible and starts and ends in silence',()=>{
  for (const cue of [...Object.keys(cueNotes),'cook'] as Cue[]) {
    const sound = effect(cue)
    assert.ok(sound.every(Number.isFinite),cue)
    assert.ok(peak(sound)>.3 && peak(sound)<=.901,cue)
    assert.ok(sound.length<2.5*sampleRate,cue)
    assert.ok(Math.abs(sound[0])<.01 && Math.abs(sound.at(-1)!)<.01,cue)
  }
})

test('each game event plays its own sound once',()=>{
  const at = {market:-8,home:0,stall:8}
  for (const cakes of [true,false]) {
    const s = new Session(3,cakes,cakes)
    s.stock.ingredients = 0
    let before = heard(s)
    const listen = ()=>{ const now = heard(s); const names = cues(before,now); before = now; return names }
    const act = (site:keyof typeof at,action:Choice)=>{
      s.position = {x:at[site],z:0}
      let menu = s.open(site)!
      if (typeof action==='object' && action.task==='reply') menu = s.talk(menu)!
      assert.equal(s.choose(menu,action),'done')
      return listen()
    }
    assert.deepEqual(listen(),[])
    assert.deepEqual(act('market',{task:'buy',quantity:3}),['buy'])
    s.tick((360-s.minute)*clock.msPerMinute,{x:0,z:0})
    assert.deepEqual(listen(),[])
    assert.deepEqual(act('home',{task:'reply',reply:'together'}),['child'])
    assert.deepEqual(act('home',{task:'cook',quantity:3}),['cook'])
    assert.deepEqual(act('stall',cakes ? 'deliver' : 'open'),['open'])
    s.tick(120*clock.msPerMinute,{x:0,z:0})
    assert.deepEqual(listen(),['sale'])
    assert.deepEqual(listen(),[])
    assert.deepEqual(act('stall',cakes ? 'collect' : 'close'),[cakes ? 'sale' : 'close'])
    s.wellness.energy = 5
    assert.deepEqual(listen(),['low'])
    assert.deepEqual(act('home','sleep'),['night'])
    assert.ok(s.continueDay(1))
    assert.deepEqual(listen(),['morning'])
  }
})

test('sound waits for a touch, plays the loop once and remembers mute',()=>{
  const played:boolean[] = []
  let contexts = 0
  let last:any
  class FakeContext {
    state = 'running'
    destination = {}
    constructor() { contexts++; last = this }
    createBuffer(_:number,length:number) { return {length,copyToChannel() {}} }
    createGain() { return {gain:{value:0},connect() {}} }
    createBufferSource() {
      const source = {loop:false,connect:(next:unknown)=>next,start() { played.push(source.loop) }}
      return source
    }
    async resume() { this.state = 'running' }
    async suspend() { this.state = 'suspended' }
  }
  const store = new Map<string,string>()
  const listeners = new Map<string,()=>void>()
  const old = new Map(['document','localStorage','AudioContext'].map(name=>
    [name,Object.getOwnPropertyDescriptor(globalThis,name)]))
  const fake = (name:string,value:unknown)=>Object.defineProperty(globalThis,name,{value,configurable:true})
  fake('document',{addEventListener:(name:string,run:()=>void)=>listeners.set(name,run)})
  fake('localStorage',{getItem:(name:string)=>store.get(name) ?? null,setItem:(name:string,value:string)=>store.set(name,value)})
  fake('AudioContext',FakeContext)
  try {
    const button = ()=>({textContent:'',onclick:null as null|(()=>void),setAttribute() {}})
    const s = new Session(3)
    const first = button()
    const update = soundPlayer(first as any,s)
    s.stock.portions++
    update()
    assert.equal(contexts,0)
    listeners.get('pointerup')!()
    listeners.get('pointerup')!()
    assert.equal(contexts,1)
    assert.deepEqual(played,[true])
    s.stock.portions++
    update()
    update()
    assert.deepEqual(played,[true,false])
    s.interrupt('hidden',true)
    update()
    assert.equal(last.state,'suspended')
    s.interrupt('hidden',false)
    update()
    assert.equal(last.state,'running')
    first.onclick!()
    assert.equal(last.state,'suspended')
    s.stock.portions++
    update()
    assert.equal(played.length,2)
    // The next visit starts muted and stays silent after a touch.
    const second = button()
    soundPlayer(second as any,s)
    assert.equal(second.textContent,first.textContent)
    listeners.get('pointerup')!()
    assert.equal(contexts,1)
    second.onclick!()
    assert.equal(contexts,2)
  } finally {
    for (const [name,value] of old) value ? Object.defineProperty(globalThis,name,value) : Reflect.deleteProperty(globalThis,name)
  }
})
