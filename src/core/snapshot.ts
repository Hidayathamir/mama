import { clock, economy, limits, sales, wellness } from '../config/balance.ts'
import { blocked, nearby } from './map.ts'
import type { Session } from './session.ts'

export type Snapshot = ReturnType<Session['snapshot']>

function integer(n:number,max=Number.MAX_SAFE_INTEGER) {
  return Number.isSafeInteger(n) && n>=0 && n<=max
}

export function validateSnapshot(value:unknown):Snapshot {
  const data = value as Snapshot
  if (!data || data.version!==1) throw new Error('Unsupported save version')
  const {position:p,stock,stall,wellness:w,start} = data
  if (!p || !stock || !stall || !w || !start ||
      !integer(data.day) || !data.day ||
      !integer(data.minute,clock.lastMinute) || data.minute<clock.startMinute ||
      !Number.isFinite(data.remainder) || data.remainder<0 || data.remainder>=clock.msPerMinute ||
      !integer(data.restMinutes,data.minute-clock.startMinute) ||
      typeof data.finished!=='boolean' || typeof data.manual!=='boolean' ||
      !Number.isFinite(p.x) || !Number.isFinite(p.z) ||
      p.x<limits.left || p.x>limits.right || p.z<limits.front || p.z>limits.back ||
      blocked(p.x,p.z) ||
      (data.finished && (data.manual || stall.open || nearby(p)?.id!=='home')) ||
      ![null,'together','explain','prepare'].includes(data.reply) ||
      !['good','close','distant'].includes(start.relationship) ||
      ![w.energy,w.health,start.energy,start.health,data.bond].every(n=>integer(n,wellness.max)) ||
      !integer(w.strain,wellness.fatigueStep-1) ||
      ![start.cash,stock.cash,stock.spent,stock.ingredients,stock.portions,stall.sold,stall.revenue]
        .every(n=>integer(n,Number.MAX_SAFE_INTEGER/2)) ||
      !integer(stock.prepared,stock.ingredients) ||
      typeof stock.tier!=='string' || !Object.hasOwn(economy.prices,stock.tier) ||
      typeof stall.open!=='boolean' || !integer(stall.seed,0xffffffff) ||
      !integer(stall.progress,sales.intervalMinutes-1) ||
      stall.revenue<stall.sold*economy.prices.cheap ||
      stall.revenue>stall.sold*economy.prices.expensive ||
      stock.spent%economy.unitCost!==0 ||
      stock.cash!==start.cash+stall.revenue-stock.spent)
    throw new Error('Invalid saved state')
  return data
}
