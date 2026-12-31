const CACHE = 'minicrewrd-shell-v4';
const PREFIX = 'minicrewrd-shell-';
const SHELL = ['/', '/minicrew-hero.webp'];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(SHELL)));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith(PREFIX) && key !== CACHE).map(key => caches.delete(key)))));
});
self.addEventListener('fetch', event => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin || url.search || req.headers.has('authorization')) return;
  if (req.mode === 'navigate' && url.pathname === '/') {
    event.respondWith(fetch(req).catch(async () => (await caches.match('/', {cacheName: CACHE})) || Response.error()));
  } else if (url.pathname === '/minicrew-hero.webp') {
    event.respondWith(fetch(req).catch(async () => (await caches.match('/minicrew-hero.webp', {cacheName: CACHE})) || Response.error()));
  }
});
