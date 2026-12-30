import { wellness as rules } from '../config/balance.ts'

export class Wellness {
  energy = rules.initialEnergy
  health = rules.initialHealth
  private strain = 0

  snapshot() {
    return {energy:this.energy, health:this.health, strain:this.strain}
  }

  static restore(data:ReturnType<Wellness['snapshot']>) {
    const state = new Wellness()
    state.energy = data.energy
    state.health = data.health
    state.strain = data.strain
    return state
  }

  morningEnergy(minutes:number) {
    return Math.min(rules.max,this.energy+Math.floor(minutes*rules.sleepEnergyPerHour/60))
  }

  sleep(minutes:number) {
    this.energy = this.morningEnergy(minutes)
    this.strain = 0
  }

  work(cost:number) {
    // Only effort beyond the low-energy threshold counts toward fatigue.
    const reserve = Math.max(0,this.energy-rules.low)
    this.strain += Math.max(0,cost-reserve)
    this.energy = Math.max(0,this.energy-cost)
    this.health = Math.max(0,this.health-Math.floor(this.strain/rules.fatigueStep))
    this.strain %= rules.fatigueStep
  }

  rest(minutes:number) {
    const hours = minutes/60
    this.energy = Math.min(rules.max,this.energy+hours*rules.energyPerHour)
    this.health = Math.min(rules.max,this.health+hours*rules.healthPerHour)
    this.strain = 0
  }
}
