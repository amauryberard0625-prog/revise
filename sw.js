// Cache hors ligne. Après une modification des fichiers, augmente VERSION
// pour que les appareils récupèrent la nouvelle version.
const VERSION = 'revise-v2';
const ASSETS = [
  './', 'index.html', 'manifest.webmanifest', 'css/app.css',
  'js/registry.js', 'js/engine.js', 'js/app.js',
  'vendor/sql-wasm.js', 'vendor/sql-wasm.wasm',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png',
  'subjects/bdd/index.js', 'subjects/bdd/db.js', 'subjects/bdd/ch-acquis.js',
  'subjects/bdd/ch-normalisation.js', 'subjects/bdd/ch-sql-base.js',
  'subjects/bdd/ch-sql-avance.js', 'subjects/bdd/ch-vues-csharp.js', 'subjects/bdd/ch-examen.js',
  'subjects/bdd/lecons-1.js', 'subjects/bdd/lecons-2.js', 'subjects/bdd/lecons-3.js', 'subjects/bdd/lecons-4.js',
  'subjects/bdd/cartes.js', 'js/player.js', 'fonts/nunito-latin.woff2'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Réponse immédiate depuis le cache, puis mise à jour en arrière-plan.
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(async cache => {
    const cached = await cache.match(req, { ignoreSearch: true });
    const network = fetch(req).then(res => {
      if (res && res.ok) cache.put(req, res.clone());
      return res;
    }).catch(() => cached);
    return cached || network;
  }));
});
