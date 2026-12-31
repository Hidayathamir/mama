import { test } from 'node:test'
import assert from 'node:assert/strict'
import { clock } from '../src/config/balance.ts'
import { guide, type Step } from '../src/core/guide.ts'
import { Session, type Choice } from '../src/core/session.ts'

const at = {market:-8,home:0,stall:8}
function act(s:Session,site:keyof typeof at,action:Choice) {
  s.position = {x:at[site],z:0}
  let menu = s.open(site)!
  if (typeof action==='object' && action.task==='reply') menu = s.talk(menu)!
  assert.equal(s.choose(menu,action),'done',JSON.stringify(action))
}

test('a new player who only follows the hints finishes day one with a profit',()=>{
  for (const [cakes,story] of [[true,true],[true,false],[false,false]]) for (let seed=0;seed<30;seed++) {
    const s = new Session(seed,cakes,story)
    const cash = s.stock.cash
    s.stock.ingredients = 0
    const steps:Step[] = []
    for (let step=guide(s);step;step=guide(s)) {
      if (steps.at(-1)!==step) steps.push(step)
      assert.ok(steps.length<20,steps.join())
      const wait = ()=>s.tick(5*clock.msPerMinute,{x:0,z:0})
      const go:Record<Step,()=>void> = {
        child:()=>act(s,'home',{task:'reply',reply:'together'}),
        shop:()=>act(s,'market',{task:'buy',quantity:6}),
        cook:()=>act(s,'home',{task:'cook',quantity:s.stock.ingredients}),
        rest:()=>act(s,'home',{task:'rest',minutes:60}),
        deliver:()=>act(s,'stall','deliver'),
        collect:()=>act(s,'stall','collect'),
        open:()=>act(s,'stall','open'),
        close:()=>act(s,'stall','close'),
        stay:()=>{ s.position = {x:8,z:0} },
        sleep:()=>act(s,'home','sleep'),
        wait, sell:wait
      }
      go[step]()
    }
    assert.equal(steps[0],'shop')
    assert.equal(steps.at(-1),'sleep')
    assert.ok(s.dayFinished)
    assert.ok(s.stock.cash>cash,`${s.stock.cash}`)
    assert.ok(s.continueDay(1))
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
