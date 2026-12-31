export const consignment = {
  from:360, until:720, quantity:4, price:1250, maker:1000
}
export const spawn = {x: 0, z: 0}
export const speed = 4
export const reach = 2
export const limits = {left:-12, right:12, front:-5, back:4}
export const sites = [
  {id:'market', x:-8}, {id:'home', x:0}, {id:'stall', x:8}
] as const
export const frontage = 1.4
export const width = 5
export const radius = .4
export const family = {
  initial:50, close:60, distant:45,
  from:360, until:420,
  together:{minutes:30,energy:5,change:10},
  prepare:{minutes:0,energy:0,change:-6},
  explain:{minutes:60,change:0},
  // One morning each school year the child needs Mama for the best selling hours.
  special:{day:3, minutes:180, energy:10, together:15, explain:-10, prepare:-20}
}
export const wellness = {
  sleepEnergyPerHour:12,
  max:100, initialEnergy:60, initialHealth:100,
  cost:{buy:2, cook:4, prepare:2, service:1},
  low:20, healthWarning:95, fatigueStep:5,
  restMinutes: [60,120], energyPerHour:30, healthPerHour:2
}
export const economy = {
  initialCash: 100_000,
  initialIngredients: 6,
  maxQuantity: 30,
  unitCost: 4000,
  setupMinutes: {buy:120,cook:170,prepare:120},
  minutes: { buy: 5, cook: 5, prepare: 10 },
  // For each prepared unit, up to an hour in all.
  firstMeals: 6,
  preparedSaves: { minutes: 10, most: 60, energy: 2 },
  prices: { cheap: 6000, normal: 8000, expensive: 10000 }
}
export const clock = {
  startMinute: 180,
  lastMinute: 1439,
  msPerMinute: 700,
  fastRate: 4,
  inspectMinutes: 5
}
// The warung sells in the morning only. The market closes in the evening.
export const hours = {open:360, close:720, market:1080}
export const sales = {
  intervalMinutes: 10,
  peakStart:360, peakEnd:450,
  // Cumulative chances of two portions and at least one portion per interval.
  peak: {cheap:[.40,.95],normal:[.18,.80],expensive:[.05,.55]},
  quiet: {cheap:[.16,.75],normal:[.08,.58],expensive:[.025,.41]}
}
export const cakes = {
  prices:economy.prices,
  makerPercent:80
}
