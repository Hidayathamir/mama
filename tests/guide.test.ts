import { test } from 'node:test'
import assert from 'node:assert/strict'
import { clock, economy, hours } from '../src/config/balance.ts'
import { guide, guideDays, suggested, usual, type Step } from '../src/core/guide.ts'
import { Session, type Choice } from '../src/core/session.ts'

const at = {market:-8,home:0,stall:8}
function act(s:Session,site:keyof typeof at,action:Choice) {
  s.position = {x:at[site],z:0}
  let menu = s.open(site)!
  if (typeof action==='object' && action.task==='reply') menu = s.talk(menu)!
  assert.equal(s.choose(menu,action),'done',JSON.stringify(action))
}

test('a new player who only follows the hints sells well, earns money and reaches day three',()=>{
  for (const [cakes,story] of [[true,true],[true,false],[false,false]]) for (let seed=0;seed<30;seed++) {
    const s = new Session(seed,cakes,story)
    const cash = s.stock.cash
    // The story starts with ingredients that Mama bought the day before.
    if (!story) s.stock.ingredients = 0
    for (let day=1;day<=guideDays;day++) {
      const steps:Step[] = []
      for (let step=guide(s);step;step=guide(s)) {
        if (steps.at(-1)!==step) steps.push(step)
        assert.ok(steps.length<20,steps.join())
        const amount = suggested(s,step)
        const wait = ()=>s.tick(5*clock.msPerMinute,{x:0,z:0})
        const go:Record<Step,()=>void> = {
          child:()=>act(s,'home',{task:'reply',reply:'together'}),
          shop:()=>act(s,'market',{task:'buy',quantity:amount}),
          restock:()=>act(s,'market',{task:'buy',quantity:amount}),
          cook:()=>act(s,'home',{task:'cook',quantity:amount}),
          rest:()=>act(s,'home',{task:'rest',minutes:60}),
          deliver:()=>act(s,'stall','deliver'),
          collect:()=>act(s,'stall','collect'),
          open:()=>act(s,'stall','open'),
          close:()=>act(s,'stall','close'),
          stay:()=>{ s.position = {x:8,z:0} },
          prepare:()=>act(s,'home',{task:'prepare',quantity:amount}),
          sleep:()=>act(s,'home','sleep'),
          wait, sell:wait, dawn:()=>{ assert.equal(s.waiting,'child'); s.wait() }
        }
        go[step]()
      }
      assert.equal(steps[0],day===1 && !story ? 'shop' : 'cook')
      assert.ok(steps.includes('restock'),steps.join())
      assert.equal(steps.includes('prepare'),day===2,steps.join())
      assert.ok(steps.includes('child'))
      assert.ok(s.dayFinished)
      assert.ok(s.summary!.sold>=3,`day ${day} sold ${s.summary!.sold}`)
      // The first morning of the story meets the rush.
      if (story && day===1) assert.ok(s.summary!.sold>=5,`seed ${seed} sold ${s.summary!.sold}`)
      assert.ok(s.continueDay(day))
    }
    // Ingredients for the next day are already paid.
    assert.ok(s.stock.cash+s.stock.ingredients*economy.unitCost>cash,`${s.stock.cash}`)
    assert.equal(guide(s),null)
  }
})

test('the hint puts the child first and calls Mama back to an open stall',()=>{
  const s = new Session(3)
  assert.equal(guide(s),'cook')
  s.tick(180*clock.msPerMinute,{x:0,z:0})
  assert.equal(guide(s),'child')
  act(s,'home',{task:'reply',reply:'together'})
  act(s,'home',{task:'cook',quantity:3})
  assert.equal(guide(s),'open')
  act(s,'stall','open')
  assert.equal(guide(s),'sell')
  s.position = {x:0,z:0}
  assert.equal(guide(s),'stay')
})

test('the hints never send Mama to a closed warung, a closed market or a useless kitchen',()=>{
  for (const cakes of [true,false]) for (let minute=180;minute<1439;minute+=5) for (const [ingredients,portions] of [[0,0],[6,0],[0,6]]) {
    const s = new Session(3,cakes)
    Object.assign(s.stock,{ingredients,portions})
    s.reply = minute>=360 ? 'together' : null
    s.minute = minute
    const step = guide(s)
    if (step==='open') assert.ok(minute>=hours.open && minute<hours.close)
    if (step==='deliver') assert.ok(minute<hours.close)
    if (step==='shop' || step==='restock') act(s,'market',{task:'buy',quantity:suggested(s,step)})
    if (step==='cook') act(s,'home',{task:'cook',quantity:suggested(s,step)})
    if (step==='dawn') assert.ok(s.waiting==='child')
    assert.ok(step)
  }
})

test('the usual amount comes back, but never more than Mama can do',()=>{
  const s = new Session(3)
  assert.equal(usual(s,'market',6),6)
  assert.equal(usual(s,'home',6),6)
  s.stock.ingredients = 4
  assert.equal(usual(s,'home',6),4)
  s.wellness.energy = 9
  assert.equal(usual(s,'home',6),2)
  s.stock.cash = 0
  assert.equal(usual(s,'market',6),1)
})
