import { sampleRate, volume } from './config/sound.ts'
import { texts } from './config/texts.ts'
import { cues, heard, type Cue } from './core/cues.ts'
import type { Session } from './core/session.ts'
import { effect, music } from './core/synth.ts'

const key = 'mama-muted'
// Private browsing may refuse storage. Sound must never stop the game.
function stored() {
  try { return localStorage.getItem(key)==='1' } catch { return false }
}

export function soundPlayer(button:HTMLButtonElement, session:Session) {
  let muted = stored()
  let context:AudioContext|null = null
  let before = heard(session)
  const effects = new Map<Cue,AudioBuffer>()

  function buffer(samples:Float32Array<ArrayBuffer>) {
    const result = context!.createBuffer(1,samples.length,sampleRate)
    result.copyToChannel(samples,0)
    return result
  }
  function play(sound:AudioBuffer, gain:number, loop=false) {
    const source = context!.createBufferSource()
    const output = context!.createGain()
    source.buffer = sound
    source.loop = loop
    output.gain.value = gain
    source.connect(output).connect(context!.destination)
    source.start()
  }
  function refresh() {
    button.textContent = muted ? texts.soundOff : texts.soundOn
    button.setAttribute('aria-pressed',String(!muted))
    if (!context) return
    const wanted = !muted && !session.inactive ? 'running' : 'suspended'
    if (context.state!==wanted)
      void (wanted==='running' ? context.resume() : context.suspend()).catch(()=>{})
  }
  // Browsers allow sound only after the player touches the page.
  function unlock() {
    if (muted || context || typeof AudioContext==='undefined') return
    try {
      context = new AudioContext()
      play(buffer(music()),volume.music,true)
    } catch (error) {
      console.warn('Sound is unavailable.',error)
    }
    refresh()
  }
  for (const event of ['pointerup','keydown']) document.addEventListener(event,unlock)
  button.onclick = ()=>{
    muted = !muted
    try { localStorage.setItem(key,muted ? '1' : '0') } catch { /* Keep the choice for this visit. */ }
    unlock()
    refresh()
  }
  refresh()
  return ()=>{
    const now = heard(session)
    const names = cues(before,now)
    before = now
    refresh()
    if (muted || !context || session.inactive) return
    for (const name of names) {
      if (!effects.has(name)) effects.set(name,buffer(effect(name)))
      play(effects.get(name)!,volume.cue)
    }
  }
}
