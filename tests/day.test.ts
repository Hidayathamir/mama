import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Session } from '../src/core/session.ts'
import { clock, spawn } from '../src/config/balance.ts'

test('T11: reconcile a working day and block all further sales and actions',()=>{
  const s = new Session()
  assert.equal(s.summary,null)
  s.position = {x:-8,z:0}
  s.choose(s.open('market')!,{task:'buy',quantity:10})
  s.position = spawn
  s.choose(s.open('home')!,{task:'cook',quantity:4})
  s.position = {x:8,z:0}
  const stall = s.open('stall')!
  assert.equal(s.choose(stall,'sleep'),'invalid')
  s.choose(stall,'open')
  s.tick(20*clock.msPerMinute,spawn)
  s.position = spawn
  s.choose(s.open('home')!,{task:'rest',minutes:60})
  s.choose(s.open('home')!,{task:'prepare',quantity:3})
  s.choose(s.talk(s.open('home')!)!,{task:'reply',reply:'together'})
  const menu = s.open('home')!
  assert.equal(s.choose(menu,'sleep'),'done')
  assert.equal(s.stall.open,false)
  const day = s.summary!
  assert.deepEqual(day,{
    start:{cash:100000,energy:60,health:100,relationship:'good'},
    minute:339,cash:76000,spent:40000,revenue:16000,produced:4,sold:2,
    remaining:2,ingredients:12,prepared:3,tier:'normal',energy:41,health:100,
    restMinutes:60,relationship:'close',reply:'together'
  })
  assert.equal(day.cash,day.start.cash+day.revenue-day.spent)
  assert.equal(day.produced,day.sold+day.remaining)
  assert.equal(s.choose(menu,'sleep'),'invalid')
  assert.equal(s.choose(menu,{task:'cook',quantity:1}),'invalid')
  assert.equal(s.open('home'),undefined)
  s.togglePause()
  s.toggleSpeed()
  s.tick(60000,{x:1,z:0})
  assert.deepEqual(s.position,spawn)
  assert.deepEqual(s.summary,day)
})

test('T08/T11: empty resources at the clock limit do not prevent sleep',()=>{
  const s = new Session()
  s.minute = clock.lastMinute
  s.stock.cash = 0
  s.stock.spent = 100000
  s.wellness.energy = 0
  s.wellness.health = 0
  const menu = s.open('home')!
  s.interrupt('hidden',true)
  assert.equal(s.choose(menu,'sleep'),'invalid')
  s.interrupt('hidden',false)
  assert.equal(s.choose(menu,'sleep'),'done')
  assert.equal(s.summary?.cash,0)
  assert.equal(s.summary?.minute,1439)
  assert.equal(s.summary?.reply,null)
  assert.equal(s.summary?.energy,0)
  assert.equal(s.summary?.health,0)
  assert.equal(new Session().summary,null)
})
