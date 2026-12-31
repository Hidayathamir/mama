import type { Page } from '@playwright/test'

// Read what a player can see: colours, clipping and reach, not only page text.
export async function problems(page:Page) {
  return page.evaluate(()=>{
    const rgb = (color:string)=>color.match(/[\d.]+/g)!.map(Number)
    const light = (color:number[])=>{
      const [r,g,b] = color.map(value=>value/255).map(v=>v<=.03928 ? v/12.92 : ((v+.055)/1.055)**2.4)
      return .2126*r+.7152*g+.0722*b
    }
    const behind = (node:Element|null)=>{
      for (;node;node=node.parentElement) {
        const color = rgb(getComputedStyle(node).backgroundColor)
        if ((color[3] ?? 1)>.9) return color.slice(0,3)
      }
      return null
    }
    const found:string[] = []
    for (const node of document.querySelectorAll<HTMLElement>('body *')) {
      const label = [...node.childNodes].filter(child=>child.nodeType===3).map(child=>child.textContent!.trim()).join('')
      const icon = node.matches('button') && !!node.querySelector('svg')
      if ((!label && !icon) || !node.checkVisibility({visibilityProperty:true}) || node.matches('option,script,style')) continue
      const name = `${node.id || node.tagName} "${label.slice(0,24)}"`
      const back = behind(node)
      if (!back) continue
      const [a,b] = [light(rgb(getComputedStyle(node).color).slice(0,3)),light(back)].sort((x,y)=>y-x)
      const contrast = (a+.05)/(b+.05)
      if (contrast<4) found.push(`${name} contrast ${contrast.toFixed(1)}`)
      if (node.matches('button') && node.scrollWidth>node.clientWidth+1) found.push(`${name} is cut off`)
    }
    // These must be ready to tap without a scroll.
    for (const id of ['cancel','continue','cook','open','reply-together','reply-prepare','reply-explain','welcome-skip','welcome-next','save','sound','news-yes','news-no']) {
      const button = document.getElementById(id)
      if (!button?.checkVisibility()) continue
      // A menu that was scrolled may move its main action away, but never the exit.
      if (['cook','open'].includes(id) && button.closest('article')!.scrollTop) continue
      const box = button.getBoundingClientRect()
      for (const y of [box.y+4,box.bottom-4])
        if (document.elementFromPoint(box.x+box.width/2,y)!==button) found.push(`${id} is out of reach`)
    }
    return found
  })
}
