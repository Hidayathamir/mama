import { expect, test } from '@playwright/test'
import { createHash } from 'node:crypto'
import { createServer } from 'node:http'
import { once } from 'node:events'

for (const path of ['/', '/?scenario=cakes']) {
  test(`play, save and reopen offline: ${path}`, async ({page,context}) => {
    await page.goto(path)
    await expect(page.getByText('Siap dimainkan offline')).toBeVisible({timeout:15000})
    await context.setOffline(true)
    await page.locator('#pause').tap()
    await expect(page.locator('#scenario')).toHaveText(path==='/' ? 'Kue titipan' : 'Warung Mama')
    await page.locator('#save').tap()
    await expect(page.locator('#save')).toHaveText('Tersimpan')
    await page.close()
    const next = await context.newPage()
    await next.goto(path)
    await expect(next.getByText('Progres dilanjutkan.')).toBeVisible()
    await expect(next.locator('#pause')).toBeEnabled()
  })
}

test('repair missing entry and damaged icon before reopening offline', async ({page,context}) => {
  await page.goto('/')
  const ready = page.getByText('Siap dimainkan offline')
  await expect(ready).toBeVisible({timeout:15000})
  const icon = await page.evaluate(async () => {
    const cache = await caches.open((await caches.keys()).find(key=>key.startsWith('mama-shell-'))!)
    const original = await (await cache.match('/mama-512.png'))!.arrayBuffer()
    await cache.put('/mama-512.png',new Response('damaged'))
    if (!await cache.delete('/index.html')) throw Error('Missing initial entry')
    return Array.from(new Uint8Array(original))
  })
  await page.reload()
  await expect(ready).toBeVisible({timeout:15000})
  await context.setOffline(true)
  await page.reload()
  await expect(page.locator('#pause')).toBeEnabled()
  expect(await page.evaluate(async () =>
    Array.from(new Uint8Array(await (await fetch('/mama-512.png')).arrayBuffer()))
  )).toEqual(icon)
})

test('reject incomplete release and switch verified releases only after close', async ({page,context,baseURL}) => {
  const html = await (await fetch(`${baseURL}/index.html`)).text()
  const updated = html.replace('<title>Mama</title>', '<title>Mama 2</title>')
  const hash = (text:string) => createHash('sha256').update(text).digest('hex')
  let release = 1
  let damaged = false
  // Give this test a private origin so concurrent tests keep the original build.
  const server = createServer(async (req,res) => {
    const response = await fetch(baseURL + req.url!)
    res.setHeader('Content-Type',response.headers.get('Content-Type')!)
    res.setHeader('Cache-Control','no-store')
    if (damaged && req.url==='/mama-192.png') res.end('wrong release')
    else if (req.url==='/sw.js' && release>1) {
      const script = (await response.text()).replace(hash(html),hash(updated))
      res.end(script.replace(/const version = '[^']+'/,`const version = 'test-${release}'`))
    } else if (req.url==='/index.html' && release===3) res.end(updated)
    else res.end(Buffer.from(await response.arrayBuffer()))
  })
  server.listen(0,'127.0.0.1')
  await once(server,'listening')
  const address = server.address()
  if (!address || typeof address==='string') throw Error('Missing test port')
  const url = `http://127.0.0.1:${address.port}/`
  try {
    await page.context().addInitScript(()=>localStorage.setItem('mama-guide','off'))
    await page.goto(url)
    await expect(page.getByText('Siap dimainkan offline')).toBeVisible({timeout:15000})
    await page.locator('#pause').tap()
    await page.locator('#save').tap()
    await expect(page.locator('#save')).toHaveText('Tersimpan')
    const update = () => page.evaluate(async () => {
      const registration = await navigator.serviceWorker.ready
      const result = new Promise<string>(resolve => {
        registration.onupdatefound = () => {
          const worker = registration.installing!
          worker.onstatechange = () => {
            if (['installed','redundant'].includes(worker.state)) resolve(worker.state)
          }
        }
      })
      await registration.update()
      return result
    })
    damaged = true
    expect(await page.evaluate(async () => {
      const cache = await caches.open((await caches.keys()).find(key=>key.startsWith('mama-shell-'))!)
      const path = '/mama-192.png'
      if (!await cache.delete(path)) throw Error('Missing initial icon')
      const served = await fetch(path).then(()=>true,()=>false)
      return {served,cached:!!await cache.match(path)}
    })).toEqual({served:false,cached:false})
    damaged = false
    expect(await page.evaluate(async () => (await fetch('/mama-192.png')).ok)).toBe(true)
    release = 2
    expect(await update()).toBe('redundant')
    release = 3
    expect(await update()).toBe('installed')
    await context.setOffline(true)
    expect(await page.evaluate(async () => (await fetch('/')).text())).toBe(html)
    await page.close()
    const next = await context.newPage()
    await next.goto(url)
    await expect(next).toHaveTitle('Mama 2')
    await expect(next.getByText('Progres dilanjutkan.')).toBeVisible()
  } finally {
    server.close()
  }
})
