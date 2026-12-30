import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Session } from '../src/core/session.ts'
import { clock, spawn } from '../src/config/balance.ts'
import { canSimulate, simulate } from '../src/core/routine.ts'
import { exportBackup, importBackup } from '../src/core/backup.ts'
import { openingCost, schoolDays, workingReserve } from '../src/core/story.ts'
import { schoolOptions } from '../src/core/education.ts'
import type { Choice } from '../src/core/session.ts'

const at = {market:-8,home:0,stall:8}
function act(s:Session,site:keyof typeof at,action:Choice) {
  s.position = {x:at[site],z:0}
  assert.equal(s.choose(s.open(site)!,action),'done',JSON.stringify(action))
}
function sleep(s:Session) {
  act(s,'home','sleep')
}
function resume(s:Session) {
  assert.ok(s.continueDay(s.dayNumber))
}
const copy = (s:Session)=>{
  const next = Session.restore(JSON.parse(JSON.stringify(s.snapshot())))
  assert.deepEqual(next.snapshot(),s.snapshot())
  return next
}

// Establish a business by hand before fast-forwarding.
function trade(s:Session,quantity=6) {
  if (s.stock.ingredients<quantity) act(s,'market',{task:'buy',quantity:quantity-s.stock.ingredients})
  act(s,'home',{task:'cook',quantity})
  s.position = {x:8,z:0}
  act(s,'stall',s.batch ? 'deliver' : 'open')
  s.tick(500*clock.msPerMinute,{x:0,z:0})
  act(s,'stall',s.batch ? 'collect' : 'close')
  sleep(s)
}

function play(seed:number,advanced:boolean,warung=true) {
  let s = new Session(seed,true,true)
  trade(s)
  let opened = 0, routines = 0
  const chosen:boolean[] = []
  for (let guard=0;guard<200 && !s.story!.education.ending;guard++) {
    if (s.story!.education.pending) {
      const option = schoolOptions(s.story!.education).find(o=>o.advanced)!
      const better = advanced && option.available && s.funds>=option.cost+workingReserve
      assert.equal(s.continueDay(s.dayNumber),false)
      assert.ok(s.enroll(better))
      assert.equal(s.enroll(better),false)
      chosen.push(better)
    }
    if (warung && s.canOpenBusiness) {
      assert.ok(s.openBusiness())
      assert.equal(s.openBusiness(),false)
      opened = s.dayNumber
    }
    s = copy(s)
    if (canSimulate(s)) {
      const before = s.dayNumber
      simulate(s,guard%3===0 ? 'savings' : 'family')
      assert.ok(s.dayNumber>before && s.dayNumber-before<=5)
      routines++
      if (!s.dayFinished) sleep(s)
    } else {
      resume(s)
      if (s.wellness.energy>=40 && s.stock.cash>=36000 && !s.household.rentClosure) trade(s)
      else sleep(s)
    }
    assert.ok(s.stock.cash>=0)
    assert.equal(s.risk.financial,0)
  }
  return {s:copy(s),opened,routines,chosen}
}

test('sixteen years: both paths reach a career, with a warung and valid saves throughout',()=>{
  const careers = new Set<string>()
  const choices = new Set<string>()
  for (let seed=0;seed<30;seed++) for (const advanced of [false,true]) {
    const {s,opened,routines,chosen} = play(seed,advanced)
    assert.equal(s.dayNumber,16*schoolDays)
    assert.ok(s.story!.education.ending)
    assert.equal(chosen.length,3)
    assert.ok(opened>=10,`warung opened on day ${opened}`)
    assert.equal(s.batch,null)
    assert.ok(routines>10)
    assert.equal(s.continueDay(s.dayNumber),false)
    assert.equal(canSimulate(s),false)
    careers.add(s.story!.education.ending!.split('. ').at(-1)!)
    choices.add(chosen.join())
  }
  assert.equal(careers.size,4)
  assert.ok(choices.size>3)
})

test('Mama can keep supplying Nenek for the whole story',()=>{
  const {s} = play(3,true,false)
  assert.ok(s.batch && s.story!.education.ending)
})

test('neglect with money still ends in a career report, not game over',()=>{
  let s = boundary(1,2_000_000)
  while (!s.story!.education.ending) {
    sleep(s)
    if (s.story!.education.pending) assert.ok(s.enroll(false))
    if (!s.story!.education.ending) resume(s)
    s = copy(s)
  }
  assert.equal(s.dayNumber,80)
  assert.deepEqual(s.risk,{financial:0,critical:0})
  assert.equal(s.relationship,'distant')
})

test('fast-forward equals the same actions played directly',()=>{
  for (const maker of [true,false]) {
    const s = new Session(3,maker,true)
    if (!maker) s.stock.tier = 'cheap'
    trade(s)
    assert.ok(canSimulate(s))
    const direct = copy(s)
    simulate(s,'family')
    const walk = (x:number)=>{
      while (Math.abs(direct.position.x-x)>2) direct.tick(50,{x:Math.sign(x-direct.position.x),z:0})
    }
    const does = (action:Choice)=>{
      const site = (['market','home','stall'] as const).find(id=>Math.abs(direct.position.x-at[id])<=2)!
      let menu = direct.open(site)!
      if (typeof action==='object' && action.task==='reply') menu = direct.talk(menu)!
      assert.equal(direct.choose(menu,action),'done')
    }
    while (direct.dayNumber<s.dayNumber) {
      resume(direct)
      if (direct.stock.ingredients<6) {
        walk(-8)
        while (!direct.open('market')) direct.tick(50,{x:-1,z:0})
        direct.choose(direct.menu!,{task:'buy',quantity:6-direct.stock.ingredients})
        while (!direct.open('home')) direct.tick(50,{x:1,z:0})
        direct.choose(direct.menu!,'inspect')
      }
      direct.tick((360-direct.minute)*clock.msPerMinute,spawn)
      does({task:'reply',reply:'together'})
      does({task:'cook',quantity:6})
      does({task:'rest',minutes:60})
      while (!direct.open('stall')) direct.tick(50,{x:1,z:0})
      direct.choose(direct.menu!,maker ? 'deliver' : 'open')
      while (direct.minute<19*60 && direct.wellness.energy>21 &&
        (direct.batch ? direct.batch.sold<direct.batch.delivered : direct.stock.portions>0))
        direct.tick(10*clock.msPerMinute,spawn)
      does(maker ? 'collect' : 'close')
      while (!direct.open('home')) direct.tick(50,{x:-1,z:0})
      direct.choose(direct.menu!,'sleep')
    }
    const {story:a,...left} = s.snapshot()
    const {story:b,...right} = direct.snapshot()
    assert.deepEqual(left,right)
    assert.deepEqual(a!.education,b!.education)
  }
})

test('fast-forward refuses illness, unstable business and pending choices',()=>{
  const idle = new Session(3,true,true)
  sleep(idle)
  assert.equal(canSimulate(idle),false)
  const before = idle.snapshot()
  assert.match(simulate(idle,'family'),/belum bisa/)
  assert.deepEqual(idle.snapshot(),before)
  const ill = new Session(3,true,true)
  ill.wellness.health = 80
  trade(ill)
  assert.equal(canSimulate(ill),false)
  const old = new Session(3,true)
  trade(old)
  assert.equal(canSimulate(old),false)
})

function boundary(day:number,cash:number,savings=0,seed=3) {
  const s = new Session(seed,true,true)
  const data = JSON.parse(JSON.stringify(s.snapshot()))
  const year = Math.ceil(day/schoolDays)
  data.day = day
  data.checkpoints = []
  data.stock.cash = data.start.cash = cash
  data.household.savings = data.household.openingSavings = savings
  data.events.reputation = Math.min(3,day-1)
  data.story.education.year = year
  data.story.education.result = 90
  return Session.restore(data)
}

test('tuition uses savings only when cash is short and never creates debt',()=>{
  // Use one admitted child for every funding case.
  const seed = Array.from({length:99},(_,n)=>n).find(n=>{
    const s = boundary(30,150000,0,n)
    sleep(s)
    return schoolOptions(s.story!.education)[1].available
  })
  const cases = [[150000,0],[70000,60000],[60000,0]] as const
  for (const [cash,savings] of cases) {
    const s = boundary(30,cash,savings,seed)
    sleep(s)
    assert.ok(s.story!.education.pending)
    const option = schoolOptions(s.story!.education)[1]
    assert.ok(option.available)
    const funds = s.funds
    const done = s.enroll(true)
    assert.equal(done,funds>=option.cost+workingReserve)
    assert.equal(s.funds,done ? funds-option.cost : funds)
    assert.ok(s.stock.cash>=0)
    if (done && savings) assert.equal(s.household.savings,0)
    assert.equal(copy(s).enroll(true),false)
    if (!done) assert.ok(s.enroll(false))
    resume(s)
    assert.equal(copy(s).story!.education.advanced,done)
  }
})

test('opening a warung needs the story year, trust and resources, not one alone',()=>{
  const ready = (day:number,cash:number,reputation=3)=>{
    const data = JSON.parse(JSON.stringify(boundary(day,cash).snapshot()))
    data.events.reputation = Math.min(reputation,day-1)
    const s = Session.restore(data)
    sleep(s)
    return s
  }
  assert.equal(ready(4,100000).canOpenBusiness,false)
  assert.equal(ready(11,100000,1).canOpenBusiness,false)
  assert.equal(ready(11,49000).canOpenBusiness,false)
  const s = ready(11,100000)
  const cash = s.stock.cash
  assert.ok(s.openBusiness())
  assert.equal(s.stock.cash,cash-openingCost)
  const next = copy(s)
  resume(next)
  assert.equal(next.batch,null)
  assert.equal(next.events.reputation,0)
  next.minute = 400
  assert.equal(next.canAccept,false)
  next.events.reputation = 2
  assert.equal(next.canAccept,true)
})

test('school-year checkpoints survive reload, rollback and a business change',()=>{
  let s = play(3,true).s
  assert.deepEqual(s.mornings,[66,71,76])
  // Fail after the warung opens, then return to a morning with Nenek.
  s = boundary(10,100000)
  sleep(s)
  resume(s)
  sleep(s)
  assert.ok(s.openBusiness())
  resume(s)
  const broke = JSON.parse(JSON.stringify(s.snapshot()))
  broke.risk = {financial:2,critical:0}
  broke.stock.cash = broke.start.cash = 0
  const lost = Session.restore(broke)
  sleep(lost)
  assert.equal(lost.batch,null)
  assert.equal(lost.risk.financial,3)
  assert.deepEqual(lost.mornings,[11])
  const back = copy(lost.rollback(11))
  assert.ok(back.batch)
  assert.equal(back.dayNumber,11)
  assert.equal(back.story!.opening,false)
  assert.deepEqual(back.risk,{financial:0,critical:0})
  s = boundary(16,0)
  const data = JSON.parse(JSON.stringify(s.snapshot()))
  data.risk = {financial:2,critical:0}
  s = Session.restore(data)
  s.stock.ingredients = 0
  sleep(s)
  assert.equal(s.risk.financial,3)
  assert.equal(s.story!.education.year,4)
  assert.equal(copy(s).continueDay(16),false)
  assert.equal(s.enroll(false),false)
})

test('story backups stay separate and inconsistent calendars are rejected',()=>{
  const s = new Session(3,true,true)
  trade(s)
  const text = exportBackup(s)
  assert.deepEqual(importBackup(text,new Session(9,false,true)).snapshot(),s.snapshot())
  assert.throws(()=>importBackup(text,new Session(3,true)))
  const data = JSON.parse(text)
  for (const story of [undefined,{...data.story,opening:true},{...data.story,tuition:12000},
    {...data.story,education:{...data.story.education,year:2}},
    {...data.story,education:{...data.story.education,pending:true}}])
    assert.throws(()=>Session.restore({...data,story}))
})

test('version 6 saves keep their checkpoints and gain no story',()=>{
  const s = new Session(3)
  sleep(s)
  resume(s)
  const data = JSON.parse(JSON.stringify(s.snapshot()))
  for (const state of [data,...data.checkpoints]) {
    state.version = 6
    delete state.story
  }
  assert.deepEqual(Session.restore(data).snapshot(),s.snapshot())
})
