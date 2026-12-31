import { cueNotes, eighth, sampleRate, scale, tune } from '../config/sound.ts'
import type { Cue } from './cues.ts'

const plucks = new Map<number,Float32Array<ArrayBuffer>>()
function pluck(note:number) {
  let sound = plucks.get(note)
  if (sound) return sound
  const pitch = 440*2**((note-69)/12)*2*Math.PI/sampleRate
  sound = new Float32Array(Math.round(1.6*sampleRate))
  for (let i=0;i<sound.length;i++) {
    const t = i/sampleRate
    // Fade both ends to zero so that no note clicks.
    const shape = Math.min(1,t/.006)*(1-i/sound.length)
    sound[i] = shape*(Math.sin(pitch*i)*Math.exp(-3.2*t)+.25*Math.sin(2*pitch*i)*Math.exp(-6*t)+
      .1*Math.sin(5.4*pitch*i)*Math.exp(-22*t))
  }
  plucks.set(note,sound)
  return sound
}

function level(sound:Float32Array<ArrayBuffer>) {
  let peak = 0
  for (const value of sound) peak = Math.max(peak,Math.abs(value))
  return sound.map(value=>value*.9/peak)
}

export function music() {
  const step = Math.round(eighth*sampleRate)
  const loop = new Float32Array(step*8*tune.length)
  const add = (note:number,at:number,gain:number)=>{
    // Late notes ring over the start, so the loop has no gap.
    const sound = pluck(note)
    for (let i=0, to=at*step;i<sound.length;i++) {
      loop[to] += sound[i]*gain
      if (++to===loop.length) to = 0
    }
  }
  tune.forEach(([root,notes],bar)=>{
    add(root,bar*8,.7)
    add(root+7,bar*8+3,.3)
    add(root+12,bar*8+6,.3)
    for (let i=0;i<8;i++) if (notes[i]!=='.') add(scale[Number(notes[i])],bar*8+i,.55)
  })
  return level(loop)
}

function sizzle() {
  const sound = new Float32Array(Math.round(.9*sampleRate))
  let seed = 7
  let previous = 0
  for (let i=0;i<sound.length;i++) {
    seed = (seed*16807)%2147483647
    const noise = seed/1073741823.5-1
    const t = i/sampleRate
    sound[i] = (noise-previous)*Math.min(1,t/.05)*(1-i/sound.length)*(.7+.3*Math.sin(60*t))
    previous = noise
  }
  return sound
}

export function effect(cue:Cue) {
  if (cue==='cook') return level(sizzle()).map(value=>value*.4)
  const notes = cueNotes[cue]
  const sound = new Float32Array(Math.round((notes.at(-1)![1]+1.6)*sampleRate))
  for (const [note,start] of notes) {
    const at = Math.round(start*sampleRate)
    pluck(note).forEach((value,i)=>{ if (at+i<sound.length) sound[at+i] += value })
  }
  return level(sound)
}
