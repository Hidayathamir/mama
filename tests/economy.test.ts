import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Session } from '../src/core/session.ts'
import { economy, sites, clock } from '../src/config/balance.ts'
import type { Order } from '../src/core/economy.ts'

function visit(s:Session, site:'home'|'market'|'stall') {
  s.position = {x:sites.find(item=>item.id===site)!.x,z:0}
  return s.open(site)!
}

test('T01a/b, T03: debit once and cook without another charge',()=>{
  const s = new Session()
  const menu = visit(s,'market')
  const buy = {task:'buy',quantity:10} as const
  assert.equal(s.choose(menu,buy),'done')
  assert.equal(s.choose(menu,buy),'invalid')
  assert.deepEqual(s.stock,{cash:60000,spent:40000,ingredients:16,prepared:0,portions:0,tier:'normal'})
  assert.equal(s.minute,350)
  const kitchen = visit(s,'home')
  assert.equal(s.choose(kitchen,{task:'cook',quantity:4}),'done')
  assert.equal(s.choose(kitchen,{task:'cook',quantity:4}),'invalid')
  assert.deepEqual(s.stock,{cash:60000,spent:40000,ingredients:12,prepared:0,portions:4,tier:'normal'})
  assert.equal(s.minute,540)
})

test('T01c: preparation reserves existing units; cooking updates the subset',()=>{
  const s = new Session()
  const prepare = {task:'prepare',quantity:4} as const
  const first = visit(s,'home')
  assert.equal(s.choose(first,prepare),'done')
  assert.equal(s.choose(first,prepare),'invalid')
  const second = visit(s,'home')
  assert.equal(s.choose(second,prepare),'unavailable')
  assert.equal(s.minute,340)
  assert.deepEqual(s.stock,{cash:100000,spent:0,ingredients:6,prepared:4,portions:0,tier:'normal'})
  s.choose(second,{task:'cook',quantity:3})
  assert.equal(s.stock.prepared,3)
  assert.equal(s.stock.ingredients,3)
})

test('T02, T10: invalid orders leave time, menu and stock unchanged',()=>{
  for (const task of ['buy','cook','prepare'] as const) {
    const s = new Session()
    const menu = visit(s,task==='buy'?'market':'home')
    const before = {...s.stock}
    for (const quantity of [0,-1,1.5,NaN,Infinity,'1',economy.maxQuantity+1]) {
      assert.equal(s.choose(menu,{task,quantity} as Order),'quantity')
    }
    assert.equal(s.choose(menu,{task,quantity:30}),task==='buy'?'funds':task==='cook'?'stock':'unavailable')
    assert.equal(s.choose(menu,{task:'price',tier:'cheap'}),'invalid')
    s.minute = clock.lastMinute
    assert.equal(s.choose(menu,{task,quantity:1}),{buy:'marketClosed',cook:'cookLate',prepare:'limit'}[task])
    assert.equal(s.minute,clock.lastMinute)
    assert.equal(s.menu,menu)
    assert.deepEqual(s.stock,before)
  }
})

test('T12: spending the exact balance is valid; a new session resets all values',()=>{
  const s = new Session()
  const before = {...s.stock}
  s.choose(visit(s,'market'),{task:'buy',quantity:25})
  assert.equal(s.stock.cash,0)
  assert.equal(s.choose(visit(s,'market'),{task:'buy',quantity:1}),'funds')
  assert.deepEqual(new Session().stock,before)
})

test('stall accepts only the three configured price tiers',()=>{
  const s = new Session()
  const menu = visit(s,'stall')
  assert.equal(s.choose(menu,{task:'price',tier:'constructor'} as unknown as Order),'invalid')
  assert.equal(s.choose(menu,{task:'buy',quantity:1}),'invalid')
  s.choose(menu,'cancel')
  for (const tier of ['expensive','cheap','normal'] as const) {
    assert.equal(s.choose(visit(s,'stall'),{task:'price',tier}),'done')
    assert.equal(s.stock.tier,tier)
  }
  assert.equal(s.minute,180)
  assert.equal(s.stock.cash,100000)
})
