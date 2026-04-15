var CACHE_NAME = 'myjambuddy-v2';
var ASSETS = [
  '/myjambuddy/',
  '/myjambuddy/index.html',
  '/myjambuddy/style.css',
  '/myjambuddy/app.js',
  '/myjambuddy/manifest.json',
  '/myjambuddy/icons/icon-192.png',
  '/myjambuddy/icons/icon-512.png',
];

// Install: cache all assets
self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(ASSETS);
    })
  );
  self.skipWaiting();
});

// Activate: clean old caches
self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (names) {
      return Promise.all(
        names.filter(function (name) {
          return name !== CACHE_NAME;
        }).map(function (name) {
          return caches.delete(name);
        })
      );
    })
  );
  self.clients.claim();
});

// Fetch: cache-first, fallback to network
self.addEventListener('fetch', function (event) {
  event.respondWith(
    caches.match(event.request).then(function (cached) {
      if (cached) {
        // Return cache, but also update in background
        var fetchPromise = fetch(event.request).then(function (response) {
          if (response && response.status === 200 && response.type === 'basic') {
            var clone = response.clone();
            caches.open(CACHE_NAME).then(function (cache) {
              cache.put(event.request, clone);
            });
          }
          return response;
        }).catch(function () {});
        return cached;
      }
      return fetch(event.request);
    })
  );
});
