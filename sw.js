// ══════════════════════════════════════
//  SW.JS — Service Worker (PWA offline support)
//  TODO: Kamil / server team to implement caching strategy
// ══════════════════════════════════════

const CACHE_NAME = 'juniper-v1';

const PRECACHE_URLS = [
  '/',
  '/index.html',
  '/css/styles.css',
  '/js/data.js',
  '/js/api.js',
  '/js/utils.js',
  '/js/water.js',
  '/js/workout.js',
  '/js/recipes.js',
  '/js/progress.js',
  '/js/stats.js',
  '/js/polaroids.js',
  '/js/mascot.js',
  '/js/app.js',
  '/manifest.json',
  '/assets/mascot/muntjac_deer_happy.svg',
  '/assets/mascot/muntjac_deer_neutral.svg',
  '/assets/mascot/muntjac_deer_excited.svg',
  '/assets/mascot/muntjac_deer_proud.svg',
  '/assets/mascot/muntjac_deer_sleepy.svg',
  '/assets/mascot/muntjac_deer_hungry.svg',
  '/assets/mascot/muntjac_deer_thirsty.svg',
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(PRECACHE_URLS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Cache-first strategy for app shell; network-first for API calls
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);

  // Network-first for API requests
  if(url.pathname.startsWith('/api/')) {
    event.respondWith(
      fetch(event.request).catch(() => caches.match(event.request))
    );
    return;
  }

  // Cache-first for everything else
  event.respondWith(
    caches.match(event.request).then(cached => {
      return cached || fetch(event.request).then(response => {
        const clone = response.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
        return response;
      });
    })
  );
});
