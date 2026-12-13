const VERSION = 'geometrie-sacree-v0.1.2';
const CORE = ['./', 'index.html', 'css/app.css', 'manifest.webmanifest', 'js/main.js', 'js/audio.js', 'js/ui.js', 'js/math.js', 'js/stage3d.js', 'js/liens.js', 'liens.json', 'liens.css',
  'js/modules/rodin.js', 'js/modules/tore.js', 'js/modules/solides.js', 'js/modules/pentacles.js', 'js/modules/lettres.js', 'js/modules/tunnel.js', 'js/modules/meditation.js', 'js/modules/conclusion.js',
  'vendor/three.module.min.js', 'fonts/fraunces-latin-wght-normal.woff2', 'fonts/fraunces-latin-wght-italic.woff2', 'fonts/inter-latin-wght-normal.woff2', 'icons/icon-192.png', 'icons/icon-512.png',
  'files/merkaba-40mm.stl', 'files/plaque-graine-de-vie-70mm.stl',
  'icons/icon.svg', 'vendor/LICENSE'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(VERSION).then((c) => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('geometrie-sacree-v') && k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || fetch(e.request).then((res) => { if (res.ok) { const cp = res.clone(); caches.open(VERSION).then((c) => c.put(e.request, cp)); } return res; })));
});
