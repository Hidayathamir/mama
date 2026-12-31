import { economy, wellness } from '../config/balance.ts'
import { goals } from './events.ts'

export type Tier = keyof typeof economy.prices
export type Task = keyof typeof economy.minutes
export type Order = { task:Task, quantity:number } | { task:'price', tier:Tier }

export function initialStock() {
  return {
    cash: economy.initialCash, ingredients: economy.initialIngredients,
    prepared: 0, portions: 0, spent: 0, tier: 'normal' as Tier
  }
}
export type Stock = ReturnType<typeof initialStock>

// Work done the evening before makes the morning shorter and lighter.
export type Help = {prepared?:number, bicycle?:boolean}
export function cost(task:Task, quantity:number, {prepared=0,bicycle=false}:Help={}) {
  const ready = task==='cook' ? Math.min(prepared,quantity) : 0
  const saved = Math.min(economy.preparedSaves.most,ready*economy.preparedSaves.minutes) +
    (task==='buy' && bicycle ? goals.bicycle.minutes : 0)
  return {
    minutes: economy.setupMinutes[task] + economy.minutes[task] * quantity - saved,
    energy: wellness.cost[task] * quantity - ready * economy.preparedSaves.energy,
    rupiah: task === 'buy' ? economy.unitCost * quantity : 0
  }
}

// Calculate a complete replacement. The session commits it after checking time.
export function planOrder(stock:Stock, site:string, order:Order, bicycle=false) {
  if (!order || typeof order !== 'object') return 'invalid'
  if (order.task === 'price') {
    if (site !== 'stall' || typeof order.tier !== 'string' ||
        !Object.hasOwn(economy.prices,order.tier)) return 'invalid'
    return {stock:{...stock,tier:order.tier}, minutes:0, energy:0}
  }
  const {task,quantity} = order
  if (task !== 'buy' && task !== 'cook' && task !== 'prepare') return 'invalid'
  if (site !== (task === 'buy' ? 'market' : 'home')) return 'invalid'
  if (!Number.isSafeInteger(quantity) || quantity < 1 || quantity > economy.maxQuantity)
    return 'quantity'
  const {minutes,rupiah,energy} = cost(task,quantity,{prepared:stock.prepared,bicycle})
  const next = {...stock}
  if (task === 'buy') {
    if (stock.cash < rupiah) return 'funds'
    next.cash -= rupiah
    next.spent += rupiah
    next.ingredients += quantity
  } else if (task === 'cook') {
    if (quantity > stock.ingredients) return 'stock'
    next.ingredients -= quantity
    next.portions += quantity
    // Prepared units are part of the total stock and go into the pan first.
    next.prepared = Math.max(0,stock.prepared-quantity)
  } else {
    if (quantity > stock.ingredients-stock.prepared) return 'unavailable'
    next.prepared += quantity
  }
  return {stock:next,minutes,energy}
}
