/* BAYOWA service worker — the whole game works offline after the first visit.
   App shell + QR tools: precached, cache-first (versioned).
   Fonts + Supabase library (cross-origin): runtime cache, stale-while-revalidate,
   so they are stored on first load and served offline afterwards.
   Realtime (Supabase websockets) is never intercepted. */
const CACHE = 'bayowa-v12';
const RUNTIME = 'bayowa-v12-rt';
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png',
  './vendor/qrcode.js',
  './vendor/jsqr.js'
];
const RUNTIME_ORIGINS = new Set([
  'https://fonts.googleapis.com',
  'https://fonts.gstatic.com',
  'https://cdn.jsdelivr.net'
]);

self.addEventListener('install', event => {
  // NOTE: no skipWaiting() here — a new version WAITS so the app can show its
  // "New version available — Refresh" banner and let the user choose when to reload.
  event.waitUntil(
    caches.open(CACHE).then(cache => cache.addAll(ASSETS))
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE && k !== RUNTIME).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// The page's Refresh button posts this when the user accepts the update.
self.addEventListener('message', event => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);

  // Cross-origin runtime assets (fonts, Supabase JS): stale-while-revalidate
  // into the runtime cache so they work offline after the first load.
  if (url.origin !== self.location.origin) {
    if (!RUNTIME_ORIGINS.has(url.origin)) return; // everything else: network only
    event.respondWith(
      caches.open(RUNTIME).then(cache =>
        cache.match(request).then(cached => {
          const network = fetch(request).then(res => {
            if (res.ok || res.type === 'opaque') cache.put(request, res.clone());
            return res;
          }).catch(() => cached);
          return cached || network;
        })
      )
    );
    return;
  }

  // Page navigations: network first (so game updates arrive), cache fallback offline.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then(res => {
          const copy = res.clone();
          caches.open(CACHE).then(cache => cache.put('./index.html', copy));
          return res;
        })
        .catch(() => caches.match('./index.html', { ignoreSearch: true }))
    );
    return;
  }

  // Same-origin static assets (shell, icons, QR tools): stale-while-revalidate.
  event.respondWith(
    caches.match(request, { ignoreSearch: true }).then(cached => {
      const network = fetch(request).then(res => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then(cache => cache.put(request, copy));
        }
        return res;
      }).catch(() => cached);
      return cached || network;
    })
  );
});
