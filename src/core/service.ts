import { regulars, serviceRules, wishes, type Product } from '../config/customers.ts'
import { draw } from './education.ts'

// A person is known for a product after one correct order, until a mistake.
export const newService = ()=>({asked:0, right:0, known:[] as string[]})
export type Service = ReturnType<typeof newService>
export type Request = {name:string, line:string, usual:boolean, right:number, options:number[], product:Product}
const id = (person:number, product:Product)=>`${product}-${person}`

// The same day always brings the same people with the same choices.
function visitor(seed:number, day:number, turn:number) {
  const pick = (n:number)=>Math.floor(draw(seed,1000+day*8+n)*regulars.length)
  const first = pick(0)
  return turn ? (first+1+pick(1)%(regulars.length-1))%regulars.length : first
}
export function request(s:Service, seed:number, day:number, product:Product):Request {
  const person = visitor(seed,day,s.asked), {name,usual} = regulars[person], right = regulars[person][product]
  const known = s.known.includes(id(person,product))
  // Three of the four wishes, always with the right one.
  const all = wishes[product].map((_,i)=>i)
  const out = (right+1+Math.floor(draw(seed,1000+day*8+2+s.asked)*(all.length-1)))%all.length
  const turn = Math.floor(draw(seed,1000+day*8+4+s.asked)*3)
  const left = all.filter(i=>i!==out)
  return {name,usual:known,right,product,line:known ? usual : wishes[product][right].ask,
    options:left.map((_,i)=>left[(i+turn)%left.length])}
}
export function answer(s:Service, seed:number, day:number, product:Product, choice:number):Service {
  const person = visitor(seed,day,s.asked), key = id(person,product)
  const good = regulars[person][product]===choice
  const known = s.known.filter(other=>other!==key)
  return {asked:s.asked+1,right:s.right+Number(good),known:good ? [...known,key] : known}
}

export const ready = (s:Service, day:number, sold:number)=>
  day>=serviceRules.fromDay && s.asked<serviceRules.after.length && sold>=serviceRules.after[s.asked]

export function validService(value:unknown, day:number):value is Service {
  const s = value as Service
  const count = (n:number,max:number)=>Number.isSafeInteger(n) && n>=0 && n<=max
  const ids = (['kue','nasi'] as const).flatMap(product=>regulars.map((_,i)=>id(i,product)))
  return !!s && count(s.asked,day<serviceRules.fromDay ? 0 : serviceRules.after.length) && count(s.right,s.asked) &&
    Array.isArray(s.known) && s.known.every((key,i)=>ids.includes(key) && s.known.indexOf(key)===i)
}
