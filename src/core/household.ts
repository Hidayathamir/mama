import { budget, care, levelCosts, schoolDays } from '../config/household.ts'
import { clock, economy } from '../config/balance.ts'
import type { Stock } from './economy.ts'

export function newBudget(savings=0,rentClosure=false) {
  return {savings, openingSavings:savings, routine:0, rent:0, education:0, treatment:0, resale:0,
    ...(rentClosure ? {rentClosure:true as const} : {})}
}
export type Budget = ReturnType<typeof newBudget>
const actions = ['routine','basic','rent','education','save','withdraw','sell','treat'] as const
export type Payment = typeof actions[number]
export function isPayment(action:unknown):action is Payment {
  return actions.some(value=>value===action)
}
export type Account = {
  household:Budget, stock:Stock, dayNumber:number, minute:number,
  wellness:{health:number}, batch:unknown, story?:unknown
}

// Family costs grow with the child. The separate scenarios keep one level.
export function costs(day:number, story:boolean) {
  const year = story ? Math.ceil(day/schoolDays) : 1
  return levelCosts.find(level=>year<=level.until) ?? levelCosts.at(-1)!
}
const amounts = (key:'routine'|'basic'|'rent'|'education')=>[0,...levelCosts.map(level=>level[key])]

export function cashChange(b:Budget) {
  return b.openingSavings-b.savings+b.resale-b.routine-b.rent-b.education-b.treatment
}

export function bills(day:number, maker:boolean) {
  return {
    routine:day>=budget.firstDay,
    rent:!maker && day%budget.rentPeriod===0,
    education:day%budget.schoolPeriod===0
  }
}

export function validBudget(b:Budget, day:number, maker:boolean) {
  const due = bills(day,maker)
  return !!b && (b.rentClosure===undefined ||
    (b.rentClosure===true && !maker && day>1 && bills(day-1,false).rent)) &&
    Object.keys(newBudget()).every(key=>{
    const n = b[key as keyof Budget]
    return typeof n==='number' && Number.isSafeInteger(n) && n>=0 && n<=Number.MAX_SAFE_INTEGER/8
  }) && (!b.routine || (due.routine && [...amounts('basic'),...amounts('routine')].includes(b.routine)))
    && (!b.rent || (due.rent && amounts('rent').includes(b.rent)))
    && (!b.education || (due.education && amounts('education').includes(b.education)))
    && b.resale%budget.resale===0 && b.treatment%care.fee===0
    && b.savings%budget.transfer===0
    && b.openingSavings%budget.transfer===0
}

// A quote is also the complete replacement state. Commit only after menu checks.
export function payment(a:Account, action:Payment) {
  const household = {...a.household}
  const stock = {...a.stock}
  let health = a.wellness.health
  let minutes = 0
  const due = bills(a.dayNumber,!!a.batch)
  const price = costs(a.dayNumber,!!a.story)
  switch (action) {
    case 'basic':
    case 'routine':
      if (!due.routine || household.routine) return null
      household.routine = price[action]
      break
    case 'rent':
    case 'education':
      if (!due[action] || household[action]) return null
      household[action] = price[action]
      break
    case 'save':
      household.savings += budget.transfer
      break
    case 'withdraw':
      if (!household.savings) return null
      household.savings = 0
      break
    case 'sell':
      if (!stock.ingredients) return null
      stock.ingredients--
      stock.prepared = Math.min(stock.ingredients,stock.prepared)
      household.resale += budget.resale
      break
    case 'treat':
      if (health>care.severe || a.minute+care.minutes>clock.lastMinute) return null
      household.treatment += care.fee
      health = care.treated
      minutes = care.minutes
      break
    default:return null
  }
  stock.cash += cashChange(household)-cashChange(a.household)
  return stock.cash<0 ? null : {household,stock,health,minutes}
}

// Settle at bedtime. Never borrow or silently use savings.
export function settle(a:Account) {
  let state = a
  for (const action of ['routine','basic','rent','education'] as const) {
    const result = payment(state,action)
    if (result) state = {...state,dayNumber:a.dayNumber,stock:result.stock,household:result.household}
  }
  const {household,stock} = state
  const due = bills(a.dayNumber,!!a.batch)
  return {household,stock,missedMeal:due.routine && !household.routine,
    missedSchool:due.education && !household.education, missedRent:due.rent && !household.rent}
}

// Include collectible proceeds and any realistic pending sales in the caller.
export function financialRisk(a:Account, pendingIncome=false) {
  const {stock,household} = a
  const unmet = bills(a.dayNumber,!!a.batch).routine && !household.routine
  const available = stock.cash+household.savings
  if (unmet && available<Math.min(costs(a.dayNumber,!!a.story).basic,economy.unitCost) &&
      !stock.ingredients && !stock.portions && !pendingIncome) return 'stranded'
  return stock.cash<budget.reserve ? 'low' : 'ok'
}
