import { test, expect, type Page } from '@playwright/test'
import { setAmount } from './amount'

declare global {
  interface Window {
    readVillage(): {
      frame:number, count:number, x:number, z:number,
      camera:number[], rotation:number[]
    }
  }
}

const read = (page:Page) => page.evaluate(() => window.readVillage())

async function stationary(page:Page) {
  const before = await read(page)
  await page.waitForFunction(frame => window.readVillage().frame >= frame + 10, before.frame)
  const after = await read(page)
  expect([after.x,after.z]).toEqual([before.x,before.z])
}

async function controls(page:Page) {
  const session = await page.context().newCDPSession(page)
  const center = (selector:string) => page.locator(selector).evaluate(el => {
    const rect = el.getBoundingClientRect()
    return {x:rect.left+rect.width/2, y:rect.top+rect.height/2}
  })
  const stick = await center('#stick')
  const action = {...await center('#action'), id:2}
  let finger = {...stick, id:1}
  return {
    hold(dx:number,dy:number) {
      finger = {x:stick.x+40*dx,y:stick.y+40*dy,id:1}
      return session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[finger]})
    },
    async tapWithSecondFinger() {
      await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[finger,action]})
      await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[action]})
    },
    release(cancel=false) {
      return session.send('Input.dispatchTouchEvent',{
        type:cancel?'touchCancel':'touchEnd', touchPoints:[]
      })
    }
  }
}

test.beforeEach(async ({page}) => {
  page.on('pageerror', error => { throw error })
  page.on('console', message => {
    if (message.type()==='error') throw new Error(message.text())
  })
  await page.goto('/?fps')
  await expect(page.locator('canvas')).toHaveCount(1)
  await expect(page.locator('#action')).toHaveText('Rumah')
  await page.waitForFunction(()=>window.readVillage().frame>2)
  expect(await read(page)).toMatchObject({count:1,x:0,z:0})
})

test('visit all locations, interact while walking and cancel touch', async ({page}) => {
  const input = await controls(page)
  const initial = await read(page)
  expect(initial.rotation[0]).toBeCloseTo(Math.PI/4)
  for (const [direction,name,message,x] of [
    [-1,'Pasar','Kios sayur di pasar.',-8],
    [1,'Warung','Warung nasi kuning Mama.',8],
    [-1,'Rumah','',0]
  ] as const) {
    await input.hold(direction,0)
    await expect(page.locator('#action')).toBeDisabled()
    await page.waitForFunction(name => document.querySelector('#action')?.textContent===name,name,{timeout:9000})
    await input.tapWithSecondFinger()
    await expect(page.locator('section p')).toHaveText(message)
    await expect(page.getByRole('dialog')).toBeVisible()
    await input.release(true)
    await page.locator('#cancel').tap()
    await stationary(page)
    const state = await read(page)
    expect(Math.abs(state.x-x)).toBeLessThan(2)
    expect(state.camera).toEqual([state.x,14.8,state.z-14])
    expect(state.rotation).toEqual(initial.rotation)
    expect(state.count).toBe(1)
  }
  await expect(page.locator('small')).toContainText('FPS')
  console.log('Desktop sample:',await page.locator('small').textContent())
})

test('stop at the house, on release and at the south fence', async ({page}) => {
  const input = await controls(page)
  await input.hold(0,-1)
  await page.waitForFunction(()=>window.readVillage().z>.79)
  // Shorter frames can still advance Mama within the remaining gap.
  // Check the collision boundary on every sample while pushing forward.
  const start = (await read(page)).frame
  await page.waitForFunction(frame => {
    const state = window.readVillage()
    if (state.z > 1 || state.z < .79) throw new Error(`Invalid wall position: ${state.z}`)
    return state.frame >= frame+20
  }, start)
  await input.release()
  await input.hold(0,1)
  await page.waitForFunction(()=>window.readVillage().z< -1)
  await input.release()
  await stationary(page)
  await input.hold(0,1)
  await page.waitForFunction(()=>window.readVillage().z===-5)
  await stationary(page)
  await input.release()
})

test('portrait prompt clears and landscape controls work again', async ({page}) => {
  await page.setViewportSize({width:390,height:844})
  await expect(page.locator('aside')).toContainText('Putar perangkat ke posisi mendatar.')
  await expect(page.locator('aside')).toBeVisible()
  await page.setViewportSize({width:640,height:320})
  await expect(page.locator('aside')).toBeHidden()
  await page.locator('#action').tap()
  await expect(page.locator('section p')).toHaveText('')
  await page.locator('#cancel').tap()
  const input = await controls(page)
  await input.hold(1,0)
  await page.waitForFunction(()=>window.readVillage().x>.5)
  await input.release()
  await stationary(page)
})

function parseTime(value:string) {
  const [h,m] = value.split(':').map(Number)
  return h*60+m
}

const minutes = async (page:Page) => parseTime(await page.locator('time').innerText())

test('fast-forward stops for a menu and inspection charges exactly once', async ({page})=>{
  const initial = await minutes(page)
  await page.locator('#speed').tap()
  await expect(page.locator('#speed')).toHaveText('4×')
  await expect.poll(()=>minutes(page)).toBeGreaterThan(initial+2)
  await page.locator('#action').tap()
  await expect(page.locator('#speed')).toHaveText('1×')
  const frozen = await minutes(page)
  await page.waitForTimeout(850)
  expect(await minutes(page)).toBe(frozen)
  // The next idle minute can arrive before Playwright finishes the tap.
  // Capture the first clock update, even if it lasts only one frame.
  await page.locator('time').evaluate(el=>{
    const observer = new MutationObserver(()=>{
      el.setAttribute('data-first-update',el.textContent!)
      observer.disconnect()
    })
    observer.observe(el,{childList:true})
  })
  await page.locator('#inspect').tap()
  await expect(page.locator('output')).toHaveText('Waktu berlalu 5 menit.')
  const first = await page.locator('time[data-first-update]').getAttribute('data-first-update')
  expect(parseTime(first!)).toBe(frozen+5)
  await expect.poll(()=>minutes(page)).toBeGreaterThan(frozen+5)
})

test('manual pause and open menus survive interruptions without catch-up', async ({page})=>{
  await page.locator('#pause').tap()
  const frozen = await minutes(page)
  await page.evaluate(()=>window.dispatchEvent(new Event('blur')))
  await expect(page.locator('#pause')).toBeDisabled()
  await page.waitForTimeout(1500)
  await page.evaluate(()=>window.dispatchEvent(new Event('focus')))
  await expect(page.locator('#pause')).toHaveText('Lanjut')
  await page.locator('#pause').tap()
  await page.locator('#action').tap()
  await page.setViewportSize({width:390,height:844})
  await page.waitForTimeout(850)
  await page.setViewportSize({width:844,height:390})
  await expect(page.getByRole('dialog')).toBeVisible()
  const paused = await minutes(page)
  // The interruptions last over three game minutes. Only the taps may add time.
  expect(paused-frozen).toBeLessThanOrEqual(2)
  await page.locator('#cancel').tap()
  await expect.poll(()=>minutes(page)).toBe(paused+1)
})

test('visibility changes preserve the menu and block hidden actions', async ({page})=>{
  await page.locator('#action').tap()
  const frozen = await minutes(page)
  await page.evaluate(()=>{
    Object.defineProperty(document,'hidden',{configurable:true,value:true})
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await expect(page.locator('#inspect')).toBeDisabled()
  await page.waitForTimeout(1100)
  await page.evaluate(()=>{
    Reflect.deleteProperty(document,'hidden')
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await expect(page.locator('#inspect')).toBeEnabled()
  await stationary(page)
  expect(await minutes(page)).toBe(frozen)
  await page.locator('#cancel').tap()
  await expect.poll(()=>minutes(page)).toBe(frozen+1)
})

test('cancelled touches and page transitions clear movement outside interaction range', async ({page})=>{
  const input = await controls(page)
  await input.hold(1,0)
  await page.waitForFunction(()=>window.readVillage().x>2)
  await input.release(true)
  await stationary(page)
  await expect(page.locator('#action')).toBeDisabled()
  await page.locator('#action').tap({force:true})
  await expect(page.getByRole('dialog')).toBeHidden()
  await input.hold(1,0)
  await page.evaluate(()=>window.dispatchEvent(new Event('pagehide')))
  const frozen = await minutes(page)
  await page.waitForTimeout(1600)
  expect(await minutes(page)).toBe(frozen)
  // Check the first resumed frame before measuring movement over ten frames.
  const resumed = await page.evaluate(async ()=>{
    window.dispatchEvent(new Event('pageshow'))
    await new Promise(requestAnimationFrame)
    return document.querySelector('time')!.textContent!
  })
  const [hours,mins] = resumed.split(':').map(Number)
  expect(hours*60+mins).toBe(frozen)
  await stationary(page)
  await input.release()
})

test('shop, prepare, cook and reload without repeating transactions', async ({page})=>{
  test.setTimeout(60000)
  await page.setViewportSize({width:640,height:320})
  const input = await controls(page)
  const tap = (id:string) => page.locator(`#${id}`).tap()
  const inventory = page.locator('#inventory')
  async function visit(direction:number,name:string) {
    await input.hold(direction,0)
    await page.waitForFunction(name=>document.querySelector('#action')?.textContent===name,name)
    await input.release()
    await tap('action')
    await expect(page.locator('#site')).toHaveText(name)
  }
  await visit(-1,'Pasar')
  await setAmount(page,10)
  await expect(page.locator('#buy')).toContainText('Rp40.000 · 170 menit')
  await tap('buy')
  await expect(page.locator('#cash')).toHaveText('Rp60.000')
  await tap('action')
  await expect(inventory).toContainText('Bahan 16 ·')
  await setAmount(page,16)
  await tap('buy')
  await expect(page.locator('section p')).toHaveText('Uang tidak cukup.')
  await expect(inventory).toContainText('Rp60.000 · Bahan 16')
  await tap('cancel')
  await visit(1,'Rumah')
  await setAmount(page,2)
  await tap('prepare')
  await tap('action')
  await expect(inventory).toContainText('Bahan 16 (siap 2)')
  await setAmount(page,4)
  await tap('cook')
  await visit(1,'Warung')
  await expect(inventory).toContainText('Rp60.000 · Bahan 12 · 4 porsi')
  await expect(page.locator('#normal')).toHaveAttribute('aria-pressed','true')
  await tap('expensive')
  await expect(page.locator('output')).toContainText('Rp10.000')
  await tap('action')
  await expect(page.locator('#expensive')).toHaveAttribute('aria-pressed','true')
  await tap('cancel')
  await expect(page.locator('#save')).toHaveText('Tersimpan')
  await page.reload()
  await expect(page.locator('#action')).toHaveText('Warung')
  await tap('action')
  await expect(inventory).toContainText('Rp60.000 · Bahan 12 · 4 porsi')
  await expect(page.locator('#expensive')).toHaveAttribute('aria-pressed','true')
})

test('mixed sales reserve maker funds through closing, reload and payout', async ({page})=>{
  const input = await controls(page)
  const tap = (id:string) => page.locator(`#${id}`).tap()
  await tap('action')
  await setAmount(page,3)
  await tap('cook')
  await input.hold(1,0)
  await page.waitForFunction(()=>window.readVillage().x>=7.8)
  await input.release()
  await tap('action')
  await tap('accept')
  await expect(page.locator('#cash')).toHaveText('Rp100.000')
  await tap('action')
  await tap('open')
  await tap('speed')
  await expect(page.locator('#cash')).toHaveText('Rp108.250')
  await tap('action')
  await tap('close')
  await expect(page.locator('#save')).toHaveText('Tersimpan')
  await page.reload()
  await tap('action')
  await expect(page.locator('#totals')).toContainText('Hak pembuat Rp1.000 · Sisa 3')
  await tap('settle')
  await expect(page.locator('#save')).toHaveText('Tersimpan')
  await page.reload()
  await tap('action')
  await expect(page.locator('#cash')).toHaveText('Rp108.250')
  await expect(page.locator('#totals')).toContainText('Dibayar Rp1.000 · Dikembalikan 3')
  await expect(page.locator('#settle')).toHaveCount(0)
  await expect(page.locator('#accept')).toHaveCount(0)
})

test('sell only while attending an open stall and stop at zero stock', async ({page})=>{
  test.setTimeout(60000)
  const input = await controls(page)
  const tap = (id:string) => page.locator(`#${id}`).tap()
  const cash = page.locator('#cash')
  const status = page.locator('#sales')
  async function waitInterval() {
    const start = await minutes(page)
    await expect.poll(()=>minutes(page),{timeout:6500}).toBeGreaterThanOrEqual(start+11)
  }
  await tap('action')
  await setAmount(page,3)
  await tap('cook')
  await input.hold(1,0)
  await page.waitForFunction(()=>window.readVillage().x>=7.8)
  await input.release()
  await tap('action')
  await tap('cheap')
  await tap('action')
  await tap('open')
  await expect(status).toHaveText('Warung buka · Sisa 3 porsi')
  await tap('speed')
  await expect(cash).toHaveText('Rp112.000')
  await expect(status).toHaveText('Warung buka · Sisa 1 porsi')
  await tap('action')
  await expect(page.locator('#totals')).toContainText('Terjual 2 porsi · Rp12.000')
  const frozen = await minutes(page)
  await page.waitForTimeout(850)
  expect(await minutes(page)).toBe(frozen)
  await tap('close')
  await tap('speed')
  await waitInterval()
  await expect(cash).toHaveText('Rp112.000')
  await tap('action')
  await tap('open')
  await input.hold(-1,0)
  await expect(status).toContainText('Jualan terhenti')
  await input.release()
  // One more customer may come before Mama leaves, but none after that.
  const left = await cash.textContent()
  await tap('speed')
  await waitInterval()
  await expect(cash).toHaveText(left!)
  await input.hold(1,0)
  await page.waitForFunction(()=>window.readVillage().x>=7.8)
  await input.release()
  await expect(status).toHaveText('Nasi kuning habis')
  await waitInterval()
  await expect(cash).toHaveText('Rp118.000')
  await expect(page.locator('#save')).toHaveText('Tersimpan')
  await page.reload()
  await expect(cash).toHaveText('Rp118.000')
  await tap('action')
  await expect(page.locator('#inventory')).toContainText('· 0 porsi')
  await expect(page.locator('#totals')).toContainText('Terjual 3 porsi · Rp18.000')
})

test('exhaust energy, reject work, walk and recover at home', async ({page})=>{
  test.setTimeout(90000)
  const input = await controls(page)
  const tap = (id:string) => page.locator(`#${id}`).tap()
  const energy = page.locator('#energy')
  await expect(energy).toHaveText('Energi 60')
  await input.hold(-1,0)
  await page.waitForFunction(()=>window.readVillage().x<=-7.8)
  await input.release()
  await tap('action')
  await setAmount(page,20)
  await tap('buy')
  await expect(energy).toHaveText('Energi 20')
  await expect(page.locator('output')).toContainText('Energi rendah')
  await expect(page.locator('output')).toContainText('Anak ingin bicara')
  await input.hold(1,0)
  await page.waitForFunction(()=>window.readVillage().x>=0)
  await input.release()
  await tap('action')
  await setAmount(page,5)
  await tap('cook')
  await expect(energy).toHaveText('Energi 0')
  await input.hold(-1,0)
  await page.waitForFunction(()=>window.readVillage().x<-.4)
  await input.release()
  await tap('action')
  await expect(page.locator('#health')).toContainText('Kesehatan 96')
  const before = await minutes(page)
  await setAmount(page,1)
  await tap('prepare')
  await expect(page.locator('section p')).toContainText('Energi tidak cukup')
  expect(await minutes(page)).toBe(before)
  await expect(page.locator('#inventory')).toContainText('Rp20.000 · Bahan 21 · 5 porsi')
  await tap('rest-60')
  await expect(energy).toHaveText('Energi 30')
  await tap('action')
  await expect(page.locator('#health')).toContainText('Kesehatan 98')
  // Food cooked now would be ready after closing time.
  await setAmount(page,1)
  await tap('cook')
  await expect(page.locator('section p')).toContainText('tidak akan siap')
  await tap('prepare')
  await expect(energy).toHaveText('Energi 28')
})

for (const [reply,level,energy,prepared,feedback] of [
  ['together','Dekat',47,0,'Hubungan meningkat'],
  ['prepare','Renggang',52,0,'Hubungan menurun'],
  ['explain','Baik',82,0,'Hubungan tetap']
] as const) {
  test(`child conversation: ${reply} changes state only once`, async ({page})=>{
    const tap = (id:string)=>page.locator(`#${id}`).tap()
    await page.setViewportSize({width:640,height:320})
    await tap('action')
    await expect(page.locator('#talk')).toBeHidden()
    await expect(page.locator('#schedule')).toContainText('06:00–07:00')
    await setAmount(page,2)
    await tap('cook')
    await tap('action')
    await expect(page.locator('#health')).toContainText('Hubungan: Baik')
    await tap('talk')
    await expect(page.locator('#site')).toHaveText('Anak')
    await expect(page.locator('#orders')).toBeHidden()
    await expect(page.locator('#rest')).toBeHidden()
    await expect(page.locator('#dialogue button')).toHaveCount(3)
    if (reply==='together') {
      await tap('cancel')
      await tap('action')
      await tap('talk')
      const frozen = await minutes(page)
      await page.evaluate(()=>window.dispatchEvent(new Event('blur')))
      await page.waitForTimeout(900)
      await page.evaluate(()=>window.dispatchEvent(new Event('focus')))
      await stationary(page)
      expect(await minutes(page)).toBe(frozen)
    }
    await tap(`reply-${reply}`)
    await expect(page.locator('output')).toContainText(feedback)
    await expect(page.locator('#energy')).toHaveText(`Energi ${energy}`)
    await tap('action')
    await expect(page.locator('#talk')).toBeHidden()
    await expect(page.locator('#health')).toContainText(`Hubungan: ${level}`)
    if (prepared) await expect(page.locator('#inventory')).toContainText(`siap ${prepared}`)
    else await expect(page.locator('#inventory')).not.toContainText('siap')
    await expect(page.locator('section p')).toContainText(feedback)
    await expect(page.locator('#cook')).toBeVisible()
  })
}

test('skip work, cancel bedtime, finish, and restart with a clean day',async ({page})=>{
  await page.setViewportSize({width:640,height:320})
  const tap = (id:string)=>page.locator(`#${id}`).tap()
  await expect(page.locator('#day')).toHaveText('Hari 1')
  await tap('action')
  await tap('sleep')
  await tap('cancel')
  await expect(page.locator('#summary')).toBeHidden()
  await tap('action')
  await tap('sleep')
  await tap('sleep')
  const summary = page.locator('#summary')
  await expect(summary).toBeVisible()
  await expect(summary).toContainText('Belum sempat berbicara')
  await expect(summary).toContainText('0 / 0 / 0')
  await expect(summary.locator('dd').nth(3)).toHaveText('Rp100.000')
  const end = await minutes(page)
  await page.waitForTimeout(1000)
  expect(await minutes(page)).toBe(end)
  await expect(page.locator('#action')).toBeDisabled()
  await expect(page.locator('#restart')).toBeHidden()
  await tap('continue')
  await tap('pause')
  page.once('dialog',dialog=>dialog.accept())
  await tap('new-game')
  await expect(summary).toBeHidden()
  // A new game explains the rules again.
  await tap('welcome-skip')
  await expect(page.locator('#action')).toBeEnabled()
  await expect(page.locator('canvas')).toHaveCount(1)
  await expect(page.locator('#energy')).toHaveText('Energi 60')
})

test('complete a trading day and reconcile the visible summary',async ({page})=>{
  test.setTimeout(100000)
  const input = await controls(page)
  const tap = (id:string)=>page.locator(`#${id}`).tap()
  async function walk(x:number) {
    const direction = (await read(page)).x<x ? 1 : -1
    await input.hold(direction,0)
    await page.waitForFunction(({x,direction})=>(window.readVillage().x-x)*direction>=0,{x,direction})
    await input.release()
    await tap('action')
  }
  await tap('action')
  await setAmount(page,2)
  await tap('cook')
  await walk(8)
  await tap('cheap')
  await tap('action')
  await tap('open')
  await tap('speed')
  await expect(page.locator('#sales')).toHaveText('Nasi kuning habis')
  await tap('action')
  await tap('close')
  await walk(0)
  await tap('talk')
  await tap('reply-together')
  await tap('action')
  await tap('rest-60')
  await walk(-8)
  await expect(page.locator('#buy')).toContainText('125 menit')
  await setAmount(page,1)
  await tap('buy')
  await walk(0)
  await setAmount(page,2)
  await expect(page.locator('#prepare')).toContainText('140 menit')
  await tap('prepare')
  expect(await minutes(page)).toBeGreaterThanOrEqual(12*60)
  await tap('action')
  await expect(page.locator('#talk')).toBeHidden()
  await tap('sleep')
  await tap('sleep')
  await expect(page.locator('#summary dd')).toHaveText([
    'Rp100.000','Rp12.000','Rp4.000','Rp108.000','2 / 2 / 0','5 / 2',
    'Murah · Rp6.000','60 menit','60 → 70','100 → 100','Baik → Dekat',
    'Duduk bersama dan lihat gambarnya'
  ])
  await tap('continue')
  await expect(page.locator('#day')).toHaveText('Hari 2')
  await expect(page.locator('#cash')).toHaveText('Rp108.000')
  await expect(page.locator('#energy')).toHaveText('Energi 100')
  await tap('action')
  await expect(page.locator('#inventory')).toContainText('Bahan 5 (siap 2) · 0 porsi')
  await expect(page.locator('#health')).toContainText('Hubungan: Dekat')
  await setAmount(page,2)
  // Two prepared ingredients: the food is ready before the child wakes up.
  await tap('cook')
  await tap('wait')
  await tap('action')
  await expect(page.locator('#talk')).toBeVisible()
  await tap('sleep')
  await tap('sleep')
  await expect(page.locator('#heading')).toContainText('Ringkasan hari 2')
  await expect(page.locator('#summary dd')).toHaveText([
    'Rp108.000','Rp0','Rp0','Rp102.000','Harian: Rp6.000','2 / 0 / 2','3 / 0',
    'Murah · Rp6.000','0 menit','100 → 96','100 → 100','Dekat → Dekat',
    'Belum sempat berbicara'
  ])
  await expect(page.locator('#tomorrow')).toContainText('Sisa untuk keluarga')
  await expect(page.locator('#saveDay')).toHaveText('Tersimpan')
  await page.reload()
  await expect(page.locator('#heading')).toContainText('Ringkasan hari 2')
  await tap('continue')
  await expect(page.locator('#day')).toHaveText('Hari 3')
  await expect(page.locator('#save')).toHaveText('Tersimpan')
  await page.reload()
  await expect(page.locator('#day')).toHaveText('Hari 3')
  await expect(page.locator('canvas')).toHaveCount(1)
  await tap('action')
  await expect(page.locator('#inventory')).toContainText('Rp102.000 · Bahan 3 · 0 porsi')
})

test('repeated continue starts only one morning; restart clears progress',async ({page})=>{
  const tap = (id:string)=>page.locator(`#${id}`).tap()
  await tap('action')
  await tap('sleep')
  await tap('sleep')
  await page.locator('#continue').evaluate(button=>{
    const next = button as HTMLButtonElement
    next.click()
    next.click()
  })
  await expect(page.locator('#day')).toHaveText('Hari 2')
  await expect(page.locator('time')).toHaveText('03:00')
  await expect(page.locator('#energy')).toHaveText('Energi 100')
  await tap('action')
  await tap('sleep')
  await tap('sleep')
  await expect(page.locator('#restart')).toBeHidden()
  await tap('continue')
  await tap('pause')
  page.once('dialog',dialog=>dialog.accept())
  await tap('new-game')
  await expect(page.locator('#day')).toHaveText('Hari 1')
  await expect(page.locator('#energy')).toHaveText('Energi 60')
})

test('periodic save and manual pause survive a reload',async ({page})=>{
  await expect(page.locator('#save')).toHaveText('Tersimpan',{timeout:9000})
  await page.locator('#pause').tap()
  await expect(page.locator('#save')).toHaveText('Tersimpan')
  const time = await minutes(page)
  await page.reload()
  await expect(page.locator('#pause')).toHaveText('Lanjut')
  await stationary(page)
  expect(await minutes(page)).toBe(time)
})

test('failed write retains the previous committed day',async ({page})=>{
  await expect(page.locator('#save')).toBeHidden()
  await page.locator('#pause').tap()
  await page.locator('#save').tap()
  await expect(page.locator('#save')).toHaveText('Tersimpan')
  await expect(page.locator('#retry')).toBeHidden()
  await page.locator('#pause').tap()
  await expect(page.locator('#save')).toHaveText('Tersimpan')
  await page.evaluate(()=>{
    IDBObjectStore.prototype.put = function(){throw new DOMException('Full','QuotaExceededError')}
  })
  await page.locator('#action').tap()
  await page.locator('#cook').tap()
  // Saving is silent while it works. A failure must be visible while playing.
  await expect(page.locator('#retry')).toBeVisible()
  await expect(page.locator('#retry')).toContainText('Gagal')
  await page.reload()
  await expect(page.locator('#energy')).toHaveText('Energi 60')
  await page.locator('#action').tap()
  await expect(page.locator('#inventory')).toContainText('0 porsi')
})

test('incompatible saves are never overwritten',async ({page})=>{
  await page.evaluate(()=>new Promise<void>((resolve,reject)=>{
    const open = indexedDB.open('mama')
    open.onsuccess=()=>{
      const tx=open.result.transaction('saves','readwrite')
      tx.objectStore('saves').put({revision:8,data:{version:99}},'current')
      tx.oncomplete=()=>resolve()
      tx.onabort=()=>reject(tx.error)
    }
  }))
  await page.reload()
  await expect(page.locator('aside')).toContainText('Data tidak diubah')
  await page.reload()
  await expect(page.locator('aside')).toContainText('Data tidak diubah')
})

test('a stale tab cannot overwrite a newer save',async ({page})=>{
  await page.locator('#pause').tap()
  await expect(page.locator('#save')).toHaveText('Tersimpan')
  const other=await page.context().newPage()
  await other.goto('/')
  await expect(other.locator('#pause')).toHaveText('Lanjut')
  await other.locator('#save').tap()
  await expect(other.locator('#save')).toHaveText('Tersimpan')
  await page.bringToFront()
  await page.locator('#save').tap()
  await expect(page.locator('aside')).toContainText('tab lain')
  await other.close()
})

test('bake and deliver to Nenek, reload, collect once and retain the warung save',async ({page})=>{
  test.setTimeout(60000)
  const tap = (id:string)=>page.locator(`#${id}`).tap()
  await tap('pause')
  await tap('scenario')
  await page.waitForURL('**/?scenario=cakes')
  await expect(page.locator('#action')).toBeEnabled()
  const input = await controls(page)
  async function walk(x:number) {
    const dir = (await read(page)).x<x ? 1 : -1
    await input.hold(dir,0)
    await page.waitForFunction(({x,dir})=>(window.readVillage().x-x)*dir>=0,{x,dir})
    await input.release()
    await tap('action')
  }
  await walk(-8)
  await setAmount(page,2)
  await tap('buy')
  await expect(page.locator('#cash')).toHaveText('Rp92.000')
  await walk(0)
  await setAmount(page,2)
  await expect(page.locator('#cook')).toContainText('Buat kue')
  await tap('cook')
  await walk(8)
  await expect(page.locator('#site')).toHaveText('Nenek')
  await expect(page.locator('#deliver')).toHaveText('Titip 2 kue')
  await tap('deliver')
  await tap('speed')
  await expect(page.locator('#sales')).toContainText('Terjual 1/2 · Belum diambil Rp6.400')
  await expect(page.locator('#cash')).toHaveText('Rp92.000')
  await expect(page.locator('#save')).toHaveText('Tersimpan')
  await page.reload()
  await tap('action')
  await tap('collect')
  await expect(page.locator('#cash')).toHaveText('Rp98.400')
  await expect(page.locator('#save')).toHaveText('Tersimpan')
  await page.reload()
  await tap('action')
  await expect(page.locator('#collect')).toHaveCount(0)
  await expect(page.locator('#totals')).toContainText('Titipan hari ini selesai')
  await tap('cancel')
  await tap('pause')
  await tap('scenario')
  await page.waitForURL(url=>!url.search)
  await expect(page.locator('#cash')).toHaveText('Rp100.000')
  await expect(page.locator('#pause')).toHaveText('Lanjut')
})
