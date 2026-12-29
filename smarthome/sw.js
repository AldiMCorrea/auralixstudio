// Entrega los archivos cifrados de esta carpeta, ya abiertos, solo si este navegador tiene la clave
const B = '/smarthome/', V = '4423f92b95', H = new Set(["5fd1341325d5cbe2bad3a21d","1aaa1935f130eacccb6e5bb6","0d93606736af4126b1f6b447","31581854708d6d7a5d91eab4","d65b0609982ec85a55c40a72","029b500e3497fab40d2e1f85","5cf66a1caa48b56565e5d6fc","a65fda75adb4f65ebc1728cb","58531cac30debe43904ffa1c","b80d9abeeefd25518ba815c9","4666e837cab15d0b4ed665ac","7566c18d2eb35c6dafc115ef","6411df556bda02fdf86ed588","09173a298ccba0ee3997ec33","b11b74b6f7a6e73d1598c27f","5e9d134fc6a724668212a67a","2cfdfeb782ce54fb0aec5b44","4c63ad7fc22e81463461198b","edca3d3572840a0727c19519","50a421a16a537ef4dc0cb704","dd224070e2a014e3a52c8fd6","673ddc00cd8c920bb0454ae3","f6b00077eebceb050d980b68"]);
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
