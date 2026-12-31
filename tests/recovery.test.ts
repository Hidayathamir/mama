import { test } from 'node:test'
import assert from 'node:assert/strict'
import { assess, failure, initialRisk, validateRisk, warning } from '../src/core/recovery.ts'
import { Checkpoints } from '../src/core/checkpoints.ts'
import { Session } from '../src/core/session.ts'

test('projected commission cannot reset the deadline without trading',()=>{
  const s = new Session()
  s.stock.cash = 1000
  s.stock.ingredients = 0
  for (let day=1;day<=4;day++) {
    s.choose(s.open('home')!,'sleep')
    assert.equal(s.risk.financial,day-1)
    assert.equal(s.continueDay(day),day<4)
  }
})

test('moving rent into savings closes the stall for one day without creating debt',()=>{
  const s = new Session()
  for(let day=1;day<7;day++) {
    s.choose(s.open('home')!,'sleep')
    s.continueDay(day)
  }
  while (s.stock.cash>=5000) assert.equal(s.choose(s.open('home')!,'save'),'done')
  s.choose(s.open('home')!,'sleep')
  s.continueDay(7)
  const next = Session.restore(s.snapshot())
  assert.equal(next.choose(next.open('home')!,'withdraw'),'done')
  assert.equal(next.stock.cash,62000)
  next.position = {x:8,z:0}
  next.minute = 360
  assert.equal(next.canAccept,false)
  const menu = next.open('stall')!
  assert.equal(next.choose(menu,'open'),'invalid')
  next.choose(menu,'cancel')
  next.position = {x:0,z:0}
  next.choose(next.open('home')!,'sleep')
  next.continueDay(8)
  next.minute = 360
  next.position = {x:8,z:0}
  assert.equal(next.choose(next.open('stall')!,'open'),'done')
})

test('automatic payments keep the day number for school and rent',()=>{
  const s = new Session()
  for (let day=1;day<=7;day++) {
    s.choose(s.open('home')!,'sleep')
    assert.equal(s.household.education,day===5 ? 8000 : 0)
    assert.equal(s.household.rent,day===7 ? 12000 : 0)
    assert.ok(s.continueDay(day))
  }
})

test('a cake maker without cash, ingredients or proceeds gets two full recovery days',()=>{
  const game = new Session(3,true)
  game.stock.cash = 0
  game.stock.spent = 100000
  for(let day=1;day<=4;day++) {
    assert.equal(game.choose(game.open('home')!,'sleep'),'done')
    assert.equal(game.continueDay(day),day<4)
  }
  const ended = Session.restore(game.snapshot())
  assert.equal(ended.continueDay(4),false)
  assert.equal(ended.open('home'),undefined)
})

test('retain three independent mornings and discard the future on rollback',()=>{
  const data = {day:1,minute:180,manual:false,finished:false,risk:initialRisk(),batch:null,cash:100}
  const points = new Checkpoints<typeof data>()
  for (;data.day<=4;data.day++) {
    points.record(data)
    data.cash-=10
  }
  assert.deepEqual(points.days,[2,3,4])
  assert.equal(points.rollback(2).cash,90)
  assert.equal(points.rollback(2).checkpoints.length,1)
  assert.throws(()=>points.rollback(1))
  assert.throws(()=>points.load(data,[points.rollback(3)],()=>data))
  assert.throws(()=>points.load(data,[{}],()=>({...data,day:6})))
})

for(const reason of ['health','economy']) {
  test(`${reason}: two recovery days, independent expiry and last-day rescue`,()=>{
    const step = (risk:ReturnType<typeof initialRisk>)=>assess(risk,reason==='economy',reason==='health')
    const warned = step(initialRisk())
    assert.match(warning(warned),/2 hari/)
    const last = step(warned)
    assert.equal(failure(last),null)
    assert.match(warning(last),/1 hari/)
    assert.deepEqual(assess(last,false,false),initialRisk())
    const ended = step(last)
    assert.equal(failure(ended),reason)
    assert.throws(()=>validateRisk(ended,3,false))
    assert.throws(()=>validateRisk(ended,2,true))
    validateRisk(ended,3,true)
  })
}
