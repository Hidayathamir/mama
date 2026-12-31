import { test, expect, type Page } from '@playwright/test'

const tap = (page:Page,id:string)=>page.locator(`#${id}`).tap()
const shot = async (page:Page,name:string)=>{
  if (process.env.SHOTS) await page.screenshot({path:`${process.env.SHOTS}/feel-${name}.png`})
}
// Effects are short, so keep a count of each kind that appears.
const watch = (page:Page)=>page.evaluate(()=>{
  const seen:Record<string,number> = (window as any).seen = {widest:0}
  new MutationObserver(list=>{
    for (const {addedNodes} of list) for (const node of addedNodes) {
      const kind = (node as HTMLElement).className
      seen[kind] = (seen[kind] ?? 0)+1
      seen.widest = Math.max(seen.widest,(node as HTMLElement).offsetWidth,(node as HTMLElement).offsetHeight)
    }
  }).observe(document.querySelector('#feel')!,{childList:true})
})
const seen = (page:Page,kind:string)=>page.evaluate(kind=>(window as any).seen[kind] ?? 0,kind)
async function toStall(page:Page) {
  const box = (await page.locator('#stick').boundingBox())!
  const x = box.x+box.width/2, y = box.y+box.height/2
  await page.mouse.move(x,y)
  await page.mouse.down()
  await page.mouse.move(x+45,y)
  await page.waitForFunction(()=>['Nenek','Warung'].includes(document.querySelector('#action')!.textContent!),undefined,{timeout:20000})
  await page.mouse.up()
}

test.beforeEach(({page})=>{ page.on('pageerror',error=>{ throw error }) })

test('cooking steams, customers praise the food and coins fly to the money',async ({page})=>{
  test.setTimeout(60000)
  await page.goto('/?scenario=story')
  await expect(page.locator('#cash')).toHaveText('Rp76.000')
  await watch(page)
  await tap(page,'action')
  while (!(await page.locator('#orders').textContent())!.includes('6 bahan')) await tap(page,'more')
  await tap(page,'cook')
  await expect.poll(()=>seen(page,'steam')).toBe(7)
  await page.waitForTimeout(350)
  await shot(page,'cook')
  await tap(page,'action')
  await tap(page,'talk')
  await tap(page,'reply-together')
  await expect.poll(()=>seen(page,'heart')).toBe(3)
  await page.waitForTimeout(300)
  await shot(page,'child')
  await toStall(page)
  await tap(page,'action')
  await tap(page,'deliver')
  await tap(page,'wait')
  await expect.poll(()=>seen(page,'praise')).toBeGreaterThan(0)
  await page.waitForTimeout(300)
  await shot(page,'sale')
  // Nenek holds the money, so nothing flies yet.
  expect(await seen(page,'coin fly')).toBe(0)
  for (let i=0;i<9 && await page.locator('#wait').isVisible();i++) await tap(page,'wait')
  await tap(page,'action')
  await tap(page,'collect')
  await expect.poll(()=>seen(page,'coin fly')).toBe(6)
  await page.waitForTimeout(350)
  await shot(page,'paid')
  // Every effect stays small. Nothing stays on the page.
  expect(await seen(page,'widest')).toBeLessThan(170)
  await expect(page.locator('#feel span')).toHaveCount(0)
})

test('less movement: no coins or steam, but the words stay',async ({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.goto('/?scenario=story')
  await expect(page.locator('#action')).toHaveText('Rumah')
  await watch(page)
  await tap(page,'action')
  await tap(page,'cook')
  await expect(page.locator('output')).toContainText('+1')
  await toStall(page)
  await tap(page,'action')
  await tap(page,'deliver')
  await tap(page,'wait')
  await expect.poll(()=>seen(page,'praise')).toBeGreaterThan(0)
  expect(await seen(page,'steam')+await seen(page,'coin')).toBe(0)
})

test('the menu remembers the last amount, also after a reload',async ({page})=>{
  await page.goto('/')
  await expect(page.locator('#action')).toHaveText('Rumah')
  await tap(page,'action')
  await expect(page.locator('#orders')).toContainText('1 bahan')
  for (let i=1;i<3;i++) await tap(page,'more')
  await tap(page,'cook')
  await tap(page,'action')
  await expect(page.locator('#orders')).toContainText('3 bahan')
  await tap(page,'cancel')
  await page.reload()
  await expect(page.locator('#action')).toHaveText('Rumah')
  await tap(page,'action')
  await expect(page.locator('#orders')).toContainText('3 bahan')
})
