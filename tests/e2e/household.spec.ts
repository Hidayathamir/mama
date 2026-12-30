import { test, expect } from '@playwright/test'

test('home savings can be withdrawn exactly once',async ({page})=>{
  await page.goto('/?fps')
  const open = async ()=>{
    await expect(page.locator('#action')).toHaveText('Rumah')
    await page.locator('#action').click()
    await page.locator('#household summary').click()
  }
  await open()
  const cash = page.locator('#cash')
  const before = await cash.textContent()
  await expect(page.locator('#household-withdraw')).toBeDisabled()
  await page.locator('#household-save').click()
  await expect(cash).toHaveText(/95\.000/)
  await open()
  await page.locator('#household-withdraw').click()
  await expect(cash).toHaveText(before!)
  await open()
  await expect(page.locator('#household-withdraw')).toBeDisabled()
})

test('severe illness: home treatment costs time and cash and persists after reload',async ({page})=>{
  await page.goto('/?fps')
  await page.locator('#pause').tap()
  await expect(page.locator('#save')).toHaveText('Tersimpan')
  await page.evaluate(()=>new Promise<void>((resolve,reject)=>{
    const request = indexedDB.open('mama')
    request.onerror = ()=>reject(request.error)
    request.onsuccess = ()=>{
      const db = request.result
      const tx = db.transaction('saves','readwrite')
      const store = tx.objectStore('saves')
      const read = store.get('current')
      read.onsuccess = ()=>{
        const record = read.result
        record.data.wellness.health = 40
        record.data.manual = false
        record.revision++
        store.put(record,'current')
      }
      tx.oncomplete = ()=>{ db.close(); resolve() }
      tx.onabort = ()=>{ db.close(); reject(tx.error) }
    }
  }))
  const home = page.locator('#household')
  const treatment = page.locator('#household-treat')
  const open = async ()=>{
    await expect(page.locator('#action')).toHaveText('Rumah')
    await page.locator('#action').click()
    if (!await home.evaluate(node=>(node as HTMLDetailsElement).open))
      await home.locator('summary').click()
    await expect(treatment).toBeVisible()
  }
  await page.reload()
  await open()
  await expect(home).toContainText('Sakit berat')
  await expect(page.locator('#cash')).toHaveText('Rp100.000')
  await expect(treatment).toHaveText('Berobat (120 menit) Rp15.000')
  await expect(treatment).toBeEnabled()
  await treatment.tap()
  await expect(page.locator('#save')).toHaveText('Tersimpan')
  const checkRecovery = async ()=>{
    await expect(page.locator('#cash')).toHaveText('Rp85.000')
    await expect(page.locator('nav time')).toHaveText(/^05[:.]/)
    await open()
    await expect(home).toContainText('Sakit ringan')
    await expect(treatment).toBeDisabled()
  }
  await checkRecovery()
  await page.reload()
  await checkRecovery()
})
