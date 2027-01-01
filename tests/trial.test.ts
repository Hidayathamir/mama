import { test } from 'node:test'
import assert from 'node:assert/strict'
import { answer, brighter, capacity, choices, ending, most, newTrial, rules, type Choice, type Trial } from '../src/trial/rules.ts'
import { cookCard, endCard, questionCard, resultCard } from '../src/trial/texts.ts'

type Player = (t:Trial)=>number|Choice
function play(seed:number, player:Player, watch:(before:Trial,after:Trial)=>void = ()=>{}) {
  let t = newTrial(seed)
  for (let i=0;t.question!=='end';i++) {
    assert.ok(i<20)
    const {next} = answer(t,t.question==='result' ? 'next' : player(t))
    watch(t,next)
    t = next
  }
  return t
}
const button = (place:number,amount:Player):Player=>t=>{
  if (t.question==='cook') return amount(t)
  const list = choices[t.question as keyof typeof choices]
  return list[Math.min(place,list.length-1)]
}
const share = (player:Player, good:(t:Trial)=>boolean)=>
  Array.from({length:1000},(_,seed)=>play(seed,player)).filter(good).length/1000

test('money and cakes always add up, whatever the player picks',()=>{
  for (let seed=0;seed<400;seed++) play(seed,button(seed%3,t=>seed%(most(t)+1)),(before,after)=>{
    assert.ok(after.money>=0 && after.left>=0)
    // Only cakes taken home for the child are not counted here.
    const home = after.cooked-after.sold-after.left-after.wasted
    assert.ok(after.day===2 ? home>=0 : home===0)
    if (after.question==='result' && after.day!==2)
      assert.equal(after.money,after.before-after.cooked*rules.cost+after.sold*after.price)
  })
})

test('the same answers with the same seed give the same story',()=>{
  const player = button(0,most)
  assert.deepEqual(play(7,player),play(7,player))
})

test('tapping without thinking rarely wins, and a plan often does',()=>{
  const shoes = (t:Trial)=>ending(t).shoes
  assert.ok(share(button(0,most),shoes)<.25)
  assert.ok(share(button(9,most),shoes)<.25)
  assert.ok(share(button(0,()=>1),shoes)<.05)
  const money:Player = t=>{
    switch (t.question) {
      case 'cook': return Math.min(most(t),[6,3,10][t.day-1])
      case 'child': case 'exam': return 'sell'
      case 'leftover': return brighter(t) ? 'wait' : 'cheap'
      case 'evening': return 'prepare'
      default: return 'normal'
    }
  }
  assert.ok(share(money,shoes)>.85)
  // That plan has a price of its own.
  assert.equal(share(money,t=>ending(t).close),0)
  const both:Player = t=>t.question==='cook' ? Math.min(most(t),[4,3,10][t.day-1])
    : t.question==='child' ? 'help' : t.question==='evening' ? 'study' : money(t)
  const result = share(both,t=>ending(t).shoes && ending(t).close)
  assert.ok(result>.4 && result<.8,String(result))
})

test('early choices change what Mama can do on the last day',()=>{
  const last = (player:Player)=>{
    let found = 0
    play(3,player,(_,t)=>{ if (t.day===3 && t.question==='cook') found = capacity(t) })
    return found
  }
  const base = button(0,()=>3)
  const pick = (child:Choice,evening:Choice):Player=>t=>t.question==='child' ? child : t.question==='evening' ? evening : base(t)
  assert.equal(last(pick('sell','study')),rules.capacity[2])
  assert.equal(last(pick('help','study')),rules.capacity[2]+rules.helper)
  assert.equal(last(pick('sell','prepare')),rules.capacity[2]+rules.prepared)
})

test('the forecast is honest and the sky helps to guess',()=>{
  let rain = 0, bright = [0,0], dark = [0,0]
  for (let seed=0;seed<2000;seed++) {
    let t = newTrial(seed)
    t = answer(answer(answer(t,most(t)).next,'sell').next,'next').next
    const sold = answer(t,most(t)).next
    rain += Number(sold.raining)
    if (!sold.left) continue
    const later = answer(sold,'wait').happened[0], list = brighter(sold) ? bright : dark
    list[0]++
    if (later.kind==='clears' && later.yes) list[1]++
  }
  assert.ok(Math.abs(rain/2000-rules.rain)<.05)
  assert.ok(bright[1]/bright[0]>.65 && dark[1]/dark[0]<.3)
})

test('impossible answers are refused, and every card has text',()=>{
  const t = newTrial(1)
  for (const value of [-1,1.5,99,'help','next'] as const) assert.throws(()=>answer(t,value))
  for (let seed=0;seed<60;seed++) for (let place=0;place<3;place++) {
    const end = play(seed,button(place,x=>1+seed%most(x)),(_,now)=>{
      if (now.question==='end') return
      const card = now.question==='cook' ? cookCard(now) : now.question==='result' ? resultCard(now) : questionCard(now)
      assert.ok(card.title && card.lines.every(Boolean))
      assert.doesNotMatch(JSON.stringify(card),/undefined|NaN/)
      if (now.question in choices)
        assert.deepEqual(card.options!.map(({value})=>value),[...choices[now.question as keyof typeof choices]])
    })
    assert.doesNotMatch(JSON.stringify(endCard(end)),/undefined|NaN/)
  }
})
