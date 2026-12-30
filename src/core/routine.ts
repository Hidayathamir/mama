import { clock, economy, family, sales, sites, spawn, wellness } from '../config/balance.ts'
import { budget } from '../config/household.ts'
import { rupiah } from '../config/texts.ts'
import { due } from './cakes.ts'
import { bills } from './household.ts'
import { nearby } from './map.ts'
import type { Choice, Session } from './session.ts'

export type Priority = 'family'|'savings'|'health'

const portions = 6
const reserve = budget.reserve + portions*economy.unitCost

function expenses(s:Session, day:number) {
  const bill = bills(day,!!s.batch)
  return (bill.routine ? budget.routine : 0) + (bill.rent ? budget.rent : 0) +
    (bill.education ? budget.education : 0)
}

export function canSimulate(s:Session):boolean {
  const school = s.story?.education
  const summary = s.summary
  if (!school || school.pending || school.ending !== null || !summary || s.inactive || s.manual) return false
  const bill = bills(s.dayNumber,!!s.batch)
  return !s.risk.financial && !s.risk.critical && s.relationship!=='distant' &&
    summary.health>wellness.healthWarning && summary.morningEnergy>=65 &&
    (!bill.routine || !!s.household.routine) && (!bill.rent || !!s.household.rent) &&
    (!bill.education || !!s.household.education) &&
    (!s.batch || !due(s.batch)) && (!s.stall.tray || s.stall.tray.settled) &&
    summary.cash>=reserve+expenses(s,s.dayNumber+1) &&
    (s.events.reputation>0 || summary.sold>0)
}

type Site = typeof sites[number]['id']

function act(s:Session, site:Site, choice:Choice) {
  const target = sites.find(t=>t.id===site)!
  // Follow the street from the morning spawn. Movement also consumes time.
  while (nearby(s.position)?.id!==site) {
    const x = s.position.x
    s.tick(50,{x:Math.sign(target.x-x),z:0})
    if (s.position.x===x) return false
  }
  let menu = s.open(site)
  if (menu && typeof choice==='object' && choice.task==='reply') menu = s.talk(menu)
  if (menu && s.choose(menu,choice)==='done') return true
  if (s.menu) s.choose(s.menu,'cancel')
  return false
}

function playDay(s:Session, priority:Priority) {
  const quantity = Math.max(0,portions-s.stock.ingredients)
  if (quantity && !act(s,'market',{task:'buy',quantity})) return false
  if (quantity && !act(s,'home','inspect')) return false
  s.tick((family.from-s.minute)*clock.msPerMinute,spawn)
  const reply = priority==='health' ? 'explain' : 'together'
  if (!act(s,'home',{task:'reply',reply}) ||
      !act(s,'home',{task:'cook',quantity:portions}) ||
      !act(s,'home',{task:'rest',minutes:priority==='health' ? 120 : 60}) ||
      !act(s,'stall',s.batch ? 'deliver' : 'open')) return false

  while (s.minute<19*60 && s.wellness.energy>wellness.low+1 &&
      (s.batch ? s.batch.sold<s.batch.delivered : s.stock.portions>0)) {
    s.tick(sales.intervalMinutes*clock.msPerMinute,spawn)
  }
  if (!act(s,'stall',s.batch ? 'collect' : 'close')) return false
  if (priority==='savings' && s.stock.cash>=reserve+expenses(s,s.dayNumber)+
      expenses(s,s.dayNumber+1)+budget.transfer && !act(s,'home','save')) return false
  return act(s,'home','sleep')
}

export function simulate(s:Session, priority:Priority):string {
  if (!s.story || !canSimulate(s)) return 'Rutinitas belum bisa dimulai. Periksa kondisi keluarga dan usaha.'
  const cash = s.stock.cash
  const savings = s.household.savings
  s.story.priority = priority
  let days = 0
  let sold = 0
  let reason = 'Periksa kondisi keluarga dan usaha.'
  const couldOpen = s.canOpenBusiness
  while (days<5 && canSimulate(s)) {
    if (!s.continueDay(s.dayNumber) || !playDay(s,priority)) break
    days++
    sold += s.summary!.sold
    if (s.dayNumber%5===0 || s.story.education.pending || s.story.education.ending!==null) {
      reason = 'Tinjau hasil tahun ajaran.'
      break
    }
    if (!couldOpen && s.canOpenBusiness) {
      reason = 'Mama bisa membuka warung sendiri.'
      break
    }
  }
  return `Rutinitas ${days} hari: ${sold} terjual. Perubahan kas ${rupiah(s.stock.cash-cash)}, `+
    `tabungan ${rupiah(s.household.savings-savings)}. Kesehatan ${s.wellness.health}. ${reason}`
}
