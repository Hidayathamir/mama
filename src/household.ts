import { budget, care } from './config/household.ts'
import { rupiah } from './config/texts.ts'
import { bills, costs, financialRisk, payment, type Account, type Payment } from './core/household.ts'
import { condition } from './core/health.ts'
import { due, type CakeDay } from './core/cakes.ts'

type Home = Account & {batch:CakeDay|null, stall:{available(day:number):number}, canAccept?:boolean}

export function householdReport(account:Account) {
  const b = account.household
  const lines = [
    ['Harian',b.routine],['Sewa',b.rent],['Pendidikan',b.education],
    ['Pengobatan',b.treatment],['Penjualan bahan',b.resale],
    ['Tabungan',b.savings],['Perubahan tabungan',b.savings-b.openingSavings]
  ] as const
  return [
    ...lines.filter(([,value])=>value).map(([label,value])=>`${label}: ${rupiah(value)}`),
    ...unpaid(account)
  ].join(' · ')
}
export function unpaid(account:Account) {
  const b = account.household
  const due = bills(account.dayNumber,!!account.batch)
  return [
    due.routine && !b.routine ? 'Kebutuhan harian belum terpenuhi.' : '',
    due.rent && !b.rent ? 'Sewa belum dibayar. Warung tutup besok.' : '',
    due.education && !b.education ? 'Biaya pendidikan belum dibayar.' : ''
  ].filter(Boolean)
}
export const healthStatus = {
  healthy:'Sehat',
  mild:'Sakit ringan. Istirahat untuk pulih.',
  severe:'Sakit berat. Berobat di rumah.',
  critical:'Kritis. Penjualan berhenti sampai Mama berobat.'
}

export function householdWarning(a:Home) {
  const b = a.batch
  const risk = financialRisk(a,b ? due(b)>0 || (!b.settled && b.delivered>b.sold)
    : a.stall.available(a.dayNumber)>0 || !!a.canAccept)
  return risk==='stranded' ? 'Kebutuhan dasar belum terpenuhi. Tidak ada modal atau stok.'
    : risk==='low' ? 'Modal menipis. Cek tabungan dan stok di rumah.' : ''
}

export function showHousehold(parent:HTMLElement, a:Home, choose:(action:Payment)=>void) {
  const b = a.household
  const dueToday = bills(a.dayNumber,!!a.batch)
  const details = document.createElement('details')
  details.id = 'household'
  details.open = a.wellness.health<=care.severe
  details.style.flexBasis = '100%'
  const title = document.createElement('summary')
  title.style.cssText = 'cursor:pointer;touch-action:none;padding:10px;font-weight:bold'
  title.textContent = `Keuangan keluarga · Tabungan ${rupiah(b.savings)}`
  const note = document.createElement('div')
  note.style.cssText = 'font-size:14px;max-width:440px;margin:0 auto 6px'
  note.textContent = `${healthStatus[condition(a.wellness.health)]} ${householdWarning(a)} Biaya jatuh tempo dibayar saat tidur sesuai uang yang ada.`
  details.append(title,note)
  function add(action:Payment, label:string, cost:number, paid=false) {
    const button = document.createElement('button')
    button.id = `household-${action}`
    button.textContent = paid ? `${label} · Lunas` : `${label} ${rupiah(cost)}`
    button.disabled = !payment(a,action)
    button.style.margin = '3px'
    button.onclick = ()=>choose(action)
    details.append(button)
  }
  const price = costs(a.dayNumber,!!a.story)
  if (dueToday.routine) {
    add('routine','Kebutuhan harian',price.routine,!!b.routine)
    if (!b.routine) add('basic','Paket hemat',price.basic)
  }
  if (dueToday.rent) add('rent','Sewa warung',price.rent,!!b.rent)
  if (dueToday.education) add('education','Pendidikan',price.education,!!b.education)
  add('save','Tabung',budget.transfer)
  add('withdraw','Ambil tabungan',b.savings)
  add('sell','Jual 1 bahan',budget.resale)
  add('treat',`Berobat (${care.minutes} menit)`,care.fee)
  parent.style.flexWrap = 'wrap'
  parent.append(details)
}
