/* sw.js — Offline-first PWA Service Worker for Đế Chế Đa Ngành 32-Bit */
const CACHE_NAME = 'tycoon-pixel-empire-v1';
const ASSETS = [
  './',
  './index.html',
  './ban-1-auto.html',
  './manifest.json',
  './css/style.css',
  './assets/boss-32bit.png',
  './assets/icon-192.png',
  './assets/icon-512.png',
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
      .then((cache) => cache.addAll(ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request).then((cached) => {
      const networkFetch = fetch(event.request)
        .then((res) => {
          if (res && res.status === 200 && res.type === 'basic') {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return res;
        })
        .catch(() => cached);
      return cached || networkFetch;
    })
  );
});
