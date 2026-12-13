// Offline cache for the installed app. Network first (revalidated, so a new version shows up on the next open),
// falling back to the cached copy when offline.
const CACHE = 'rally-pixel-v16';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'js/vendor/three.min.js', 'js/core.js', 'js/pixel.js', 'js/audio.js', 'js/world.js', 'js/match.js', 'js/game.js', 'assets/pack/balls.png', 'assets/pack/fx.png', 'assets/pack/moments.png', 'assets/pack/buttons.png', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const same = new URL(req.url).origin === location.origin;
  if (!same) { e.respondWith(caches.match(req).then(hit => hit || fetch(req))); return; }
  e.respondWith(fetch(req.url, { cache: 'no-cache' }).then(r => {
    if (r.ok) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(req, cp)); }
    return r;
  }).catch(() => caches.match(req, { ignoreSearch: true }).then(hit => hit || caches.match('./'))));
});
