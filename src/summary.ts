import { consignment, economy } from './config/balance.ts'
import { commission, owed } from './core/sales.ts'
import { rupiah, texts } from './config/texts.ts'
import type { Session } from './core/session.ts'
import { due } from './core/cakes.ts'

export function formatTime(minute:number) {
  return [Math.floor(minute/60),minute%60].map(n=>String(n).padStart(2,'0')).join(':')
}

export function showSummary(day:NonNullable<Session['summary']>, household:string, onContinue:()=>void, onRestart:()=>void, replies=texts.replies) {
  const panel = document.querySelector<HTMLElement>('#summary')!
  panel.querySelector('strong')!.textContent = `${texts.summary(day.day)} · ${formatTime(day.minute)}`
  const list = panel.querySelector('dl')!
  list.replaceChildren()
  const rows = [
    [texts.opening,rupiah(day.start.cash)],
    [day.cakes ? texts.received : texts.income,rupiah(day.revenue)],
    ...(day.tips ? [['Tip pelanggan',rupiah(day.tips)]] : []),
    [texts.expenses,rupiah(day.spent)],
    [texts.closing,rupiah(day.cash)],
    ...(household ? [['Keluarga',household]] : []),
    ...(day.tray ? [
      [`Titipan hari ${day.tray.day} · Terjual`,`${day.tray.sold}/${consignment.quantity}`],
      ['Komisi hari ini',rupiah(day.day===day.tray.day ? commission(day.tray) : 0)],
      [day.tray.settled ? 'Dibayar kepada pembuat' : 'Hak pembuat',rupiah(day.tray.settled ? day.tray.sold*consignment.maker : owed(day.tray))],
      [day.tray.settled ? 'Dikembalikan' : 'Perlu dikembalikan',String(consignment.quantity-day.tray.sold)]
    ] : []),
    [day.cakes ? texts.cakeCounts : texts.portions,`${day.produced} / ${day.sold} / ${day.remaining}`],
    ...(day.cakes ? [
      [texts.tray,String(day.cakes.delivered)],
      [texts.returned,String(day.cakes.delivered-day.sold)],
      [texts.outstanding,rupiah(due(day.cakes))]
    ] : []),
    [texts.supplies,`${day.ingredients} / ${day.prepared}`],
    [day.cakes ? texts.cakePrice : texts.finalPrice,`${texts[day.tier]} · ${rupiah(economy.prices[day.tier])}`],
    [texts.restedTime,texts.duration(day.restMinutes)],
    [texts.vitality,`${day.start.energy} → ${day.energy}`],
    [texts.condition,`${day.start.health} → ${day.health}`],
    [texts.bond,`${texts.levels[day.start.relationship]} → ${texts.levels[day.relationship]}`],
    [texts.childChoice,day.reply ? replies[day.reply] : texts.skipped]
  ]
  for (const [label,value] of rows) {
    const row = document.createElement('div')
    const key = document.createElement('dt')
    key.textContent = label
    const result = document.createElement('dd')
    result.textContent = value
    row.append(key,result)
    list.append(row)
  }
  panel.querySelector('#tomorrow')!.textContent = texts.tomorrow(day.day+1,day.morningEnergy)
    + (day.remaining ? ` · ${texts.leftovers}` : '')
  const next = panel.querySelector<HTMLButtonElement>('#continue')!
  next.textContent = texts.continue
  next.onclick = onContinue
  const restart = panel.querySelector<HTMLButtonElement>('#restart')!
  restart.textContent = texts.restart
  restart.onclick = onRestart
  panel.hidden = false
  panel.querySelector('article')!.scrollTop = 0
}
