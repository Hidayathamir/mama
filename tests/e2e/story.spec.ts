import { test, expect, type Page } from '@playwright/test'
import { setAmount } from './amount'
import { problems } from './problems'

const tap = (page:Page,id:string)=>page.locator(`#${id}`).tap()

test.beforeEach(async ({page})=>{
  page.on('pageerror',error=>{ throw error })
  await page.goto('/?scenario=story')
  await expect(page.locator('#action')).toHaveText('Rumah')
})

// Move a real save to a later calendar day. The game validates it on reload.
async function edit(page:Page,change:Record<string,unknown>) {
  await tap(page,'pause')
  await expect(page.locator('#save')).toHaveText('Tersimpan')
  await page.evaluate(change=>new Promise<void>((resolve,reject)=>{
    const request = indexedDB.open('mama')
    request.onsuccess = ()=>{
      const tx = request.result.transaction('saves','readwrite')
      const store = tx.objectStore('saves')
      const read = store.get('story')
      read.onsuccess = ()=>{
        const record = read.result
        for (const [path,value] of Object.entries({manual:false,...change})) {
          const keys = path.split('.')
          const last = keys.pop()!
          keys.reduce((node,key)=>node[key],record.data)[last] = value
        }
        record.revision++
        store.put(record,'story')
      }
      tx.oncomplete = ()=>{ request.result.close(); resolve() }
      tx.onabort = ()=>reject(tx.error)
    }
  }),change)
  await page.reload()
  await expect(page.locator('#action')).toHaveText('Rumah')
}

async function sleep(page:Page) {
  await tap(page,'action')
  await tap(page,'sleep')
  await tap(page,'sleep')
  await expect(page.locator('#summary')).toBeVisible()
}

const later = (day:number,year:number,cash:number)=>({
  day,checkpoints:[],'stock.cash':cash,'start.cash':cash,
  'story.education.year':year,'events.reputation':3
})

test('start with Nenek from the pause menu and keep the other saves separate',async ({page})=>{
  await page.goto('/')
  await tap(page,'pause')
  await expect(page.locator('#scenario')).toBeVisible()
  await tap(page,'story-mode')
  await page.waitForURL('**/?scenario=story')
  await expect(page.locator('#action')).toHaveText('Rumah')
  await tap(page,'action')
  await expect(page.locator('.school')).toContainText('Tahun 1 dari 16 · SD')
  await expect(page.locator('.school')).toContainText('Menitipkan kue di warung Nenek')
  await expect(page.locator('#inventory')).toContainText('Bahan 6')
})

test('school choice survives reload, blocks tomorrow and charges tuition once',async ({page})=>{
  // This child has strong earlier results, so both routes may open.
  await edit(page,{...later(30,6,250000),'story.education.result':100})
  await sleep(page)
  await expect(page.locator('#continue')).toBeHidden()
  await page.reload()
  await expect(page.locator('#story')).toContainText('Pilih jenjang berikutnya')
  await expect(page.locator('#next-costs')).toContainText('Rp9.000 per hari')
  await expect(page.locator('#continue')).toBeHidden()
  const cash = await page.locator('#cash').textContent()
  const advanced = page.locator('#enroll-advanced')
  const admitted = await advanced.isEnabled()
  if (admitted) await advanced.tap()
  else {
    await expect(advanced).toContainText('Belum diterima')
    await tap(page,'enroll-basic')
  }
  await expect(page.locator('#story')).toContainText('Tahun 7 dari 16 · SMP')
  if (admitted) await expect(page.locator('#cash')).not.toHaveText(cash!)
  else await expect(page.locator('#cash')).toHaveText(cash!)
  const after = await page.locator('#cash').textContent()
  await expect(page.locator('#saveDay')).toHaveText('Tersimpan')
  await page.reload()
  await expect(page.locator('#cash')).toHaveText(after!)
  await tap(page,'continue')
  await expect(page.locator('#day')).toHaveText('Hari 31')
})

test('open the warung: pay once, change the stall and wait for makers to trust it',async ({page})=>{
  await edit(page,later(11,3,200000))
  await sleep(page)
  await tap(page,'open-business')
  await expect(page.locator('#open-business')).toHaveCount(0)
  await expect(page.locator('#story')).toContainText('Warung Mama dibuka besok')
  await tap(page,'continue')
  await expect(page.locator('#day')).toHaveText('Hari 12')
  await expect(page.locator('#save')).toHaveText('Tersimpan')
  await page.reload()
  await tap(page,'action')
  await expect(page.locator('.school')).toContainText('Warung baru · Penitip belum percaya')
  await expect(page.locator('#cook')).toContainText('Masak')
})

test('fast-forward reports its result and keeps it after reload',async ({page})=>{
  // A stable evening after this year's big day, which stops the fast-forward.
  await edit(page,later(14,3,150000))
  await sleep(page)
  await page.locator('#story select').selectOption('health')
  await tap(page,'fast-days')
  await expect(page.locator('#routine-result')).toContainText(/Rutinitas [1-5] hari: \d+ terjual/)
  await expect(page.locator('#heading')).toContainText('Ringkasan hari 15')
  await expect(page.locator('#saveDay')).toHaveText('Tersimpan')
  const result = await page.locator('#routine-result').textContent()
  await page.reload()
  await expect(page.locator('#routine-result')).toHaveText(result!)
  await expect(page.locator('#story select')).toHaveValue('health')
})

test('graduation shows a first career result and ends the story after reload',async ({page})=>{
  await edit(page,later(80,16,100000))
  await sleep(page)
  await expect(page.locator('#career')).toContainText('sudah lulus kuliah')
  await expect(page.locator('#continue')).toBeHidden()
  await expect(page.locator('#saveDay')).toHaveText('Tersimpan')
  await page.reload()
  await expect(page.locator('#career')).toContainText('sudah lulus kuliah')
  await expect(page.locator('#continue')).toBeHidden()
  await expect(page.locator('#restart')).toBeVisible()
})

test('after failure, return to the start of a school year',async ({page})=>{
  await edit(page,{'risk.critical':0,'wellness.health':0})
  for (let day=1;day<=3;day++) {
    await sleep(page)
    if (day<3) await tap(page,'continue')
  }
  await expect(page.locator('#tomorrow')).toContainText('Permainan berakhir')
  await expect(page.locator('#continue')).toBeHidden()
  page.once('dialog',dialog=>dialog.accept())
  await page.getByRole('button',{name:'Kembali ke awal tahun ajaran ke-1'}).tap()
  await expect(page.locator('#day')).toHaveText('Hari 1')
  await expect(page.locator('#action')).toBeEnabled()
})

test('skip the wait for the child, then hear a new line each morning',async ({page})=>{
  const lines:string[] = []
  for (let day=1;day<=2;day++) {
    await expect(page.locator('#wait')).toHaveText('Tunggu anak ⏩')
    await tap(page,'wait')
    // The clock runs on at once, so a slow machine may show a later minute.
    await expect(page.locator('nav time')).toHaveText(/^06:0\d$/)
    await expect(page.locator('#wait')).toBeHidden()
    await tap(page,'action')
    await tap(page,'talk')
    lines.push((await page.locator('section p').first().textContent())!)
    await tap(page,'reply-together')
    await sleep(page)
    await tap(page,'continue')
  }
  expect(lines[0]).not.toBe(lines[1])
})

test('the summary shows school news first and keeps the full table one tap away',async ({page})=>{
  await sleep(page)
  const article = page.locator('#summary article')
  await expect(page.locator('#story')).toBeInViewport()
  await expect(page.locator('#day-result')).toBeInViewport()
  await expect(article.locator('dl')).toBeHidden()
  await article.locator('#day-details > summary').tap()
  await expect(article.locator('dl')).toBeVisible()
})

test('the sound button keeps its choice after reload',async ({page})=>{
  const sound = page.locator('#sound')
  await expect(sound).toBeHidden()
  await tap(page,'pause')
  await expect(sound).toContainText('Suara')
  await sound.tap()
  await expect(sound).toContainText('Senyap')
  await page.reload()
  await expect(sound).toContainText('Senyap')
})

test('the child in the village has the age of the school year',async ({page})=>{
  const age = ()=>page.evaluate(()=>(window as any).readVillage().childYear)
  await expect.poll(age).toBe(1)
  await edit(page,later(31,7,150000))
  await expect.poll(age).toBe(7)
})

test('the evening announces a big day; staying three hours is remembered',async ({page})=>{
  const shot = async (name:string)=>{
    if (process.env.SHOTS) await page.screenshot({path:`${process.env.SHOTS}/choice-${name}.png`})
  }
  await page.setViewportSize({width:810,height:252})
  await edit(page,{...later(2,1,150000),'events.reputation':1})
  await sleep(page)
  await expect(page.locator('#big-day')).toContainText('lomba menggambar')
  await expect(page.locator('#fast-days')).toHaveCount(0)
  await expect(page.locator('#big-day')).toBeInViewport({ratio:1})
  await shot('announce')
  await tap(page,'continue')
  await tap(page,'wait')
  await expect(page.locator('time')).toHaveText(/^06:/)
  await tap(page,'action')
  await expect(page.locator('#schedule')).toContainText('Temani 3 jam?')
  await tap(page,'talk')
  await expect(page.locator('#reply-together')).toContainText('180 menit')
  await expect(page.locator('#reply-prepare')).toContainText('Langsung kerja')
  await shot('ask')
  await tap(page,'reply-together')
  await expect(page.locator('output')).toContainText('di depan warung')
  await expect(page.locator('time')).toHaveText(/^09:/)
  await sleep(page)
  await expect(page.locator('#big-day')).toHaveCount(0)
})

test('the ending recalls the big days',async ({page})=>{
  await edit(page,{...later(80,16,150000),'story.moments':[{year:1,came:true},{year:2,came:false},{year:16,came:true}]})
  await sleep(page)
  await expect(page.locator('#career')).toBeVisible()
  await expect(page.locator('.memory').first()).toContainText('2 dari 3')
  await expect(page.locator('.memory').nth(1)).toContainText('wisuda')
  await expect(page.locator('#career')).toBeInViewport()
  await expect(page.locator('.memory').first()).toBeInViewport()
  if (process.env.SHOTS) await page.screenshot({path:`${process.env.SHOTS}/choice-ending.png`})
})

test('the warung explains what customers will pay today',async ({page})=>{
  await page.goto('/')
  await expect(page.locator('#action')).toHaveText('Rumah')
  const box = (await page.locator('#stick').boundingBox())!
  await page.mouse.move(box.x+box.width/2,box.y+box.height/2)
  await page.mouse.down()
  await page.mouse.move(box.x+box.width/2+45,box.y+box.height/2)
  await page.waitForFunction(()=>document.querySelector('#action')!.textContent==='Warung')
  await page.mouse.up()
  await tap(page,'action')
  await expect(page.locator('#events')).toContainText('harga mahal mengurangi pembeli')
  if (process.env.SHOTS) await page.screenshot({path:`${process.env.SHOTS}/choice-price.png`})
})

test('Mama saves for a goal, buys it and sees it in the village',async ({page})=>{
  test.setTimeout(60000)
  const shot = async (name:string)=>{
    if (process.env.SHOTS) await page.screenshot({path:`${process.env.SHOTS}/goal-${name}.png`})
  }
  await page.setViewportSize({width:810,height:252})
  await edit(page,later(11,3,150000))
  await sleep(page)
  await expect(page.locator('#next-goal')).toContainText('warung sendiri · kurang')
  await tap(page,'continue')
  await tap(page,'action')
  await page.locator('#goals > summary').tap()
  await expect(page.locator('#buy-chicken')).toBeDisabled()
  await expect(page.locator('#buy-chicken')).toContainText('setelah punya warung sendiri')
  await page.locator('#buy-desk').scrollIntoViewIfNeeded()
  await shot('list')
  await tap(page,'buy-desk')
  await expect(page.locator('output')).toContainText('Meja belajar')
  await tap(page,'action')
  await expect(page.locator('#goals')).toContainText('✓ Meja belajar')
  await tap(page,'cancel')
  // Show every bought thing at a full-height screen.
  await page.setViewportSize({width:844,height:390})
  await edit(page,{'events.items':['desk','bicycle','tables','chicken'],minute:600})
  await shot('village-home')
  const box = (await page.locator('#stick').boundingBox())!
  await page.mouse.move(box.x+box.width/2,box.y+box.height/2)
  await page.mouse.down()
  await page.mouse.move(box.x+box.width/2+45,box.y+box.height/2)
  await page.waitForFunction(()=>(window as any).readVillage().x>=8,undefined,{timeout:20000})
  await page.mouse.up()
  await shot('village-stall')
})

test('ingredients prepared in the evening make the next morning shorter',async ({page})=>{
  await page.goto('/')
  await expect(page.locator('#action')).toHaveText('Rumah')
  await tap(page,'action')
  await setAmount(page,6)
  await expect(page.locator('#cook')).toContainText('200 menit')
  await tap(page,'prepare')
  await expect(page.locator('output')).toContainText('Besok memasak lebih cepat')
  await sleep(page)
  await tap(page,'continue')
  await tap(page,'action')
  await setAmount(page,6)
  await expect(page.locator('#cook')).toContainText('140 menit')
  await expect(page.locator('#cook')).toContainText('−12 energi')
})

const newsShot = async (page:Page,name:string)=>{
  if (process.env.SHOTS) await page.screenshot({path:`${process.env.SHOTS}/news-${name}.png`})
}

test('village news waits for a decision, also after reload',async ({page})=>{
  test.setTimeout(60000)
  await page.setViewportSize({width:810,height:252})
  await edit(page,later(39,8,150000))
  await sleep(page)
  await expect(page.locator('.news')).toContainText('Tetangga kebanjiran')
  await expect(page.locator('#continue')).toBeHidden()
  expect(await problems(page)).toEqual([])
  await newsShot(page,'ask')
  await page.reload()
  await expect(page.locator('#continue')).toBeHidden()
  await tap(page,'news-yes')
  await expect(page.locator('#news-result')).toContainText('Satu desa tahu')
  await expect(page.locator('#cash')).toHaveText('Rp113.000')
  await expect(page.locator('#continue')).toBeVisible()
  expect(await problems(page)).toEqual([])
  await newsShot(page,'result')
  await page.reload()
  await expect(page.locator('#news-result')).toBeVisible()
  await expect(page.locator('#news-yes')).toHaveCount(0)
  await tap(page,'continue')
  await expect(page.locator('#day')).toHaveText('Hari 40')
})

test('news that costs too much explains why',async ({page})=>{
  await edit(page,later(39,8,28000))
  await sleep(page)
  await expect(page.locator('#news-yes')).toBeDisabled()
  await expect(page.locator('#news-short')).toContainText('Uang belum cukup')
  await tap(page,'news-no')
  await expect(page.locator('#news-result')).toContainText('desa sebelah')
})

test('accept an order in the evening and deliver it at the warung',async ({page})=>{
  test.setTimeout(90000)
  await page.setViewportSize({width:810,height:252})
  await edit(page,{...later(44,9,150000),batch:null})
  await sleep(page)
  await expect(page.locator('.news')).toContainText('Pesanan khitanan')
  await expect(page.locator('.news')).toContainText('Perlu 10 bahan')
  await newsShot(page,'order')
  await tap(page,'news-yes')
  await tap(page,'continue')
  await expect(page.locator('output')).toContainText('Pesanan 10 porsi')
  await tap(page,'action')
  await expect(page.locator('#schedule')).toContainText('Pesanan 10 porsi')
  expect(await problems(page)).toEqual([])
  await newsShot(page,'morning')
  await tap(page,'cancel')
  // The cooking itself has its own tests.
  await edit(page,{'stock.portions':12,'wellness.energy':90,minute:420})
  const cash = await page.locator('#cash').textContent()
  const box = (await page.locator('#stick').boundingBox())!
  await page.mouse.move(box.x+box.width/2,box.y+box.height/2)
  await page.mouse.down()
  await page.mouse.move(box.x+box.width/2+45,box.y+box.height/2)
  await page.waitForFunction(()=>document.querySelector('#action')!.textContent==='Warung',undefined,{timeout:20000})
  await page.mouse.up()
  await tap(page,'action')
  await expect(page.locator('#give-order')).toContainText('Rp100.000')
  expect(await problems(page)).toEqual([])
  await newsShot(page,'give')
  await tap(page,'give-order')
  await expect(page.locator('output')).toContainText('Pesanan diserahkan')
  await expect(page.locator('#cash')).not.toHaveText(cash!)
  await tap(page,'action')
  await expect(page.locator('#schedule')).not.toContainText('Pesanan 10 porsi')
  await expect(page.locator('#give-order')).toHaveCount(0)
})

test('the last years show the family goals and recall kindness',async ({page})=>{
  test.setTimeout(60000)
  await edit(page,{...later(61,13,500000),batch:null,'events.items':['laptop','house'],minute:600})
  await newsShot(page,'village')
  await tap(page,'action')
  await page.locator('#goals > summary').tap()
  await expect(page.locator('#goals')).toContainText('✓ Laptop')
  await page.locator('#buy-capital').scrollIntoViewIfNeeded()
  expect(await problems(page)).toEqual([])
  await newsShot(page,'goals')
  await tap(page,'buy-capital')
  await expect(page.locator('output')).toContainText('Modal untuk anak')
  await newsShot(page,'village-after')
  await edit(page,{...later(80,16,150000),'stock.spent':0,'story.answers':[{year:10,yes:true},{year:16,yes:true}]})
  await sleep(page)
  await expect(page.locator('#story')).toContainText('foto karyawisata')
  await expect(page.locator('#story')).toContainText('Usahaku buka minggu depan')
  await newsShot(page,'ending')
})
