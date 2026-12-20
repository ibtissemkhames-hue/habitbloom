/* HabitBloom service worker: keeps the app working offline. Bump VERSION after changing any file. */
const VERSION = 'hb-v23';
const SHELL = [
  'img/sprig.svg',
  './',
  './app.css',
  './app.js',
  './quran.js',
  './img/p/quran.webp',
  './i18n.js',
  './icons.js',
  './img/apple-touch-icon.png',
  './img/books.webp',
  './img/cupcake.webp',
  './img/flower-l.webp',
  './img/flowers-c1.webp',
  './img/flowers-c2.webp',
  './img/ic/mat.webp',
  './img/ic/rope.webp',
  './img/ic/salad.webp',
  './img/ic/soup.webp',
  './img/ic/pot.webp',
  './img/ic/chef.webp',
  './img/ic/cap.webp',
  './img/ic/laptop.webp',
  './img/p/calendar.webp',
  './img/p/cook.webp',
  './img/p/hero.webp',
  './img/p/new.webp',
  './img/p/other.webp',
  './img/p/plan.webp',
  './img/p/shop.webp',
  './img/p/sport.webp',
  './img/p/study.webp',
  './img/ic/apple.webp',
  './img/ic/beads.webp',
  './img/ic/bed.webp',
  './img/ic/bike.webp',
  './img/ic/book.webp',
  './img/ic/brain.webp',
  './img/ic/charity.webp',
  './img/ic/coffee.webp',
  './img/ic/drops.webp',
  './img/ic/dumbbell.webp',
  './img/ic/feather.webp',
  './img/ic/heart.webp',
  './img/ic/leaf.webp',
  './img/ic/lotus.webp',
  './img/ic/moon.webp',
  './img/ic/mosque.webp',
  './img/ic/music.webp',
  './img/ic/pen.webp',
  './img/ic/phone.webp',
  './img/ic/pray.webp',
  './img/ic/quran.webp',
  './img/ic/shoe.webp',
  './img/ic/sprout.webp',
  './img/ic/star.webp',
  './img/ic/sun.webp',
  './img/ic/talk.webp',
  './img/ic/target.webp',
  './img/ic/water.webp',
  './img/icon-192.png',
  './img/icon-512.png',
  './img/icon-maskable-512.png',
  './img/leaves.webp',
  './img/logo.webp',
  './img/mug.webp',
  './img/openbook.webp',
  './img/trophy.webp',
  './img/vase.webp',
  './img/woman.webp',
  './index.html',
  './logic.js',
  './tasks.js',
  './manifest.webmanifest',
  './store.js',
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION && k !== 'hb-fonts').map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;
  if (u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.open('hb-fonts').then(async c => {
      const hit = await c.match(r);
      const net = fetch(r).then(res => { if (res.ok || res.type === 'opaque') c.put(r, res.clone()); return res; }).catch(() => hit);
      return hit || net;
    }));
    return;
  }
  if (u.origin !== location.origin) return;
  e.respondWith(caches.match(r, { ignoreSearch: true }).then(hit => hit || fetch(r).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(r, copy)); }
    return res;
  }).catch(() => r.mode === 'navigate' ? caches.match('./index.html') : Response.error())));
});
