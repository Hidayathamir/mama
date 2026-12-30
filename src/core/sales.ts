import { economy, sales } from '../config/balance.ts'
import type { Stock } from './economy.ts'

export class Stall {
  open = false
  sold = 0
  revenue = 0
  private progress = 0
  private interval = 0

  advance(minutes:number, attended:boolean, stock:Stock) {
    if (!this.open || !attended || !stock.portions) return 0
    const previous = this.interval
    this.progress += minutes
    const demand = sales.demand[stock.tier]
    while (this.progress >= sales.intervalMinutes) {
      this.progress -= sales.intervalMinutes
      const requested = demand[this.interval % demand.length]
      this.interval++
      const quantity = Math.min(requested, stock.portions)
      const payment = quantity * economy.prices[stock.tier]
      stock.portions -= quantity
      stock.cash += payment
      this.sold += quantity
      this.revenue += payment
      if (!stock.portions) {
        this.progress = 0
        break
      }
    }
    return this.interval-previous
  }
}
