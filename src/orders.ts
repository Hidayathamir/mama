import { consignment as terms, economy } from './config/balance.ts'
import { rupiah, texts } from './config/texts.ts'
import { cost, type Order, type Stock, type Task } from './core/economy.ts'
import type { sites } from './config/balance.ts'
import type { Choice } from './core/session.ts'
import { commission, owed, type Stall } from './core/sales.ts'
import { due, makerShare, type CakeDay } from './core/cakes.ts'
import { cookEnergy, type Events } from './core/events.ts'

export function feedback(order:Order, cakeBusiness=false) {
  switch (order.task) {
    case 'price': return texts.priced(economy.prices[order.tier])
    case 'buy': return texts.bought(order.quantity,cost('buy',order.quantity).rupiah)
    case 'cook': return cakeBusiness ? texts.baked(order.quantity) : texts.cooked(order.quantity)
    case 'prepare': return texts.prepared(order.quantity)
  }
}

export function showOrders(site:typeof sites[number]['id'], stock:Stock, stall:Stall, batch:CakeDay|null, submit:(action:Choice)=>void, canAccept:boolean, events?:Events, suggested=1) {
  const container = document.querySelector('#orders')!
  container.replaceChildren()
  const totals = document.querySelector<HTMLElement>('#totals')!
  totals.hidden = site!=='stall'
  document.querySelector('#inventory')!.textContent =
    texts.inventory(stock.cash, stock.ingredients, stock.prepared, stock.portions, !!batch)

  function button(id:string, label:string, run:()=>void) {
    const element = document.createElement('button')
    element.id = id
    element.textContent = label
    element.onclick = run
    container.append(element)
    return element
  }
  if (site === 'stall') {
    if (batch) {
      totals.textContent = `${texts.share(makerShare(stock.tier))} · ${texts.cakeStatus(batch.sold,batch.delivered,due(batch))}`
      if (batch.settled) {
        totals.textContent += ` · ${texts.settled} ${texts.paid(batch.collected)}`
        return
      }
      if (batch.delivered || due(batch)) button('collect',texts.collect,()=>submit('collect'))
      if (batch.delivered) return
      button('deliver',texts.deliver(stock.portions),()=>submit('deliver')).disabled = !stock.portions
    } else {
      totals.textContent = `${stall.open ? texts.opened : texts.closed} · ${texts.totals(stall.sold,stall.revenue)}`
      const action = stall.open ? 'close' : 'open'
      button(action,texts[action],()=>submit(action))
      const tray = stall.tray
      if (tray) {
        totals.textContent += ` · Titipan hari ${tray.day}: ${tray.sold}/${terms.quantity} terjual · Komisi ${rupiah(commission(tray))}`
        totals.textContent += tray.settled
          ? ` · Dibayar ${rupiah(tray.sold*terms.maker)} · Dikembalikan ${terms.quantity-tray.sold}`
          : ` · Hak pembuat ${rupiah(owed(tray))} · Sisa ${terms.quantity-tray.sold}`
        if (!tray.settled && !stall.open) button('settle','Bayar & kembalikan sisa',()=>submit('settle'))
        if (!tray.settled && stall.open) totals.textContent += ' · Tutup untuk membayar'
      }
      if (canAccept) {
        totals.textContent += ` · Per kue ${rupiah(terms.price)} · Komisi ${rupiah(terms.price-terms.maker)}`
        button('accept',`Terima ${terms.quantity} kue titipan`,()=>submit('accept'))
      }
    }
    for (const tier of ['cheap','normal','expensive'] as const) {
      const option = button(tier,`${texts[tier]}\n${rupiah(economy.prices[tier])}`,
        ()=>submit({task:'price',tier}))
      option.setAttribute('aria-pressed',String(tier===stock.tier))
    }
    return
  }
  let quantity = 1
  const less = button('less','−',()=>update(quantity-1))
  less.setAttribute('aria-label',texts.less)
  const count = document.createElement('span')
  container.append(count)
  const more = button('more','+',()=>update(quantity+1))
  more.setAttribute('aria-label',texts.more)
  const tasks:Task[] = site==='market' ? ['buy'] : ['cook','prepare']
  const choices = tasks.map(task=>button(task,'',()=>submit({task,quantity})))
  function update(value:number) {
    quantity = Math.min(economy.maxQuantity,Math.max(1,value))
    less.disabled = quantity===1
    more.disabled = quantity===economy.maxQuantity
    count.textContent = texts.units(quantity)
    tasks.forEach((task,index)=>{
      const price = cost(task,quantity,{prepared:stock.prepared,bicycle:events?.items.includes('bicycle')})
      if (events && task==='cook') price.energy = cookEnergy(events,quantity,price.energy)
      const amount = price.rupiah ? `${rupiah(price.rupiah)} · ` : ''
      const label = batch && task==='cook' ? texts.bake : texts[task]
      const gain = task==='prepare' ? ` · ${texts.lighter}` : ''
      choices[index].textContent = `${label}\n${amount}${texts.duration(price.minutes)}\n${texts.energyCost(price.energy)}${gain}`
    })
  }
  update(suggested)
}
