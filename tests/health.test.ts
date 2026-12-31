import { test } from 'node:test'
import assert from 'node:assert/strict'
import { closed, condition, overnight, restedHealth } from '../src/core/health.ts'
import { care } from '../src/config/household.ts'
import { Session } from '../src/core/session.ts'
import { clock, spawn } from '../src/config/balance.ts'

test('critical fatigue interrupts a long tick and requires treatment before reopening',()=>{
  const s = new Session()
  s.position = {x:8,z:0}
  s.minute = 360
  s.stock.portions = 100
  s.wellness.health = care.critical+1
  s.wellness.energy = 0
  s.choose(s.open('stall')!,'open')
  s.tick(clock.msPerMinute*300,spawn)
  assert.equal(s.wellness.health,care.critical)
  assert.ok(!s.stall.open)
  const menu = s.open('stall')!
  assert.equal(s.choose(menu,'open'),'invalid')
  s.choose(menu,'cancel')
  s.position = spawn
  s.choose(s.open('home')!,{task:'rest',minutes:60})
  assert.ok(closed(s.wellness.health))
  const cash = s.stock.cash
  const minute = s.minute
  s.choose(s.open('home')!,'treat')
  const restored = Session.restore(s.snapshot())
  assert.equal(restored.stock.cash,cash-care.fee)
  assert.equal(restored.minute,minute+care.minutes)
  restored.minute = 600
  restored.position = {x:8,z:0}
  assert.equal(restored.choose(restored.open('stall')!,'open'),'done')
})

test('critical illness halts cake sales through treatment and family distance permits play',()=>{
  const s = new Session(1,true)
  s.batch!.delivered = 10
  s.wellness.health = 0
  s.tick(120*clock.msPerMinute,spawn)
  s.choose(s.open('home')!,'treat')
  assert.equal(s.batch!.sold,0)
  s.tick(120*clock.msPerMinute,spawn)
  assert.ok(s.batch!.sold>0)
  for (let day=1;day<=3;day++) {
    s.choose(s.open('home')!,'sleep')
    assert.ok(s.continueDay(day))
  }
  assert.equal(s.relationship,'distant')
  assert.ok(s.open('home'))
})

test('four states, mild recovery, critical closure and intervention',()=>{
  assert.deepEqual([100,care.mild,care.severe,care.critical].map(condition),
    ['healthy','mild','severe','critical'])
  assert.equal(condition(restedHealth(care.mild,care.mild+2)),'healthy')
  assert.equal(restedHealth(care.severe,care.severe+2),care.severe)
  assert.ok(closed(restedHealth(care.critical,100)))
  assert.ok(!closed(care.treated))
})

test('short nights accumulate; family strain alone does not stop work',()=>{
  const one = overnight(100,1,180,false,true)
  const two = overnight(one.health,one.bond,180,true,true)
  assert.equal(two.health,100-2*care.sleepLoss-care.missedMealLoss)
  assert.equal(two.bond,0)
  assert.ok(!closed(two.health))
  assert.deepEqual(overnight(two.health,0,care.sleepMinutes,false,false),two)
})
