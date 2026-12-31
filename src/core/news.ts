import { schoolDays } from '../config/household.ts'
import { news, orderRules, type News } from '../config/news.ts'

export type Answer = {year:number, yes:boolean}
export type OrderState = 'open'|'done'|null
const evening = (item:News)=>(item.year-1)*schoolDays+4

// News arrives on the fourth evening: after the big day and before the report.
export function newsOn(day:number, own:boolean) {
  return news.find(item=>evening(item)===day && (own || !item.own)) ?? null
}
export const newsOf = (year:number)=>news.find(item=>item.year===year)
export const orderSize = (answers:readonly Answer[])=>newsOf(answers.at(-1)?.year ?? 0)?.order ?? 0
export { orderRules }

export function validNews(answers:unknown, order:unknown, day:number, finished:boolean, own:boolean) {
  if (!Array.isArray(answers)) return false
  const list = answers as Answer[]
  if (list.some((a,i)=>!a || typeof a.yes!=='boolean' || !newsOf(a.year) ||
    a.year<=(list[i-1]?.year ?? 0) || evening(newsOf(a.year)!)>day-Number(!finished))) return false
  if (order===null) return true
  const last = list.at(-1)
  if (!last?.yes || !orderSize(list) || !own) return false
  const due = evening(newsOf(last.year)!)+1
  return order==='done' ? day===due : order==='open' && (day===due || (day===due-1 && finished))
}

// What the grown child still talks about: the two latest kindnesses.
export const kindness = (answers:readonly Answer[])=>
  answers.filter(a=>a.yes).map(a=>newsOf(a.year)?.memory).filter(text=>text!==undefined).slice(-2)
