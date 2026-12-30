import { newEducation, validEducation } from './education.ts'
import type { Priority } from './routine.ts'

export const schoolDays = 5
export const openingCost = 32000
export const workingReserve = 12000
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
