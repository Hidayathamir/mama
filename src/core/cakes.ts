import { cakes, sales } from '../config/balance.ts'
import type { Tier } from './economy.ts'
import { even, type Stall } from './sales.ts'

export function cakeDay(uncollected=0) {
  return {
    delivered:0, sold:0, progress:0, settled:false,
    carried:uncollected, collected:0, tier:'normal' as Tier
  }
}
export type CakeDay = ReturnType<typeof cakeDay>

export function makerShare(tier:Tier) {
  return cakes.prices[tier]*cakes.makerPercent/100
}

export function due(batch:CakeDay) {
  return batch.carried + batch.sold*makerShare(batch.tier) - batch.collected
}

export function sellCakes(batch:CakeDay, demand:Stall, minutes:number, end:number, chance=even) {
  if (batch.settled || batch.sold===batch.delivered) return
  batch.progress+=minutes
  while (batch.progress>=sales.intervalMinutes) {
    batch.progress-=sales.intervalMinutes
    const requested = demand.nextDemand(end-batch.progress,batch.tier,chance[batch.tier])
    batch.sold+=Math.min(requested,batch.delivered-batch.sold)
    if (batch.sold===batch.delivered) {
      batch.progress=0
      break
    }
  }
}
