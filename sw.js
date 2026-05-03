// Service worker — versioned cache + skipWaiting + clients.claim.
// Bump APP_VERSION on every release so the cache name changes and old
// caches get evicted on activate.
//
// NOTE on paths: we currently deploy at github.io/myjambuddy/, so all
// asset paths use the /myjambuddy/ prefix. When we flip to the apex
// domain (myjambuddy.com), drop the prefix and bump APP_VERSION.

var APP_VERSION = '2.2';
var CACHE_NAME = 'myjambuddy-v' + APP_VERSION;

var ASSETS = [
  '/myjambuddy/',
  '/myjambuddy/index.html',
  '/myjambuddy/style.css',
  '/myjambuddy/app.js',
  '/myjambuddy/manifest.json',
  '/myjambuddy/icons/icon-192.png',
  '/myjambuddy/icons/icon-512.png',
];

self.addEventListener('install', function (event) {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(ASSETS);
    })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys
          .filter(function (key) { return key !== CACHE_NAME; })
          .map(function (key) { return caches.delete(key); })
      );
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (event) {
  event.respondWith(
    caches.match(event.request).then(function (response) {
      return response || fetch(event.request);
    })
  );
});
