import { test, expect, type Page } from '@playwright/test'

// These players are new: nothing is stored yet.
test.use({storageState:{cookies:[],origins:[]}})
const tap = (page:Page,id:string)=>page.locator(`#${id}`).tap()
const shot = async (page:Page,name:string)=>{
  if (process.env.SHOTS) await page.screenshot({path:`${process.env.SHOTS}/tutorial-${name}.png`})
}
const minute = (page:Page)=>page.locator('time').textContent()
async function walk(page:Page,direction:number,label:string) {
  const box = (await page.locator('#stick').boundingBox())!
  const x = box.x+box.width/2, y = box.y+box.height/2
  await page.mouse.move(x,y)
  await page.mouse.down()
  await page.mouse.move(x+direction*45,y)
  await page.waitForFunction(label=>document.querySelector('#action')!.textContent===label,label,{timeout:20000})
  await page.mouse.up()
}
const ringed = (page:Page,id:string)=>expect(page.locator(`#${id}`)).toHaveCSS('outline-style','solid')

test.beforeEach(async ({page})=>{
  page.on('pageerror',error=>{ throw error })
  await page.goto('/?scenario=story')
})

test('a new player follows the marked buttons from the welcome to the first evening',async ({page})=>{
  test.setTimeout(120000)
  const hint = page.locator('#guide'), arrow = page.locator('#arrow')
  await expect(page.locator('#welcome')).toContainText('sekolah')
  // Reading takes no game time.
  await page.waitForTimeout(1500)
  expect(await minute(page)).toBe('03:00')
  for (let i=0;i<3;i++) await tap(page,'welcome-next')
  await expect(page.locator('#welcome')).toBeHidden()
  await expect(hint).toContainText('olah bahan')
  await ringed(page,'action')
  await shot(page,'start')
  const box = (await hint.boundingBox())!
  for (const id of ['stick','action','wait','pause','fullscreen']) {
    const other = (await page.locator(`#${id}`).boundingBox())!
    expect(box.x+box.width<=other.x || other.x+other.width<=box.x ||
      box.y+box.height<=other.y || other.y+other.height<=box.y,id).toBe(true)
  }
  await tap(page,'action')
  await ringed(page,'cook')
  await expect(page.locator('#orders')).toContainText('6 bahan')
  await tap(page,'cook')
  await expect(page.locator('time')).toHaveText(/^06:/)
  await expect(hint).toContainText('Ajak bicara')
  await tap(page,'action')
  await ringed(page,'talk')
  await tap(page,'talk')
  await tap(page,'reply-together')
  await expect(arrow).toBeVisible()
  await expect(hint).toContainText('Nenek')
  await shot(page,'deliver')
  await walk(page,1,'Nenek')
  await tap(page,'action')
  await ringed(page,'deliver')
  await tap(page,'deliver')
  for (let i=0;i<9 && await page.locator('#wait').isVisible();i++) await tap(page,'wait')
  await expect(hint).toContainText('Ambil hasil')
  await tap(page,'action')
  await ringed(page,'collect')
  await tap(page,'collect')
  await expect(hint).toContainText('untuk besok')
  await expect(page.locator('#sales')).toBeHidden()
  await shot(page,'restock')
  await walk(page,-1,'Pasar')
  await tap(page,'action')
  await tap(page,'buy')
  await expect(hint).toContainText('tidur')
  await walk(page,1,'Rumah')
  await tap(page,'action')
  await ringed(page,'sleep')
  await tap(page,'sleep')
  await tap(page,'sleep')
  await expect(page.locator('#summary')).toBeVisible()
  await tap(page,'continue')
  await expect(page.locator('#day')).toHaveText('Hari 2')
  await expect(page.locator('#welcome')).toBeHidden()
  await expect(hint).toContainText('olah bahan')
})

test('the tutorial can be skipped, turned on again and seen again in a new game',async ({page})=>{
  await tap(page,'welcome-skip')
  await expect(page.locator('#guide')).toBeHidden()
  await expect(page.locator('#arrow')).toBeHidden()
  await page.reload()
  await expect(page.locator('#action')).toHaveText('Rumah')
  await expect(page.locator('#welcome')).toBeHidden()
  await tap(page,'pause')
  await shot(page,'pause')
  await tap(page,'hints')
  await tap(page,'pause')
  await expect(page.locator('#guide')).toContainText('olah bahan')
  await tap(page,'pause')
  page.once('dialog',dialog=>dialog.accept())
  await tap(page,'new-game')
  await expect(page.locator('#welcome')).toBeVisible()
  await expect(page.locator('time')).toHaveText('03:00')
})

test('the warung tells the player when it opens',async ({page})=>{
  await tap(page,'welcome-skip')
  await page.goto('/')
  await expect(page.locator('#action')).toHaveText('Rumah')
  await walk(page,1,'Warung')
  await tap(page,'action')
  await expect(page.locator('#schedule')).toContainText('06:00–12:00')
  await tap(page,'open')
  await expect(page.locator('section p').first()).toHaveText('Warung buka pukul 06:00.')
})
