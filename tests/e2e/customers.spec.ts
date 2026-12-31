import { test, expect, type Page } from '@playwright/test'
import { regulars, wishes } from '../../src/config/customers'
import { problems } from './problems'

const tap = (page:Page,id:string)=>page.locator(`#${id}`).tap()
const shot = async (page:Page,name:string)=>{
  if (process.env.SHOTS) await page.screenshot({path:`${process.env.SHOTS}/customer-${name}.png`})
}
async function hold(page:Page,direction:number,labels:string[]) {
  const box = (await page.locator('#stick').boundingBox())!
  const x = box.x+box.width/2, y = box.y+box.height/2
  await page.mouse.move(x,y)
  await page.mouse.down()
  await page.mouse.move(x+direction*45,y)
  await page.waitForFunction(labels=>labels.includes(document.querySelector('#action')!.textContent!),labels,{timeout:20000})
  await page.mouse.up()
}
// Sleep through the first day, then cook and deliver six cakes.
async function secondMorning(page:Page) {
  await page.goto('/?scenario=story')
  await expect(page.locator('#action')).toHaveText('Rumah')
  await tap(page,'action')
  await tap(page,'sleep')
  await tap(page,'sleep')
  await tap(page,'continue')
  await tap(page,'action')
  while (!(await page.locator('#orders').textContent())!.includes('6 bahan')) await tap(page,'more')
  await tap(page,'cook')
  await hold(page,1,['Nenek'])
  await tap(page,'action')
  await tap(page,'deliver')
  await tap(page,'wait')
  await expect(page.locator('#request')).toBeVisible()
}
const person = async (page:Page)=>{
  const line = (await page.locator('#request-line').textContent())!
  return regulars.find(({name})=>line.startsWith(name))!
}
const money = async (page:Page)=>Number((await page.locator('#cash').textContent())!.replace(/\D/g,''))

test.beforeEach(({page})=>{ page.on('pageerror',error=>{ throw error }) })

test('serve one customer well and one badly, and sell everything anyway',async ({page})=>{
  test.setTimeout(90000)
  await page.setViewportSize({width:810,height:252})
  await secondMorning(page)
  await expect(page.locator('#request-line')).toContainText('Boleh dilewati')
  await expect(page.locator('#request-options button')).toHaveCount(3)
  await expect(page.locator('#wait')).toHaveText('Lewati ⏩')
  expect(await problems(page)).toEqual([])
  const box = (await page.locator('#request').boundingBox())!
  for (const id of ['stick','action','wait','pause']) {
    const other = (await page.locator(`#${id}`).boundingBox())!
    expect(box.x+box.width<=other.x || other.x+other.width<=box.x ||
      box.y+box.height<=other.y || other.y+other.height<=box.y,id).toBe(true)
  }
  await shot(page,'ask')
  const first = await person(page), before = await money(page)
  await page.locator(`#request-options [data-wish="${first.kue}"]`).tap()
  await expect(page.locator('output')).toContainText('Tip +Rp1.000')
  await expect(page.locator('#request')).toBeHidden()
  expect(await money(page)).toBe(before+1000)
  await shot(page,'right')
  await tap(page,'wait')
  await expect(page.locator('#request')).toBeVisible()
  // Now the player knows how it works, so the help is gone.
  await expect(page.locator('#request-line')).not.toContainText('Boleh dilewati')
  const second = await person(page)
  expect(second.name).not.toBe(first.name)
  await page.locator(`#request-options button:not([data-wish="${second.kue}"])`).first().tap()
  await expect(page.locator('output')).toContainText(wishes.kue[second.kue].label.toLowerCase())
  expect(await money(page)).toBe(before+1000)
  await shot(page,'wrong')
  await page.waitForTimeout(600)
  await page.reload()
  await expect(page.locator('#action')).toHaveText('Nenek')
  expect(await money(page)).toBe(before+1000)
  for (let i=0;i<9 && await page.locator('#wait').isVisible();i++) await tap(page,'wait')
  await expect(page.locator('#request')).toBeHidden()
  await tap(page,'action')
  await tap(page,'collect')
  await hold(page,-1,['Rumah'])
  await tap(page,'action')
  await tap(page,'sleep')
  await tap(page,'sleep')
  await expect(page.locator('#day-result')).toContainText('Tip Rp1.000')
})

test('a request can be skipped and never blocks the menus',async ({page})=>{
  test.setTimeout(60000)
  await page.setViewportSize({width:640,height:320})
  await secondMorning(page)
  expect(await problems(page)).toEqual([])
  await shot(page,'small')
  const before = await money(page), first = await person(page)
  await tap(page,'action')
  await expect(page.locator('#request')).toBeHidden()
  await tap(page,'cancel')
  await expect(page.locator('#request')).toBeVisible()
  expect((await person(page)).name).toBe(first.name)
  await tap(page,'wait')
  if (await page.locator('#request').isVisible()) expect((await person(page)).name).not.toBe(first.name)
  for (let i=0;i<9 && await page.locator('#wait').isVisible();i++) await tap(page,'wait')
  expect(await money(page)).toBe(before)
})
