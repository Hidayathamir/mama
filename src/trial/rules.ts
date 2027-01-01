import { draw } from '../core/education.ts'

// Three days with a reason, real choices and no marked answers.
export const rules = {
  money:30_000, goal:90_000, cost:4000, price:8000, high:10_000, cheap:2000,
  // Cakes Mama can make before dawn on each day.
  capacity:[8,8,6], prepared:5, helper:2,
  // Buyers around these numbers; the child or a high price sends some away.
  buyers:{usual:6,rain:3,clear:7,market:10}, spread:1,
  childCosts:2, examCosts:4, highCosts:4,
  rain:.75, late:3, brighter:.75, darker:.2
}
export type Question = 'cook'|'child'|'leftover'|'evening'|'exam'|'price'|'result'|'end'
export const choices = {
  child:['help','sell'], leftover:['cheap','wait','home'], evening:['study','prepare'],
  exam:['go','sell'], price:['normal','high']
} as const
export type Choice = typeof choices[keyof typeof choices][number]
export type Happening =
  {kind:'cook',amount:number} | {kind:'rain'} | {kind:'care'} | {kind:'study'} | {kind:'prepare'} |
  {kind:'sell',sold:number,price:number,missed:number} | {kind:'clears',yes:boolean} | {kind:'home',amount:number}

export function newTrial(seed:number) {
  return {
    seed, day:1, question:'cook' as Question, money:rules.money, bond:0,
    helped:false, studied:false, prepared:false, attended:false,
    // Today only
    cooked:0, left:0, raining:false, before:rules.money, price:rules.price,
    buyers:0, passed:0, missed:0, sold:0, wasted:0
  }
}
export type Trial = ReturnType<typeof newTrial>

const chance = (t:Trial,n:number)=>draw(t.seed,500+n)
const around = (t:Trial,n:number,middle:number)=>middle-rules.spread+Math.floor(chance(t,n)*(2*rules.spread+1))
// The sky at nine o'clock is an honest sign, but not a promise.
export const brighter = (t:Trial)=>chance(t,4)<.5

export const capacity = (t:Trial)=>rules.capacity[t.day-1]+
  (t.day===3 ? (t.prepared ? rules.prepared : 0)+(t.helped ? rules.helper : 0) : 0)
export const most = (t:Trial)=>Math.min(capacity(t),Math.floor(t.money/rules.cost))

function sell(t:Trial, buyers:number, price:number):Happening {
  const sold = Math.min(t.left,buyers), missed = buyers-sold
  t.left -= sold
  t.sold += sold
  t.missed += missed
  t.money += sold*price
  return {kind:'sell',sold,price,missed}
}

export function answer(old:Trial, value:number|Choice|'next'):{next:Trial, happened:Happening[]} {
  const t = {...old}, happened:Happening[] = []
  const done = ()=>({next:t,happened})
  const ask = (question:Question)=>{ t.question = question; return done() }
  const finish = ()=>{ t.wasted = t.left; t.left = 0; return ask('result') }
  if (old.question==='cook') {
    if (typeof value!=='number' || !Number.isSafeInteger(value) || value<0 || value>most(t)) throw new Error('Invalid amount')
    t.cooked = t.left = value
    t.money -= value*rules.cost
    happened.push({kind:'cook',amount:value})
    if (t.day===1) return ask('child')
    if (t.day===3) return ask(t.studied ? 'price' : 'exam')
    t.raining = chance(t,2)<rules.rain
    if (t.raining) happened.push({kind:'rain'})
    t.buyers = around(t,3,t.raining ? rules.buyers.rain : rules.buyers.clear)
    happened.push(sell(t,t.buyers,rules.price))
    return ask(t.left ? 'leftover' : 'evening')
  }
  if (old.question==='result') {
    if (value!=='next') throw new Error('Invalid choice')
    if (t.day===3) return ask('end')
    Object.assign(t,{day:t.day+1,cooked:0,left:0,raining:false,before:t.money,price:rules.price,buyers:0,passed:0,missed:0,sold:0,wasted:0})
    return ask('cook')
  }
  if (old.question==='end' || !(choices[old.question] as readonly unknown[]).includes(value)) throw new Error('Invalid choice')
  switch (value as Choice) {
    case 'help':
      t.helped = true; t.bond++; t.passed = rules.childCosts
      happened.push({kind:'care'})
      break
    case 'cheap': happened.push(sell(t,t.left,rules.cheap)); return ask('evening')
    case 'home':
      happened.push({kind:'home',amount:t.left})
      t.left = 0; t.bond++
      return ask('evening')
    case 'wait': {
      const yes = chance(t,5)<(brighter(t) ? rules.brighter : rules.darker)
      happened.push({kind:'clears',yes})
      if (yes) happened.push(sell(t,Math.min(t.left,rules.late),rules.price))
      t.wasted = t.left; t.left = 0
      return ask('evening')
    }
    case 'study': t.studied = true; t.bond++; happened.push({kind:'study'}); return finish()
    case 'prepare': t.prepared = true; happened.push({kind:'prepare'}); return finish()
    case 'go':
      t.attended = true; t.bond++; t.passed = rules.examCosts
      happened.push({kind:'care'})
      return ask('price')
    case 'sell':
      t.bond--
      if (t.day===3) return ask('price')
      break
    case 'normal': case 'high': {
      t.price = value==='high' ? rules.high : rules.price
      t.buyers = around(t,6,rules.buyers.market)
      const buyers = Math.max(0,t.buyers-t.passed-(value==='high' ? rules.highCosts : 0))
      happened.push(sell(t,buyers,t.price))
      return finish()
    }
  }
  // The first day: sell to everyone who did not pass by.
  t.buyers = around(t,1,rules.buyers.usual)
  happened.push(sell(t,Math.max(0,t.buyers-t.passed),rules.price))
  return finish()
}
export const ending = (t:Trial)=>({shoes:t.money>=rules.goal, close:t.bond>=1})
