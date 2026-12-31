import { economy, sites, wellness } from '../config/balance.ts'
import { budget } from '../config/household.ts'
import { rupiah } from '../config/texts.ts'
import { due } from './cakes.ts'
import { fairPrice } from './events.ts'
import { bills, costs } from './household.ts'
import { nearby } from './map.ts'
import type { Choice, Session } from './session.ts'
import { isSpecial } from './story.ts'

export type Priority = 'family'|'savings'|'health'

const portions = 6
const reserve = budget.reserve + portions*economy.unitCost

function expenses(s:Session, day:number) {
  const bill = bills(day,!!s.batch)
  const price = costs(day,!!s.story)
  return (bill.routine ? price.routine : 0) + (bill.rent ? price.rent : 0) +
    (bill.education ? price.education : 0)
}

export function canSimulate(s:Session):boolean {
  const school = s.story?.education
  const summary = s.summary
  if (!school || school.pending || school.ending !== null || s.news || s.story?.order==='open' || !summary || s.inactive || s.manual) return false
  const bill = bills(s.dayNumber,!!s.batch)
  // Mama herself decides on the child's big days.
  return !isSpecial(s.dayNumber+1) && !s.risk.financial && !s.risk.critical && s.relationship!=='distant' &&
    summary.health>wellness.healthWarning && summary.morningEnergy>=65 &&
    (!bill.routine || !!s.household.routine) && (!bill.rent || !!s.household.rent) &&
    (!bill.education || !!s.household.education) &&
    (!s.batch || !due(s.batch)) && (!s.stall.tray || s.stall.tray.settled) &&
    // Ingredients already bought count toward tomorrow's working capital.
    summary.cash+Math.min(portions,summary.ingredients)*economy.unitCost>=reserve+expenses(s,s.dayNumber+1) &&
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

// The reference day: cook early, meet the child, sell, then shop for tomorrow.
function playDay(s:Session, priority:Priority) {
  const buy = (quantity:number)=>quantity<=0 ||
    (act(s,'market',{task:'buy',quantity}) && act(s,'home','inspect'))
  const cook = ()=>act(s,'home',{task:'cook',quantity:portions})
  const talk = ()=>{
    if (s.waiting==='child') s.wait()
    return act(s,'home',{task:'reply',reply:priority==='health' ? 'explain' : 'together'})
  }
  // Without ingredients the food is late, so meet the child before cooking.
  const early = s.stock.ingredients>=portions
  if (!(early ? cook() && talk() : buy(portions-s.stock.ingredients) && talk() && cook())) return false
  const tier = fairPrice(s.events,s.dayNumber)
  if (s.stock.tier!==tier && !act(s,'stall',{task:'price',tier})) return false
  if (!act(s,'stall',s.batch ? 'deliver' : 'open')) return false
  if (s.batch && !buy(portions-s.stock.ingredients)) return false
  while (s.waiting==='sales' && s.wellness.energy>wellness.low+1) s.wait()
  // The warung may have closed for the day already.
  if ((s.batch || s.stall.open) && !act(s,'stall',s.batch ? 'collect' : 'close')) return false
  if (!act(s,'home',{task:'rest',minutes:priority==='health' ? 120 : 60})) return false
  if (!s.batch && !buy(portions-s.stock.ingredients)) return false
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
  if (s.news) reason = 'Ada kabar dari desa.'
  if (isSpecial(s.dayNumber+1) && s.dayFinished) reason = 'Besok hari penting anak.'
  return `Rutinitas ${days} hari: ${sold} terjual. Perubahan kas ${rupiah(s.stock.cash-cash)}, `+
    `tabungan ${rupiah(s.household.savings-savings)}. Kesehatan ${s.wellness.health}. ${reason}`
}
