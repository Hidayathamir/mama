import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Session } from '../src/core/session.ts'
import { clock, spawn } from '../src/config/balance.ts'

for (const [reply,minute,energy,prepared,level] of [
  ['together',390,55,0,'close'],
  ['prepare',500,56,2,'distant'],
  ['explain',420,90,0,'good']
] as const) {
  test(`T09: ${reply} applies once and records the outcome`,()=>{
    const s = new Session()
    s.minute = 360
    const home = s.open('home')!
    const action = {task:'reply',reply} as const
    assert.equal(s.choose(home,action),'invalid')
    const dialog = s.talk(home)!
    assert.equal(s.choose(home,'inspect'),'invalid')
    assert.equal(s.choose(dialog,action),'done')
    assert.equal(s.choose(dialog,action),'invalid')
    assert.equal(s.talk(s.open('home')!),undefined)
    assert.equal(s.reply,reply)
    assert.equal(s.relationship,level)
    assert.equal(s.minute,minute)
    assert.equal(s.wellness.energy,energy)
    assert.equal(s.stock.prepared,prepared)
    assert.equal(s.stock.ingredients,6)
    assert.equal(s.stock.cash,100000)
    assert.equal(new Session().relationship,'good')
  })
}

test('T09: invalid choices do not consume the conversation',()=>{
  const s = new Session()
  s.wellness.energy = 0
  s.stock.ingredients = 0
  s.minute = 360
  const dialog = s.talk(s.open('home')!)!
  const before = structuredClone(s)
  assert.equal(s.choose(dialog,{task:'reply',reply:'prepare'}),'unavailable')
  assert.equal(s.choose(dialog,{task:'reply',reply:'together'}),'energy')
  assert.deepEqual(structuredClone(s),before)
  s.minute = clock.lastMinute
  assert.equal(s.choose(dialog,{task:'reply',reply:'explain'}),'invalid')
  assert.equal(s.reply,null)
  assert.equal(s.relationship,'good')
  assert.equal(s.choose(dialog,'cancel'),'cancelled')
  assert.equal(s.talk(s.open('home')!),undefined)
})

test('T10/T13: home dialogue blocks other actions and survives interruptions',()=>{
  const s = new Session()
  s.position = {x:8,z:0}
  const stall = s.open('stall')!
  assert.equal(s.talk(stall),undefined)
  s.choose(stall,'cancel')
  s.position = spawn
  s.minute = 360
  s.toggleSpeed()
  const dialog = s.talk(s.open('home')!)!
  assert.equal(s.rate,1)
  assert.equal(s.choose(dialog,'inspect'),'invalid')
  s.interrupt('hidden',true)
  s.tick(8000,spawn)
  assert.equal(s.choose(dialog,{task:'reply',reply:'together'}),'invalid')
  s.interrupt('hidden',false)
  s.tick(8000,spawn)
  assert.equal(s.minute,360)
  assert.equal(s.menu,dialog)
  assert.equal(s.choose(dialog,{task:'reply',reply:'together'}),'done')
})
