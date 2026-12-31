import { test } from 'node:test'
import assert from 'node:assert/strict'
import { clock, hours, family, sales, spawn } from '../src/config/balance.ts'
import { Session } from '../src/core/session.ts'
import type { Tier } from '../src/core/economy.ts'

function simulate(seed:number, start:number, prices:Tier[], portions=10) {
  const s = new Session(seed)
  s.minute = start
  s.position = {x:8,z:0}
  s.stock.portions = portions
  s.choose(s.open('stall')!,'open')
  for (const tier of prices) {
    s.choose(s.open('stall')!,{task:'price',tier})
    s.tick(sales.intervalMinutes*clock.msPerMinute,spawn)
  }
  return s
}

test('replaying the old price sequence no longer beats the best fixed price on average',()=>{
  const routes:Tier[][] = [
    Array(6).fill('cheap'),Array(6).fill('normal'),Array(6).fill('expensive'),
    ['cheap','normal','cheap','normal','expensive','cheap']
  ]
  const totals = routes.map(()=>0)
  let quiet = 0
  for (let i=0;i<1000;i++) {
    const seed = Math.imul(i,2654435761)>>>0
    routes.forEach((prices,index)=>{
      totals[index] += simulate(seed,sales.peakStart,prices).stall.revenue
    })
    quiet += simulate(seed,sales.peakEnd,routes[1]).stall.revenue
  }
  const [cheap,normal,expensive,switching] = totals
  assert.ok(switching < Math.max(cheap,normal,expensive))
  assert.ok(quiet>0 && quiet<normal)
  console.log('Mean revenue: cheap, normal, expensive, switching, quiet normal',
    [...totals,quiet].map(total=>total/1000))
})

test('a large time step spanning the end of the rush uses each sale time',()=>{
  const prices = Array<Tier>(12).fill('normal')
  const start = sales.peakEnd-21
  const split = simulate(3,start,prices,30)
  const whole = simulate(3,start,[],30)
  whole.tick(120*clock.msPerMinute,spawn)
  assert.deepEqual(whole.stall,split.stall)
  assert.deepEqual(whole.stock,split.stock)
  assert.notEqual(split.stall.sold,simulate(57,start,prices,30).stall.sold)
})

test('morning prompt slows time, expires and leaves the routine optional',()=>{
  const s = new Session()
  s.minute = family.from-1
  assert.equal(s.childAvailable,false)
  s.toggleSpeed()
  s.tick(clock.msPerMinute/clock.fastRate,spawn)
  assert.equal(s.rate,1)
  assert.equal(s.childAvailable,true)
  s.tick((family.until-family.from)*clock.msPerMinute,spawn)
  const home = s.open('home')!
  assert.equal(s.talk(home),undefined)
  assert.equal(s.relationship,'good')
  assert.equal(s.choose(home,'sleep'),'done')
})

test('time together reduces peak sales but leaves time to serve customers',()=>{
  for (const tier of ['cheap','normal','expensive'] as const) {
    let direct = 0
    let together = 0
    let end = 0
    const finishes:number[] = []
    for (let i=0;i<1000;i++) {
      const seed = Math.imul(i,2654435761)>>>0
      for (const talk of [false,true]) {
        const s = new Session(seed)
        s.choose(s.open('home')!,{task:'cook',quantity:6})
        if (talk) {
          s.choose(s.talk(s.open('home')!)!,{task:'reply',reply:'together'})
          assert.equal(s.relationship,'close')
        }
        s.position = {x:8,z:0}
        s.choose(s.open('stall')!,{task:'price',tier})
        s.choose(s.open('stall')!,'open')
        while (s.stock.portions && s.minute<sales.peakEnd)
          s.tick(Math.min(sales.intervalMinutes,sales.peakEnd-s.minute)*clock.msPerMinute,spawn)
        if (talk) together+=s.stall.revenue
        else direct+=s.stall.revenue
        if (talk) continue
        while (s.stock.portions && s.minute<hours.close)
          s.tick(sales.intervalMinutes*clock.msPerMinute,spawn)
        if (s.stall.open) assert.equal(s.choose(s.open('stall')!,'close'),'done')
        s.position = spawn
        assert.equal(s.choose(s.open('home')!,{task:'rest',minutes:60}),'done')
        s.position = {x:-8,z:0}
        assert.equal(s.choose(s.open('market')!,{task:'buy',quantity:6}),'done')
        s.position = spawn
        assert.equal(s.choose(s.open('home')!,{task:'prepare',quantity:1}),'done')
        assert.equal(s.childAvailable,false)
        assert.ok(s.minute>=12*60,`Finished before noon: ${tier}, seed ${seed}`)
        finishes.push(s.minute)
        end+=s.minute
      }
    }
    finishes.sort((a,b)=>a-b)
    console.log(tier,'peak revenue direct / together, finish minutes mean/min/median/p95/max',
      direct/1000,together/1000,end/1000,finishes[0],finishes[500],finishes[950],finishes[999])
    assert.ok(together>0 && together<direct)
  }
})
