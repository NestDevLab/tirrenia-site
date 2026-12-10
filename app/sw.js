/* Bump the version whenever the offline shell or its icons change. */
const CACHE_PREFIX = 'tirrenia-app-shell-';
const CACHE_NAME = `${CACHE_PREFIX}b1-v1`;
const SHELL_PATHS = [
  '/app/offline.html',
  '/app/offline.css',
  '/app/icons/icon-192.png',
  '/app/icons/icon-512.png',
  '/app/icons/maskable-512.png',
  '/app/icons/apple-touch-icon.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    // Fetch without session credentials. Redirects must not turn a shell URL into
    // a cached login page or other personalized response.
    const entries = await Promise.all(SHELL_PATHS.map(async (path) => {
      const request = new Request(new URL(path, self.location.origin), {
        credentials: 'omit', cache: 'reload', redirect: 'error',
      });
      const response = await fetch(request);
      if (!response.ok || response.redirected || response.type === 'opaque') {
        throw new Error('Offline shell could not be installed');
      }
      // Drain each body immediately: browsers may hold a limited install-fetch
      // slot until consumption, so waiting for every header first can deadlock.
      // Keep cache writes after all six downloads and body reads have succeeded.
      const body = await response.arrayBuffer();
      const bufferedResponse = new Response(response.status === 204 || response.status === 205 ? null : body, {
        status: response.status, statusText: response.statusText, headers: response.headers,
      });
      return [request, bufferedResponse];
    }));
    const cache = await caches.open(CACHE_NAME);
    await Promise.all(entries.map(([request, response]) => cache.put(request, response)));
  })());
  // Updates remain waiting until an explicit, validated message arrives.
});

self.addEventListener('message', (event) => {
  if (event.data?.type !== 'ACTIVATE_UPDATE' || !event.source?.id) return;
  event.waitUntil((async () => {
    const client = await self.clients.get(event.source.id);
    if (!client || client.type !== 'window') return;
    const url = new URL(client.url);
    if (url.origin === self.location.origin && url.pathname.startsWith('/app/')) {
      await self.skipWaiting();
    }
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter((name) => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME)
      .map((name) => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;

  if (request.mode === 'navigate' && (url.pathname === '/app/' || url.pathname === '/app/index.html')) {
    event.respondWith((async () => {
      try {
        // Never store navigation responses, including personalized queries.
        return await fetch(new Request(request, { redirect: 'error' }));
      } catch {
        return await caches.match('/app/offline.html', { cacheName: CACHE_NAME }) || Response.error();
      }
    })());
    return;
  }

  // Everything else, including all business traffic, is left to the browser.
  if (url.search || !SHELL_PATHS.includes(url.pathname)) return;
  event.respondWith((async () => {
    // Reads must not recreate a namespace removed by the rollback worker.
    return await caches.match(url.pathname, { cacheName: CACHE_NAME })
      || fetch(new Request(request, { credentials: 'omit', redirect: 'error' }));
  })());
});
