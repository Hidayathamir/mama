import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Session } from '../src/core/session.ts'
import { clock, economy, hours, spawn } from '../src/config/balance.ts'
import { canSimulate, simulate } from '../src/core/routine.ts'
import { exportBackup, importBackup } from '../src/core/backup.ts'
import { memories, openingCost, openingReserve, schoolDays, workingReserve } from '../src/core/story.ts'
import { conversations, milestones, morningLines } from '../src/config/conversations.ts'
import { fairPrice, goals } from '../src/core/events.ts'
import { costs } from '../src/core/household.ts'
import { schoolOptions } from '../src/core/education.ts'
import type { Choice, Reply } from '../src/core/session.ts'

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
  act(s,'stall',{task:'price',tier:fairPrice(s.events,s.dayNumber)})
  act(s,'stall',s.batch ? 'deliver' : 'open')
  s.tick(500*clock.msPerMinute,{x:0,z:0})
  if (s.batch || s.stall.open) act(s,'stall',s.batch ? 'collect' : 'close')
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
      if (s.household.savings && s.stock.cash<36000) act(s,'home','withdraw')
      const quantity = Math.min(6,s.stock.ingredients+Math.floor(s.stock.cash/economy.unitCost))
      if (quantity && s.wellness.energy>=40 && !s.household.rentClosure) trade(s,quantity)
      else sleep(s)
    }
    assert.ok(s.stock.cash>=0)
    // This player reads the day but cooks little and late. A warning is possible, a loss is not.
    assert.ok(s.risk.financial<3)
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
    // This player never talks to the child, so a distant child often stops the routine.
    assert.ok(routines>3,`${routines} routines`)
    assert.equal(s.continueDay(s.dayNumber),false)
    assert.equal(canSimulate(s),false)
    careers.add(s.story!.education.ending!.split('. ').at(-1)!)
    choices.add(chosen.join())
  }
  assert.equal(careers.size,4)
  assert.ok(choices.size>3)
})

test('Mama can keep supplying Nenek for the whole story',()=>{
  // Free schools are always survivable. Better schools can cost the business.
  for (let seed=0;seed<30;seed++) {
    const {s} = play(seed,false,false)
    assert.ok(s.batch && s.story!.education.ending)
  }
})

test('a big day for the child asks for the best selling hours, and is remembered',()=>{
  const morning = (day:number,reply?:Reply)=>{
    const s = new Session(3,true,true)
    while (s.dayNumber<day) { sleep(s); resume(s) }
    if (reply) {
      s.tick(180*clock.msPerMinute,spawn)
      const menu = s.talk(s.open('home')!)!
      assert.equal(s.choose(menu,{task:'reply',reply}),'done')
    }
    return s
  }
  assert.equal(morning(2).special,false)
  assert.equal(morning(4).special,false)
  const came = morning(3,'together'), work = morning(3,'prepare'), silent = morning(3)
  assert.equal(came.special,true)
  assert.equal(came.minute,360+180)
  assert.equal(work.minute,360)
  assert.equal(came.relationship,'close')
  assert.equal(work.relationship,'distant')
  for (const s of [came,work,silent]) sleep(s)
  assert.deepEqual(came.story!.moments,[{year:1,came:true}])
  assert.deepEqual(work.story!.moments,[{year:1,came:false}])
  assert.deepEqual(silent.story!.moments,work.story!.moments)
  assert.ok(came.story!.education.points>=work.story!.education.points)
  resume(silent)
  assert.equal(silent.relationship,'distant')
  for (const s of [came,work,silent]) copy(s)
  // Older saves have no moments. False ones are refused.
  const old = JSON.parse(JSON.stringify(came.snapshot()))
  delete old.story.moments
  assert.deepEqual(Session.restore(old).story!.moments,[])
  for (const moments of [[{year:2,came:true}],[{year:1}],[{year:1,came:true},{year:1,came:true}],'x'])
    assert.throws(()=>Session.restore({...old,story:{...old.story,moments}}),/moments/)
  // The usual morning stays short, and other modes have no big days.
  const plain = new Session(3)
  for (let day=1;day<3;day++) { sleep(plain); resume(plain) }
  assert.equal(plain.special,false)
  assert.equal(plain.care('together').minutes,30)
})

test('fast-forward leaves big days to the player, and the ending recalls them',()=>{
  let s = new Session(3,true,true)
  trade(s)
  simulate(s,'family')
  assert.equal(s.dayNumber,2)
  assert.equal(canSimulate(s),false)
  assert.equal(milestones.length,16)
  assert.equal(new Set(milestones.map(m=>m.name)).size,16)
  const all = milestones.map((_,i)=>({year:i+1,came:true}))
  assert.match(memories(all).join(' '),/16 dari 16.*lomba menggambar.*wisuda/)
  assert.match(memories(all.map(m=>({...m,came:false}))).join(' '),/0 dari 16.*rindu/)
  assert.deepEqual(memories([]),[])
})

test('each story morning starts with the normal price',()=>{
  const s = new Session(3,true,true)
  s.stock.tier = 'expensive'
  sleep(s)
  resume(s)
  assert.equal(s.stock.tier,'normal')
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
    const go = (id:keyof typeof at,action:Choice)=>{
      while (!direct.open(id)) direct.tick(50,{x:Math.sign(at[id]-direct.position.x),z:0})
      if (typeof action==='object' && action.task==='reply') direct.talk(direct.menu!)
      assert.equal(direct.choose(direct.menu!,action),'done',JSON.stringify(action))
    }
    const shop = ()=>{
      if (direct.stock.ingredients>=6) return
      go('market',{task:'buy',quantity:6-direct.stock.ingredients})
      go('home','inspect')
    }
    const chat = ()=>{
      if (direct.minute<360) direct.tick((360-direct.minute)*clock.msPerMinute,spawn)
      go('home',{task:'reply',reply:'together'})
    }
    const cook = ()=>go('home',{task:'cook',quantity:6})
    while (direct.dayNumber<s.dayNumber) {
      resume(direct)
      if (direct.stock.ingredients<6) { shop(); chat(); cook() }
      else { cook(); chat() }
      const tier = fairPrice(direct.events,direct.dayNumber)
      if (tier!==direct.stock.tier) go('stall',{task:'price',tier})
      go('stall',maker ? 'deliver' : 'open')
      if (maker) shop()
      // One minute at a time, as the skipped wait does.
      while (direct.waiting==='sales' && direct.wellness.energy>21) direct.tick(clock.msPerMinute,spawn)
      if (maker || direct.stall.open) go('stall',maker ? 'collect' : 'close')
      go('home',{task:'rest',minutes:60})
      if (!maker) shop()
      go('home','sleep')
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
  assert.equal(ready(4,300000).canOpenBusiness,false)
  assert.equal(ready(11,300000,1).canOpenBusiness,false)
  assert.equal(ready(11,openingCost+openingReserve-1).canOpenBusiness,false)
  const s = ready(11,300000)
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
  s = boundary(10,300000)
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

test('waiting skips to the child or the last sale and matches the running clock',()=>{
  const s = new Session(3,true,true)
  assert.equal(s.waiting,'child')
  const slow = copy(s)
  assert.ok(s.wait())
  assert.equal(s.minute,360)
  slow.tick(180*clock.msPerMinute,{x:0,z:0})
  assert.deepEqual(s.snapshot(),slow.snapshot())
  // The child is waiting now, so the clock must not skip past the talk.
  assert.equal(s.waiting,null)
  assert.equal(s.wait(),false)
  assert.equal(s.minute,360)
  act(s,'market',{task:'buy',quantity:6})
  act(s,'home',{task:'cook',quantity:6})
  act(s,'stall','deliver')
  for (let i=0;i<9 && s.waiting==='sales';i++) assert.ok(s.wait())
  assert.equal(s.waiting,null)
  assert.ok(s.batch!.sold===6 || s.minute===hours.close)
  sleep(s)
  assert.equal(s.waiting,null)
  assert.equal(s.wait(),false)
})

test('the warung sells only from 06.00 to 12.00 in every mode, then closes by itself',()=>{
  for (const [cakes,story] of [[true,true],[false,true],[true,false],[false,false]]) {
    const s = new Session(3,cakes,story)
    s.stock.ingredients = 20
    act(s,'home',{task:'cook',quantity:10})
    s.minute = 180
    s.position = {x:8,z:0}
    const count = ()=>s.batch ? s.batch.sold : s.stall.sold
    if (cakes) act(s,'stall','deliver')
    else assert.equal(s.choose(s.open('stall')!,'open'),'early')
    if (s.menu) s.choose(s.menu,'cancel')
    // Nenek may take the cakes before dawn, but nobody buys in the dark.
    s.tick(180*clock.msPerMinute,{x:0,z:0})
    assert.equal(s.minute,hours.open)
    assert.equal(count(),0)
    if (!cakes) act(s,'stall','open')
    s.stock.portions += cakes ? 0 : 90
    if (s.batch) s.batch.delivered = 90
    s.tick((hours.close-hours.open)*clock.msPerMinute,{x:0,z:0})
    assert.equal(s.minute,hours.close)
    assert.equal(s.stall.open,false)
    assert.equal(s.waiting,null)
    const sold = count()
    assert.ok(sold>0)
    s.tick(600*clock.msPerMinute,{x:0,z:0})
    assert.equal(count(),sold)
    const late = new Session(3,cakes,story)
    late.stock.portions = 1
    late.minute = hours.close
    late.position = {x:8,z:0}
    assert.equal(late.choose(late.open('stall')!,cakes ? 'deliver' : 'open'),'late')
  }
})

test('Mama cannot cook food that nobody can buy, and the market closes in the evening',()=>{
  const s = new Session(3)
  s.minute = hours.close-170-5
  const {ingredients} = s.stock
  assert.equal(s.choose(s.open('home')!,{task:'cook',quantity:1}),'cookLate')
  assert.equal(s.stock.ingredients,ingredients)
  assert.equal(s.choose(s.menu!,{task:'prepare',quantity:1}),'done')
  s.minute = hours.market-1
  act(s,'market',{task:'buy',quantity:1})
  s.minute = hours.market
  s.position = {x:-8,z:0}
  assert.equal(s.choose(s.open('market')!,{task:'buy',quantity:1}),'marketClosed')
})

test('an older save with an open warung at night loads closed',()=>{
  const s = new Session(3)
  s.stock.ingredients = 6
  act(s,'home',{task:'cook',quantity:6})
  s.minute = hours.open
  act(s,'stall','open')
  const data = s.snapshot()
  assert.equal(Session.restore(data).stall.open,true)
  assert.equal(Session.restore({...data,minute:20*60}).stall.open,false)
})

test('family costs grow with the school level in the story only',()=>{
  const paid = [1,31,46,61].map(day=>costs(day,true))
  for (const key of ['routine','basic','rent','education'] as const)
    for (let i=1;i<4;i++) assert.ok(paid[i][key]>paid[i-1][key],key)
  assert.deepEqual(costs(70,false),costs(1,true))
})

test('the child opens each morning with a new line suited to their age',()=>{
  const starts = [1,31,46,61]
  const lines = starts.flatMap(day=>[0,1,2,3,4].map(n=>morningLines(day+n,Math.ceil(day/schoolDays))[0]))
  assert.equal(new Set(lines).size,20)
  assert.ok(conversations.sd.some(line=>line[0]===lines[0]))
  assert.ok(conversations.kuliah.some(line=>line[0]===lines[19]))
})

test('Mama saves for things that help, each bought once and kept in the save',()=>{
  const s = boundary(12,1_000_000)
  assert.ok(s.batch)
  assert.deepEqual(new Session(3,true,true).offered,[])
  assert.deepEqual(s.offered.sort(),['bicycle','desk'])
  const cash = s.stock.cash
  act(s,'home',{task:'improve',item:'desk'})
  assert.equal(s.stock.cash,cash-goals.desk.price)
  s.position = spawn
  assert.equal(s.choose(s.open('home')!,{task:'improve',item:'desk'}),'invalid')
  assert.equal(s.choose(s.menu!,{task:'improve',item:'tables'}),'invalid')
  s.stock.cash = goals.bicycle.price-1
  assert.equal(s.choose(s.menu!,{task:'improve',item:'bicycle'}),'funds')
  s.stock.cash = cash-goals.desk.price
  assert.equal(s.choose(s.menu!,{task:'improve',item:'bicycle'}),'done')
  const minute = s.minute
  act(s,'market',{task:'buy',quantity:1})
  assert.equal(s.minute-minute,65)
  assert.deepEqual(copy(s).events.items,['desk','bicycle'])
  // Other modes have no school, and the warung things need an own warung.
  const plain = new Session(3)
  plain.choose(plain.open('home')!,'sleep')
  resume(plain)
  assert.deepEqual(plain.offered.sort(),['bicycle','chicken','tables'])
  const data = JSON.parse(JSON.stringify(s.snapshot()))
  delete data.events.items
  assert.throws(()=>Session.restore({...data,events:{...data.events,items:['desk','desk']}}))
  assert.throws(()=>Session.restore({...data,events:{...data.events,items:['car']}}))
  const old = JSON.parse(JSON.stringify(new Session(3,true,true).snapshot()))
  delete old.events.items
  assert.deepEqual(Session.restore(old).events.items,[])
  for (const {price} of Object.values(goals)) assert.equal(price%economy.unitCost,0)
})
