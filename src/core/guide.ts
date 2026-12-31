import { economy, family, hours, sites, wellness } from '../config/balance.ts'
import { cost } from './economy.ts'
import { nearby } from './map.ts'
import type { Session } from './session.ts'

export type Step = 'child'|'dawn'|'shop'|'cook'|'rest'|'deliver'|'wait'|'collect'|'open'|'stay'|'sell'|'close'|'restock'|'prepare'|'sleep'
export const guideDays = 2
// Enough for one good morning, and few enough for a tired Mama.
export const meals = economy.firstMeals
const bedtime = 21*60

// Where each step happens. The other steps only need the wait button.
export const places:Partial<Record<Step,typeof sites[number]['id']>> = {
  child:'home',cook:'home',rest:'home',sleep:'home',prepare:'home',
  shop:'market',restock:'market',
  deliver:'stall',collect:'stall',open:'stall',stay:'stall',close:'stall'
}

// The day's work is over. Buy for tomorrow while that is still possible.
function evening(s:Session):Step {
  const {rupiah,energy} = cost('buy',meals)
  // The second evening teaches how to make the next morning lighter.
  const raw = Math.min(meals,s.stock.ingredients)-s.stock.prepared
  if (s.dayNumber===guideDays && raw>0 && s.wellness.energy>=cost('prepare',raw).energy &&
      s.minute+cost('prepare',raw).minutes<bedtime) return 'prepare'
  if (s.stock.ingredients || s.minute>=hours.market || s.stock.cash<rupiah) return 'sleep'
  if (s.wellness.energy>=energy) return 'restock'
  return s.minute+wellness.restMinutes[0]<hours.market ? 'rest' : 'sleep'
}

// Suggest one useful step on the first days. The player stays free to ignore it.
export function guide(s:Session):Step|null {
  if (s.dayNumber>guideDays || s.dayFinished) return null
  // The child leaves soon, so talking comes before work.
  if (s.childAvailable) return 'child'
  const late = s.minute>=hours.close
  if (s.batch?.settled) return evening(s)
  if (s.batch?.delivered) return late || s.batch.sold===s.batch.delivered ? 'collect' : 'wait'
  if (s.stall.open) {
    if (!s.stock.portions) return 'close'
    return nearby(s.position)?.id==='stall' ? 'sell' : 'stay'
  }
  if (late) return evening(s)
  if (s.stock.portions) return s.batch ? 'deliver' : s.minute<hours.open ? 'dawn' : 'open'
  if (s.stall.sold) return evening(s)
  const ready = s.minute+cost('cook',Math.min(meals,s.stock.ingredients || meals),{prepared:s.stock.prepared}).minutes
  if (!s.stock.ingredients) return ready+cost('buy',meals).minutes<hours.close ? 'shop' : evening(s)
  if (ready>=hours.close) return evening(s)
  if (s.wellness.energy<=wellness.low) return 'rest'
  // Cooking now would take the whole time the child is at home.
  return !s.reply && s.minute<family.from && ready>=family.until ? 'dawn' : 'cook'
}

// A sensible amount to start with, so one tap on the main button is enough.
export function suggested(s:Session, step:Step|null) {
  if (step==='shop' || step==='restock') return Math.min(meals,Math.floor(s.stock.cash/economy.unitCost))
  if (step==='cook') return Math.min(meals,s.stock.ingredients,Math.floor(s.wellness.energy/wellness.cost.cook))
  if (step==='prepare') return Math.min(meals,s.stock.ingredients)-s.stock.prepared
  return 0
}

// The amount from last time, as far as Mama can still do it.
export function usual(s:Session, site:string, last:number) {
  const possible = site==='market' ? Math.floor(s.stock.cash/economy.unitCost)
    : Math.min(s.stock.ingredients,Math.floor(s.wellness.energy/wellness.cost.cook))
  return Math.max(1,Math.min(last,possible))
}
