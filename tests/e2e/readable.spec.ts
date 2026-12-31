import { test, expect, type Page } from '@playwright/test'

test.beforeEach(({page})=>{ page.on('pageerror',error=>{ throw error }) })

// Read what a player can see: colours, clipping and reach, not only page text.
async function problems(page:Page) {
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
    for (const id of ['cancel','continue','cook','open','reply-together','reply-prepare','reply-explain','welcome-skip','welcome-next','save','sound']) {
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

for (const [name,width,height] of [['fullscreen phone',870,400],['phone with browser bars',810,252],['small phone',640,320]] as const)
  test(`every menu is readable: ${name}`,async ({page})=>{
    test.setTimeout(90000)
    await page.setViewportSize({width,height})
    const seen = async (step:string)=>{
      if (process.env.SHOTS) await page.screenshot({path:`${process.env.SHOTS}/${width}-${step}.png`})
      expect(await problems(page),step).toEqual([])
    }
    const tap = (id:string)=>page.locator(`#${id}`).tap()
    const walk = async (direction:number,label:string)=>{
      const box = (await page.locator('#stick').boundingBox())!
      const x = box.x+box.width/2, y = box.y+box.height/2
      await page.mouse.move(x,y)
      await page.mouse.down()
      await page.mouse.move(x+direction*45,y)
      await page.waitForFunction(label=>document.querySelector('#action')!.textContent===label,label,{timeout:20000})
      await page.mouse.up()
    }
    // A new player, first in the story and then in the other tests' free play.
    await page.goto('/?scenario=story')
    await page.evaluate(()=>localStorage.removeItem('mama-guide'))
    await page.reload()
    for (const number of [1,2,3]) {
      await expect(page.locator('#welcome-page')).toHaveText(`${number}/3`)
      await seen(`welcome-${number}`)
      await tap('welcome-next')
    }
    await expect(page.locator('#guide')).toContainText('Pasar')
    await seen('guide')
    await page.evaluate(()=>localStorage.setItem('mama-guide','off'))
    await page.goto('/')
    await expect(page.locator('#action')).toHaveText('Rumah')
    await seen('street')
    await tap('pause')
    await seen('pause')
    await tap('pause')
    await tap('action')
    await seen('home')
    await page.locator('#rest details > summary').first().tap()
    await seen('home-budget')
    await page.locator('#goals > summary').tap()
    await seen('home-goals')
    await tap('sleep')
    await seen('sleep')
    await tap('cancel')
    await tap('wait')
    await tap('action')
    await tap('talk')
    await seen('talk')
    await tap('reply-together')
    await tap('action')
    await tap('cook')
    await walk(-1,'Pasar')
    await tap('action')
    await seen('market')
    await tap('cancel')
    await walk(1,'Rumah')
    await walk(1,'Warung')
    await tap('action')
    await seen('stall')
    await tap('open')
    await tap('action')
    await seen('stall-open')
    await tap('close')
    await page.goto('/?scenario=story')
    await expect(page.locator('#action')).toHaveText('Rumah')
    await tap('action')
    await seen('story-home')
    await tap('sleep')
    await tap('sleep')
    await expect(page.locator('#summary')).toBeVisible()
    await seen('story-summary')
    await page.locator('#day-details > summary').tap()
    await seen('story-details')
  })

test('fullscreen turns on and off without stopping the game',async ({page})=>{
  await page.goto('/')
  const button = page.locator('#fullscreen')
  await expect(button).toBeVisible()
  await button.tap()
  await expect.poll(()=>page.evaluate(()=>!!document.fullscreenElement)).toBe(true)
  // In fullscreen the corner is empty. The pause menu has the way out.
  await expect(button).toBeHidden()
  await expect(page.locator('#action')).toBeEnabled()
  await page.locator('#pause').tap()
  expect(await problems(page)).toEqual([])
  await page.locator('#leave-fullscreen').tap()
  await expect.poll(()=>page.evaluate(()=>!!document.fullscreenElement)).toBe(false)
  await expect(button).toBeVisible()
})

test('an upright phone gets one button for fullscreen and sideways play',async ({page})=>{
  await page.addInitScript(()=>{
    (window as any).locked = []
    ScreenOrientation.prototype.lock = async (to:string)=>{ (window as any).locked.push(to) }
  })
  await page.setViewportSize({width:390,height:780})
  await page.goto('/')
  const button = page.locator('#play-sideways')
  await expect(button).toHaveText('Main layar penuh')
  if (process.env.SHOTS) await page.screenshot({path:`${process.env.SHOTS}/upright.png`})
  expect(await problems(page)).toEqual([])
  await button.tap()
  await expect.poll(()=>page.evaluate(()=>[!!document.fullscreenElement,(window as any).locked.join()])).toEqual([true,'landscape'])
  await page.setViewportSize({width:844,height:390})
  await expect(button).toBeHidden()
  await expect(page.locator('#action')).toBeEnabled()
})
