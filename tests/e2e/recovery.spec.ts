import { test, expect } from '@playwright/test'

test('unpaid rent warns before sleep and closes the stall after reload',async ({page})=>{
  const tap = (id:string)=>page.locator(`#${id}`).tap()
  await page.goto('/')
  await tap('pause')
  await expect(page.locator('#save')).toHaveText('Tersimpan')
  await page.evaluate(()=>new Promise<void>((resolve,reject)=>{
    const request = indexedDB.open('mama')
    request.onsuccess = ()=>{
      const tx = request.result.transaction('saves','readwrite')
      const store = tx.objectStore('saves')
      const read = store.get('current')
      read.onsuccess = ()=>{
        const record = read.result
        record.data.day = 7
        record.data.stock.cash = record.data.start.cash = 6000
        record.data.manual = false
        record.revision++
        store.put(record,'current')
      }
      tx.oncomplete = ()=>resolve()
      tx.onabort = ()=>reject(tx.error)
    }
  }))
  await page.reload()
  await tap('action')
  await tap('sleep')
  await expect(page.locator('section p').first()).toContainText('Warung tutup besok')
  await tap('sleep')
  await tap('continue')
  await expect(page.locator('#save')).toHaveText('Tersimpan')
  await page.reload()
  await tap('action')
  await expect(page.locator('section p').first()).toContainText('Warung tutup hari ini')
})

test('critical illness: warning, expiry, reload and rollback to an earlier morning',async ({page})=>{
  test.setTimeout(60000)
  const tap = (id:string)=>page.locator(`#${id}`).tap()
  await page.goto('/')
  await tap('pause')
  await expect(page.locator('#save')).toHaveText('Tersimpan')
  await page.evaluate(()=>new Promise<void>((resolve,reject)=>{
    const request = indexedDB.open('mama')
    request.onsuccess = ()=>{
      const tx = request.result.transaction('saves','readwrite')
      const store = tx.objectStore('saves')
      const read = store.get('current')
      read.onsuccess = ()=>{
        const record = read.result
        record.data.wellness.health = 0
        record.data.manual = false
        record.revision++
        store.put(record,'current')
      }
      tx.oncomplete = ()=>resolve()
      tx.onabort = ()=>reject(tx.error)
    }
  }))
  await page.reload()
  for(const day of [1,2,3]) {
    await expect(page.locator('#day')).toHaveText(`Hari ${day}`)
    await tap('action')
    await tap('sleep')
    await tap('sleep')
    if(day<3) {
      await expect(page.locator('#tomorrow')).toContainText(`Kritis: berobat dalam ${3-day} hari`)
      await tap('continue')
    }
  }
  await expect(page.locator('#saveDay')).toHaveText('Tersimpan')
  await page.reload()
  await expect(page.locator('#tomorrow')).toContainText('Permainan berakhir')
  await expect(page.locator('#continue')).toBeHidden()
  page.once('dialog',dialog=>dialog.accept())
  await page.getByRole('button',{name:'Kembali ke hari 1'}).tap()
  await expect(page.locator('#day')).toHaveText('Hari 1')
  await expect(page.locator('#action')).toBeEnabled()
  await tap('action')
  await expect(page.locator('#health')).toContainText('100')
})
