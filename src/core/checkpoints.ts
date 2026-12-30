import { clock } from '../config/balance.ts'
import { failure, recoveryRules, type Risk } from './recovery.ts'

type Morning = {
  day:number, minute:number, manual:boolean, finished:boolean, risk:Risk, batch:unknown
}

export class Checkpoints<T extends Morning> {
  private entries:T[] = []

  record(state:T) {
    const previous = this.entries.at(-1)
    if (state.finished || state.manual || state.minute!==clock.startMinute ||
        failure(state.risk) || (previous && (previous.day>=state.day || !!previous.batch!==!!state.batch)))
      throw new Error('Invalid checkpoint')
    this.entries.push(structuredClone(state))
    if (this.entries.length>recoveryRules.retained) this.entries.shift()
  }

  get days() { return this.entries.map(entry=>entry.day) }
  snapshot() { return structuredClone(this.entries) }

  load(active:T, entries:unknown, validate:(raw:unknown)=>T) {
    if (!Array.isArray(entries) || entries.length>recoveryRules.retained)
      throw new Error('Invalid checkpoint list')
    for (const entry of entries) {
      if (!entry || typeof entry!=='object' || 'checkpoints' in entry)
        throw new Error('Nested checkpoint')
      const state = validate(entry)
      if (state.day>active.day || !!state.batch!==!!active.batch)
        throw new Error('Unrelated checkpoint')
      this.record(state)
    }
  }

  rollback(day:number) {
    const index = this.entries.findIndex(entry=>entry.day===day)
    if (index<0) throw new Error('Missing checkpoint')
    return structuredClone({...this.entries[index],checkpoints:this.entries.slice(0,index+1)})
  }
}
