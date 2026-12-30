import type { Stock } from './economy.ts'

// Playtest values. Keep the first morning neutral for both businesses.
export const eventRules = {
  stovePrice:24_000, energySaved:1, maxReputation:5, regularsAt:3,
  rainFactor:.55, crowdFactor:1.35, regularsBonus:.12
}

export type Events = {seed:number, reputation:number, stove:boolean}

export function initialEvents(seed:number):Events {
  return {seed:seed>>>0, reputation:0, stove:false}
}

export function validEvents(value:unknown, day:number):value is Events {
  const state = value as Events
  return !!state && Number.isInteger(state.seed) && state.seed>=0 && state.seed<=0xffffffff &&
    Number.isInteger(state.reputation) && state.reputation>=0 &&
    state.reputation<=Math.min(day-1,eventRules.maxReputation) &&
    typeof state.stove==='boolean' && (day>1 || !state.stove)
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
  const factor = actual==='rain' ? eventRules.rainFactor :
    actual==='busy' ? eventRules.crowdFactor : 1
  return {
    actual, forecast, tomorrow:outlook(state.seed,day+1).forecast,
    demand:factor+(state.reputation>=eventRules.regularsAt ? eventRules.regularsBonus : 0)
  }
}

// Apply once at rollover. A day without trading leaves reputation unchanged.
export function nextEvents(state:Events, sold:number, unsold:number):Events {
  const change = sold===0 ? 0 : sold>=unsold ? 1 : -1
  return {...state,reputation:Math.max(0,Math.min(eventRules.maxReputation,state.reputation+change))}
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
