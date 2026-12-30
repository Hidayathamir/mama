import { test, expect, type Page } from '@playwright/test'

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
  const action = {...await center('button'), id:2}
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
  await expect(page.locator('button')).toHaveText('Rumah')
  expect(await read(page)).toMatchObject({count:1,x:0,z:0})
})

test('visit all locations, interact while walking and cancel touch', async ({page}) => {
  const input = await controls(page)
  const initial = await read(page)
  expect(initial.rotation[0]).toBeCloseTo(Math.PI/4)
  for (const [direction,name,message,x] of [
    [-1,'Pasar','Kios sayur di pasar.',-8],
    [1,'Warung','Warung nasi kuning Mama.',8],
    [-1,'Rumah','Ini rumah Mama.',0]
  ] as const) {
    await input.hold(direction,0)
    await expect(page.locator('button')).toBeDisabled()
    await page.waitForFunction(name => document.querySelector('button')?.textContent===name,name,{timeout:9000})
    await input.tapWithSecondFinger()
    await expect(page.locator('output')).toHaveText(message)
    const start = await read(page)
    await page.waitForFunction(({direction,x}) => (window.readVillage().x-x)*direction>.1,
      {direction,x:start.x})
    await input.release(true)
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
  await expect(page.locator('aside')).toHaveText('Putar perangkat ke posisi mendatar.')
  await expect(page.locator('aside')).toBeVisible()
  await page.setViewportSize({width:640,height:320})
  await expect(page.locator('aside')).toBeHidden()
  await page.locator('button').tap()
  await expect(page.locator('output')).toHaveText('Ini rumah Mama.')
  const input = await controls(page)
  await input.hold(1,0)
  await page.waitForFunction(()=>window.readVillage().x>.5)
  await input.release()
  await stationary(page)
})
