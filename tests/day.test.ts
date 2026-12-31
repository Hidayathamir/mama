import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Session } from '../src/core/session.ts'
import { clock, spawn } from '../src/config/balance.ts'

test('T11: reconcile a working day and block all further sales and actions',()=>{
  const s = new Session(3)
  const initialSummary = s.summary
  assert.equal(initialSummary,null)
  s.choose(s.open('home')!,{task:'cook',quantity:4})
  s.position = {x:8,z:0}
  const stall = s.open('stall')!
  assert.equal(s.choose(stall,'sleep'),'invalid')
  s.choose(stall,'open')
  s.tick(20*clock.msPerMinute,spawn)
  s.position = {x:-8,z:0}
  s.choose(s.open('market')!,{task:'buy',quantity:10})
  s.position = spawn
  s.choose(s.open('home')!,{task:'rest',minutes:60})
  s.choose(s.open('home')!,{task:'prepare',quantity:3})
  const menu = s.open('home')!
  assert.equal(s.choose(menu,'sleep'),'done')
  assert.equal(s.stall.open,false)
  const day = s.summary!
  assert.deepEqual(day,{
    day:1,morningEnergy:100,
    start:{cash:100000,energy:60,health:100,relationship:'good'},
    minute:770,cash:76000,spent:40000, tips:0,revenue:16000,produced:4,sold:2,
    remaining:2,ingredients:12,prepared:3,tier:'normal',energy:46,health:100,
    restMinutes:60,relationship:'good',reply:null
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
  assert.equal(s.continueDay(1),true)
  assert.equal(s.continueDay(1),false)
  assert.equal(s.dayNumber,2)
  const morningSummary = s.summary
  assert.equal(morningSummary,null)
  assert.deepEqual(s.stock,{cash:76000,spent:0,ingredients:12,prepared:3,portions:0,tier:'normal'})
  assert.equal(s.stall.sold,0)
  assert.equal(s.stall.revenue,0)
  assert.equal(s.stall.open,false)
  s.choose(s.open('home')!,'sleep')
  const second = s.summary!
  assert.equal(second.start.cash,76000)
  assert.equal(second.produced,0)
  assert.equal(second.restMinutes,0)
  assert.equal(s.continueDay(1),false)
  assert.equal(s.continueDay(2),true)
  assert.equal(s.dayNumber,3)
  assert.equal(day.remaining,2)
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
  s.interrupt('hidden',true)
  assert.equal(s.continueDay(1),false)
  s.interrupt('hidden',false)
  assert.equal(s.continueDay(1),true)
  assert.equal(s.wellness.energy,36)
  assert.equal(s.wellness.health,0)
  assert.equal(s.stock.cash,0)
  assert.equal(s.minute,180)
  assert.equal(new Session().summary,null)
})

test('new morning preserves the relationship but renews the conversation',()=>{
  const s = new Session()
  assert.equal(s.continueDay(1),false)
  s.minute=360
  const old = s.talk(s.open('home')!)!
  s.choose(old,{task:'reply',reply:'together'})
  s.wellness.health=84
  s.minute=23*60
  s.tick(650,spawn)
  s.choose(s.open('home')!,'sleep')
  assert.equal(s.summary?.morningEnergy,100)
  s.continueDay(1)
  s.tick(100,spawn)
  assert.equal(s.minute,180)
  assert.equal(s.wellness.health,78)
  assert.equal(s.relationship,'close')
  assert.equal(s.reply,null)
  assert.equal(s.childAvailable,false)
  s.minute=360
  assert.equal(s.childAvailable,true)
  const dialog = s.talk(s.open('home')!)!
  assert.equal(s.choose(old,{task:'reply',reply:'prepare'}),'invalid')
  assert.equal(s.choose(dialog,{task:'reply',reply:'prepare'}),'done')
  s.choose(s.open('home')!,'sleep')
  assert.equal(s.summary?.start.relationship,'close')
  assert.equal(s.summary?.start.health,78)
  assert.equal(s.summary?.relationship,'good')
})
