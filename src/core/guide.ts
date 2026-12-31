import { wellness } from '../config/balance.ts'
import { nearby } from './map.ts'
import type { Session } from './session.ts'

export type Step = 'child'|'shop'|'cook'|'rest'|'deliver'|'wait'|'collect'|'open'|'stay'|'sell'|'close'|'sleep'

// Suggest one useful step on the first day. The player stays free to ignore it.
export function guide(s:Session):Step|null {
  if (s.dayNumber!==1 || s.dayFinished) return null
  // The child leaves soon, so talking comes before work.
  if (s.childAvailable) return 'child'
  const late = s.minute>=s.sellingUntil
  if (s.batch?.settled) return 'sleep'
  if (s.batch?.delivered) return late || s.batch.sold===s.batch.delivered ? 'collect' : 'wait'
  if (s.stall.open) {
    if (late || !s.stock.portions) return 'close'
    return nearby(s.position)?.id==='stall' ? 'sell' : 'stay'
  }
  if (late || (!s.stock.portions && s.stall.sold)) return 'sleep'
  if (s.stock.portions) return s.batch ? 'deliver' : 'open'
  if (!s.stock.ingredients) return 'shop'
  return s.wellness.energy<=wellness.low ? 'rest' : 'cook'
}
