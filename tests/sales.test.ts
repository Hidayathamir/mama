import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Session } from '../src/core/session.ts'
import { clock, spawn } from '../src/config/balance.ts'
import type { Tier } from '../src/core/economy.ts'

const counter = {x:8,z:0}
function setup(portions=20, tier:Tier='normal') {
  const s = new Session(3)
  s.minute = 360
  s.stock = {...s.stock,portions,tier}
  s.position = counter
  const menu = s.open('stall')!
  assert.equal(s.choose(menu,'open'),'done')
  assert.equal(s.choose(menu,'open'),'invalid')
  return s
}
function wait(s:Session, minutes:number) {
  s.tick(minutes*clock.msPerMinute,spawn)
}

test('T06: no sales while closed, away or empty; no catch-up',()=>{
  const s = setup(2)
  wait(s,9)
  s.position = spawn
  wait(s,20)
  assert.equal(s.choose(s.open('home')!,'close'),'invalid')
  s.choose(s.menu!,'cancel')
  s.position = counter
  assert.equal(s.choose(s.open('stall')!,'close'),'done')
  wait(s,20)
  assert.equal(s.stall.sold,0)
  s.choose(s.open('stall')!,'open')
  wait(s,1)
  assert.equal(s.stall.sold,1)
  wait(s,60)
  assert.equal(s.stock.portions,0)
  assert.equal(s.stock.cash,116000)
  wait(s,80)
  assert.equal(s.stall.revenue,16000)
  assert.equal(s.stock.cash,116000)
})

test('T07: demand varies by tier, including zero and requests over stock',()=>{
  for (const [tier,sold,revenue] of [
    ['cheap',8,48000],['normal',4,32000],['expensive',1,10000]
  ] as const) {
    const s = setup(20,tier)
    wait(s,60)
    assert.equal(s.stall.sold,sold)
    assert.equal(s.stall.revenue,revenue)
    assert.equal(s.stock.cash,100000+revenue)
    assert.equal(s.stock.portions,20-sold)
  }
  const s = setup(1,'cheap')
  wait(s,10)
  assert.equal(s.stock.cash,106000)
  assert.equal(s.stock.portions,0)
  const high = setup(3,'expensive')
  wait(high,10)
  const snapshot = {...high.stock}
  wait(high,10)
  assert.deepEqual(high.stock,snapshot)
})

test('T04/T13: no sales during overlapping pauses; inspection advances once',()=>{
  const s = setup()
  wait(s,5)
  const menu = s.open('stall')!
  s.interrupt('hidden',true)
  wait(s,50)
  s.interrupt('hidden',false)
  wait(s,50)
  assert.equal(s.stall.sold,0)
  s.choose(menu,'inspect')
  assert.equal(s.stall.sold,1)
  s.togglePause()
  wait(s,60)
  s.togglePause()
  assert.equal(s.minute,370)
  assert.equal(s.stock.cash,108000)
  s.interrupt('portrait',true)
  wait(s,60)
  s.interrupt('portrait',false)
  assert.equal(s.stall.sold,1)
})

test('T05: speed changes and large ticks process each due interval once',()=>{
  const normal = setup(), fast = setup()
  for(let i=0;i<60;i++) wait(normal,1)
  wait(fast,3)
  fast.toggleSpeed()
  wait(fast,14)
  fast.toggleSpeed()
  wait(fast,1)
  assert.deepEqual(fast.stock,normal.stock)
  assert.deepEqual(fast.stall,normal.stall)
  assert.equal(fast.minute,normal.minute)
})

test('price changes apply to future sales only; no sales beyond the clock limit',()=>{
  const s = setup()
  wait(s,10)
  s.choose(s.open('stall')!,{task:'price',tier:'cheap'})
  wait(s,10)
  assert.equal(s.stall.revenue,14000)
  s.minute = clock.lastMinute-1
  wait(s,60)
  wait(s,60)
  assert.equal(s.stall.revenue,14000)
})
