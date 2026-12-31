import { schoolDays } from '../config/household.ts'
import type { Stock, Tier } from './economy.ts'

// Playtest values. Keep the first morning neutral for both businesses.
export const eventRules = {
  stovePrice:24_000, energySaved:1, maxReputation:5, regularsAt:3,
  regularsBonus:.12,
  // An average price from here on feels expensive to the customers.
  dear:9000,
  // How many customers accept each price. No price is best every day.
  appeal:{
    rain:{cheap:.75, normal:.45, expensive:.15},
    normal:{cheap:1, normal:1, expensive:.6},
    busy:{cheap:1.3, normal:1.35, expensive:1.4}
  }
}
// Things worth saving for. Prices follow the simulated family funds.
// Spending is counted in units of ingredients, so prices divide by 4000.
export const goals = {
  tables:{price:60_000, demand:.15},
  desk:{price:72_000, drive:.1},
  bicycle:{price:80_000, minutes:60},
  chicken:{price:180_000, normalAppeal:.95},
  // Larger wishes for the later school years
  laptop:{price:240_000, drive:.1, year:10},
  house:{price:280_000, year:9},
  capital:{price:400_000, year:13}
}
export const fromYear = (item:Item)=>(goals[item] as {year?:number}).year ?? 0
export type Item = keyof typeof goals
export type Weather = keyof typeof eventRules.appeal
export type Demand = Record<Tier,number>
const fairTier:Record<Weather,Tier> = {rain:'cheap',normal:'normal',busy:'expensive'}
// The price a sensible Mama would choose for the day. Good food is worth more.
export function fairPrice(state:Events, day:number):Tier {
  const {actual} = conditions(state,day)
  return actual==='normal' && state.items.includes('chicken') ? 'expensive' : fairTier[actual]
}

export type Events = {seed:number, reputation:number, stove:boolean, items:Item[]}

export function initialEvents(seed:number):Events {
  return {seed:seed>>>0, reputation:0, stove:false, items:[]}
}

export function validEvents(value:unknown, day:number):value is Events {
  const state = value as Events
  return !!state && Number.isInteger(state.seed) && state.seed>=0 && state.seed<=0xffffffff &&
    Number.isInteger(state.reputation) && state.reputation>=0 &&
    state.reputation<=Math.min(day-1,eventRules.maxReputation) &&
    typeof state.stove==='boolean' && (day>1 || !state.stove) &&
    Array.isArray(state.items) && (day>1 || !state.items.length) &&
    state.items.every((item,i)=>Object.hasOwn(goals,item) && state.items.indexOf(item)===i)
}

// A separate calendar keeps forecasts independent of sales and menu visits.
const calendar = ['rain','normal','busy','rain','normal','busy','normal','normal'] as const
function outlook(seed:number, day:number) {
  const index = (seed+day-2)%calendar.length
  const actual = day===1 ? 'normal' : calendar[index]
  const forecast = index===3 ? 'busy' : index===5 ? 'rain' : actual
  return {actual,forecast}
}

export function conditions(state:Events, day:number) {
  const {actual,forecast} = outlook(state.seed,day)
  const has = (item:Item)=>state.items.includes(item)
  const bonus = (state.reputation>=eventRules.regularsAt ? eventRules.regularsBonus : 0) +
    (has('tables') ? goals.tables.demand : 0)
  const {cheap,normal,expensive:asked} = eventRules.appeal[actual]
  const expensive = actual==='normal' && has('chicken') ? goals.chicken.normalAppeal : asked
  return {
    actual, forecast, tomorrow:outlook(state.seed,day+1).forecast,
    demand:{cheap:cheap+bonus,normal:normal+bonus,expensive:expensive+bonus} as Demand
  }
}

// A high price needs a full village, or food that is worth it.
export function overpriced(state:Events, day:number, sold:number, income:number) {
  return sold>0 && income/sold>=eventRules.dear && fairPrice(state,day)!=='expensive'
}

// Apply once at rollover. A day without trading leaves reputation unchanged.
export function nextEvents(state:Events, sold:number, unsold:number, dear=false):Events {
  const change = sold===0 ? 0 : sold>=unsold && !dear ? 1 : -1
  return {...state,reputation:Math.max(0,Math.min(eventRules.maxReputation,state.reputation+change))}
}

// The warung items wait for Mama's own warung. The desk needs a school story.
export function offered(state:Events, day:number, own:boolean, story:boolean):Item[] {
  if (day<2) return []
  const year = Math.ceil(day/schoolDays)
  return (Object.keys(goals) as Item[]).filter(item=>!state.items.includes(item) &&
    (fromYear(item) ? story && year>=fromYear(item) : item==='bicycle' || (item==='desk' ? story : own)))
}

export function buyItem(state:Events, stock:Stock, item:Item) {
  const {price} = goals[item]
  if (stock.cash<price) return 'funds'
  return {
    events:{...state,items:[...state.items,item]},
    stock:{...stock,cash:stock.cash-price,spent:stock.spent+price}
  }
}

export function buyStove(state:Events, day:number, stock:Stock, available:number) {
  if (day<2 || state.stove) return 'invalid'
  const price = eventRules.stovePrice
  if (!(Math.min(stock.cash,available)>=price)) return 'funds'
  return {
    events:{...state,stove:true},
    stock:{...stock,cash:stock.cash-price,spent:stock.spent+price}
  }
}

export function cookEnergy(state:Events, quantity:number, base:number) {
  return state.stove ? Math.max(quantity,base-quantity*eventRules.energySaved) : base
}
