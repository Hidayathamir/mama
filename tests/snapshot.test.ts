import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Session } from '../src/core/session.ts'
import { clock, spawn } from '../src/config/balance.ts'

test('resume preserves demand, partial time, fatigue and transactions',()=>{
  const s = new Session(3)
  s.choose(s.open('home')!,{task:'cook',quantity:6})
  s.choose(s.talk(s.open('home')!)!,{task:'reply',reply:'together'})
  s.position={x:8,z:0}
  s.choose(s.open('stall')!,'open')
  s.tick(17.5*clock.msPerMinute,spawn)
  const snapshot=s.snapshot()
  const resumed=Session.restore(snapshot)
  assert.deepEqual(resumed.snapshot(),snapshot)
  assert.equal(resumed.stock.cash,108000)
  assert.equal(resumed.reply,'together')
  for(const minutes of [2.5,10,20,40]) {
    for(const game of [s,resumed]) game.tick(minutes*clock.msPerMinute,spawn)
    assert.deepEqual(resumed.snapshot(),s.snapshot())
  }
  assert.equal(snapshot.stock.cash,108000)
})

test('restore drops stale actions, preserves summary and advances once',()=>{
  const s = new Session()
  const menu = s.open('home')!
  const loaded=Session.restore(s.snapshot())
  assert.equal(loaded.menu,null)
  assert.equal(loaded.choose(menu,'sleep'),'invalid')
  s.choose(menu,'sleep')
  const ended=Session.restore(s.snapshot())
  assert.deepEqual(ended.summary,s.summary)
  assert.equal(ended.continueDay(1),true)
  const next=Session.restore(ended.snapshot())
  assert.equal(next.continueDay(1),false)
  assert.equal(next.dayNumber,2)
})

test('reject incompatible or inconsistent data before constructing a session',()=>{
  const data = new Session().snapshot()
  for(const invalid of [null, {}, {...data,version:99}, {...data,day:0},
    {...data,minute:1440}, {...data,remainder:NaN}, {...data,reply:'bad'},
    {...data,position:{x:0,z:3}}, {...data,stock:{...data.stock,cash:1}},
    {...data,stock:{...data.stock,prepared:7}}, {...data,stall:{...data.stall,progress:10}},
    {...data,wellness:{...data.wellness,energy:-1}}]) assert.throws(()=>Session.restore(invalid))
})
