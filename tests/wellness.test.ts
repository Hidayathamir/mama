import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Session } from '../src/core/session.ts'
import { clock, spawn } from '../src/config/balance.ts'

test('T01–03: work charges once; low energy rejects the entire order',()=>{
  for (const [task,energy] of [['buy',2],['cook',4],['prepare',2]] as const) {
    const s = new Session()
    const site = task==='buy'?'market':'home'
    if (site==='market') s.position={x:-8,z:0}
    s.wellness.energy = energy*2
    const menu = s.open(site)!
    const order = {task,quantity:2}
    assert.equal(s.choose(menu,order),'done')
    assert.equal(s.wellness.energy,0)
    assert.equal(s.choose(menu,order),'invalid')
    const retry = s.open(site)!
    const before = structuredClone(s)
    assert.equal(s.choose(retry,order),'energy')
    assert.deepEqual(structuredClone(s),before)
  }
})

test('T08a: walk at zero, rest once at home, cap recovery, reject invalid rest',()=>{
  const s = new Session()
  s.wellness.energy = 0
  s.position = {x:-8,z:0}
  const market = s.open('market')!
  const rest = {task:'rest',minutes:60} as const
  assert.equal(s.choose(market,rest),'invalid')
  s.choose(market,'cancel')
  for(let i=0;i<40;i++) s.tick(50,{x:1,z:0})
  const menu = s.open('home')!
  const start = s.minute
  assert.equal(s.choose(menu,{task:'rest',minutes:-60}),'invalid')
  assert.equal(s.choose(menu,rest),'done')
  assert.equal(s.choose(menu,rest),'invalid')
  assert.equal(s.minute,start+60)
  assert.equal(s.wellness.energy,30)
  for(let i=0;i<2;i++) s.choose(s.open('home')!,{task:'rest',minutes:120})
  assert.equal(s.wellness.energy,100)
  assert.equal(s.wellness.health,100)
  s.minute=clock.lastMinute
  assert.equal(s.choose(s.open('home')!,rest),'limit')
})

test('T08b: rest before work protects health; recovery is gradual',()=>{
  for (const rested of [true,false]) {
    const s = new Session()
    s.wellness.energy=20
    if (rested) s.choose(s.open('home')!,{task:'rest',minutes:60})
    s.choose(s.open('home')!,{task:'cook',quantity:5})
    assert.equal(s.wellness.health,rested?100:96)
    s.choose(s.open('home')!,{task:'rest',minutes:60})
    assert.equal(s.wellness.health,rested?100:98)
  }
})

test('T05/T13: service costs match at both speeds and stop when interrupted',()=>{
  for (const rate of [1,4]) {
    const s = new Session()
    s.position = {x:8,z:0}
    s.minute = 360
    s.stock.portions = 20
    s.choose(s.open('stall')!,'open')
    if(rate===4) s.toggleSpeed()
    s.tick(60*clock.msPerMinute/rate,spawn)
    assert.equal(s.wellness.energy,54)
    s.interrupt('hidden',true)
    s.tick(60000,spawn)
    assert.equal(s.wellness.energy,54)
    s.interrupt('hidden',false)
    s.wellness.energy=1
    s.wellness.health=1
    s.tick(60*clock.msPerMinute,spawn)
    assert.equal(s.stall.open,false)
    assert.equal(s.wellness.energy,1)
    assert.equal(s.wellness.health,1)
  }
})
