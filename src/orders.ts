import { economy } from './config/balance.ts'
import { rupiah, texts } from './config/texts.ts'
import { cost, type Order, type Stock, type Task } from './core/economy.ts'
import type { sites } from './config/balance.ts'
import type { Choice } from './core/session.ts'
import type { Stall } from './core/sales.ts'

export function feedback(order:Order) {
  switch (order.task) {
    case 'price': return texts.priced(economy.prices[order.tier])
    case 'buy': return texts.bought(order.quantity,cost('buy',order.quantity).rupiah)
    case 'cook': return texts.cooked(order.quantity)
    case 'prepare': return texts.prepared(order.quantity)
  }
}

export function showOrders(site:typeof sites[number]['id'], stock:Stock, stall:Stall, submit:(action:Choice)=>void) {
  const container = document.querySelector('#orders')!
  container.replaceChildren()
  const totals = document.querySelector<HTMLElement>('#totals')!
  totals.hidden = site!=='stall'
  document.querySelector('#inventory')!.textContent =
    texts.inventory(stock.cash, stock.ingredients, stock.prepared, stock.portions)

  function button(id:string, label:string, run:()=>void) {
    const element = document.createElement('button')
    element.id = id
    element.textContent = label
    element.onclick = run
    container.append(element)
    return element
  }
  if (site === 'stall') {
    totals.textContent = `${stall.open ? texts.opened : texts.closed} · ${texts.totals(stall.sold,stall.revenue)}`
    const action = stall.open ? 'close' : 'open'
    button(action,texts[action],()=>submit(action))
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
      const price = cost(task,quantity)
      const amount = price.rupiah ? `${rupiah(price.rupiah)} · ` : ''
      choices[index].textContent = `${texts[task]}\n${amount}${texts.duration(price.minutes)}\n${texts.energyCost(price.energy)}`
    })
  }
  update(1)
}
