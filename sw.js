/* Đại Việt Kỳ Hiệp Truyện — Service Worker PWA (v1.1.0)
 * Strategy:
 *  - Network-First for HTML / JS / CSS so GitHub Pages updates appear immediately when online.
 *  - Cache-First (stale-safe) for WebP images & MP3 audio so mobile play is instant & offline-ready.
 */
const CACHE_NAME = 'dvkh-cache-v1.1.0';
const CORE_SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './game-bundle.css?v=1.1.0',
  './layout-modes.css?v=1.1.0',
  './s26-zero-scroll.css?v=1.1.0',
  './src/main.js?v=1.1.0'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_SHELL).catch(() => {}))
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
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  const isStaticMedia = /\.(webp|png|jpg|jpeg|svg|mp3|ogg|woff2)$/i.test(url.pathname);
  if (isStaticMedia) {
    event.respondWith(
      caches.match(req).then((cached) => {
        if (cached) return cached;
        return fetch(req).then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, copy)).catch(() => {});
          }
          return res;
        });
      })
    );
    return;
  }

  // Network-First for HTML / JS / CSS / JSON
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req))
  );
});
