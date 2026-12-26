const CACHE = 'libraria-v5'

async function precache() {
  const cache = await caches.open(CACHE)
  const page = await fetch('./', { cache: 'reload' })
  if (!page.ok) throw new Error('Could not load the app for offline use.')
  const html = await page.clone().text()
  const assets = [...html.matchAll(/(?:src|href)="([^"]*\/assets\/[^"]+)"/g)].map((m) => m[1])
  await cache.addAll([...assets, './icon.svg?v=2', './manifest.webmanifest', './icon-192.png?v=2', './icon-512.png?v=2'])
  await cache.put('./', page)
}

async function respond(request) {
  const cache = await caches.open(CACHE)
  if (request.mode === 'navigate') {
    try {
      const fresh = await fetch(request)
      if (fresh.ok) await cache.put('./', fresh.clone())
      return fresh
    } catch {
      return (await cache.match('./')) || Response.error()
    }
  }
  const hit = await cache.match(request, { ignoreVary: true })
  if (hit) return hit
  const fresh = await fetch(request)
  if (fresh.ok) await cache.put(request, fresh.clone())
  return fresh
}

self.addEventListener('install', (event) => event.waitUntil(precache().then(() => self.skipWaiting())))
self.addEventListener('activate', (event) => event.waitUntil(caches.keys()
  .then((keys) => Promise.all(keys.filter((k) => k.startsWith('libraria-') && k !== CACHE).map((k) => caches.delete(k))))
  .then(() => self.clients.claim())))
self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method === 'GET' && !/\/library\/.*\.(json|txt|md)/.test(request.url) && new URL(request.url).origin === self.location.origin) {
    event.respondWith(respond(request))
  }
})
