import { serviceRules } from '../config/customers.ts'
import { newService, validService } from './service.ts'
import { clock, consignment, economy, limits, sales, wellness } from '../config/balance.ts'
import { commission } from './sales.ts'
import { blocked, nearby } from './map.ts'
import type { Session } from './session.ts'
import { due } from './cakes.ts'
import { cashChange, newBudget, validBudget } from './household.ts'
import { closed } from './health.ts'
import { care } from '../config/household.ts'
import { initialEvents, validEvents } from './events.ts'
import { initialRisk, validateRisk } from './recovery.ts'
import { failure } from './recovery.ts'
import { openingCosts, workingReserve, trustedAt, validateStory } from './story.ts'

export type Snapshot = ReturnType<Session['snapshot']>
export const lastDay = 1_000_000

// Only copy fields owned by this schema, including inside historical mornings.
function pick<T extends object,K extends keyof T>(source:T, keys:K[]):Pick<T,K> {
  return Object.fromEntries(keys.map(key=>[key,source[key]])) as Pick<T,K>
}

function integer(n:number,max=Number.MAX_SAFE_INTEGER) {
  return Number.isSafeInteger(n) && n>=0 && n<=max
}

export function validateSnapshot(value:unknown):Snapshot {
  const raw = value as Omit<Snapshot,'version'> & {version:number}
  if (!raw || ![1,2,3,4,5,6,7].includes(raw.version)) throw new Error('Unsupported save version')
  const data:Snapshot = {...raw,version:7,story:raw.version<7 ? null : raw.story,batch:raw.version===1 ? null : raw.batch,
    // Older saves know no regular customers.
    service:raw.service ?? newService(),
    risk:raw.version<6 ? initialRisk() : raw.risk,
    checkpoints:raw.version<6 ? [] : raw.checkpoints,
    events:raw.version<5 ? initialEvents(raw.stall?.seed)
      // Older saves have no bought things.
      : raw.events && {...raw.events,items:raw.events.items ?? []},
    household:raw.version<4 ? newBudget() : raw.household,
    stall:raw.version<3 ? {...raw.stall,tray:null} : raw.stall}
  if (raw.version<4 && data.stall?.open && closed(data.wellness?.health))
    data.stall = {...data.stall,open:false}
  const {position:p,stock,stall,wellness:w,start} = data
  validateRisk(data.risk,data.day,data.finished)
  const story = validateStory(data.story,data.day,data.finished,!!data.batch,!!failure(data.risk))
  if (raw.version===6) {
    data.checkpoints = data.checkpoints.map(entry=>{
      if (Number(entry?.version)!==6 || 'checkpoints' in entry) throw new Error('Invalid legacy checkpoint')
      return {...entry,version:7,story:null}
    })
  }
  if (!validEvents(data.events,data.day)) throw new Error('Invalid event state')
  if (!validService(data.service,data.day)) throw new Error('Invalid service')
  const batch = data.batch
  const tray = stall?.tray
  if (tray!==null && (!tray || batch!==null || !integer(tray.day,data.day) || !tray.day ||
      (tray.day===data.day && data.minute<consignment.from) ||
      !integer(tray.sold,consignment.quantity) || typeof tray.settled!=='boolean'))
    throw new Error('Invalid consignment')
  const earned = tray?.day===data.day ? commission(tray) : 0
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
      !integer(data.day,lastDay) || !data.day ||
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
      (stall.open && closed(w.health)) ||
      !validBudget(data.household,data.day,!!batch) ||
      (data.household.rentClosure && (stall.open || stall.sold || tray?.day===data.day)) ||
      data.household.treatment/care.fee*care.minutes+data.restMinutes>data.minute-clock.startMinute ||
      (story?.opening && (!batch || due(batch)!==0 || data.events.reputation<trustedAt || stock.cash<workingReserve)) ||
      !(story?.opening ? openingCosts : [0]).includes(start.cash+(batch?.collected ?? stall.revenue+earned)
        +data.service.right*serviceRules.tip-stock.spent+cashChange(data.household)-(story?.tuition ?? 0)-stock.cash))
    throw new Error('Invalid saved state')
  return {
    version:data.version,story,
    risk:pick(data.risk,['financial','critical']),
    events:{...pick(data.events,['seed','reputation','stove']),items:[...data.events.items]},
    household:{...pick(data.household,['savings','openingSavings','routine','rent','education','treatment','resale']),
      ...(data.household.rentClosure ? {rentClosure:true} : {})},
    batch:batch && pick(batch,['delivered','sold','progress','settled','carried','collected','tier']),
    ...pick(data,['day','minute','remainder','finished','manual']),
    position:pick(p,['x','z']),
    start:pick(start,['cash','energy','health','relationship']),
    stock:pick(stock,['cash','ingredients','prepared','portions','spent','tier']),
    stall:{...pick(stall,['seed','progress','open','sold','revenue']),
      tray:tray && pick(tray,['day','sold','settled'])},
    wellness:pick(w,['energy','health','strain']),
    ...pick(data,['restMinutes','reply','bond']),
    service:{...pick(data.service,['asked','right']),known:[...data.service.known]},
    checkpoints:data.checkpoints
  }
}
