import { rupiah } from './config/texts.ts'
import { conditions, eventRules, type Events } from './core/events.ts'

const labels = {rain:'hujan, pembeli sepi', normal:'pembeli biasa', busy:'pembeli ramai'}
// Say what customers want, so the price is a decision and not a guess.
const advice = {
  rain:'Hujan: pembeli mencari harga murah.',
  normal:'Hari biasa: harga mahal mengurangi pembeli dan reputasi.',
  busy:'Hari ramai: pembeli mau membayar lebih.'
}

// Call after showOrders replaces the menu contents.
export function showEvents(state:Events, day:number, site:string, available:number, buy:()=>void) {
  const orders = document.querySelector('#orders')!
  const {actual,forecast,tomorrow} = conditions(state,day)
  const report = document.createElement('div')
  report.id = 'events'
  report.style.cssText = 'flex-basis:100%;grid-column:1/-1'
  const lines = [
    `Hari ini: ${labels[actual]}${forecast!==actual ? ' (perkiraan meleset)' : ''}.`,
    ...(site==='stall' ? [advice[actual]] : []),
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
  if (site==='home' && day>=2 && !state.stove) {
    const button = document.createElement('button')
    button.id = 'upgrade-stove'
    button.textContent = `Beli kompor · ${rupiah(eventRules.stovePrice)} · Hemat ${eventRules.energySaved} energi per porsi`
    button.disabled = available<eventRules.stovePrice
    button.onclick = buy
    report.append(button)
  }
  orders.append(report)
}
