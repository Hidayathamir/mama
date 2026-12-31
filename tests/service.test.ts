import { test } from 'node:test'
import assert from 'node:assert/strict'
import { clock } from '../src/config/balance.ts'
import { regulars, serviceRules, wishes } from '../src/config/customers.ts'
import { answer, newService, request, validService } from '../src/core/service.ts'
import { Session, type Choice } from '../src/core/session.ts'

const at = {market:-8,home:0,stall:8}
function act(s:Session,site:keyof typeof at,action:Choice) {
  s.position = {x:at[site],z:0}
  assert.equal(s.choose(s.open(site)!,action),'done',JSON.stringify(action))
}
const copy = (s:Session)=>Session.restore(JSON.parse(JSON.stringify(s.snapshot())))
// A morning with six cakes at Nenek's, or six portions in Mama's own warung.
function selling(day:number,cakes=true,seed=3) {
  const s = new Session(seed,cakes)
  for (let i=1;i<day;i++) { act(s,'home','sleep'); assert.ok(s.continueDay(i)) }
  s.stock.ingredients = 6
  act(s,'home',{task:'cook',quantity:6})
  s.reply = 'together'
  s.position = {x:8,z:0}
  if (s.minute<360) s.tick((360-s.minute)*clock.msPerMinute,{x:0,z:0})
  act(s,'stall',cakes ? 'deliver' : 'open')
  return s
}

test('every request has one right answer among three, and people differ',()=>{
  for (const product of ['kue','nasi'] as const) {
    assert.equal(new Set(regulars.map(person=>person[product])).size,wishes[product].length)
    const names = new Set<string>(), places = new Set<number>()
    for (let seed=0;seed<20;seed++) for (let day=2;day<40;day++) {
      const first = request(newService(),seed,day,product), second = request({...newService(),asked:1},seed,day,product)
      assert.notEqual(first.name,second.name)
      for (const {name,options,right} of [first,second]) {
        assert.equal(new Set(options).size,3)
        assert.ok(options.includes(right))
        names.add(name)
        places.add(options.indexOf(right))
      }
      assert.deepEqual(request(newService(),seed,day,product),first)
    }
    assert.equal(names.size,regulars.length)
    assert.equal(places.size,3)
  }
})

test('a regular is remembered after a right answer and explains again after a mistake',()=>{
  const first = request(newService(),3,2,'kue')
  assert.equal(first.usual,false)
  const known = {...answer(newService(),3,2,'kue',first.right),asked:0}
  assert.equal(known.right,1)
  const again = request(known,3,2,'kue')
  assert.equal(again.usual,true)
  assert.notEqual(again.line,first.line)
  assert.equal(again.right,first.right)
  // Another product is a new question.
  assert.equal(request(known,3,2,'nasi').usual,false)
  const wrong = answer(known,3,2,'kue',again.options.find(option=>option!==again.right)!)
  assert.deepEqual(wrong,{asked:1,right:1,known:[]})
})

for (const cakes of [true,false]) test(`a correct order earns one tip, a wrong one costs nothing: ${cakes ? 'cakes' : 'warung'}`,()=>{
  const s = selling(2,cakes)
  assert.equal(s.request,null)
  assert.ok(s.wait())
  const asked = s.request!
  assert.ok(asked)
  assert.equal(s.waiting,'sales')
  const cash = s.stock.cash, sold = s.batch?.sold ?? s.stall.sold
  assert.equal(s.serve(9),null)
  assert.equal(s.serve(asked.right),true)
  assert.equal(s.stock.cash,cash+serviceRules.tip)
  assert.equal(s.serve(asked.right),null)
  assert.equal(s.batch?.sold ?? s.stall.sold,sold)
  let saved = copy(s)
  assert.deepEqual(saved.snapshot(),s.snapshot())
  while (s.waiting==='sales' && !s.request) assert.ok(s.wait())
  if (s.request) {
    const next = s.request, before = s.stock.cash, {energy} = s.wellness
    assert.equal(s.serve(next.options.find(option=>option!==next.right)!),false)
    assert.equal(s.stock.cash,before)
    assert.equal(s.wellness.energy,energy)
  }
  while (s.waiting==='sales') { assert.equal(s.request,null); s.wait() }
  if (cakes) act(s,'stall','collect')
  else if (s.stall.open) act(s,'stall','close')
  act(s,'home','sleep')
  assert.equal(s.summary!.tips,serviceRules.tip)
  assert.equal(s.request,null)
  saved = copy(s)
  assert.ok(saved.continueDay(2))
  assert.equal(saved.service.asked,0)
  assert.ok(saved.service.known.length<=1)
  copy(saved)
})

test('requests are optional: ignoring them sells exactly as much',()=>{
  // One player waits, one lets the clock run far away from the page.
  const s = selling(2), slow = copy(s)
  while (s.waiting==='sales') s.wait()
  slow.position = {x:8,z:0}
  while (slow.minute<s.minute) slow.tick(clock.msPerMinute,{x:0,z:0})
  assert.equal(slow.batch!.sold,s.batch!.sold)
  assert.equal(slow.stock.cash,s.stock.cash)
  assert.equal(s.tips+slow.tips,0)
  // No request on the first day, or while Mama is somewhere else.
  const first = selling(1)
  while (first.waiting==='sales') { first.wait(); assert.equal(first.request,null) }
  const away = selling(2)
  away.position = {x:0,z:0}
  while (away.waiting==='sales') { away.wait(); assert.equal(away.request,null) }
})

test('a customer leaves after a while, and at once when Mama walks away',()=>{
  const s = selling(2)
  s.wait()
  assert.equal(s.patience,1)
  s.tick(10*clock.msPerMinute,{x:0,z:0})
  assert.ok(s.request && s.patience<1)
  const walked = copy(s)
  s.tick(serviceRules.patience*clock.msPerMinute,{x:0,z:0})
  assert.ok(s.service.asked>=1)
  assert.equal(walked.request,null)
  walked.tick(clock.msPerMinute,{x:0,z:0})
  assert.ok(walked.request)
  walked.position = {x:0,z:0}
  walked.tick(clock.msPerMinute,{x:0,z:0})
  assert.equal(walked.request,null)
  assert.equal(walked.service.asked,1)
})

test('broken service saves are refused, and older saves start fresh',()=>{
  const s = selling(2)
  s.wait()
  s.serve(s.request!.right)
  const save = (service:unknown)=>()=>Session.restore({...JSON.parse(JSON.stringify(s.snapshot())),service})
  assert.throws(save({asked:1,right:0,known:[]}))
  assert.throws(save({asked:3,right:1,known:[]}))
  assert.throws(save({asked:1,right:2,known:[]}))
  assert.throws(save({asked:1,right:1,known:['kue-9']}))
  assert.throws(save({asked:1,right:1,known:['kue-1','kue-1']}))
  assert.equal(validService(newService(),1),true)
  assert.equal(validService({asked:1,right:0,known:[]},1),false)
  const old = JSON.parse(JSON.stringify(new Session(3,true,true).snapshot()))
  delete old.service
  assert.deepEqual(Session.restore(old).service,newService())
})
