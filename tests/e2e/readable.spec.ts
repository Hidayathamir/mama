import { test, expect } from '@playwright/test'
import { problems } from './problems'

test.beforeEach(({page})=>{ page.on('pageerror',error=>{ throw error }) })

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
    await expect(page.locator('#guide')).toContainText('olah bahan')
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
    await page.locator('#household > summary').tap()
    await seen('home-budget')
    await page.locator('#goals > summary').tap()
    await seen('home-goals')
    await page.locator('#family > summary').tap()
    await seen('home-family')
    // Only one fold stays open.
    await expect(page.locator('#folds details[open]')).toHaveCount(1)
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
