import { schoolDays } from '../config/household.ts'
import { newEducation, validEducation } from './education.ts'
import type { Priority } from './routine.ts'

export { schoolDays }
export const openingCost = 120000
// Early story saves may hold an opening paid at the first price.
export const openingCosts = [openingCost,32000]
// Customers go home after lunch. Leftovers cannot wait for the evening.
export const sellingUntil = 14*60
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

export function newStory(seed:number) {
  return {
    education:newEducation(seed),priority:'family' as Priority,summary:'',
    opening:false,tuition:0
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
  const boundary = finished && day%schoolDays===0 && !failed
  const year = Math.ceil(day/schoolDays)
  if (year>16 || (education.pending && (!boundary || ![6,9,12].includes(year))) ||
      !!education.ending!==(year===16 && boundary) ||
      education.year!==year+Number(boundary && !education.pending && year<16) ||
      (tuition && (!boundary || education.pending || ![6,9,12].includes(year))) ||
      (opening && (education.year<openingYear || education.pending || education.ending)))
    throw new Error('Inconsistent school calendar')
  return structuredClone({education,priority,summary,opening,tuition})
}
