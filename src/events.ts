import { rupiah } from './config/texts.ts'
import { conditions, eventRules, type Events } from './core/events.ts'

const labels = {rain:'hujan, pembeli sepi', normal:'pembeli biasa', busy:'pembeli ramai'}

// Call after showOrders replaces the menu contents.
export function showEvents(state:Events, day:number, home:boolean, available:number, buy:()=>void) {
  const orders = document.querySelector('#orders')!
  const {actual,forecast,tomorrow} = conditions(state,day)
  const report = document.createElement('div')
  report.id = 'events'
  report.style.cssText = 'flex-basis:100%;grid-column:1/-1'
  const lines = [
    `Hari ini: ${labels[actual]}${forecast!==actual ? ' (perkiraan meleset)' : ''}.`,
    `Perkiraan besok: mungkin ${labels[tomorrow]}.`,
    `Reputasi: ${state.reputation}/${eventRules.maxReputation}` +
      (state.reputation>=eventRules.regularsAt ? ' · Ada pelanggan tetap' : '')
  ]
  if (state.stove) lines.push('Kompor hemat aktif.')
  for (const text of lines) {
    const line = document.createElement('div')
    line.textContent = text
    report.append(line)
  }
  if (home && day>=2 && !state.stove) {
    const button = document.createElement('button')
    button.id = 'upgrade-stove'
    button.textContent = `Beli kompor · ${rupiah(eventRules.stovePrice)} · Hemat ${eventRules.energySaved} energi per porsi`
    button.disabled = available<eventRules.stovePrice
    button.onclick = buy
    report.append(button)
  }
  orders.append(report)
}
