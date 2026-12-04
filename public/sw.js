/* Ruang SQL service worker — same-origin caching only (no third-party origin ever).
 * Bump CACHE_VERSION when the shell changes so clients pick up the new build.
 */
const CACHE_VERSION = 'ruang-sql-0.3.0';
const scopeUrl = (path) => new URL(path, self.registration.scope).href;
const STATIC = ['./', './index.html', './manifest.webmanifest', './icon.svg'].map(scopeUrl);

/** Read the hashed asset URLs out of the built index.html and precache them. */
async function precacheShell(cache) {
  const results = await Promise.allSettled(STATIC.map((url) => cache.add(url)));
  try {
    const response = await fetch(scopeUrl('./index.html'), { cache: 'no-store' });
    const html = await response.text();
    const assets = new Set();
    // Built asset URLs already include the deployment base (e.g. /ruang-sql/assets/…).
    for (const match of html.matchAll(/(?:src|href)="([^"]*\/assets\/[^"]+)"/g)) {
      assets.add(new URL(match[1], self.registration.scope).href);
    }
    await Promise.allSettled([...assets].map((url) => cache.add(url)));
  } catch {
    // If the shell fetch fails, keep whatever was cached; the app still works online.
  }
  return results;
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_VERSION)
      .then((cache) => precacheShell(cache))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => key !== CACHE_VERSION).map((key) => caches.delete(key))),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    // Vite preview sends `Vary: Origin`; ignoring Vary keeps cache hits stable offline.
    caches.match(request, { ignoreVary: true }).then((hit) => {
      if (hit) return hit;
      return fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            void caches.open(CACHE_VERSION).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => {
          if (request.mode === 'navigate') return caches.match(scopeUrl('./index.html'), { ignoreVary: true });
          return Response.error();
        });
    }),
  );
});
