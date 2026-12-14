const CACHE = 'keyflow-app-v7';
const SHELL = ['./','./index.html','./style.css','./metrics.js','./app.js','./arcade-core.js','./desktop.js','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png','./icons/keyflow-logo.svg','./icons/keyflow-icon.svg','./icons/keyboard-mark.svg'];
self.addEventListener('install', event => event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', event => event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('keyflow-app-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin && url.href !== 'https://cdn.jsdelivr.net/npm/chart.js@4.4.7/dist/chart.umd.min.js') return;
  event.respondWith(caches.open(CACHE).then(async cache => {
    const cached = await cache.match(request); if (cached && request.mode !== "navigate") return cached;
    try { const response = await fetch(request); if (response.ok || response.type === 'opaque') await cache.put(request, response.clone()); return response; }
    catch (error) { if (request.mode === 'navigate') return cache.match('./index.html'); throw error; }
  }));
});
