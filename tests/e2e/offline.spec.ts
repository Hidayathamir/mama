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

test('reject incomplete release and switch verified releases only after close', async ({page,context,baseURL}) => {
  const html = await (await fetch(`${baseURL}/index.html`)).text()
  const updated = html.replace('<title>Mama</title>', '<title>Mama 2</title>')
  const hash = (text:string) => createHash('sha256').update(text).digest('hex')
  let release = 1
  // Give this test a private origin so concurrent tests keep the original build.
  const server = createServer(async (req,res) => {
    const response = await fetch(baseURL + req.url!)
    res.setHeader('Content-Type',response.headers.get('Content-Type')!)
    res.setHeader('Cache-Control','no-store')
    if (req.url==='/sw.js' && release>1) {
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
    await page.goto(url)
    await expect(page.getByText('Siap dimainkan offline')).toBeVisible({timeout:15000})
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
