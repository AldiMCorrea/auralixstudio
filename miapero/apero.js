// La funda se dibuja pelo por pelo. Sin librerías.
const $ = s => document.querySelector(s), cv = $('#funda'), cx = cv.getContext('2d'), W = 1400, H = 960;
let semilla = 7, pelaje = 'cebra';
const azar = () => { semilla = (semilla * 1664525 + 1013904223) >>> 0; return semilla / 4294967296; };
const g = (x, y) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const ruido = (x, y) => { const a = Math.floor(x), b = Math.floor(y), s = t => t * t * (3 - 2 * t), u = s(x - a), v = s(y - b); return (g(a, b) * (1 - u) + g(a + 1, b) * u) * (1 - v) + (g(a, b + 1) * (1 - u) + g(a + 1, b + 1) * u) * v; };
const fbm = (x, y) => ruido(x, y) * .6 + ruido(x * 2.1, y * 2.1) * .28 + ruido(x * 4.3, y * 4.3) * .12;
const mez = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const PEL = {
  cebra: (x, y, tapa) => { if (tapa) return mez([139, 108, 80], [181, 150, 119], fbm(x / 170, y / 170)); const q = Math.sin((x + (y - 480) * .34 + fbm(x / 210, y / 260) * 330) / 37 + 2); return q > -.12 ? [25, 20, 17] : [178, 148, 118]; },
  rosillo: (x, y) => azar() < .3 + fbm(x / 230, y / 230) * .42 ? [213, 190, 176] : mez([116, 52, 36], [146, 74, 53], fbm(x / 120, y / 120)),
  overo: (x, y) => fbm(x / 250 + 3.4, y / 250 + 8) > .5 ? [48, 30, 21] : [232, 225, 212],
  colorado: (x, y) => mez([88, 37, 17], [156, 82, 46], fbm(x / 210, y / 190))
};
// contornos irregulares, como corta un cuero
const borde = (p, amp, k) => { const o = []; p.forEach((a, i) => { const b = p[(i + 1) % p.length], n = Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 9)); for (let j = 0; j < n; j++) { const t = j / n, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t; o.push([x + (ruido(x / 26 + k, y / 26) - .5) * amp, y + (ruido(x / 26, y / 26 + k) - .5) * amp]); } }); const r = new Path2D(); o.forEach((q, i) => i ? r.lineTo(...q) : r.moveTo(...q)); r.closePath(); return r; };
const CUERPO = borde([[86, 118], [1312, 100], [1336, 868], [70, 884]], 9, 3);
const TAPA = borde([[62, 84], [1330, 62], [1290, 230], [1215, 372], [1080, 470], [960, 575], [840, 622], [690, 596], [560, 590], [430, 488], [290, 400], [160, 352], [110, 250]], 20, 11);
const TACHAS = []; for (let i = 0; i < 9; i++) TACHAS.push([104 - i * 1.4, 390 + i * 58]); for (let i = 0; i < 12; i++) TACHAS.push([1302 + i * 1.6, 192 + i * 60]);
const dentro = (f, x, y) => cx.isPointInPath(f, x, y);
function pelo(x, y, tapa, ang, luz) {
  const c = PEL[pelaje](x, y, tapa), k = luz * (.78 + azar() * .44), l = 9 + azar() * 13, a = ang ?? 1.45 + (fbm(x / 240 + 20, y / 240) - .5) * 2.4 + (azar() - .5) * .35;
  cx.strokeStyle = `rgb(${c.map(v => Math.min(255, v * k) | 0)})`; cx.lineWidth = .8 + azar() * 1.1; cx.beginPath(); cx.moveTo(x, y); const m = (azar() - .5) * 4; cx.quadraticCurveTo(x + Math.cos(a) * l * .5 + m, y + Math.sin(a) * l * .5, x + Math.cos(a) * l, y + Math.sin(a) * l); cx.stroke();
}
function pieza(f, tapa, n, y1) {
  cx.save(); cx.clip(f);
  for (let x = 40; x < W - 30; x += 5) for (let y = 40; y < y1; y += 5) { cx.fillStyle = `rgb(${PEL[pelaje](x, y, tapa).map(v => v * .72 | 0)})`; cx.fillRect(x, y, 5, 5); }
  for (let i = 0; i < n; i++) pelo(50 + azar() * 1300, 45 + azar() * (y1 - 45), tapa, null, 1);
  const s = cx.createLinearGradient(0, 40, 0, y1); s.addColorStop(0, '#fff2'); s.addColorStop(.5, '#0000'); s.addColorStop(1, '#0004'); cx.fillStyle = s; cx.fillRect(0, 0, W, H); cx.restore();
}
function detalles() {
  cx.save(); cx.lineCap = 'round'; cx.strokeStyle = '#2a1710cc'; cx.lineWidth = 5; cx.beginPath(); cx.moveTo(742, 205); cx.quadraticCurveTo(738, 285, 776, 348); cx.stroke(); cx.strokeStyle = '#ffffff38'; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(748, 207); cx.quadraticCurveTo(745, 284, 782, 344); cx.stroke();
  cx.strokeStyle = '#1a0f0abb'; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(565, 150); cx.quadraticCurveTo(552, 172, 556, 198); cx.stroke(); cx.restore();
  for (const [x, y] of TACHAS) { if (dentro(TAPA, x, y)) continue; cx.save(); cx.shadowColor = '#000b'; cx.shadowBlur = 7; cx.shadowOffsetY = 4; const r = cx.createRadialGradient(x - 4, y - 5, 1, x, y, 13); r.addColorStop(0, '#f3e3b4'); r.addColorStop(.4, '#a98a52'); r.addColorStop(1, '#4b3820'); cx.fillStyle = r; cx.beginPath(); cx.arc(x, y, 12, 0, 7); cx.fill(); cx.restore(); }
}
function dibujar() {
  semilla = 7; cx.clearRect(0, 0, W, H); pieza(CUERPO, false, 52000, 890);
  cx.save(); cx.shadowColor = '#000c'; cx.shadowBlur = 30; cx.shadowOffsetY = 16; cx.fillStyle = '#3a2417'; cx.fill(TAPA); cx.restore();
  pieza(TAPA, true, 38000, 630); cx.strokeStyle = '#d9b99299'; cx.lineWidth = 3; cx.stroke(TAPA); cx.strokeStyle = '#1c110b88'; cx.lineWidth = 1.5; cx.stroke(TAPA); detalles();
}
let ant = null;
cv.addEventListener('pointermove', e => { // peinar el pelo
  const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) * W / r.width, y = (e.clientY - r.top) * H / r.height;
  if (ant) { const dx = x - ant[0], dy = y - ant[1]; if (Math.hypot(dx, dy) > 3) { const a = Math.atan2(dy, dx), luz = dy < 0 ? 1.28 : .84; for (const [f, t] of [[CUERPO, false], [TAPA, true]]) { cx.save(); cx.clip(f); for (let i = 0; i < 190; i++) { const q = azar() * 6.28, d = Math.sqrt(azar()) * 58, u = x + Math.cos(q) * d, v = y + Math.sin(q) * d; if (dentro(TAPA, u, v) === t) pelo(u, v, t, a + (azar() - .5) * .5, luz); } cx.restore(); } detalles(); } }
  ant = [x, y];
});
cv.addEventListener('pointerleave', () => ant = null);
// catálogo y pedido
const T = CATALOGO.flatMap(c => c.l.map(p => ({ ...p, c: c.id }))), FUNDA = CATALOGO.flatMap(c => c.l).findIndex(p => p.id === 'funda-para-notebook-de-13' && !p.ago), norm = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), plata = n => '$\u00a0' + n.toLocaleString('es-AR');
T.forEach((p, i) => p.i = i);
const POR = Object.fromEntries(T.map(p => [p.id, p])), REF = Object.fromEntries(Object.entries(FOTOS).map(([n, f]) => [slug(n), f])), ref = p => !p.foto && REF[p.id], INI = POR['grabado-de-iniciales']?.p || 0;
const defpel = p => /P\d/.test(p.g) ? Object.keys(PEL)[p.g.match(/P(\d)/)[1] - 1] : '';
const PELS = Object.keys(PEL), dibujo = (p, pel) => { const v = pel && pel !== defpel(p) || p.nuevo && pel ? '-' + pel : ''; return `dibujos/${p.nuevo ? 'generico' : p.id}${v}.webp`; };
const dib = (p, pel) => (p.foto || ref(p)) && (!pel || p.nuevo || pel === defpel(p)) ? `<img class="dib" src="${p.foto || `fotos/${ref(p)[0]}`}" width="800" height="600" alt="" loading="lazy" decoding="async">` : `<img class="dib pieza" src="${dibujo(p, pel || (p.nuevo ? defpel(p) : ''))}" width="640" height="480" alt="" loading="lazy" decoding="async">`;
const guarda = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }, lee = k => { try { return JSON.parse(localStorage.getItem(k)) || []; } catch { return []; } };
const fav = new Set(lee('apero-fav2').map(x => POR[x]?.i).filter(x => x >= 0)), COR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20C4 14 3 10 3 8a4.600 4.600 0 0 1 9-1.500a4.600 4.600 0 0 1 9 1.500c0 2-1 6-9 12z"/></svg>';
const mayu = t => t[0].toUpperCase() + t.slice(1);
const card = p => `<li class="card" data-i="${p.i}"><button type="button" class="cor" data-fav="${p.i}" aria-pressed="${fav.has(p.i)}" aria-label="Guardar ${p.n.replace(/"/g, '&quot;')} en favoritos">${COR}</button><button type="button" class="abre" data-ver="${p.i}"><span class="im">${dib(p)}${p.st && !p.ago ? '<span class="stock">En stock</span>' : ''}<span class="verd">Ver detalle</span></span>${ref(p) ? '<i class="fr">Foto de referencia</i>' : ''}<h4>${p.n}</h4></button>${defpel(p) ? `<div class="mus" role="group" aria-label="Pelaje">${PELS.map(k => `<button type="button" data-mu="${k}" aria-pressed="${k === defpel(p)}" aria-label="${mayu(k)}" title="${mayu(k)}"><i class="pl ${k}"></i></button>`).join('')}</div>` : ''}<p>${p.d}</p><div class="pie"><strong>${plata(p.p)}</strong>${p.ago ? '<span class="ago">Agotado</span>' : `<button type="button" class="b" data-sumar="${p.i}" aria-label="Agregar ${p.n.replace(/"/g, '&quot;')}">Agregar</button>`}</div></li>`;
$('#portada').innerHTML = CATALOGO.map(c => `<a href="#${c.id}" data-f="${c.id}">${dib(c.l.find(p => p.rec) || c.l[0])}<strong>${c.n}</strong><span>${c.l.length} opciones</span></a>`).join('');
$('#rubros').innerHTML = [{ n: 'Todo', id: '' }, ...CATALOGO].map(c => `<button type="button" aria-pressed="${!c.id}" data-f="${c.id}">${c.n}</button>`).join('');
$('#lista').innerHTML = CATALOGO.map(c => { const l = T.filter(p => p.c === c.id).sort((a, b) => b.rec - a.rec); return `<section class="rub" id="${c.id}" aria-label="${c.n}"><div><h3>${c.n}</h3><button type="button" class="vt" data-f="${c.id}">Ver los ${l.length}</button></div><ul>${l.map(card).join('')}</ul></section>`; }).join('');
const mini = x => `<li><button type="button" data-ver="${x.i}">${dib(x)}<b>${x.n}</b><span>${plata(x.p)}</span></button></li>`;
let vistos = lee('apero-vistos'); const pintarVistos = () => { const l = vistos.map(x => POR[x]).filter(Boolean).slice(0, 8); $('#vistos').hidden = l.length < 2; $('#vlista').innerHTML = l.map(mini).join(''); };
let rubro = '', solofav = false;
const SIN = { laptop: ['notebook'], compu: ['notebook'], computadora: ['notebook'], facon: ['cuchillo'], cinturon: ['cinto'], correa: ['collar', 'paseo'], perro: ['mascota'], gato: ['mascota'], billeteras: ['billetera'], celu: ['celular'], telefono: ['celular'], lentes: ['anteojo'], zapatos: ['bota', 'alpargata', 'mocasin'], zapatillas: ['alpargata'], calzado: ['bota', 'alpargata', 'mocasin'], gorro: ['boina', 'sombrero'], nene: ['chicos', 'infantil'], bebe: ['chicos', 'infantil'], nena: ['chicos', 'infantil'], cartera: ['bolso', 'bandolera'], botella: ['vino', 'termo'], alfombras: ['alfombra'], recado: ['montura', 'caballo'], apero: ['caballo'] };
function filtrar() {
  const q = norm($('#q').value.trim()), [mi, ma] = ($('#tope').value || '0-99999999').split('-').map(Number), or = +$('#orden').value, corto = !q && !rubro && !solofav && !$('#tope').value && !or; let hay = 0;
  const pal = q.split(/\s+/).filter(w => w.length > 2 || /\d/.test(w)).map(w => [w.length > 4 ? w.replace(/(es|s)$/, '') : w, ...(SIN[w] || [])]), tiene = t => pal.length ? pal.every(o => o.some(w => t.includes(w))) : t.includes(q);
  document.querySelectorAll('.rub').forEach(r => {
    const en = q && tiene(norm(r.getAttribute('aria-label'))), ul = r.querySelector('ul'), l = [...ul.children].sort((a, b) => { const x = T[a.dataset.i], y = T[b.dataset.i]; return or ? (x.p - y.p) * or : y.rec - x.rec || x.i - y.i; }); let n = 0;
    l.forEach((li, k) => { const p = T[li.dataset.i], ok = (!q || en || tiene(norm(p.n + ' ' + p.d + ' ' + r.getAttribute('aria-label')))) && (!rubro || r.id === rubro) && (!solofav || fav.has(p.i)) && p.p >= mi && p.p <= ma && (!corto || k < 4); li.hidden = !ok; n += ok ? 1 : 0; ul.append(li); });
    r.hidden = !n; r.querySelector('.vt').hidden = !corto || l.length <= 4; hay += n;
  });
  $('#nada').hidden = hay > 0; $('#nada').textContent = solofav && !fav.size ? 'Todavía no guardaste favoritos. Tocá el corazón de un producto.' : 'No encontramos eso. Probá con otra palabra, o pedilo a medida: '; if (!hay && !(solofav && !fav.size)) { const a = document.createElement('a'); a.href = `https://wa.me/${TEL.cordoba}?text=${encodeURIComponent('Hola, busco: ' + $('#q').value.trim())}`; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'consultar por WhatsApp'; $('#nada').append(a); }
  $('#cuantos').textContent = corto ? `${T.length} productos en ${CATALOGO.length} rubros` : hay === 1 ? '1 producto' : `${hay} productos`;
  document.querySelectorAll('#rubros button').forEach(b => b.setAttribute('aria-pressed', !q && !solofav && b.dataset.f === rubro)); $('#verfav').setAttribute('aria-pressed', solofav);
}
const subir = () => scrollTo({ top: $('.orden').getBoundingClientRect().top + scrollY - $('.riel').offsetHeight });
function ir(f) { rubro = f; solofav = false; $('#q').value = ''; $('#tope').value = ''; filtrar(); const b = [...document.querySelectorAll('#rubros button')].find(x => x.dataset.f === f), n = $('#rubros'); n.scrollLeft = b.offsetLeft - n.offsetLeft - 40; subir(); history.replaceState(null, '', f ? '#' + f : '#tienda'); }
// El botón atrás cierra lo que está abierto, como en una app
const capa = (d, h = '') => { const u = location.pathname + location.search + h; history.state?.capa ? history.replaceState({ capa: 1 }, '', u) : history.pushState({ capa: 1 }, '', u); if (!d.open) d.showModal(); d.scrollTop = 0; };
document.querySelectorAll('dialog').forEach(d => d.addEventListener('close', () => { if (d.id !== 'zoom' && history.state?.capa && !$('dialog[open]')) history.back(); }));
addEventListener('popstate', () => { const p = POR[location.hash.slice(3)]; if (!history.state?.capa) document.querySelectorAll('dialog[open]').forEach(d => d.close()); else if (!$('dialog[open]')) location.hash.startsWith('#p-') && p ? ficha(p.i) : history.back(); });
const suave = document.startViewTransition && !matchMedia('(prefers-reduced-motion:reduce)').matches;
function abrir(i, img, pel) { // la imagen de la tarjeta crece hasta la ficha
  if (!suave || !img || $('dialog[open]')) return ficha(i, pel);
  img.style.viewTransitionName = 'pieza'; const v = document.startViewTransition(() => { img.style.viewTransitionName = ''; ficha(i, pel); $('#fdib').style.viewTransitionName = 'pieza'; }); v.finished.finally(() => { $('#fdib').style.viewTransitionName = ''; });
}
// ficha de producto
let ver = null; const enlace = p => location.origin + location.pathname + '#p-' + p.id, avisar = t => { $('#aviso').textContent = t; ($('dialog[open]') || document.body).append($('#aviso')); $('#aviso').classList.add('va'); clearTimeout(avisar.t); avisar.t = setTimeout(() => $('#aviso').classList.remove('va'), 2200); };
const MAT = { P: ['Cuero vacuno con pelo', 'El pelo'], S: ['Suela natural', 'El grano del cuero'], O: ['Cuero oscuro', 'El cuero oscuro'], M: ['Bronce', 'El herraje'], A: ['Alpaca', 'El metal'], W: ['Madera', 'La veta'], V: ['Acero', 'El acero'], t: ['Hilo a la vista', 'La costura'], y: ['Tiento trenzado', 'El trenzado'], z: ['', 'La tira'], h: ['', 'De cerca'], F: ['', 'La tela'], G: ['', 'La tela'], R: ['', 'El tejido'], L: ['', 'De cerca'], N: ['', 'De cerca'], q: ['', 'El metal'] };
// Vistas de la ficha: pieza entera, foto de referencia y primeros planos de lo que tenga esa pieza
function vistas(p, pel) {
  const g = `dibujos/g/${dibujo(p, pel || (p.nuevo ? defpel(p) : '')).slice(8)}`, f = !p.nuevo && FOCOS[p.id] || {}, ya = [], foto = p.foto || (ref(p) && `fotos/${ref(p)[0]}`), v = [];
  if (foto) v.push({ s: foto, t: p.foto ? 'La pieza' : 'Foto de referencia', c: 'foto' });
  if (!p.foto) v.push({ s: g, t: 'La pieza' });
  if (!p.foto) for (const k of ['P', 't', 'y', 'M', 'A', 'S', 'O', 'W', 'R', 'F', 'G', 'h', 'z', 'q', 'V', 'L', 'N']) if (f[k] && v.length < (foto ? 5 : 4) && !ya.some(o => Math.hypot(o[0] - f[k][0], o[1] - f[k][1]) < 26) && ya.push(f[k])) v.push({ s: g, t: k === 'y' && (f.R || f.F) ? 'Los flecos' : k === 'V' && p.c === 'casa' ? 'De cerca' : MAT[k][1], x: 50 + (f[k][0] / 2 - 50) * .78, y: 50 + (f[k][1] / 1.5 - 50) * .8, z: 'tMhq'.includes(k) ? 3.6 : 2.7 });
  if (ver.ini) v.push({ ini: 1, t: 'Tus iniciales' });
  return v;
}
const verIni = () => { const t = inic() || 'ABC'; return `<span class="suela"><b data-t="${t}"${inic() ? '' : ' class="ej"'}>${t}</b></span>`; };
// primer plano: la imagen se agranda y se corre hasta dejar el punto en el centro
const plano = v => v.ini ? verIni() : v.z ? `<img src="${v.s}" alt="" style="width:${v.z * 100}%;left:${Math.min(0, Math.max(100 - v.z * 100, 50 - v.x * v.z))}%;top:${Math.min(0, Math.max(100 - v.z * 100, 50 - v.y * v.z))}%" class="cerca">` : `<img src="${v.s}" alt="" class="${v.c || 'entera'}">`;
function mirar(k, quieto) { ver.k = k; const g = $('#gal'); document.querySelectorAll('#minis button').forEach((b, n) => b.setAttribute('aria-pressed', n === k)); if (!quieto) g.scrollTo({ left: k * g.clientWidth, behavior: suave ? 'smooth' : 'auto' }); $('#fpie').textContent = ver.v[k].t; $('#fzoom').hidden = !!ver.v[k].ini; }
function galeria() {
  const p = T[ver.i], g = $('#gal'); ver.v = vistas(p, ver.pel); ver.k = Math.min(ver.k || 0, ver.v.length - 1);
  g.innerHTML = ver.v.map(v => `<div class="vis">${plano(v)}</div>`).join(''); $('#minis').innerHTML = ver.v.map((v, k) => `<button type="button" data-vista="${k}" aria-label="${v.t}"><span>${plano(v)}</span></button>`).join('');
  g.querySelectorAll('.entera,.cerca').forEach(m => m.onerror = () => { m.onerror = null; m.src = m.getAttribute('src').replace('/g/', '/'); }); mirar(ver.k, true); g.scrollLeft = ver.k * g.clientWidth;
}
function zoom() { const v = ver.v[ver.k], d = $('#zoom'); $('#zimg').src = v.s; $('#zimg').alt = T[ver.i].n; d.showModal(); const c = $('#zcaja'); c.scrollLeft = (c.scrollWidth * (v.x ?? 50) / 100) - c.clientWidth / 2; c.scrollTop = (c.scrollHeight * (v.y ?? 50) / 100) - c.clientHeight / 2; }
function ficha(i, pel0) {
  const p = T[i], c = CATALOGO.find(x => x.id === p.c), pel = defpel(p) && (pel0 || defpel(p)), serv = p.c === 'servicios', ini = INI && !p.sel && !['servicios', 'regalos'].includes(p.c) && (p.nuevo || ['S', 'O', 'P', 'z'].some(k => FOCOS[p.id]?.[k])); ver = { i, pel, n: 1, k: 0, ini };
  const F = p.nuevo ? {} : FOCOS[p.id] || {}, tela = F.R || F.F, mats = p.sel ? [] : Object.keys(MAT).filter(k => F[k] && MAT[k][0] && !(k === 'y' && tela) && !(k === 'V' && p.c === 'casa')).map(k => MAT[k][0]), her = T.filter(x => x.c === p.c), h = her.indexOf(p), ant = her[(h - 1 + her.length) % her.length], sig = her[(h + 1) % her.length];
  const rel = her.filter(x => x.i !== i).sort((a, b) => Math.abs(a.p - p.p) - Math.abs(b.p - p.p)).slice(0, 4);
  $('#fcont').innerHTML = `<div class="fic"><div class="gale"><div id="fdib"><div id="gal" tabindex="0" aria-label="Imágenes de ${p.n.replace(/"/g, '&quot;')}"></div><button type="button" id="fzoom">Ampliar</button></div><p id="fpie" class="nota"></p><div id="minis"></div></div>
<div class="fdat"><p class="miga">${c.n}</p><h2 id="fn">${p.n}</h2><p class="precio" id="fp"></p><p class="desc">${p.d}</p>${p.st && !p.ago ? '<p class="stock">En stock</p>' : ''}${pel ? `<fieldset><legend>Pelaje</legend><div class="pel">${PELS.map(k => `<label><input type="radio" name="fpel" value="${k}"${k === pel ? ' checked' : ''}><i class="pl ${k}"></i>${mayu(k)}</label>`).join('')}</div></fieldset>` : ''}${ini ? `<label class="ini">Iniciales a fuego, + ${plata(INI)}<input id="fini" maxlength="3" autocomplete="off" placeholder="Hasta 3 letras"></label>` : ''}
<div class="fila compra"><span class="can"><button type="button" data-fn="-1" aria-label="Quitar uno">−</button><span id="fc">1</span><button type="button" data-fn="1" aria-label="Sumar uno">+</button></span>${p.ago ? '<span class="ago">Agotado por ahora</span>' : '<button type="button" class="b" id="fsuma">Agregar al carrito</button>'}</div>
<div class="fila mini"><a href="https://wa.me/${TEL.cordoba}?text=${encodeURIComponent(`Hola, quiero consultar por: ${p.n}. ${enlace(p)}`)}" target="_blank" rel="noopener">Consultar por WhatsApp</a><button type="button" id="fcomp">Compartir</button></div>
<div class="det"><details open><summary>Cómo es</summary><ul>${mats.length ? `<li>${mayu(mats.join(', ').toLowerCase())}.</li>` : ''}<li>${p.sel ? 'Producto elegido por MI APERO, no lo hace el artesano.' : serv ? 'El trabajo lo hace el artesano.' : 'La hace el artesano, a mano.'}</li>${serv ? '' : `<li>${p.st ? 'En stock: ya está hecha y sale enseguida.' + (ini ? ' Con iniciales suma el tiempo del grabado.' : '') : p.sel ? 'Te confirmamos si hay cuando recibimos el pedido.' : 'Se hace a pedido. Te pasamos la fecha cuando confirmamos.'}</li>`}${pel ? '<li>El dibujo del pelo es único: la tuya no va a ser igual a la imagen.</li>' : ''}<li>${p.foto ? 'La foto es de la pieza.' : 'Las imágenes son ilustraciones hasta tener las fotos reales.'}</li>${ref(p) ? `<li>La foto es de referencia, no es la pieza que vas a recibir. <a href="${ref(p)[3]}" target="_blank" rel="noopener">Foto: ${ref(p)[1]}</a>, ${ref(p)[2]}, recortada.</li>` : ''}</ul></details>
${serv || p.sel ? '' : `<details><summary>Cómo se cuida</summary><ul>${F.P ? '<li>Cepillo suave en seco, siempre para el lado del pelo.</li>' : ''}<li>Lejos del agua, del sol fuerte y de la estufa.</li><li>Si se moja, secala a la sombra y sin calor.</li></ul></details>`}
<details><summary>Entrega y cambios</summary><ul>${serv ? '<li>Coordinamos por WhatsApp cómo traerlo a Duarte Quirós 609, Córdoba.</li>' : '<li>Retiro en Duarte Quirós 609, zona centro de Córdoba, o Uber Moto en la ciudad.</li><li>Andreani o encomienda a todo el país.</li><li>10 días para devolverla desde que la recibís.' + (ini ? ' Con iniciales grabadas no tiene cambio.' : '') + '</li>'}<li><a href="ayuda.html">Ver todo sobre envíos y cambios</a></li></ul></details></div></div></div>
<div class="pasa"><button type="button" class="enl" data-paso="${ant.i}">Anterior: ${ant.n}</button><button type="button" class="enl" data-paso="${sig.i}">Siguiente: ${sig.n}</button></div><h3 class="reltit">También en ${c.n}</h3><ul class="rel">${rel.map(mini).join('')}</ul>`;
  fprecio(); capa($('#ficha'), '#p-' + p.id); galeria(); $('#gal').onscroll = () => { const g = $('#gal'), k = Math.round(g.scrollLeft / g.clientWidth); clearTimeout(galeria.t); galeria.t = setTimeout(() => k !== ver.k && ver.v[k] && mirar(k, true), 90); };
  vistos = [p.id, ...vistos.filter(x => x !== p.id)].slice(0, 9); guarda('apero-vistos', vistos); pintarVistos();
}
const inic = () => ($('#fini')?.value || '').toUpperCase().replace(/[^A-ZÑ]/g, '');
const fprecio = () => { $('#fp').textContent = plata((T[ver.i].p + (inic() ? INI : 0)) * ver.n); $('#fc').textContent = ver.n; };
$('#ficha').addEventListener('input', e => { if (e.target.name === 'fpel') { ver.pel = e.target.value; if (ref(T[ver.i]) && !ver.k) ver.k = 1; galeria(); }
  if (e.target.id === 'fini') { const k = ver.v.length - 1; document.querySelectorAll('.suela').forEach(x => x.outerHTML = verIni()); if (inic()) mirar(k); } fprecio(); });
$('#zoom').onclick = () => $('#zoom').close(); // tocar otra vez cierra
// carrito: clave = producto|pelaje|iniciales
const ped = new Map(lee('apero-carro2').filter(([k, n]) => { const x = POR[k.split('|')[0]]; return x && !x.ago && n > 0; }));
const sumar = (i, pel, ini, n) => { const k = [T[i].id, pel, ini].join('|'); ped.set(k, (ped.get(k) || 0) + n); pintar(); avisar(`${T[i].n}: agregado al carrito`); };
let LIN = [], TOT = 0;
function pintar() {
  guarda('apero-carro2', [...ped]); const l = [...ped].map(([k, c]) => { const [i, pel, ini] = k.split('|'), p = POR[i], u = p.p + (ini ? INI : 0); return { k, c, p, pel, ini, u, ex: [pel && 'pelaje ' + pel, ini && 'iniciales ' + ini].filter(Boolean).join(', ') }; }), n = l.reduce((a, x) => a + x.c, 0), tot = l.reduce((a, x) => a + x.u * x.c, 0); LIN = l; TOT = tot;
  document.querySelectorAll('.cta').forEach(c => c.textContent = n); document.body.classList.toggle('lleva', n > 0); $('#vacio').hidden = n > 0; $('#cierre').hidden = !n; $('#total').textContent = `Total: ${plata(tot)}`;
  $('#items').innerHTML = l.map(x => `<li>${dib(x.p, x.pel)}<div><b>${x.p.n}</b>${x.ex ? `<small>${x.ex}</small>` : ''}<span class="can"><button type="button" data-c="${x.k}" data-d="-1" aria-label="Quitar uno">−</button><span>${x.c}</span><button type="button" data-c="${x.k}" data-d="1" aria-label="Sumar uno">+</button></span></div><strong>${plata(x.u * x.c)}</strong></li>`).join('');
  document.querySelectorAll('.card [data-sumar]').forEach(b => { const c = l.filter(x => x.p.i === +b.dataset.sumar).reduce((a, x) => a + x.c, 0); b.classList.toggle('si', !!c); b.textContent = c ? `Agregado, ${c}` : 'Agregar'; });
  $('#nfav').textContent = fav.size || '';
}
document.addEventListener('click', e => {
  const t = x => e.target.closest(x); let b;
  if (b = t('[data-f]')) { e.preventDefault(); return ir(b.dataset.f); }
  if (b = t('[data-mu]')) { const c = b.closest('.card'), p = T[c.dataset.i]; c.dataset.pel = b.dataset.mu; c.querySelectorAll('[data-mu]').forEach(x => x.setAttribute('aria-pressed', x === b)); c.querySelector('.im img').outerHTML = dib(p, b.dataset.mu); const f = c.querySelector('.fr'); if (f) f.hidden = b.dataset.mu !== defpel(p); return; }
  if (b = t('[data-vista]')) return mirar(+b.dataset.vista);
  if (b = t('[data-paso]')) return ficha(+b.dataset.paso);
  if (t('#fzoom')) return zoom();
  if (b = t('[data-ver]')) return abrir(+b.dataset.ver, b.querySelector('img'), b.closest('.card')?.dataset.pel);
  if (b = t('[data-fav]')) { const i = +b.dataset.fav; fav.has(i) ? fav.delete(i) : fav.add(i); b.setAttribute('aria-pressed', fav.has(i)); guarda('apero-fav2', [...fav].map(i => T[i].id)); $('#nfav').textContent = fav.size || ''; if (solofav) filtrar(); return; }
  if (b = t('[data-sumar]')) { const p = T[b.dataset.sumar]; return sumar(p.i, b.closest('.card')?.dataset.pel || defpel(p), '', 1); }
  if (b = t('[data-fn]')) { ver.n = Math.max(1, ver.n + +b.dataset.fn); return fprecio(); }
  if (t('#fsuma')) { sumar(ver.i, ver.pel, inic(), ver.n); $('#ficha').close(); return capa($('#carro')); }
  if (t('#fcomp')) { const p = T[ver.i], url = enlace(p); if (navigator.share) navigator.share({ title: p.n + ' | MI APERO', url }).catch(() => {}); else navigator.clipboard.writeText(url).then(() => avisar('Link copiado'), () => avisar('No se pudo copiar el link')); return; }
  if (t('[data-abre]')) return capa($('#carro'));
  if (t('[data-pedidos]')) return misPedidos();
  if (t('[data-favs]')) return $('#verfav').click();
  if (t('[data-busca]')) { solofav = false; filtrar(); subir(); return $('#q').focus({ preventScroll: true }); }
  if (b = t('[data-otra]')) { MIOS[b.dataset.otra].keys.forEach(([k, n]) => { const x = POR[k.split('|')[0]]; if (x && !x.ago) ped.set(k, (ped.get(k) || 0) + n); }); pintar(); $('#mios').close(); return capa($('#carro')); }
  if (b = t('[data-cierra]')) return b.closest('dialog').close();
  if (b = t('[data-c]')) { const k = b.dataset.c, d = b.dataset.d, n = ped.get(k) + +d; n > 0 ? ped.set(k, n) : ped.delete(k); pintar(); ([...document.querySelectorAll('[data-c]')].find(x => x.dataset.c === k && x.dataset.d === d) || $('#carro .cerrar')).focus(); return; }
  if (e.target.matches('dialog')) e.target.close();
});
$('#q').oninput = () => { rubro = ''; solofav = false; filtrar(); }; $('#tope').onchange = $('#orden').onchange = filtrar;
$('#verfav').onclick = () => { solofav = !solofav; rubro = ''; $('#q').value = ''; $('#tope').value = ''; filtrar(); if (solofav) subir(); };
if (FUNDA < 0) $('#sumafunda').hidden = true; else $('#inicio .precio').textContent = plata(T[FUNDA].p);
$('#sumafunda').onclick = () => { sumar(FUNDA, pelaje, '', 1); capa($('#carro')); };
document.querySelectorAll('[name=p]').forEach(i => i.onchange = () => { pelaje = i.value; dibujar(); });
// Pedido: se guarda en Supabase; en modo de prueba, solo en este navegador para verlo en el panel
const AZ = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', copiar = async () => { try { await navigator.clipboard.writeText($('#msj').value); $('#ok').textContent = 'Copiado. Pegalo en el chat.'; } catch { $('#msj').select(); $('#ok').textContent = 'No se pudo copiar solo. Ya está seleccionado: copialo a mano.'; } };
const ENT = { retiro: ['Coordinamos el día por WhatsApp.', '', 'Retiro en Duarte Quirós 609'], uber: ['El viaje lo pagás vos, según la distancia.', 'Dirección en Córdoba', 'Uber Moto a '], andreani: ['Te pasamos el costo del envío al confirmar.', 'Localidad y provincia', 'Andreani a '], encomienda: ['Te pasamos el costo del envío al confirmar.', 'Localidad y provincia', 'Encomienda a '] };
const entrega = () => { const [t, l] = ENT[$('#entrega').value]; $('#centrega').textContent = t; $('#clocal').hidden = !l; $('#tlocal').textContent = l; $('[name=localidad]').required = !!l; };
$('#entrega').onchange = entrega; entrega();
$('#envio').onsubmit = async e => {
  e.preventDefault(); const f = Object.fromEntries([...new FormData(e.target)].map(([k, v]) => [k, v.trim()])), wa = f.whatsapp.replace(/\D/g, ''), b = $('#manda');
  if (f.cliente.length < 2 || wa.length < 8 || wa.length > 15) { $('#mal').textContent = 'Revisá tu nombre y tu WhatsApp, con código de área.'; return; }
  const codigo = 'AP-' + Array.from(crypto.getRandomValues(new Uint8Array(6)), n => AZ[n % 32]).join('');
  const p = { codigo, cliente: f.cliente, whatsapp: wa, entrega: f.entrega, localidad: f.entrega === 'retiro' ? '' : f.localidad, nota: f.nota, items: LIN.map(x => ({ id: x.p.id, pelaje: x.pel, iniciales: x.ini, cantidad: x.c })) };
  b.disabled = true; $('#mal').textContent = ''; let ok = false, total = TOT;
  if (SB) { try { const r = await fetch(`${SB}/rest/v1/rpc/crear_pedido`, { method: 'POST', headers: { apikey: SBKEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ p }), signal: AbortSignal.timeout(12000) }); ok = r.ok; if (ok) total = (await r.json()).total; } catch {} }
  else guarda('apero-demo', [{ ...p, creado: new Date().toISOString(), total, items: LIN.map(x => ({ nombre: x.p.n, detalle: x.ex, precio: x.u, cantidad: x.c, artesano: !x.p.sel })) }, ...lee('apero-demo')].slice(0, 20));
  b.disabled = false;
  $('#msj').value = `Hola, soy ${p.cliente}. Pedido ${codigo} en MI APERO:\n${LIN.map(x => `- ${x.c} x ${x.p.n}${x.ex ? ', ' + x.ex : ''}: ${plata(x.u * x.c)}`).join('\n')}\nTotal: ${plata(total)}\n${ENT[p.entrega][2]}${p.localidad}${p.nota ? `\nNota: ${p.nota}` : ''}\n¿Me confirmás precio y tiempo de entrega?`;
  $('#cod').textContent = !SB || ok ? `Pedido ${codigo}` : 'Falta un paso'; $('#que').textContent = !SB ? 'Es una prueba: no le llegó a nadie. Podés verlo en el panel, desde este mismo navegador.' : ok ? 'Ya quedó registrado. Avisanos por WhatsApp y te confirmamos precio y tiempo.' : 'No pudimos guardar el pedido. Mandanos este mensaje por WhatsApp y lo tomamos igual.';
  $('#alpanel').hidden = !!SB; const sal = ['andreani', 'encomienda'].includes(p.entrega) && /\bsalta\b/.test(norm(p.localidad)), WA = { cordoba: 'Córdoba', salta: 'Salta' }, pon = (e, k, t) => { e.href = `https://wa.me/${TEL[k]}?text=${encodeURIComponent($('#msj').value)}`; e.textContent = t + WA[k]; };
  pon($('#porwa'), sal ? 'salta' : 'cordoba', 'Mandarlo al WhatsApp de '); $('#porwa').hidden = false; pon($('#porwa2'), sal ? 'cordoba' : 'salta', 'O al WhatsApp de ');
  $('#ok').textContent = ''; if (!SB || ok) { MIOS = [{ codigo, whatsapp: wa, creado: new Date().toISOString(), total, keys: [...ped], items: LIN.map(x => ({ nombre: x.p.n, detalle: x.ex, cantidad: x.c })) }, ...MIOS].slice(0, 15); guarda('apero-mios', MIOS); guarda('apero-yo', { cliente: p.cliente, whatsapp: f.whatsapp }); ped.clear(); pintar(); } $('#lleno').hidden = true; $('#hecho').hidden = false; $('#cod').focus();
};
$('#copia').onclick = copiar; const otra = () => { $('#lleno').hidden = false; $('#hecho').hidden = true; }; $('#carro').addEventListener('close', otra);
// Mis pedidos: los de este dispositivo, con el estado que carga el panel
let MIOS = lee('apero-mios'); const PASOS = ['nuevo', 'confirmado', 'en_taller', 'listo', 'entregado'], PN = ['Recibido', 'Confirmado', 'En el taller', 'Listo', 'Entregado'], seg = t => String(t ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), dia = s => new Date(s.length === 10 ? s + 'T12:00' : s).toLocaleDateString('es-AR', { day: 'numeric', month: 'long' });
const yo = lee('apero-yo'); for (const k of ['cliente', 'whatsapp']) if (yo[k]) $('#envio').elements[k].value = yo[k];
const buscarPedido = async (c, w) => { const r = await fetch(`${SB}/rest/v1/rpc/ver_pedido`, { method: 'POST', headers: { apikey: SBKEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_codigo: c, p_whatsapp: w }), signal: AbortSignal.timeout(9000) }); if (!r.ok) throw Error(); return r.json(); };
function pintarMios() {
  $('#olvida').hidden = !MIOS.length && !yo.cliente;
  $('#mlista').innerHTML = MIOS.length ? MIOS.map((m, i) => { const n = PASOS.indexOf(m.estado || 'nuevo'); return `<article class="mio"><h3>${seg(m.codigo)}</h3><p>${dia(m.creado)}, ${plata(m.total)}</p>${m.estado === 'cancelado' ? '<p class="ago">Cancelado</p>' : `<ol class="av" aria-label="Estado: ${PN[n]}">${PN.map((x, k) => `<li class="${k <= n ? 'ya' : ''}">${k === n ? `<b>${x}</b>` : x}</li>`).join('')}</ol>`}${m.para_el && n < 3 ? `<p>Listo para el ${dia(m.para_el)}</p>` : ''}${m.seguimiento ? `<p>Seguimiento: ${seg(m.seguimiento)}</p>` : ''}<ul>${m.items.map(x => `<li>${+x.cantidad} x ${seg(x.nombre)}${x.detalle ? `, ${seg(x.detalle)}` : ''}</li>`).join('')}</ul>${m.keys ? `<button type="button" class="enl" data-otra="${i}">Pedir lo mismo de nuevo</button>` : ''}</article>`; }).join('') : '<p>Cuando hagas un pedido lo vas a ver acá, con su estado.</p>';
}
async function misPedidos() {
  pintarMios(); capa($('#mios'), '#mis-pedidos'); if (!SB) return;
  const r = await Promise.allSettled(MIOS.map(m => buscarPedido(m.codigo, m.whatsapp))); r.forEach((x, i) => { if (x.value) MIOS[i] = { ...MIOS[i], ...x.value }; }); guarda('apero-mios', MIOS); pintarMios();
}
$('#fseg').onsubmit = async e => {
  e.preventDefault(); const f = e.target.elements, w = f.whatsapp.value.replace(/\D/g, ''); let c = f.codigo.value.trim().toUpperCase(); if (!c.startsWith('AP-')) c = 'AP-' + c.replace(/^AP/, ''); $('#sbtn').disabled = true; $('#smal').textContent = '';
  try { const x = SB && await buscarPedido(c, w); if (x) { MIOS = [{ ...x, whatsapp: w }, ...MIOS.filter(m => m.codigo !== x.codigo)]; guarda('apero-mios', MIOS); pintarMios(); e.target.reset(); $('#mios').scrollTop = 0; } else $('#smal').textContent = 'No encontramos ese pedido. Revisá el código y el WhatsApp.'; } catch { $('#smal').textContent = 'No pudimos buscarlo. Probá de nuevo en un rato.'; }
  $('#sbtn').disabled = false;
};
$('#olvida').onclick = () => { MIOS = []; delete yo.cliente; delete yo.whatsapp; try { ['apero-mios', 'apero-yo', 'apero-vistos'].forEach(k => localStorage.removeItem(k)); } catch {} vistos = []; pintarVistos(); $('#envio').reset(); entrega(); pintarMios(); avisar('Listo, borramos tus datos de este dispositivo'); };
// Instalar como app
let inst = null; const iosw = /iPhone|iPad/.test(navigator.userAgent), puesta = matchMedia('(display-mode:standalone)').matches || navigator.standalone;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); inst = e; $('#instala').hidden = false; }); addEventListener('appinstalled', () => { $('#instala').hidden = true; });
if (iosw && !puesta) { $('#instala').hidden = false; $('#ibtn').hidden = true; $('#itxt').textContent = 'Para tenerla como app en tu iPhone: tocá Compartir y después "Agregar a inicio".'; }
$('#ibtn').onclick = async () => { if (inst) { inst.prompt(); await inst.userChoice; inst = null; $('#instala').hidden = true; } };
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
pintarVistos(); pelaje = $('[name=p]:checked').value; dibujar(); pintar(); filtrar();
if (CATALOGO.some(c => '#' + c.id === location.hash)) ir(location.hash.slice(1));
{ const h = location.hash, x = POR[h.slice(3)]; if (h.startsWith('#p-') && x || h === '#mis-pedidos') { history.replaceState(null, '', location.pathname + location.search); x ? ficha(x.i) : misPedidos(); } }
$('#pierub').innerHTML = CATALOGO.map(c => `<li><a href="#${c.id}" data-f="${c.id}">${c.n}</a></li>`).join('');
$('#cred').innerHTML = '<li>Portada: <a href="https://commons.wikimedia.org/wiki/File:Atardecer_(29315160055).jpg" target="_blank" rel="noopener">emiliokuffer</a>, CC BY-SA 2.0</li>' + Object.entries(FOTOS).map(([n, f]) => `<li>${n}: <a href="${f[3]}" target="_blank" rel="noopener">${f[1]}</a>, ${f[2]}</li>`).join('');

// Vidrio líquido: el borde dobla lo que hay detrás, como una lente. Solo Chromium lo dibuja; en el resto queda el vidrio esmerilado.
if (navigator.userAgentData?.brands?.some(b => b.brand === 'Chromium')) document.querySelectorAll('[data-lente]').forEach((el, n) => {
  const id = 'lente' + n, svg = document.createElement('div'); svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden'; document.body.append(svg);
  new ResizeObserver(() => {
    const w = Math.round(el.offsetWidth), h = Math.round(el.offsetHeight); if (!w) return; const R = Math.min(h / 2, parseFloat(getComputedStyle(el).borderRadius) || 28), b = Math.min(18, h / 5);
    const m = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><defs><linearGradient id="x"><stop stop-color="#f00"/><stop offset="1" stop-color="#000"/></linearGradient><linearGradient id="y" x2="0" y2="1"><stop stop-color="#00f"/><stop offset="1" stop-color="#000"/></linearGradient></defs><rect width="100%" height="100%"/><rect width="100%" height="100%" rx="${R}" fill="url(#x)"/><rect width="100%" height="100%" rx="${R}" fill="url(#y)" style="mix-blend-mode:screen"/><rect x="${b}" y="${b}" width="${w - 2 * b}" height="${h - 2 * b}" rx="${Math.max(4, R - b)}" fill="#800080" style="filter:blur(${b * .6}px)"/></svg>`;
    svg.innerHTML = `<svg><filter id="${id}" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feImage href="data:image/svg+xml,${encodeURIComponent(m)}" x="0" y="0" width="${w}" height="${h}" result="m"/><feDisplacementMap in="SourceGraphic" in2="m" scale="-70" xChannelSelector="R" yChannelSelector="B"/></filter></svg>`;
    el.style.backdropFilter = `blur(3px) url(#${id}) blur(5px) saturate(1.6)`;
  }).observe(el);
});
