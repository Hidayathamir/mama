import { test, expect, type Page } from '@playwright/test'

async function firstDayBackup(page:Page) {
  await page.goto('/')
  await page.locator('#pause').click()
  const pending = page.waitForEvent('download')
  await page.getByRole('button',{name:'Ekspor cadangan'}).click()
  return (await pending).path()
}

async function secondDay(page:Page) {
  for (const id of ['action','sleep','sleep','continue','pause'])
    await page.locator(`#${id}`).click()
  await expect(page.locator('#day')).toHaveText('Hari 2')
  await expect(page.locator('#save')).toHaveText('Tersimpan')
}

const fileInput = (page:Page)=>page.locator('#recovery input[type=file]')

test('a second browser profile can restore a downloaded backup',async ({page,browser})=>{
  const path = await firstDayBackup(page)
  const profile = await browser.newContext()
  try {
    const other = await profile.newPage()
    await other.goto(page.url())
    await secondDay(other)
    other.once('dialog',dialog=>dialog.accept())
    await Promise.all([
      other.waitForEvent('load'),
      fileInput(other).setInputFiles(path)
    ])
    await expect(other.locator('#day')).toHaveText('Hari 1')
    await expect(other.locator('#pause')).toHaveText('Lanjut')
    await other.reload()
    await expect(other.locator('#day')).toHaveText('Hari 1')
  } finally {
    await profile.close()
  }
})

test('invalid, cancelled and interrupted imports preserve the committed day',async ({page})=>{
  const path = await firstDayBackup(page)
  await page.locator('#pause').click()
  await secondDay(page)
  const status = page.locator('#recovery [role=status]')
  await fileInput(page).setInputFiles({name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{}')})
  await expect(status).toContainText('tidak valid')
  let warning = ''
  page.once('dialog',async dialog=>{
    warning = dialog.message()
    await dialog.dismiss()
  })
  await fileInput(page).setInputFiles(path)
  await expect(page.getByRole('button',{name:'Impor cadangan'})).toBeEnabled()
  expect(warning).toContain('akan hilang')
  await expect(page.locator('#day')).toHaveText('Hari 2')
  await page.evaluate(()=>{
    const put = IDBObjectStore.prototype.put
    IDBObjectStore.prototype.put = function(...args) {
      const request = put.apply(this,args)
      this.transaction.abort()
      return request
    }
  })
  page.once('dialog',dialog=>dialog.accept())
  await fileInput(page).setInputFiles(path)
  await expect(status).toContainText('Impor gagal')
  await page.reload()
  await expect(page.locator('#day')).toHaveText('Hari 2')
})
