import { clock, economy, limits, sales, wellness } from '../config/balance.ts'
import { blocked, nearby } from './map.ts'
import type { Session } from './session.ts'
import { due } from './cakes.ts'

export type Snapshot = ReturnType<Session['snapshot']>

function integer(n:number,max=Number.MAX_SAFE_INTEGER) {
  return Number.isSafeInteger(n) && n>=0 && n<=max
}

export function validateSnapshot(value:unknown):Snapshot {
  const raw = value as {version?:number}
  if (!raw || (raw.version!==1 && raw.version!==2)) throw new Error('Unsupported save version')
  const data = (raw.version===1 ? {...raw,version:2,batch:null} : raw) as Snapshot
  const {position:p,stock,stall,wellness:w,start} = data
  const batch = data.batch
  if (batch!==null && (!batch || !stock || !stall || stall.open || stall.sold || stall.revenue || stall.progress ||
      !integer(batch.delivered,economy.maxQuantity*24) || !integer(batch.sold,batch.delivered) ||
      !integer(batch.carried) || !integer(batch.collected) ||
      typeof batch.settled!=='boolean' || !integer(batch.progress,sales.intervalMinutes-1) ||
      typeof batch.tier!=='string' || !Object.hasOwn(economy.prices,batch.tier) ||
      (batch.delivered>0 && batch.tier!==stock.tier) ||
      ((batch.sold===batch.delivered || batch.settled) && batch.progress!==0) ||
      (batch.settled ? (!batch.delivered || due(batch)!==0) :
        (batch.collected!==0 && batch.collected!==batch.carried)) ||
      !integer(due(batch))))
    throw new Error('Invalid cake settlement')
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
      stock.cash!==start.cash+(batch?.collected ?? stall.revenue)-stock.spent)
    throw new Error('Invalid saved state')
  return data
}
