/* DAIVIETGAME v2.25.0 — Clean Full-Screen 2D Top-Down RPG Service Worker
 * Dual-cache: SHELL_CACHE (Network-First) + MEDIA_CACHE (Cache-First for WebP/SVG)
 */
const SHELL_CACHE = 'daivietgame-rpg-shell-v2.25.0';
const MEDIA_CACHE = 'daivietgame-rpg-media-v9';
const ACTIVE = new Set([SHELL_CACHE, MEDIA_CACHE]);

const CORE_SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/game.css?v=2.21.0',
  './src/main.js?v=2.21.0',
  './src/engine/OverworldEngine.js',
  './src/engine/MapNavigation.js',
  './src/engine/SceneDirector.js',
  './src/engine/EpisodeMapDirector.js',
  './src/engine/BattleEngine.js',
  './src/engine/AudioEngine.js',
  './src/data/storyAdapter.js',
  './src/data/rpgSystems.js',
  './src/data/sideActivities.js',
  './src/data/PartyBanterData.js',
  './src/data/AmbientNpcData.js',
  './src/data/ChapterCutscenesData.js',
  './src/data/CompanionStoriesData.js',
  './src/data/BondCombosData.js',
  './src/data/SignatureWeaponsData.js',
  './src/data/SupremeArtsData.js',
  './src/data/StoryEndings.js',
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(SHELL_CACHE)
      .then((c) => c.addAll(CORE_SHELL).catch(() => {}))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => !ACTIVE.has(k)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (/\.(webp|png|jpg|jpeg|svg|woff2)$/i.test(url.pathname)) {
    e.respondWith(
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

  e.respondWith(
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
