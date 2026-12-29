// Entrega los archivos cifrados de esta carpeta, ya abiertos, solo si este navegador tiene la clave
const B = '/smartwinery/', V = 'cde070a2bd', H = new Set(["4e1b9f91c7c83a50b42cabe8","e312d52904b23f7ca32773a0","ae4f073db48951d62f42692e","3fb748b4c4814884f97fae96","b49ff61d66b5424399da9b59","a8f4b32d48f70222760bcfbd","856984f8c0188c83afc72861","97229cb1a9c7983c93ee7b75","6780d43a946f1ce65aaa1edc","7b4bf92cd0c63498e0ac24ae","536602c51bc0e99f60a325ac","4ebb607fecd89bf217541922","86d28db2ac3744a614035c25","8adacc18046884afd4638709","5ce5dbeba32a1af8a72c94a6","435f55feb3499b386e842421","822be39b81d05dca1b1f21d1"]);
const T = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', svg: 'image/svg+xml', jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp', mp4: 'video/mp4', bin: 'application/octet-stream', json: 'application/json' };
const base = () => new Promise((ok, no) => { const r = indexedDB.open('auralix-candado', 1); r.onupgradeneeded = () => r.result.createObjectStore('k'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const clave = async () => { const d = await base(); try { return await new Promise((ok, no) => { const r = d.transaction('k').objectStore('k').get('clave'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }); } finally { d.close(); } };
const nombre = async p => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('pbP227ZbtRZqfRzsOTAC/g==' + B + p)))].slice(0, 12).map(x => x.toString(16).padStart(2, '0')).join('');
let ultimo = {};
async function abrir(p, n, k) {
  if (ultimo.n === n) return ultimo.d;
  const r = await fetch(B + 'c/' + n + '?v=' + V); if (!r.ok) throw Error('falta ' + n);
  const b = await r.arrayBuffer();
  const d = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12), additionalData: new TextEncoder().encode(B + p) }, k, b.slice(12));
  if (p.endsWith('.mp4')) ultimo = { n, d };
  return d;
}
async function dar(q) {
  let p = decodeURIComponent(new URL(q.url).pathname.slice(B.length)); if (!p || p.endsWith('/')) p += 'index.html';
  const n = await nombre(p); if (!H.has(n)) return fetch(q);
  try {
    const k = await clave(); if (!k) return fetch(q);
    const d = await abrir(p, n, k), h = { 'Content-Type': T[p.split('.').pop()] || 'application/octet-stream', 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-store' };
    const m = /^bytes=(\d*)-(\d*)$/.exec(q.headers.get('range') || '');
    if (m && (m[1] || m[2])) {
      const t = d.byteLength, a = m[1] ? +m[1] : Math.max(0, t - +m[2]), z = m[1] && m[2] ? Math.min(+m[2], t - 1) : t - 1;
      if (a >= t) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${t}` } });
      return new Response(d.slice(a, z + 1), { status: 206, headers: { ...h, 'Content-Range': `bytes ${a}-${z}/${t}`, 'Content-Length': String(z - a + 1) } });
    }
    return new Response(d, { headers: h });
  } catch { return fetch(q); }
}
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => { const u = new URL(e.request.url); if (e.request.method === 'GET' && u.origin === location.origin && u.pathname.startsWith(B) && !u.pathname.startsWith(B + 'c/')) e.respondWith(dar(e.request)); });
