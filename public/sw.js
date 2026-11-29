// Self-destroying service worker.
// Pre-v6 deployments of Thot registered a Workbox service worker at this path
// (vite-plugin-pwa, registerType: 'autoUpdate'). Any browser that still has it
// will fetch this file on its next update check; installing this version
// unregisters the worker, clears its caches, and reloads clients onto the
// live network. Keep this file deployed until long after cutover.
self.addEventListener('install', () => {
  self.skipWaiting()
})

self.addEventListener('activate', async () => {
  const cacheKeys = await caches.keys()
  await Promise.all(cacheKeys.map((key) => caches.delete(key)))
  await self.registration.unregister()
  const clients = await self.clients.matchAll({ type: 'window' })
  clients.forEach((client) => client.navigate(client.url))
})
