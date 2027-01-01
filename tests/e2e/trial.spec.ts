import { test, expect, type Page } from '@playwright/test'
import { problems } from './problems'

const card = (page:Page)=>page.locator('main')
const shot = async (page:Page,name:string)=>{
  if (process.env.SHOTS) { await page.waitForTimeout(350); await page.screenshot({path:`${process.env.SHOTS}/trial-${name}.png`}) }
}
async function fits(page:Page) {
  // Hearts and coins are decoration that soon goes away.
  await expect(page.locator('#feel > *')).toHaveCount(0)
  expect(await problems(page)).toEqual([])
  // Everything on the card is visible without a scroll.
  expect(await card(page).evaluate(node=>node.scrollHeight-node.clientHeight)).toBeLessThanOrEqual(1)
  const top = (await page.locator('header').boundingBox())!, box = (await card(page).boundingBox())!
  expect(top.y+top.height).toBeLessThanOrEqual(box.y)
}
async function cook(page:Page,amount:number) {
  await expect(page.locator('#cook')).toBeVisible({timeout:20000})
  await expect(page.locator('#cook')).toBeDisabled()
  for (let i=0;i<amount;i++) await page.locator('#more').tap()
  await expect(page.locator('#count')).toContainText(`${amount} kue`)
}
async function pick(page:Page,id:string) {
  await expect(page.locator(`#${id}`)).toBeVisible({timeout:25000})
  await page.waitForTimeout(450)
  await page.locator(`#${id}`).tap()
}
const start = async (page:Page,seed:number)=>{
  await page.goto(`/coba/?seed=${seed}`)
  await pick(page,'start')
}
test.beforeEach(({page})=>{ page.on('pageerror',error=>{ throw error }) })

test('play three days to an ending, and never touch the save of the real game',async ({page})=>{
  test.setTimeout(180000)
  await page.setViewportSize({width:810,height:252})
  await page.goto('/coba/?seed=3')
  await shot(page,'0-intro')
  await pick(page,'start')
  await cook(page,4)
  await fits(page)
  await shot(page,'1-cook')
  await pick(page,'cook')
  await expect(page.locator('#pick-help')).toBeVisible({timeout:20000})
  await fits(page)
  await shot(page,'2-child')
  await pick(page,'pick-help')
  await expect(page.locator('#next')).toBeVisible({timeout:25000})
  await fits(page)
  await shot(page,'3-result')
  await pick(page,'next')
  await cook(page,6)
  await fits(page)
  await shot(page,'4-dark')
  await pick(page,'cook')
  await expect(page.locator('#pick-wait, #pick-study').first()).toBeVisible({timeout:25000})
  await fits(page)
  await shot(page,'5-leftover')
  if (await page.locator('#pick-wait').isVisible()) await pick(page,'pick-wait')
  await expect(page.locator('#pick-study')).toBeVisible({timeout:25000})
  await fits(page)
  await expect(page.locator('#stock')).toHaveText('')
  await shot(page,'6-evening')
  await pick(page,'pick-prepare')
  await pick(page,'next')
  await cook(page,8)
  await fits(page)
  await shot(page,'7-market')
  await pick(page,'cook')
  await expect(page.locator('#pick-go')).toBeVisible({timeout:20000})
  await fits(page)
  await shot(page,'8-exam')
  await pick(page,'pick-go')
  await expect(page.locator('#pick-high')).toBeVisible({timeout:20000})
  await fits(page)
  await shot(page,'9-price')
  await pick(page,'pick-normal')
  await pick(page,'next')
  await expect(page.locator('#again')).toBeVisible({timeout:20000})
  await fits(page)
  await shot(page,'a-end')
  const money = await page.evaluate(()=>(window as unknown as {trial:{money:number}}).trial.money)
  expect(Number((await page.locator('#money').textContent())!.replace(/\D/g,''))).toBe(money)
  const databases = await page.evaluate(async ()=>(await indexedDB.databases()).length)
  expect(databases).toBe(0)
  await pick(page,'again')
  await expect(page.locator('#cook')).toBeDisabled()
  await expect(page.locator('#day')).toHaveText('Hari 1 dari 3')
})

test('every kind of card fits a small screen, and a tap makes scenes pass',async ({page})=>{
  test.setTimeout(120000)
  for (const size of [{width:640,height:320},{width:870,height:400}]) {
    await page.setViewportSize(size)
    await start(page,3)
    await cook(page,7)
    await fits(page)
    await pick(page,'cook')
    await expect(page.locator('#pick-sell')).toBeVisible({timeout:20000})
    await fits(page)
    await pick(page,'pick-sell')
    await page.touchscreen.tap(size.width/2,size.height/2)
    await expect(page.locator('#next')).toBeVisible({timeout:20000})
    await fits(page)
    await pick(page,'next')
    await cook(page,6)
    await fits(page)
    await shot(page,`small-${size.width}`)
  }
})
