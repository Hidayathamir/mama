import { cues, heard } from './core/cues.ts'
import { praise } from './config/conversations.ts'
import type { Session } from './core/session.ts'

type Spot = {x:number, y:number}
const life = 1700, most = 8

// Small effects that show what an action did. They never carry news alone:
// every result is also written on the page. They cannot be touched.
export function feelings(session:Session, at:(site:'home'|'stall')=>Spot) {
  const layer = document.createElement('div')
  layer.id = 'feel'
  layer.setAttribute('aria-hidden','true')
  document.querySelector('#stick')!.before(layer)
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches
  const cash = document.querySelector<HTMLElement>('#cash')!
  let before = heard(session)
  let turn = 0

  function add(kind:string, {x,y}:Spot, wait=0, text='') {
    const part = document.createElement('span')
    part.className = kind
    part.textContent = text
    part.style.left = `${x}px`
    part.style.top = `${y}px`
    part.style.animationDelay = `${wait}ms`
    layer.append(part)
    setTimeout(()=>part.remove(),life+wait)
    return part
  }
  function coins(from:Spot, count:number, fly:boolean) {
    if (still || !count) return
    const box = cash.getBoundingClientRect()
    for (let i=0;i<Math.min(most,count);i++) {
      const spot = {x:from.x+(i%3-1)*16,y:from.y}
      const coin = add(fly ? 'coin fly' : 'coin',spot,i*110)
      coin.style.setProperty('--x',`${box.x+box.width/2-spot.x}px`)
      coin.style.setProperty('--y',`${box.y+box.height/2-spot.y}px`)
    }
    if (fly) cash.animate([{transform:'scale(1)'},{transform:'scale(1.1)'},{transform:'scale(1)'}],
      {duration:260,delay:620,iterations:Math.min(4,Math.ceil(count/2))})
  }

  return ()=>{
    const now = heard(session)
    const names = cues(before,now)
    const tips = now.tips-before.tips
    const sold = now.sold-before.sold, paid = now.collected-before.collected
    before = now
    if (session.inactive || session.dayFinished) return
    if (names.includes('cook') && !still)
      for (let i=0;i<7;i++) add('steam',{x:at('home').x-60+(i%3-1)*24,y:at('home').y-26},i*130)
    if (names.includes('child')) for (let i=0;i<3;i++)
      add('heart',{x:at('home').x-50+i*18,y:at('home').y-12},i*160,'♥')
    if (names.includes('sale')) {
      const stall = at('stall')
      if (sold>0) for (let i=0;i<Math.min(3,Math.ceil(sold/2));i++)
        add('praise',{x:stall.x+[-78,70,-4][i],y:stall.y-[34,48,82][i]},i*260,praise[turn++%praise.length])
      // Nenek keeps the money until Mama collects it.
      if (now.cakes) {
        if (paid>0) coins(stall,6,true)
        else if (sold>0) coins(stall,sold,false)
      } else coins(stall,sold,true)
      if (tips>0) coins(stall,3,true)
    }
  }
}
