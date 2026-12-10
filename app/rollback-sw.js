/* Serve this cleanup worker at /app/sw.js only for an approved rollback. */
const CACHE_PREFIX = 'tirrenia-app-shell-';

self.addEventListener('install', (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    // Replace the old controller within this registration's /app/ scope before
    // cleanup, so existing app windows stop routing fetches through the old SW.
    await self.clients.claim();
    const names = await caches.keys();
    await Promise.all(names.filter((name) => name.startsWith(CACHE_PREFIX))
      .map((name) => caches.delete(name)));
    await self.registration.unregister();
  })());
});
