const CACHE = 'fa-v18';
const FILES = ['./', './index.html', './style.css', './core.js', './sims.js', './bilder.js', './abk.js', './sync.js', './app.js', './manifest.json', './fonts/atkinson-next.woff2', './icon-180.png', './icon-192.png', './icon-512.png', './icon-maskable.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('fa-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
// Nur eigene Dateien, alle aus derselben Fassung. Anfragen an GitHub gehen nie durch den Cache.
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(c => c.match(e.request.mode === 'navigate' ? './index.html' : e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
