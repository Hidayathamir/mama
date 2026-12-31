import { family } from '../config/balance.ts'
import { milestones } from '../config/conversations.ts'
import { schoolDays } from '../config/household.ts'
import { validNews, type Answer, type OrderState } from './news.ts'
import { newEducation, validEducation } from './education.ts'
import type { Priority } from './routine.ts'

export { schoolDays }
export const openingCost = 120000
// Early story saves may hold an opening paid at the first price.
export const openingCosts = [openingCost,32000]
// Nenek has steady customers. A new stall must earn its own.
export const crowd = {nenek:.7, start:.45, perReputation:.1}
export const customers = (maker:boolean,reputation:number)=>
  maker ? crowd.nenek : crowd.start+crowd.perReputation*reputation
export const workingReserve = 12000
// A new stall sells little at first. Keep enough for several slow days.
export const openingReserve = 40000
// The opportunity appears around grade three. Resources still decide it.
export const openingYear = 3
export const trustedAt = 2

// Big days for the child, one per school year.
export const isSpecial = (day:number)=>(day-1)%schoolDays===family.special.day-1
export const milestone = (day:number)=>milestones[Math.ceil(day/schoolDays)-1]
export type Moment = {year:number, came:boolean}

// The grown child remembers the first and the last big days, not a score.
export function memories(moments:readonly Moment[]) {
  if (!moments.length) return []
  const came = moments.filter(m=>m.came), missed = moments.filter(m=>!m.came)
  const name = (m:Moment)=>milestones[m.year-1].name
  const lines = [`Mama hadir di ${came.length} dari ${moments.length} hari pentingku.`]
  if (came.length) lines.push(`Aku masih ingat Mama datang waktu ${name(came[0])}${came.length>1 ? ` dan ${name(came.at(-1)!)}` : ''}.`)
  if (missed.length) lines.push(came.length>=missed.length
    ? `Waktu ${name(missed.at(-1)!)}, Mama harus bekerja. Sekarang aku mengerti.`
    : `Waktu ${name(missed.at(-1)!)}, aku menunggu Mama. Aku tahu Mama berjuang, tapi aku rindu.`)
  return lines
}

export function newStory(seed:number) {
  return {
    education:newEducation(seed),priority:'family' as Priority,summary:'',
    opening:false,tuition:0,moments:[] as Moment[],
    answers:[] as Answer[],order:null as OrderState
  }
}
export type Story = ReturnType<typeof newStory>

export function validateStory(value:Story|null,day:number,finished:boolean,maker:boolean,failed:boolean) {
  if (value===null) return null
  if (!value || !validEducation(value.education) || !['family','health','savings'].includes(value.priority) ||
      typeof value.summary!=='string' || value.summary.length>4096 ||
      !Number.isSafeInteger(value.tuition) || value.tuition<0 ||
      typeof value.opening!=='boolean' || (value.opening && (!maker || !finished || failed)))
    throw new Error('Invalid story')
  const {education,priority,summary,opening,tuition} = value
  // Older saves did not keep these days.
  const moments = value.moments ?? []
  if (!Array.isArray(moments) || moments.some((m,i)=>!m || !Number.isSafeInteger(m.year) || typeof m.came!=='boolean' ||
      m.year<=(moments[i-1]?.year ?? 0) || (m.year-1)*schoolDays+family.special.day>day-Number(!finished)))
    throw new Error('Invalid moments')
  const boundary = finished && day%schoolDays===0 && !failed
  const year = Math.ceil(day/schoolDays)
  if (year>16 || (education.pending && (!boundary || ![6,9,12].includes(year))) ||
      !!education.ending!==(year===16 && boundary) ||
      education.year!==year+Number(boundary && !education.pending && year<16) ||
      (tuition && (!boundary || education.pending || ![6,9,12].includes(year))) ||
      (opening && (education.year<openingYear || education.pending || education.ending)))
    throw new Error('Inconsistent school calendar')
  const answers = value.answers ?? [], order = value.order ?? null
  if (!validNews(answers,order,day,finished,!maker)) throw new Error('Invalid news')
  return structuredClone({education,priority,summary,opening,tuition,order,
    answers:answers.map(({year,yes})=>({year,yes})),
    moments:moments.map(({year,came})=>({year,came}))})
}
