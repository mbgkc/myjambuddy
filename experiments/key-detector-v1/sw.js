// Key Detector v1 — dedicated service worker, scoped to this folder only.
// Registered from experiments/key-detector-v1/, so it takes precedence over
// the app's root SW for this page (longest-matching-scope rule) and makes the
// prototype fully offline after one online visit.

var KD_CACHE = 'kd-v1';

var ASSETS = [
  './',
  './index.html',
  './sw.js'
];

self.addEventListener('install', function (event) {
  self.skipWaiting();
  event.waitUntil(
    caches.open(KD_CACHE).then(function (cache) { return cache.addAll(ASSETS); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys
          .filter(function (key) { return key.indexOf('kd-') === 0 && key !== KD_CACHE; })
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
