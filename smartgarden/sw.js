// Entrega los archivos cifrados de esta carpeta, ya abiertos, solo si este navegador tiene la clave
const B = '/smartgarden/', V = '1984d4aadc', H = new Set(["b1eec3b442731595a06ee8ab","cbc9d394e0374a99ce91310f","2cffe6b54cf7ca850499e141","95c2cf153be61e58fefa682d","8bc89e9daf8ba3eba8b0ba08","c67a4c3e8a87449ba7110184","52f4856f626548d2492dd24f","71f1baec95d65bf10bb1c31b","fa540e15833ee6836150ae76","a80ac89ccacaaafb97daf53d","36b1932c7c0800570dd61a04","04cf1f7c3b448da0037180f8","cbe76d25ed3563f8aac8b20a","728d3573b6bde412a92a371f","52dbec7b7afc64a62c5fcf69","d77ec47b362c74d8466890f2","8bf41a8407cd18980b3a70ac","d51d9227d252a23fae9e1cf5","fab8097fb521420875830520","0d8809a09d97ab9898cc0a01","d68c81e4c5ba60608a6a057e","f88b1456e44424e810081ef5","57d05a237c855cea63b64284","9abd28408a05cb20f5a1bfc5","8a541721555e383c37cb107f","3a8b44cce315328228a3551d","4ae3ed9a7329cb212ef43d6f","002a957663fb7cf312f1d66f","7c6b9b1028899400c954d97b","5c43411f27acbf50a9c21cb7","7224f5eadc82902eb1145bc6","90815166c27d98966378da7c","17b09a0234ee29567a5a61d3","eb4b81f0947d5900f1fe739d","f6c2f3526a6afcf321d15771","879d2e77199ef74636d10ce0","292748d7480f3900abd1d334","241c462135e12c027f374c9b","400e03a7205916d1b5ce61bf","31a7e2ad00d8ec2eb3e97fd7","a2a6431209736e1d232e7dd0","e8e45e8584765dfae168ea19","f30715c4c7b9e97d10224a4f","6a5b4c84f973738951cef913","ae3d9e36de3429e4ab3a8eb4","57954d88b744062ba3cadf5d","81a922c29cea6ccd6001a150","faf750886ca40e9668d8a8db","a1eb8d9c1999c79fc9a89173","cbc5a677f902e1c72d2eed42","8b203774639062d1ef0f3344","71f0620de0512e5516aeab4d","a187cca008d358ffacd7800e","1119b03a9aeeede7d5b83179","f7b850cc719e3631ca986a90","627d797fb72331b0f9813ba4","5e00af54c1384a9d196773df","8e05dd604ffb17c9d447420b","505c1648c84d5ac0049875af","54f259dcb8fa02f073a95022","8e6b522aabb513c576705442"]);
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
