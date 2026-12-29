// Visitas anónimas de la tienda, para el panel. Sin base conectada (config.js) no cuenta nada.
// Guarda secciones, tapas miradas, de qué red llegó, celular o compu y provincia aproximada. No guarda IP, nombres ni mensajes.
// Links por red: ?r=ig ?r=tt ?r=fb ?r=wa. Para no contarte: ?nocontar=1 (y ?nocontar=0 para volver)
(() => {
  const ls = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { return null; } }, q = new URLSearchParams(location.search);
  if (q.has('nocontar')) ls('elece-nocontar', q.get('nocontar') === '0' ? null : '1');
  if (!SB || ls('elece-nocontar') || navigator.webdriver || /bot|crawl|spider|headless|lighthouse|preview/i.test(navigator.userAgent)) return;
  let vid = ls('elece-vid'); if (!vid) ls('elece-vid', vid = crypto.randomUUID?.() || Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 14));
  const red = h => /instagram/.test(h) ? 'instagram' : /tiktok/.test(h) ? 'tiktok' : /facebook|fb\./.test(h) ? 'facebook' : /whatsapp|wa\.me/.test(h) ? 'whatsapp' : /(^|\.)google\./.test(h) ? 'google' : /bing|yahoo|duckduck/.test(h) ? 'otros buscadores' : h;
  const origen = (() => { const r = (q.get('r') || q.get('utm_source') || '').toLowerCase(); if (r) return { ig: 'instagram', tt: 'tiktok', fb: 'facebook', wa: 'whatsapp' }[r] || r; let h = ''; try { h = new URL(document.referrer).hostname.replace(/^www\./, ''); } catch {} if (h && h !== location.hostname.replace(/^www\./, '')) return red(h); const ua = navigator.userAgent; return /Instagram/.test(ua) ? 'instagram' : /TikTok|musical_ly|Bytedance/i.test(ua) ? 'tiktok' : /FBAN|FBAV/.test(ua) ? 'facebook' : ''; })();
  const dispositivo = matchMedia('(max-width:820px),(pointer:coarse)').matches ? 'celular' : 'compu', PROV = { 'Buenos Aires F.D.': 'CABA', 'Ciudad Autonoma de Buenos Aires': 'CABA', 'Autonomous City of Buenos Aires': 'CABA', Cordoba: 'Córdoba', Tucuman: 'Tucumán', Neuquen: 'Neuquén', 'Rio Negro': 'Río Negro', 'Entre Rios': 'Entre Ríos' };
  let lugar = {}; const geo = Promise.race([fetch('https://get.geojs.io/v1/ip/geo.json').then(r => r.json()).then(d => { const ar = d.country_code === 'AR'; lugar = { pais: ar ? 'Argentina' : d.country || '', provincia: ar ? PROV[d.region] || d.region || '' : '' }; }), new Promise(r => setTimeout(r, 2500))]).catch(() => {});
  const mandar = (evento, detalle = '') => geo.then(() => fetch(`${SB}/rest/v1/rpc/registrar_visita`, { method: 'POST', keepalive: true, headers: { apikey: SBKEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ p: { visitante: vid, evento, detalle, origen, dispositivo, ...lugar } }) })).catch(() => {});
  mandar('visita'); document.addEventListener('elece', e => mandar(...e.detail));
  const p = document.createElement('p'); p.textContent = 'Contamos las visitas de forma anónima (secciones, zona aproximada y toques) con un número al azar guardado en tu navegador. La zona la da GeoJS a partir de tu IP, que no guardamos.'; document.querySelector('.pfin')?.append(p);
})();
