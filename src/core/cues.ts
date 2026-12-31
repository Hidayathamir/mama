import type { cueNotes } from '../config/sound.ts'
import { wellness } from '../config/balance.ts'
import type { Session } from './session.ts'

export type Cue = keyof typeof cueNotes|'cook'

export function heard(s:Session) {
  const cakes = s.batch
  return {
    day:s.dayNumber, finished:s.dayFinished, cakes:!!cakes,
    sold:(cakes?.sold ?? s.stall.sold)+(s.stall.tray?.day===s.dayNumber ? s.stall.tray.sold : 0),
    collected:cakes?.collected ?? 0, tips:s.service.right,
    selling:cakes ? cakes.delivered>0 : s.stall.open,
    ingredients:s.stock.ingredients, portions:s.stock.portions,
    kind:s.reply==='together', low:s.wellness.energy<=wellness.low
  }
}

// Compare two moments and name what the player should hear, in order.
export function cues(a:ReturnType<typeof heard>, b:ReturnType<typeof heard>):Cue[] {
  if (b.day!==a.day) return ['morning']
  if (b.finished!==a.finished) return b.finished ? ['night'] : []
  return ([
    ['cook',b.portions>a.portions],
    ['buy',b.ingredients>a.ingredients],
    ['child',b.kind && !a.kind],
    ['open',b.selling && !a.selling],
    ['close',!b.selling && a.selling],
    ['sale',b.sold>a.sold || b.collected>a.collected || b.tips>a.tips],
    ['low',b.low && !a.low]
  ] as [Cue,boolean][]).filter(([,on])=>on).map(([cue])=>cue)
}
