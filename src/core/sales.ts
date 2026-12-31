import { consignment as terms, economy, sales } from '../config/balance.ts'
import type { Stock } from './economy.ts'
import type { Demand } from './events.ts'

export const even:Demand = {cheap:1,normal:1,expensive:1}

export type Tray = {day:number, sold:number, settled:boolean}
export const commission = (tray:Tray) => tray.sold*(terms.price-terms.maker)
export const owed = (tray:Tray) => tray.settled ? 0 : tray.sold*terms.maker

export class Stall {
  tray:Tray|null = null
  available(day:number) {
    return this.tray?.day===day && !this.tray.settled ? terms.quantity-this.tray.sold : 0
  }
  open = false
  sold = 0
  revenue = 0
  private progress = 0
  get minutesToService() { return sales.intervalMinutes-this.progress }
  private seed:number

  constructor(seed:number) {
    this.seed = seed >>> 0
  }

  snapshot() {
    return {seed:this.seed, progress:this.progress, open:this.open, sold:this.sold, revenue:this.revenue,
      tray:this.tray ? {...this.tray} : null}
  }

  static restore(data:ReturnType<Stall['snapshot']>) {
    const stall = new Stall(data.seed)
    stall.tray = data.tray ? {...data.tray} : null
    stall.progress = data.progress
    stall.open = data.open
    stall.sold = data.sold
    stall.revenue = data.revenue
    return stall
  }

  nextDay() {
    // Keep the demand sequence but discard partial service intervals.
    const next = new Stall(this.seed)
    if (this.tray && !this.tray.settled) next.tray = {...this.tray}
    return next
  }

  nextDemand(minute:number, tier:Stock['tier'],factor=1) {
    // One shared draw per service interval, independent of price changes.
    this.seed = (Math.imul(this.seed,1664525)+1013904223) >>> 0
    const draw = this.seed / 2**32 / factor
    const peak = minute>=sales.peakStart && minute<sales.peakEnd
    const [two,one] = (peak ? sales.peak : sales.quiet)[tier]
    return draw<two ? 2 : draw<one ? 1 : 0
  }

  advance(minutes:number, endMinute:number, attended:boolean, stock:Stock, day=1, demand=even) {
    if (!this.open || !attended || (!stock.portions && !this.available(day))) return 0
    let intervals = 0
    this.progress += minutes
    while (this.progress >= sales.intervalMinutes) {
      this.progress -= sales.intervalMinutes
      const minute = endMinute-this.progress
      if (!stock.portions && minute>terms.until) {
        this.progress = 0
        break
      }
      const requested = stock.portions ? this.nextDemand(minute,stock.tier,demand[stock.tier]) : 0
      intervals++
      const quantity = Math.min(requested, stock.portions)
      const payment = quantity * economy.prices[stock.tier]
      stock.portions -= quantity
      stock.cash += payment
      this.sold += quantity
      this.revenue += payment
      if (this.tray && this.available(day) && minute<=terms.until) {
        const count = Math.min(this.available(day),this.nextDemand(minute,'normal',demand.normal))
        this.tray.sold += count
        stock.cash += count*(terms.price-terms.maker)
      }
      if (!stock.portions && !this.available(day)) {
        this.progress = 0
        break
      }
    }
    return intervals
  }
}
