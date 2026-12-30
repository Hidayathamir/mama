import { test } from 'node:test'
import assert from 'node:assert/strict'
import { initialStock } from '../src/core/economy.ts'
import { cashChange, financialRisk, newBudget, payment, settle, validBudget } from '../src/core/household.ts'
import { budget, care } from '../src/config/household.ts'
import { clock } from '../src/config/balance.ts'
import { Session } from '../src/core/session.ts'
import { householdReport } from '../src/household.ts'

test('legacy saves start with an empty budget; v4 rejects incomplete or unbalanced ledgers',()=>{
  const data = new Session().snapshot()
  for (const version of [1,2,3]) {
    const migrated = Session.restore({...data,version,household:undefined}).snapshot()
    assert.deepEqual(migrated,{...data,checkpoints:[]})
  }
  for (const household of [undefined,{}, {...newBudget(),savings:budget.transfer},
    {...newBudget(),routine:budget.basic}, {...newBudget(),resale:budget.resale}])
    assert.throws(()=>Session.restore({...data,household}))
})

test('budget reconciles and survives reload before and after sleep without double charging',()=>{
  const a = new Session()
  a.choose(a.open('home')!,'save')
  a.choose(a.open('home')!,'sleep')
  a.continueDay(1)
  assert.equal(a.household.openingSavings,budget.transfer)
  a.choose(a.open('home')!,'sell')
  a.choose(a.open('home')!,'basic')
  const b = Session.restore(a.snapshot())
  const menu = b.open('home')!
  assert.equal(b.choose(menu,'routine'),'invalid')
  b.choose(menu,'sleep')
  const c = Session.restore(b.snapshot())
  assert.equal(c.stock.cash,initialStock().cash-budget.transfer+budget.resale-budget.basic)
  assert.match(householdReport(c),/Harian: Rp3\.000/)
  assert.ok(c.continueDay(2))
  assert.deepEqual(c.household,newBudget(budget.transfer))
})

const account = () => ({
  stock:initialStock(), household:newBudget(), dayNumber:35, minute:180,
  wellness:{health:100}, batch:null
})

test('grace day, rent exemption, single settlement and reconciliation',()=>{
  const a = account()
  assert.deepEqual(settle({...a,dayNumber:1}).household,newBudget())
  assert.equal(settle({...a,batch:{}}).household.rent,0)
  const result = settle(a)
  assert.equal(result.stock.cash,a.stock.cash-budget.routine-budget.rent-budget.education)
  assert.equal(result.stock.cash,a.stock.cash+cashChange(result.household))
  assert.deepEqual(settle({...a,...result}),result)
  assert.ok(validBudget(result.household,35,false))
  assert.ok(!validBudget(result.household,34,false))
  assert.ok(!validBudget({...result.household,savings:-1},35,false))
})

test('cheapest affordable package; no borrowing, no deferred balance',()=>{
  const a = account()
  a.stock.cash = budget.basic
  assert.equal(payment(a,'routine'),null)
  const result = settle(a)
  assert.equal(result.household.routine,budget.basic)
  assert.equal(result.stock.cash,0)
  assert.ok(result.missedRent && result.missedSchool && !result.missedMeal)
  assert.ok(settle({...a,stock:result.stock}).missedMeal)
})

test('low capital, emergency funds, resale and no remaining recovery',()=>{
  const a = account()
  a.stock.cash = budget.transfer
  a.stock.ingredients = a.stock.prepared = 1
  const saved = {...a,...payment(a,'save')!}
  assert.equal(payment(saved,'save'),null)
  const sale = {...saved,...payment(saved,'sell')!}
  assert.equal(sale.stock.prepared,0)
  assert.equal(payment(sale,'sell'),null)
  assert.equal(financialRisk(sale),'low')
  const recovered = payment(sale,'withdraw')!
  assert.equal(recovered.stock.cash,budget.transfer+budget.resale)
  assert.equal(payment({...sale,...recovered},'withdraw'),null)
  const empty = {...sale,household:newBudget(),stock:{...sale.stock,cash:0}}
  assert.equal(financialRisk(empty),'stranded')
  assert.equal(financialRisk(empty,true),'low')
  assert.equal(financialRisk({...empty,stock:{...empty.stock,portions:1}}),'low')
})

test('treatment requires both time and cash and cannot repeat after recovery',()=>{
  const a = account()
  a.wellness.health = 0
  a.stock.cash = care.fee-1
  assert.equal(payment(a,'treat'),null)
  a.stock.cash++
  assert.equal(payment({...a,minute:clock.lastMinute},'treat'),null)
  const result = payment(a,'treat')!
  assert.equal(result.minutes,care.minutes)
  assert.equal(result.stock.cash,0)
  assert.equal(result.health,care.treated)
  assert.equal(payment({...a,wellness:{health:result.health}},'treat'),null)
})
