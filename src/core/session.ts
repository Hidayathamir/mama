import { clock, consignment, economy, family, hours, sales, spawn, wellness } from '../config/balance.ts'
import { Wellness } from './wellness.ts'
import { closed, condition, overnight, restedHealth } from './health.ts'
import { bills, isPayment, newBudget, payment, settle, type Payment } from './household.ts'
import { move, nearby, type Point } from './map.ts'
import { initialStock, planOrder, type Order } from './economy.ts'
import { commission, Stall } from './sales.ts'
import { lastDay, validateSnapshot } from './snapshot.ts'
import { cakeDay, due, sellCakes, type CakeDay } from './cakes.ts'
import { initialEvents, nextEvents, conditions, buyItem, buyStove, cookEnergy, offered, overpriced, type Demand, type Item } from './events.ts'
import { atBedtime, failure, initialRisk } from './recovery.ts'
import { Checkpoints } from './checkpoints.ts'
import { customers, isSpecial, newStory, openingCost, openingReserve, workingReserve, openingYear, schoolDays, trustedAt, type Story } from './story.ts'
import { enroll, finishYear, schoolOptions, studyDay } from './education.ts'

type Interruption = 'hidden' | 'blur' | 'pagehide' | 'portrait' | 'welcome'
type Site = NonNullable<ReturnType<typeof nearby>>['id']
type Menu = Readonly<{site:Site, dialogue?:boolean}>
export type Reply = 'together'|'prepare'|'explain'
export type Choice = 'upgrade'|Payment|'accept'|'settle'|'deliver'|'collect'|'sleep'|'inspect'|'cancel'|'open'|'close'|Order|{task:'improve',item:Item}|{task:'rest',minutes:number}|{task:'reply',reply:Reply}

export class Session {
  reply:Reply|null = null
  private bond = family.initial
  get relationship():'close'|'distant'|'good' {
    return this.bond>=family.close ? 'close' : this.bond<=family.distant ? 'distant' : 'good'
  }
  stock = initialStock()
  household = newBudget()
  wellness = new Wellness()
  private day = 1
  get dayNumber() { return this.day }
  private openingState() {
    return {
      cash:this.stock.cash, energy:this.wellness.energy, health:this.wellness.health,
      relationship:this.relationship
    }
  }
  private start = this.openingState()
  private get sleepMinutes() { return 24*60-this.minute+clock.startMinute }

  // A big day for the child asks for more of the morning.
  get special() { return !!this.story && isSpecial(this.day) }
  care(reply:Reply) {
    const special = this.special ? family.special : null
    const {minutes,energy,change} = {energy:0,...family[reply]}
    return {
      minutes:special && reply==='together' ? special.minutes : minutes,
      energy:special && reply==='together' ? special.energy : energy,
      change:special ? special[reply] : change
    }
  }
  // Only the finished day decides. The summary shows it and the next morning keeps it.
  private get nextEvents() {
    const {sold,remaining,tray} = this.summary!
    const own = this.batch ? economy.prices[this.batch.tier]*sold : this.stall.revenue
    return nextEvents(this.events,sold+(tray?.day===this.day ? tray.sold : 0),remaining,
      overpriced(this.events,this.day,sold,own))
  }
  get reputationNews() {
    if (!this.finished) return null
    const {sold} = this.summary!
    return {change:this.nextEvents.reputation-this.events.reputation,
      dear:overpriced(this.events,this.day,sold,this.batch ? economy.prices[this.batch.tier]*sold : this.stall.revenue)}
  }

  continueDay(completedDay:number) {
    if (this.story?.education.pending || this.story?.education.ending) return false
    if (!this.finished || this.inactive || completedDay!==this.day || failure(this.risk) || this.day>=lastDay) return false
    this.events = this.nextEvents
    // Forgetting a big day hurts as much as saying no.
    if (this.special && !this.reply) this.bond = Math.max(0,this.bond+family.special.prepare)
    const night = overnight(this.wellness.health,this.bond,this.sleepMinutes,
      bills(this.day,!!this.batch).routine && !this.household.routine,!this.reply)
    this.wellness.health = night.health
    this.bond = night.bond
    const missedRent = bills(this.day,!!this.batch).rent && !this.household.rent
    this.household = newBudget(this.household.savings,missedRent)
    this.wellness.sleep(this.sleepMinutes)
    this.stock = {...this.stock,portions:0,spent:0}
    if (this.story?.opening) {
      this.batch = null
      this.events.reputation = 0
    } else if (this.batch) this.batch = cakeDay(due(this.batch))
    if (this.story) {
      // The price is a decision for one day. Yesterday's rush price must not stay.
      this.stock.tier = 'normal'
      this.story.opening = false
      this.story.tuition = 0
      this.story.summary = ''
    }
    this.stall = this.stall.nextDay()
    this.start = this.openingState()
    this.day++
    this.position = spawn
    this.minute = clock.startMinute
    this.remainder = this.restMinutes = 0
    this.rate = 1
    this.reply = null
    this.finished = false
    if (!this.story || (this.day-1)%schoolDays===0) this.points.record(this.state())
    return true
  }
  private restMinutes = 0
  private finished = false
  get dayFinished() { return this.finished }
  get summary() {
    if (!this.finished) return null
    const batch = this.batch
    const sold = batch?.sold ?? this.stall.sold
    const remaining = this.stock.portions + (batch ? batch.delivered-batch.sold : 0)
    return {
      ...(batch ? {cakes:{...batch}} : {}),
      ...(this.stall.tray ? {tray:{...this.stall.tray}} : {}),
      day:this.day, morningEnergy:this.wellness.morningEnergy(this.sleepMinutes),
      start:{...this.start}, minute:this.minute,
      cash:this.stock.cash, spent:this.stock.spent, revenue:batch?.collected ?? this.stall.revenue+this.dailyCommission,
      produced:remaining+sold, sold,
      remaining, ingredients:this.stock.ingredients,
      prepared:this.stock.prepared, tier:this.stock.tier,
      energy:this.wellness.energy, health:this.wellness.health,
      restMinutes:this.restMinutes, relationship:this.relationship, reply:this.reply
    }
  }
  stall:Stall
  get dailyCommission() {
    const tray = this.stall.tray
    return tray?.day===this.day ? commission(tray) : 0
  }
  // In the story, makers wait until the new stall has earned some trust.
  get trusted() { return !this.story || this.events.reputation>=trustedAt }
  get canAccept() {
    const tray = this.stall.tray
    return !this.batch && this.trusted && !this.household.rentClosure && (!tray || (tray.settled && tray.day<this.day)) &&
      this.minute>=consignment.from && this.minute+this.stall.minutesToService<=consignment.until
  }
  batch:CakeDay|null = null
  events:ReturnType<typeof initialEvents>
  story:Story|null
  constructor(seed=1, cakeBusiness=false, story=false) {
    this.story = story ? newStory(seed) : null
    this.events = initialEvents(seed)
    this.stall = new Stall(seed)
    if (cakeBusiness) {
      this.batch = cakeDay()
      this.stock.ingredients = 0
    }
    this.points.record(this.state())
  }

  risk = initialRisk()
  get businessCost() { return openingCost }
  get offered() { return offered(this.events,this.day,!this.batch,!!this.story) }
  get funds() { return this.stock.cash+this.household.savings }
  // Large choices may use savings, but always leave cash to keep working.
  private pay(amount:number,reserve=workingReserve) {
    const needed = amount+reserve
    if (this.stock.cash<needed) {
      const result = payment(this,'withdraw')
      if (!result || result.stock.cash<needed) return false
      this.household = result.household
      this.stock = result.stock
    }
    this.stock.cash -= amount
    return true
  }
  get canOpenBusiness() {
    return !!(this.story && this.batch && this.finished && !this.inactive &&
      !this.story.opening && !this.story.education.pending && !this.story.education.ending &&
      !this.risk.financial && !this.risk.critical && !due(this.batch) &&
      this.story.education.year>=openingYear && this.events.reputation>=trustedAt &&
      this.funds>=openingCost+openingReserve)
  }
  openBusiness() {
    if (!this.canOpenBusiness || !this.story) return false
    if (!this.pay(openingCost,openingReserve)) return false
    this.story.opening = true
    return true
  }
  enroll(advanced:boolean) {
    if (!this.story?.education.pending || !this.finished || this.inactive || failure(this.risk)) return false
    const option = schoolOptions(this.story.education).find(o=>o.advanced===advanced)
    if (!option?.available || (option.cost && !this.pay(option.cost))) return false
    this.story.education = enroll(this.story.education,advanced)
    this.story.tuition = option.cost
    return true
  }
  private points = new Checkpoints<ReturnType<Session['state']>>()
  get mornings() { return this.points.days }
  rollback(day:number):Session {
    if (!failure(this.risk)) throw new Error('Recovery unavailable')
    return Session.restore(this.points.rollback(day))
  }
  snapshot() {
    return {...this.state(),checkpoints:this.points.snapshot()}
  }
  private state() {
    return {
      version:7 as const, story:structuredClone(this.story), risk:{...this.risk}, events:{...this.events}, household:{...this.household}, batch:this.batch ? {...this.batch} : null,
      day:this.day, minute:this.minute, remainder:this.remainder,
      finished:this.finished, manual:this.manual, position:{...this.position},
      start:{...this.start}, stock:{...this.stock}, stall:this.stall.snapshot(),
      wellness:this.wellness.snapshot(), restMinutes:this.restMinutes,
      reply:this.reply, bond:this.bond
    }
  }

  static restore(value:unknown) {
    const data = validateSnapshot(value)
    const session = new Session()
    session.story = data.story
    session.risk = {...data.risk}
    session.points = new Checkpoints()
    session.points.load(data,data.checkpoints,raw=>{
      if ((raw as {version?:number}).version!==data.version) throw new Error('Invalid checkpoint version')
      const {checkpoints,...state} = validateSnapshot({...raw as object,checkpoints:[]})
      return state
    })
    session.batch = data.batch ? {...data.batch} : null
    session.day = data.day
    session.minute = data.minute
    session.remainder = data.remainder
    session.finished = data.finished
    session.manual = data.manual
    session.position = {...data.position}
    session.start = {...data.start}
    session.stock = {...data.stock}
    session.household = {...data.household}
    session.events = {...data.events}
    session.stall = Stall.restore(data.stall)
    // Older saves could keep the warung open at night.
    if (data.minute<hours.open || data.minute>=hours.close) session.stall.open = false
    session.wellness = Wellness.restore(data.wellness)
    session.restMinutes = data.restMinutes
    session.reply = data.reply
    session.bond = data.bond
    return session
  }
  get childAvailable() {
    return !this.finished && !this.reply && this.minute>=family.from && this.minute<family.until
  }
  position = spawn
  minute = clock.startMinute
  rate = 1
  manual = false
  menu:Menu | null = null
  private interruptions = new Set<Interruption>()
  private remainder = 0

  get inactive() { return this.interruptions.size > 0 }
  get paused() { return this.finished || this.inactive || this.manual || this.menu !== null }

  interrupt(reason:Interruption, active:boolean) {
    if (active) this.interruptions.add(reason)
    else this.interruptions.delete(reason)
    if (active) this.rate = 1
  }

  togglePause() {
    if (this.finished || this.inactive || this.menu) return
    this.manual = !this.manual
    this.rate = 1
  }

  toggleSpeed() {
    if (!this.paused && this.minute < clock.lastMinute)
      this.rate = this.rate === 1 ? clock.fastRate : 1
  }

  tick(ms:number, axis:Point) {
    if (this.paused || !Number.isFinite(ms) || ms <= 0) return
    this.position = move(this.position,axis,ms/1000)
    this.remainder += ms*this.rate
    const elapsed = Math.floor(this.remainder/clock.msPerMinute)
    this.remainder %= clock.msPerMinute
    this.advance(Math.min(clock.lastMinute-this.minute,elapsed))
  }

  // What Mama is waiting for when no decision is open.
  get waiting():'child'|'sales'|null {
    if (this.paused) return null
    if (!this.reply && this.minute<family.from) return 'child'
    const selling = this.batch
      ? !this.batch.settled && this.batch.sold<this.batch.delivered && !closed(this.wellness.health)
      : this.stall.open && nearby(this.position)?.id==='stall' &&
        (this.stock.portions>0 || (this.stall.available(this.day)>0 && this.minute<consignment.until))
    return selling && this.minute<hours.close ? 'sales' : null
  }
  // Run the ordinary clock, minute by minute, until something needs attention.
  wait() {
    const reason = this.waiting
    if (!reason) return false
    const {energy,health} = this.wellness
    const child = this.childAvailable
    do this.advance(1)
    while (this.waiting===reason && this.childAvailable<=child &&
      !(energy>wellness.low && this.wellness.energy<=wellness.low) &&
      condition(this.wellness.health)===condition(health))
    this.rate = 1
    return true
  }

  private advance(minutes:number) {
    if (!minutes) return
    const wasAvailable = this.childAvailable
    this.minute += minutes
    if (!wasAvailable && this.childAvailable) this.rate = 1
    const crowd = this.story ? customers(!!this.batch,this.events.reputation) : 1
    const {cheap,normal,expensive} = conditions(this.events,this.day).demand
    const demand:Demand = {cheap:cheap*crowd,normal:normal*crowd,expensive:expensive*crowd}
    const end = Math.min(this.minute,hours.close)
    const trading = Math.max(0,end-Math.max(hours.open,this.minute-minutes))
    if (this.batch && !closed(this.wellness.health)) sellCakes(this.batch,this.stall,trading,end,demand)
    // Check for critical illness after each service interval, even on long ticks.
    const attended = nearby(this.position)?.id==='stall'
    for (let left=trading; left>0 && this.stall.open && attended && !closed(this.wellness.health);) {
      const step = Math.min(left,sales.intervalMinutes)
      left -= step
      const intervals = this.stall.advance(step,end-left,attended,this.stock,this.day,demand)
      const before = this.wellness.energy
      this.wellness.work(intervals*wellness.cost.service)
      if (before>wellness.low && this.wellness.energy<=wellness.low) this.rate = 1
    }
    if (closed(this.wellness.health)) {
      this.stall.open = false
      this.rate = 1
    }
    if (this.stall.open && this.minute>=hours.close) {
      this.stall.open = false
      this.rate = 1
    }
    if (this.minute === clock.lastMinute) this.rate = 1
  }

  open(site:Site) {
    if (this.paused || nearby(this.position)?.id !== site) return
    this.rate = 1
    // Object identity binds each choice to one opening in this session.
    this.menu = {site}
    return this.menu
  }

  talk(menu:Menu) {
    if (!menu || menu!==this.menu || menu.dialogue || this.inactive || this.manual ||
        !this.childAvailable || menu.site!=='home' || nearby(this.position)?.id!=='home') return
    this.menu = {site:'home',dialogue:true}
    return this.menu
  }

  choose(menu:Menu, action:Choice) {
    if (!menu || this.menu !== menu || this.inactive || this.manual) return 'invalid'
    if (action === 'cancel') {
      this.menu = null
      return 'cancelled'
    }
    if (nearby(this.position)?.id !== menu.site) return 'invalid'
    if (menu.dialogue) {
      if (!this.childAvailable || typeof action!=='object' || action?.task!=='reply') return 'invalid'
      const reply = action.reply
      if (reply!=='together' && reply!=='prepare' && reply!=='explain') return 'invalid'
      const {minutes,energy,change} = this.care(reply)
      if (reply!=='explain') {
        if (this.minute+minutes>clock.lastMinute) return 'limit'
        if (this.wellness.energy<energy) return 'energy'
        this.wellness.work(energy)
        this.menu = null
        this.advance(minutes)
      } else {
        const result = this.apply('home',{task:'rest',minutes})
        if (result!=='done') return result
      }
      this.reply = reply
      this.bond = Math.max(0,Math.min(100,this.bond+change))
      return 'done'
    }
    if (typeof action==='object' && action?.task==='reply') return 'invalid'
    if (typeof action==='object' && action?.task==='improve') {
      if (menu.site!=='home' || !this.offered.includes(action.item)) return 'invalid'
      const result = buyItem(this.events,this.stock,action.item)
      if (typeof result==='string') return result
      this.events = result.events
      this.stock = result.stock
      this.menu = null
      return 'done'
    }
    if (action==='upgrade') {
      if (menu.site!=='home') return 'invalid'
      const result = buyStove(this.events,this.day,this.stock,this.stock.cash)
      if (typeof result==='string') return result
      this.events = result.events
      this.stock = result.stock
      this.menu = null
      return 'done'
    }
    if (isPayment(action)) {
      if (menu.site!=='home') return 'invalid'
      const result = payment(this,action)
      if (!result) return 'invalid'
      this.household = result.household
      this.stock = result.stock
      this.menu = null
      this.advance(result.minutes)
      this.wellness.health = result.health
      return 'done'
    }
    if (this.household.rentClosure && action==='open') return 'invalid'
    if (closed(this.wellness.health) && (action==='open' || action==='deliver' || action==='accept'))
      return 'invalid'
    if (action==='accept' || action==='settle') {
      if (this.batch || menu.site!=='stall') return 'invalid'
      if (action==='accept') {
        if (!this.canAccept) return 'invalid'
        this.stall.tray = {day:this.day,sold:0,settled:false}
      } else {
        const tray = this.stall.tray
        if (!tray || tray.settled || this.stall.open) return 'invalid'
        // Release the reserved proceeds and return all remaining cakes together.
        tray.settled = true
      }
      this.menu = null
      return 'done'
    }
    if (action==='deliver' || action==='collect') {
      const batch = this.batch
      if (!batch || menu.site!=='stall') return 'invalid'
      if (action==='deliver') {
        if (batch.delivered || !this.stock.portions) return 'noBatch'
        if (this.minute>=hours.close) return 'late'
        batch.delivered = this.stock.portions
        batch.tier = this.stock.tier
        this.stock.portions = 0
      } else {
        if (!due(batch) && (!batch.delivered || batch.settled)) return 'invalid'
        const amount = due(batch)
        this.stock.cash += amount
        batch.collected += amount
        if (batch.delivered) batch.settled = true
        batch.progress = 0
      }
      this.menu = null
      return 'done'
    }
    if (this.batch?.delivered && typeof action==='object' && action?.task==='price') return 'locked'
    if (action==='sleep') {
      if (menu.site!=='home') return 'invalid'
      const bill = settle(this)
      this.stock = bill.stock
      this.household = bill.household
      this.risk = atBedtime(this)
      if (this.story && !failure(this.risk)) {
        const came = this.reply==='together'
        if (this.special) this.story.moments.push({year:Math.ceil(this.day/schoolDays),came})
        const child = studyDay(this.story.education,came || (this.reply==='explain' && !this.special),
          this.relationship==='close',!bill.missedSchool,this.special,this.events.items.includes('desk'))
        this.story.education = this.day%schoolDays===0 ? finishYear(child) : child
      }
      this.stall.open = false
      this.menu = null
      this.finished = true
      return 'done'
    }
    if (action==='open' || action==='close') {
      if (this.batch || menu.site!=='stall' || this.stall.open===(action==='open')) return 'invalid'
      if (action==='open' && this.minute<hours.open) return 'early'
      if (action==='open' && this.minute>=hours.close) return 'late'
      this.stall.open = action==='open'
      this.menu = null
      return 'done'
    }
    return this.apply(menu.site,action)
  }

  private apply(site:Site,action:'inspect'|Order|{task:'rest',minutes:number}) {
    if (typeof action==='object' && action?.task==='rest') {
      if (site!=='home' || !wellness.restMinutes.includes(action.minutes)) return 'invalid'
      if (this.minute+action.minutes>clock.lastMinute) return 'limit'
      this.menu = null
      const before = this.wellness.health
      this.wellness.rest(action.minutes)
      this.wellness.health = restedHealth(before,this.wellness.health)
      this.restMinutes += action.minutes
      this.advance(action.minutes)
      return 'done'
    }
    const plan = action === 'inspect'
      ? {stock:this.stock,minutes:clock.inspectMinutes,energy:0}
      : planOrder(this.stock,site,action,this.events.items.includes('bicycle'))
    if (typeof plan === 'string') return plan
    const task = typeof action==='object' && action.task
    if (task==='buy' && this.minute>=hours.market) return 'marketClosed'
    // Food that is ready after closing time cannot be sold.
    if (task==='cook' && this.minute+plan.minutes>=hours.close) return 'cookLate'
    if (this.minute + plan.minutes > clock.lastMinute) return 'limit'
    if (typeof action==='object' && action.task==='cook')
      plan.energy = cookEnergy(this.events,action.quantity,plan.energy)
    if (this.wellness.energy < plan.energy) return 'energy'
    this.wellness.work(plan.energy)
    this.stock = plan.stock
    this.menu = null
    this.advance(plan.minutes)
    return 'done'
  }
}
