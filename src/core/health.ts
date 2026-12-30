import { care } from '../config/household.ts'
import { wellness } from '../config/balance.ts'

export function condition(health:number) {
  if (health<=care.critical) return 'critical'
  if (health<=care.severe) return 'severe'
  return health<=care.mild ? 'mild' : 'healthy'
}

export const closed = (health:number) => condition(health)==='critical'

// Apply after Wellness.rest. Rest restores energy at every stage.
export function restedHealth(before:number, after:number) {
  return before<=care.severe ? before : Math.min(wellness.max,after)
}

export function overnight(health:number, bond:number, minutes:number, missedMeal:boolean, missedFamily:boolean) {
  const loss = (minutes<care.sleepMinutes ? care.sleepLoss : 0)
    + (missedMeal ? care.missedMealLoss : 0)
  return {
    health:Math.max(0,health-loss),
    bond:Math.max(0,bond-(missedFamily ? care.missedFamilyLoss : 0))
  }
}
