import { consignment } from '../config/balance.ts'
import { budget } from '../config/household.ts'
import { closed } from './health.ts'
import { financialRisk, type Account } from './household.ts'
import { due, type CakeDay } from './cakes.ts'

// Temporary day boundaries until school-year scheduling is available.
export const recoveryRules = {grace:2, retained:3}
export type Risk = {financial:number, critical:number}
export const initialRisk = ():Risk=>({financial:0,critical:0})

export function atBedtime(a:Account & {batch:CakeDay|null,risk:Risk}) {
  const critical = closed(a.wellness.health)
  // Today's leftovers expire. Tomorrow a healthy seller can still take a tray.
  const remainingDays = Math.max(0,recoveryRules.grace-a.risk.financial)
  const possible = a.batch ? due(a.batch) : critical ? 0 :
    remainingDays*consignment.quantity*(consignment.price-consignment.maker)
  const cash = a.stock.cash+a.household.savings
  const risk = financialRisk({...a,dayNumber:a.dayNumber,stock:{...a.stock,portions:0}},cash+possible>=budget.basic)
  return assess(a.risk,risk==='stranded',critical)
}

export function assess(risk:Risk, noRecovery:boolean, critical:boolean):Risk {
  return {
    financial:noRecovery ? risk.financial+1 : 0,
    critical:critical ? risk.critical+1 : 0
  }
}

export function failure(risk:Risk) {
  if (risk.critical>recoveryRules.grace) return 'health'
  if (risk.financial>recoveryRules.grace) return 'economy'
  return null
}

export function validateRisk(risk:Risk, day:number, finished:boolean) {
  if (!risk || ![risk.critical,risk.financial].every(n=>Number.isSafeInteger(n) &&
    n>=0 && n<=Math.min(day,recoveryRules.grace+1)) || (failure(risk) && !finished))
    throw new Error('Invalid recovery period')
}

export function warning(risk:Risk) {
  const days = (count:number)=>recoveryRules.grace+1-count
  return [
    risk.critical ? `Kritis: berobat dalam ${days(risk.critical)} hari.` : '',
    risk.financial ? `Kebutuhan belum terpenuhi. Waktu pemulihan: ${days(risk.financial)} hari.` : ''
  ].filter(Boolean).join(' ')
}
