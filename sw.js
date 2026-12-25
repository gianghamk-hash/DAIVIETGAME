/* Đại Việt Kỳ Hiệp Truyện — DAIVIETGAME Service Worker PWA (v2.0.1)
 * Strategy:
 *  - SHELL_CACHE (Network-First): HTML / JS / CSS so GitHub Pages updates apply immediately when online.
 *  - MEDIA_CACHE (Cache-First, persistent across shell patches): WebP maps, 28 chibis, portraits, SVG & fonts.
 */
const SHELL_CACHE = 'daivietgame-shell-v2.0.1';
const MEDIA_CACHE = 'daivietgame-media-v2';
const ACTIVE_CACHES = new Set([SHELL_CACHE, MEDIA_CACHE]);

const CORE_SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './game-bundle.css?v=2.0.1',
  './layout-modes.css?v=2.0.1',
  './s26-zero-scroll.css?v=2.0.1',
  './overworld-rpg.css?v=2.0.1',
  './src/main.js?v=2.0.1',
  './src/overworld/OverworldBridge.js',
  './src/overworld/OverworldEngine.js',
  './src/overworld/SceneDirector.js',
  './src/overworld/EpisodeMapDirector.js',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE)
      .then((cache) => cache.addAll(CORE_SHELL).catch(() => {}))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => !ACTIVE_CACHES.has(k)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  const isStaticMedia = /\.(webp|png|jpg|jpeg|svg|woff2)$/i.test(url.pathname);
  if (isStaticMedia) {
    event.respondWith(
      caches.open(MEDIA_CACHE).then((cache) =>
        cache.match(req).then((cached) => {
          if (cached) return cached;
          return fetch(req).then((res) => {
            if (res && res.ok) cache.put(req, res.clone()).catch(() => {});
            return res;
          });
        })
      )
    );
    return;
  }

  // Network-First for HTML / JS / CSS / JSON
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(SHELL_CACHE).then((c) => c.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req))
  );
});
