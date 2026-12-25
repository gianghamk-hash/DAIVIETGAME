const CACHE_NAME = 'daivietgame-v0.6.0';
const CORE = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/game.css?v=0.6.0',
  './src/main.js?v=0.6.0',
  './src/data/ch1Data.js',
  './src/engine/AudioEngine.js',
  './src/engine/SceneDirector.js',
  './src/engine/OverworldEngine.js',
  './src/engine/FighterMotion.js',
  './src/engine/SkillEffects.js',
  './src/engine/BattleEngine.js',
  './assets/images/maps/map_ch1_filmset.webp',
  './assets/images/maps/map_ch1_forge.webp',
  './assets/images/arenas/arena_ch01.webp',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then((c) => c.addAll(CORE).catch(() => {})).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== self.location.origin) return;
  if (/\.(webp|png|jpg|jpeg)$/i.test(url.pathname)) {
    e.respondWith(
      caches.match(e.request).then((hit) => hit || fetch(e.request).then((res) => {
        if (res && res.ok) caches.open(CACHE_NAME).then((c) => c.put(e.request, res.clone())).catch(() => {});
        return res;
      }))
    );
    return;
  }
  e.respondWith(
    fetch(e.request).then((res) => {
      if (res && res.ok) caches.open(CACHE_NAME).then((c) => c.put(e.request, res.clone())).catch(() => {});
      return res;
    }).catch(() => caches.match(e.request))
  );
});
