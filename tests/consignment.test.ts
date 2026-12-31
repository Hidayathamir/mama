import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Session, type Choice } from '../src/core/session.ts'
import { owed } from '../src/core/sales.ts'
import { clock, spawn } from '../src/config/balance.ts'

function act(s:Session,action:Choice) {
  s.position = {x:8,z:0}
  return s.choose(s.open('stall')!,action)
}
function morning() {
  const s = new Session(3)
  s.minute = 360
  assert.equal(act(s,'accept'),'done')
  assert.equal(s.stock.cash,100000)
  assert.equal(s.stock.spent,0)
  return s
}

test('accept only when at least one service interval fits before noon',()=>{
  const s = new Session(3)
  s.minute = 719
  assert.equal(act(s,'accept'),'invalid')
  s.choose(s.menu!,'cancel')
  s.minute = 710
  assert.equal(act(s,'accept'),'done')
  const partial = new Session(3)
  partial.minute = 710
  partial.stock.portions = 1
  act(partial,'open')
  partial.tick(9*clock.msPerMinute,spawn)
  assert.equal(partial.minute,719)
  assert.equal(act(partial,'accept'),'done')
})

test('mixed sales, close and reload preserve a single maker payment and return',()=>{
  const s = morning()
  assert.equal(act(s,'accept'),'invalid')
  s.choose(s.menu!,'cancel')
  s.stock.portions = 2
  act(s,'open')
  s.tick(10*clock.msPerMinute,spawn)
  assert.equal(s.stock.cash,108250)
  assert.equal(s.stall.revenue,8000)
  assert.equal(owed(s.stall.tray!),1000)
  assert.equal(act(s,'settle'),'invalid')
  s.choose(s.menu!,'close')
  s.tick(420*clock.msPerMinute,spawn)
  const loaded = Session.restore(s.snapshot())
  const menu = loaded.open('stall')!
  assert.equal(loaded.choose(menu,'settle'),'done')
  assert.equal(loaded.choose(menu,'settle'),'invalid')
  const paid = Session.restore(loaded.snapshot())
  assert.equal(owed(paid.stall.tray!),0)
  assert.equal(act(paid,'settle'),'invalid')
  assert.equal(paid.stock.cash,108250)
  assert.equal(paid.stall.tray!.sold,1)
})

test('sleep preserves obligations, with no stale sales or repeated income',()=>{
  const s = morning()
  act(s,'open')
  s.tick(10*clock.msPerMinute,spawn)
  s.position = spawn
  s.choose(s.open('home')!,'sleep')
  assert.equal(s.summary!.revenue,250)
  const next = Session.restore(s.snapshot())
  next.continueDay(1)
  next.minute = 360
  act(next,'open')
  next.tick(200*clock.msPerMinute,spawn)
  act(next,'close')
  assert.equal(next.dailyCommission,0)
  assert.equal(owed(next.stall.tray!),1000)
  assert.equal(act(next,'settle'),'done')
  assert.equal(act(next,'accept'),'done')
  assert.equal(Session.restore(next.snapshot()).stock.cash,100250)
})

test('only morning warung trays are accepted; zero sales and sell-out reconcile',()=>{
  assert.equal(act(new Session(),'accept'),'invalid')
  const maker = new Session(3,true)
  maker.minute = 360
  assert.equal(act(maker,'accept'),'invalid')
  const none = morning()
  assert.equal(act(none,'settle'),'done')
  act(none,'open')
  none.tick(100*clock.msPerMinute,spawn)
  assert.equal(none.stock.cash,100000)
  const all = morning()
  act(all,'open')
  all.tick(360*clock.msPerMinute,spawn)
  assert.equal(all.stock.cash,101000)
  assert.equal(owed(all.stall.tray!),4000)
  // The warung closes by itself at noon.
  assert.equal(all.stall.open,false)
  assert.equal(act(all,'settle'),'done')
  assert.equal(all.stock.cash,101000)
})

test('migrate older roles and reject invalid trays or spendable maker proceeds',()=>{
  for (const version of [1,2]) {
    const data = new Session(1,version===2).snapshot()
    const {tray,...stall} = data.stall
    const migrated = Session.restore({...data,version,stall}).snapshot()
    assert.equal(migrated.version,new Session().snapshot().version)
    assert.equal(migrated.stall.tray,null)
    assert.equal(!!migrated.batch,version===2)
  }
  const data = morning().snapshot()
  for (const change of [{day:2},{sold:5},{sold:-1},{settled:1},{sold:1}])
    assert.throws(()=>Session.restore({...data,stall:{...data.stall,tray:{...data.stall.tray,...change}}}))
  data.stall.tray!.sold = 1
  data.stock.cash += 1250
  assert.throws(()=>Session.restore(data))
})
