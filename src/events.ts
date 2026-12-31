import { rupiah } from './config/texts.ts'
import { conditions, eventRules, fromYear, goals, type Events, type Item } from './core/events.ts'

const labels = {rain:'hujan, pembeli sepi', normal:'pembeli biasa', busy:'pembeli ramai'}
// Say what customers want, so the price is a decision and not a guess.
const advice = {
  rain:'Hujan: pembeli mencari harga murah.',
  normal:'Hari biasa: harga mahal mengurangi pembeli dan reputasi.',
  chicken:'Hari biasa: lauk ayam membuat harga mahal pantas.',
  busy:'Hari ramai: pembeli mau membayar lebih.'
}

export const goalTexts:Record<Item,{name:string, use:string}> = {
  bicycle:{name:'Sepeda',use:'belanja 60 menit lebih cepat'},
  desk:{name:'Meja belajar',use:'anak lebih semangat belajar'},
  tables:{name:'Meja warung',use:'lebih banyak pembeli'},
  chicken:{name:'Lauk ayam',use:'harga mahal laku di hari biasa'},
  laptop:{name:'Laptop',use:'anak belajar lebih baik'},
  house:{name:'Perbaiki rumah',use:'keluarga tetap dekat saat sibuk'},
  capital:{name:'Modal untuk anak',use:'anak bisa memulai usaha sendiri'}
}
const later:Partial<Record<Item,string>> = {
  tables:'setelah punya warung sendiri',chicken:'setelah punya warung sendiri',desk:'dalam Cerita Mama'
}

// Everything Mama can save for, with the things she already has.
function plans(state:Events, day:number, offered:Item[], cash:number, stove:()=>void, buy:(item:Item)=>void) {
  const details = document.createElement('details')
  details.id = 'goals'
  const owned = state.items.length+Number(state.stove)
  const title = document.createElement('summary')
  title.textContent = `Rencana Mama · ${owned}/${Object.keys(goals).length+1}`
  details.append(title)
  const add = (id:string, name:string, use:string, price:number, has:boolean, open:boolean, wait:string, run:()=>void)=>{
    if (has) {
      const done = document.createElement('div')
      done.textContent = `✓ ${name} · ${use}`
      details.append(done)
      return
    }
    const button = document.createElement('button')
    button.id = id
    button.textContent = `${name} · ${rupiah(price)}\n${open ? use : wait}`
    button.disabled = !open || cash<price
    button.onclick = run
    details.append(button)
  }
  add('upgrade-stove','Kompor hemat',`hemat ${eventRules.energySaved} energi per porsi`,eventRules.stovePrice,
    state.stove,day>=2,'mulai hari ke-2',stove)
  for (const item of Object.keys(goals) as Item[])
    add(`buy-${item}`,goalTexts[item].name,goalTexts[item].use,goals[item].price,state.items.includes(item),
      offered.includes(item),day<2 ? 'mulai hari ke-2' : fromYear(item) ? `Cerita Mama, tahun ke-${fromYear(item)}` : later[item] ?? '',()=>buy(item))
  return details
}

// The cheapest thing Mama can work towards now.
export function nextGoal(state:Events, day:number, offered:Item[], cash:number) {
  const list = [
    ...(day>=2 && !state.stove ? [{name:'Kompor hemat',price:eventRules.stovePrice}] : []),
    ...offered.map(item=>({name:goalTexts[item].name,price:goals[item].price}))
  ].sort((a,b)=>a.price-b.price)
  if (!list.length) return ''
  const {name,price} = list[0]
  return cash>=price ? `Rencana Mama: ${name} sudah bisa dibeli di Rumah.`
    : `Rencana Mama: ${name} · kurang ${rupiah(price-cash)}.`
}

export const reputation = (state:Events)=>`Reputasi: ${state.reputation}/${eventRules.maxReputation}` +
  (state.reputation>=eventRules.regularsAt ? ' · Ada pelanggan tetap' : '')

// Call after showOrders replaces the menu contents.
export function showEvents(state:Events, day:number, site:string, available:number, stove:()=>void, offered:Item[], buy:(item:Item)=>void) {
  const orders = document.querySelector('#orders')!
  const {actual,forecast,tomorrow} = conditions(state,day)
  const report = document.createElement('div')
  report.id = 'events'
  report.style.cssText = 'flex-basis:100%;grid-column:1/-1'
  const home = site==='home'
  const today = [
    `Hari ini: ${labels[actual]}${forecast!==actual ? ' (perkiraan meleset)' : ''}.`,
    ...(site==='stall' ? [advice[actual==='normal' && state.items.includes('chicken') ? 'chicken' : actual]] : []),
    `Perkiraan besok: mungkin ${labels[tomorrow]}.`
  ]
  // At home the forecast helps to choose an amount. The rest waits in a fold.
  const lines = home ? [today.join(' ')] : [...today,reputation(state)]
  for (const text of lines) {
    const line = document.createElement('div')
    line.textContent = text
    report.append(line)
  }
  orders.append(report)
  return home ? plans(state,day,offered,available,stove,buy) : null
}
