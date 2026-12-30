// The build prepends the file digests and version. Let existing tabs finish
// with their original worker before activating a new release.
const prefix = 'mama-shell-'
const name = prefix + version
const paths = Object.keys(files)

async function matches(path, response) {
  if (!response?.ok) return false
  const hash = await crypto.subtle.digest('SHA-256', await response.arrayBuffer())
  const hex = Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2,'0')).join('')
  return hex === files[path]
}

async function repair(cache, path) {
  const response = await fetch(path, {cache:'no-store'})
  if (!await matches(path, response.clone())) throw Error(path)
  await cache.put(path, response.clone())
  return response
}

async function verify(cache, recover=false) {
  for (const path of paths) {
    if (await matches(path, await cache.match(path))) continue
    if (!recover) throw Error(path)
    await repair(cache, path)
  }
}

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(name)
    try {
      await cache.addAll(paths.map(path => new Request(path, {cache:'reload'})))
      await verify(cache)
    } catch (error) {
      await caches.delete(name)
      throw error
    }
  })())
})

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(prefix) && key !== name) await caches.delete(key)
    }
    await self.clients.claim()
  })())
})

self.addEventListener('message', event => {
  if (event.data !== 'verify') return
  event.waitUntil(caches.open(name).then(cache => verify(cache, true)).then(
    () => event.ports[0].postMessage(true),
    () => event.ports[0].postMessage(false)
  ))
})

self.addEventListener('fetch', event => {
  const request = event.request
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== location.origin) return
  const path = url.pathname === '/' ? '/index.html' : url.pathname
  if (!paths.includes(path)) return
  event.respondWith(caches.open(name).then(async cache =>
    await cache.match(path) ?? repair(cache, path)
  ))
})
