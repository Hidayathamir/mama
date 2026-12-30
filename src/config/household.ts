// Temporary playtest values. Day one remains a grace day.
export const budget = {
  firstDay:2, routine:6000, basic:3000, rent:12000, rentPeriod:7,
  education:8000, schoolPeriod:5, transfer:5000, resale:2000, reserve:12000
}
// Story costs by school level: SD, SMP, SMA, university.
export const levelCosts = [
  {until:6, routine:budget.routine, basic:budget.basic, rent:budget.rent, education:budget.education},
  {until:9, routine:9000, basic:5000, rent:16000, education:14000},
  {until:12, routine:12000, basic:6000, rent:20000, education:20000},
  {until:16, routine:13000, basic:7000, rent:25000, education:25000}
]
export const schoolDays = budget.schoolPeriod
export const care = {
  critical:20, severe:50, mild:85, fee:15000, minutes:120,
  treated:70, sleepMinutes:420, sleepLoss:6, missedMealLoss:3,
  missedFamilyLoss:2
}
