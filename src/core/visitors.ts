import { consignment, hours, sales } from '../config/balance.ts'
import { closed } from './health.ts'
import { nearby } from './map.ts'
import type { Session } from './session.ts'

export const mostVisitors = 3
// Customers stand at the stall only while something can really be sold.
export function visitors(s:Session) {
  if (s.dayFinished || s.minute<hours.open || s.minute>=hours.close || closed(s.wellness.health)) return 0
  const cakes = s.batch
  const selling = cakes ? !cakes.settled && cakes.sold<cakes.delivered
    : s.stall.open && nearby(s.position)?.id==='stall' &&
      (s.stock.portions>0 || (s.stall.available(s.dayNumber)>0 && s.minute<consignment.until))
  if (!selling) return 0
  if (s.minute>=sales.peakStart && s.minute<sales.peakEnd) return mostVisitors
  return 1+(cakes?.sold ?? s.stall.sold)%2
}
