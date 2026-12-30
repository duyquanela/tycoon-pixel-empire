/* sw.js — iOS Safari + Cloudflare Pages safe Service Worker (v2, zero redirect responses) */
const CACHE_NAME = 'tycoon-pixel-empire-v2';
const STATIC_ASSETS = [
  './css/style.css',
  './assets/boss-32bit.png',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './manifest.json',
  './manifest-ban1.json',
  './js/core/format.js',
  './js/core/state.js',
  './js/core/storage.js',
  './js/data/properties.js',
  './js/data/managers.js',
  './js/data/upgrades.js',
  './js/engine/economy.js',
  './js/engine/loop.js',
  './js/render/globeRenderer.js',
  './js/render/pixelIcons.js',
  './js/ui/app.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(STATIC_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  // Never intercept page navigations with redirected responses (fixes iOS Safari + Cloudflare Pages Pretty URLs)
  if (req.mode === 'navigate') {
    return;
  }

  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached && !cached.redirected) return cached;
      return fetch(req).then((res) => {
        if (res && res.status === 200 && res.type === 'basic' && !res.redirected) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
        }
        return res;
      }).catch(() => cached);
    })
  );
});
