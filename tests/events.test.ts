import test from 'node:test'
import assert from 'node:assert/strict'
import { buyStove, conditions, cookEnergy, eventRules, buyItem, fairPrice, goals, initialEvents, nextEvents, overpriced, validEvents, type Item } from '../src/core/events.ts'
import { initialStock, planOrder, type Tier } from '../src/core/economy.ts'
import { Stall } from '../src/core/sales.ts'
import { cakeDay, sellCakes } from '../src/core/cakes.ts'

test('weather changes purchases in both businesses with the same customer draws',()=>{
  const totals = [2,4].map(day=>{
    const factor = conditions(initialEvents(3),day).demand
    const stock = {...initialStock(),portions:100}
    const stall = new Stall(3)
    stall.open = true
    stall.advance(300,800,true,stock,day,factor)
    const batch = {...cakeDay(),delivered:100}
    sellCakes(batch,new Stall(3),300,800,factor)
    assert.equal(batch.sold,stall.sold)
    return batch.sold
  })
  assert.ok(totals[0]<totals[1])
})

test('rain contradicts the forecast; Mama can cook a smaller batch',()=>{
  const state = initialEvents(3)
  assert.equal(conditions(state,1).demand.normal,1)
  assert.equal(conditions(state,1).tomorrow,'busy')
  const today = conditions(JSON.parse(JSON.stringify(state)),2)
  assert.equal(today.forecast,'busy')
  assert.equal(today.actual,'rain')
  assert.ok(today.demand.normal<1)
  assert.ok(conditions(state,4).demand.normal>1)
  const order = planOrder(initialStock(),'home',{task:'cook',quantity:today.actual==='rain'?2:6})
  assert.ok(typeof order==='object')
  assert.equal(order.stock.portions,2)
  assert.equal(order.stock.ingredients,4)
})

test('only trading changes reputation; regulars increase potential demand',()=>{
  const start = initialEvents(3)
  assert.deepEqual(nextEvents(start,0,0),start)
  let state = start
  for (let i=0;i<10;i++) state = nextEvents(state,3,0)
  assert.equal(state.reputation,eventRules.maxReputation)
  assert.ok(conditions(state,12).demand.normal>conditions(start,12).demand.normal)
  assert.equal(nextEvents(state,1,4).reputation,state.reputation-1)
})

test('stove uses spendable funds once and reduces cooking work',()=>{
  const state = initialEvents(3)
  const price = eventRules.stovePrice
  const stock = initialStock()
  assert.equal(buyStove(state,1,stock,price),'invalid')
  assert.equal(buyStove(state,2,stock,price-1),'funds')
  const result = buyStove(state,2,stock,price)
  assert.ok(typeof result==='object')
  assert.equal(result.stock.cash,stock.cash-price)
  assert.equal(result.stock.spent,price)
  assert.equal(buyStove(result.events,2,result.stock,price),'invalid')
  assert.equal(cookEnergy(state,2,8),8)
  assert.equal(cookEnergy(result.events,2,8),6)
  assert.equal(validEvents(result.events,2),true)
  assert.equal(validEvents(result.events,1),false)
  for (const bad of [{seed:-1},{reputation:2},{stove:1}])
    assert.equal(validEvents({...state,...bad},2),false)
})

test('no price is best on every kind of day, and a dear price costs reputation',()=>{
  const best = new Set<string>()
  for (const items of [[],['chicken']] as Item[][]) for (const day of [2,4,5]) {
    const state = {...initialEvents(3),items}
    const {actual,demand} = conditions(state,day)
    // Ten portions in the crowd of a warung that is still growing.
    const income = (tier:Tier)=>{
      let total = 0
      for (let seed=0;seed<200;seed++) {
        const stock = {...initialStock(),cash:0,portions:10,tier}
        const stall = new Stall(Math.imul(seed,2654435761)>>>0)
        stall.open = true
        const crowd = {cheap:demand.cheap*.65,normal:demand.normal*.65,expensive:demand.expensive*.65}
        stall.advance(360,720,true,stock,day,crowd)
        total += stock.cash
      }
      return total/200
    }
    const winner = (['cheap','normal','expensive'] as const).reduce((a,b)=>income(b)>income(a) ? b : a)
    console.log(actual,items.join(),'mean income cheap / normal / expensive',income('cheap'),income('normal'),income('expensive'))
    assert.equal(winner,fairPrice(state,day))
    if (!items.length) best.add(winner)
  }
  assert.equal(best.size,3)
  const start = {...initialEvents(3),reputation:3}
  assert.equal(overpriced(start,5,6,60000),true)
  assert.equal(overpriced(start,4,6,60000),false)
  assert.equal(overpriced(start,5,6,48000),false)
  assert.equal(nextEvents(start,6,0,true).reputation,2)
})
