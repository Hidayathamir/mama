import { economy, wellness } from '../config/balance.ts'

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

export function cost(task:Task, quantity:number) {
  return {
    minutes: economy.setupMinutes[task] + economy.minutes[task] * quantity,
    energy: wellness.cost[task] * quantity,
    rupiah: task === 'buy' ? economy.unitCost * quantity : 0
  }
}

// Calculate a complete replacement. The session commits it after checking time.
export function planOrder(stock:Stock, site:string, order:Order) {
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
  const {minutes,rupiah,energy} = cost(task,quantity)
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
    // Use unprepared ingredients first; prepared units are part of total stock.
    next.prepared = Math.min(stock.prepared,next.ingredients)
  } else {
    if (quantity > stock.ingredients-stock.prepared) return 'unavailable'
    next.prepared += quantity
  }
  return {stock:next,minutes,energy}
}
