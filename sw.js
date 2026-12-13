// Offline cache for the installed app. Network first (revalidated, so a new version shows up on the next open),
// falling back to the cached copy when offline.
const CACHE = 'rally-pixel-v23';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'js/vendor/three.min.js', 'js/core.js', 'js/pixel.js', 'js/audio.js', 'js/world.js', 'js/match.js', 'js/game.js', 'assets/pack/balls.png', 'assets/pack/fx.png', 'assets/pack/moments.png', 'assets/pack/buttons.png', 'assets/hr/autumn.png', 'assets/hr/bench.png', 'assets/hr/bench2.png', 'assets/hr/bike.png', 'assets/hr/bin.png', 'assets/hr/btnA.png', 'assets/hr/btnB.png', 'assets/hr/btnDive.png', 'assets/hr/btnLob.png', 'assets/hr/btnPause.png', 'assets/hr/burstO.png', 'assets/hr/burstP.png', 'assets/hr/burstW.png', 'assets/hr/cherry.png', 'assets/hr/comet.png', 'assets/hr/dpad.png', 'assets/hr/fountain.png', 'assets/hr/gsm.png', 'assets/hr/lamp.png', 'assets/hr/lamp2.png', 'assets/hr/p0.png', 'assets/hr/p1.png', 'assets/hr/p10.png', 'assets/hr/p11.png', 'assets/hr/p12.png', 'assets/hr/p2.png', 'assets/hr/p3.png', 'assets/hr/p4.png', 'assets/hr/p5.png', 'assets/hr/p7.png', 'assets/hr/p8.png', 'assets/hr/p9.png', 'assets/hr/palm.png', 'assets/hr/pine.png', 'assets/hr/pine2.png', 'assets/hr/sc_beach.png', 'assets/hr/sc_city.png', 'assets/hr/sc_harbor.png', 'assets/hr/sc_park.png', 'assets/hr/sc_snow.png', 'assets/hr/sc_stadium.png', 'assets/hr/sc_temple.png', 'assets/hr/sc_town.png', 'assets/hr/champ_back.png', 'assets/hr/statue.png', 'assets/hr/tree.png', 'assets/hr/trophy.png', 'assets/hr/trophy2.png', 'assets/hr/umbrella.png', 'assets/chars/tuca.png', 'assets/chars/tuca_f.png', 'assets/chars/lia.png', 'assets/chars/lia_f.png', 'assets/chars/pipo.png', 'assets/chars/pipo_f.png', 'assets/chars/bia.png', 'assets/chars/bia_f.png', 'assets/chars/otavio.png', 'assets/chars/otavio_f.png', 'icons/icon-192.png', 'icons/icon-512.png'];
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
