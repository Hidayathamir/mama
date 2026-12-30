import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Session, type Choice } from '../src/core/session.ts'
import { due } from '../src/core/cakes.ts'
import { clock, spawn } from '../src/config/balance.ts'

function act(s:Session, site:'market'|'home'|'stall', action:Choice) {
  s.position = {x:site==='home'?0:site==='market'?-8:8,z:0}
  assert.equal(s.choose(s.open(site)!,action),'done')
}

function deliver(quantity:number, seed=3) {
  const s = new Session(seed,true)
  act(s,'market',{task:'buy',quantity})
  act(s,'home',{task:'cook',quantity})
  assert.equal(s.stock.cash,100000-4000*quantity)
  assert.equal(s.stock.ingredients,0)
  act(s,'stall','deliver')
  assert.equal(s.batch?.delivered,quantity)
  assert.equal(s.stock.portions,0)
  return s
}

test('cakes require paid stock; other roles and duplicate deliveries are rejected',()=>{
  const s = new Session(3,true)
  const home = s.open('home')!
  assert.equal(s.choose(home,{task:'cook',quantity:1}),'stock')
  assert.equal(s.choose(home,'deliver'),'invalid')
  const sent = deliver(2)
  const menu = sent.open('stall')!
  assert.equal(sent.choose(menu,'deliver'),'noBatch')
  assert.equal(sent.choose(menu,'open'),'invalid')
  assert.equal(sent.choose(menu,{task:'price',tier:'cheap'}),'locked')
  const regular = new Session()
  regular.position={x:8,z:0}
  assert.equal(regular.choose(regular.open('stall')!,'deliver'),'invalid')
})

for (const [label,count,seed,sold] of [
  ['no demand',3,1000,0],['partial',3,3,1],['sell-out',1,3,1]
] as const) {
  test(`Nenek: ${label}, settle once across reloads`,()=>{
    const s = deliver(count,seed)
    s.position = spawn
    s.tick(5*clock.msPerMinute,spawn)
    const loaded = Session.restore(s.snapshot())
    const menu = loaded.open('home')!
    loaded.tick(100*clock.msPerMinute,spawn)
    assert.equal(loaded.batch?.sold,0)
    loaded.choose(menu,'cancel')
    loaded.tick(5*clock.msPerMinute,spawn)
    assert.equal(loaded.batch?.sold,sold)
    assert.equal(loaded.stock.cash,100000-count*4000)
    assert.equal(due(loaded.batch!),sold*6400)
    const before = Session.restore(loaded.snapshot())
    before.position = {x:8,z:0}
    const receipt = before.open('stall')!
    assert.equal(before.choose(receipt,'collect'),'done')
    assert.equal(before.choose(receipt,'collect'),'invalid')
    const after = Session.restore(before.snapshot())
    after.tick(120*clock.msPerMinute,spawn)
    assert.equal(after.choose(after.open('stall')!,'collect'),'invalid')
    after.choose(after.menu!,'cancel')
    act(after,'home','sleep')
    assert.equal(after.summary?.cash,100000-count*4000+sold*6400)
    assert.equal(after.summary?.revenue,sold*6400)
    assert.equal(after.summary?.remaining,count-sold)
    assert.equal(after.summary?.produced,count)
  })
}

test('only unpaid earnings carry forward, not yesterday’s unsold cakes',()=>{
  const s = deliver(3)
  s.tick(10*clock.msPerMinute,spawn)
  act(s,'home','sleep')
  s.continueDay(1)
  const next = Session.restore(s.snapshot())
  assert.equal(next.batch?.delivered,0)
  assert.equal(due(next.batch!),6400)
  act(next,'stall','collect')
  assert.equal(next.stock.cash,94400)
  assert.equal(due(next.batch!),0)
  assert.equal(next.choose(next.open('stall')!,'collect'),'invalid')
})

test('version 1 migrates as warung; impossible settlements cannot load',()=>{
  const {batch,...old} = new Session().snapshot()
  assert.equal(Session.restore({...old,version:1}).batch,null)
  const data = deliver(3).snapshot()
  assert.throws(()=>Session.restore({...data,batch:{...data.batch,sold:4}}))
  assert.throws(()=>Session.restore({...data,batch:{...data.batch,collected:6000}}))
})
