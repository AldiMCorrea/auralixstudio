// La tienda abre con mala señal: lo último que se vio queda guardado. La base y el panel nunca pasan por acá.
const C = 'apero-20', BASE = ['./', 'index.html', 'ayuda.html', 'icono.svg'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(BASE))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('apero-') && x !== C).map(x => caches.delete(x)))).then(() => clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || /panel|vendor/.test(u.pathname)) return;
  const fuente = /^fonts\./.test(u.hostname); if (u.origin !== location.origin && !fuente) return;
  const red = fijo => fetch(...(fijo ? [r] : [r.url, { cache: 'no-cache' }])).then(x => { if (x.ok) { const y = x.clone(); e.waitUntil(caches.open(C).then(c => c.put(r, y))); } return x; });
  if (fuente || /\/(dibujos|fotos)\//.test(u.pathname)) e.respondWith(caches.match(r).then(x => { const n = red(true); if (x) { e.waitUntil(n.catch(() => {})); return x; } return n; }));
  else e.respondWith(red().catch(() => caches.match(r, { ignoreSearch: r.mode === 'navigate' }).then(x => x || (r.mode === 'navigate' ? caches.match('./') : Response.error()))));
});
