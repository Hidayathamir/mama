import { economy, sales } from '../config/balance.ts'
import type { Stock } from './economy.ts'

export class Stall {
  open = false
  sold = 0
  revenue = 0
  private progress = 0
  private seed:number

  constructor(seed:number) {
    this.seed = seed >>> 0
  }

  snapshot() {
    return {seed:this.seed, progress:this.progress, open:this.open, sold:this.sold, revenue:this.revenue}
  }

  static restore(data:ReturnType<Stall['snapshot']>) {
    const stall = new Stall(data.seed)
    stall.progress = data.progress
    stall.open = data.open
    stall.sold = data.sold
    stall.revenue = data.revenue
    return stall
  }

  nextDay() {
    // Keep the demand sequence but discard partial service intervals.
    return new Stall(this.seed)
  }

  private nextDemand(minute:number, tier:Stock['tier']) {
    // One shared draw per service interval, independent of price changes.
    this.seed = (Math.imul(this.seed,1664525)+1013904223) >>> 0
    const draw = this.seed / 2**32
    const peak = minute>=sales.peakStart && minute<sales.peakEnd
    const [two,one] = (peak ? sales.peak : sales.quiet)[tier]
    return draw<two ? 2 : draw<one ? 1 : 0
  }

  advance(minutes:number, endMinute:number, attended:boolean, stock:Stock) {
    if (!this.open || !attended || !stock.portions) return 0
    let intervals = 0
    this.progress += minutes
    while (this.progress >= sales.intervalMinutes) {
      this.progress -= sales.intervalMinutes
      const requested = this.nextDemand(endMinute-this.progress,stock.tier)
      intervals++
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
    return intervals
  }
}
