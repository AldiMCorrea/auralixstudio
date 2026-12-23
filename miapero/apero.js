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
const forma = d => { const [k, ...v] = d.split(' '), n = v.map(Number); if (k === 'r') { const [x, y, w, h, r] = n; return `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${2 * r - w}a${r} ${r} 0 0 1 ${-r} ${-r}v${2 * r - h}a${r} ${r} 0 0 1 ${r} ${-r}z`; } if (k === 'o') { const [x, y, a, b] = n; return `M${x - a} ${y}a${a} ${b} 0 1 0 ${2 * a} 0a${a} ${b} 0 1 0 ${-2 * a} 0z`; } return d; };
const defpel = p => /P\d/.test(p.g) ? Object.keys(PEL)[p.g.match(/P(\d)/)[1] - 1] : '';
const dib = (p, pel) => (p.foto || ref(p)) && (!pel || p.nuevo || pel === defpel(p)) ? `<img class="dib" src="${p.foto || `fotos/${ref(p)[0]}`}" width="800" height="600" alt="" loading="lazy">` : `<svg class="dib" viewBox="0 0 200 150" aria-hidden="true">${(pel ? p.g.replace(/P\d/g, 'P' + (1 + Object.keys(PEL).indexOf(pel))) : p.g).split(';').map(x => { const k = x.indexOf(':'); return `<path class="${x.slice(0, k)}" d="${forma(x.slice(k + 1))}"/>`; }).join('')}</svg>`;
// texturas: el mismo pelo de la funda, en chico
{ const c2 = document.createElement('canvas'); c2.width = 420; c2.height = 315; const x2 = c2.getContext('2d'), gu = pelaje; let defs = '';
  for (const k in PEL) { pelaje = k; semilla = 11; for (let i = 0; i < 9000; i++) { const x = azar() * 420, y = azar() * 315, q = PEL[k](x * 2.6 + 200, y * 2.6 + 150, false), z = .78 + azar() * .44, a = 1.4 + (azar() - .5) * .9, l = 5 + azar() * 7; if (!i) { x2.fillStyle = `rgb(${q})`; x2.fillRect(0, 0, 420, 315); } x2.strokeStyle = `rgb(${q.map(v => Math.min(255, v * z) | 0)})`; x2.lineWidth = 2.4; x2.beginPath(); x2.moveTo(x, y); x2.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); x2.stroke(); } defs += `<pattern id="k${k}" width="200" height="150" patternUnits="userSpaceOnUse"><image href="${c2.toDataURL('image/jpeg', .82)}" width="200" height="150" preserveAspectRatio="none"/></pattern>`; }
  pelaje = gu; document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${defs}</defs></svg>`); }
const guarda = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }, lee = k => { try { return JSON.parse(localStorage.getItem(k)) || []; } catch { return []; } };
const fav = new Set(lee('apero-fav2').map(x => POR[x]?.i).filter(x => x >= 0)), COR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20C4 14 3 10 3 8a4.600 4.600 0 0 1 9-1.500a4.600 4.600 0 0 1 9 1.500c0 2-1 6-9 12z"/></svg>';
const card = p => `<li class="card" data-i="${p.i}">${p.rec ? '<small>Recomendado</small>' : p.sel ? '<small>Selección</small>' : ''}<button type="button" class="cor" data-fav="${p.i}" aria-pressed="${fav.has(p.i)}" aria-label="Guardar ${p.n.replace(/"/g, '&quot;')} en favoritos">${COR}</button><button type="button" class="abre" data-ver="${p.i}"><span class="im">${dib(p)}${ref(p) ? '<i>Foto de referencia</i>' : ''}</span><h4>${p.n}</h4></button><p>${p.d}</p><div class="pie"><strong>${plata(p.p)}</strong>${p.ago ? '<span class="ago">Agotado</span>' : `<button type="button" class="b" data-sumar="${p.i}" aria-label="Agregar ${p.n.replace(/"/g, '&quot;')}">Agregar</button>`}</div></li>`;
$('#portada').innerHTML = CATALOGO.map(c => `<a href="#${c.id}" data-f="${c.id}">${dib(c.l.find(p => p.rec) || c.l[0])}<strong>${c.n}</strong><span>${c.l.length} opciones</span></a>`).join('');
$('#rubros').innerHTML = [{ n: 'Todo', id: '' }, ...CATALOGO].map(c => `<button type="button" aria-pressed="${!c.id}" data-f="${c.id}">${c.n}</button>`).join('');
$('#lista').innerHTML = CATALOGO.map(c => { const l = T.filter(p => p.c === c.id).sort((a, b) => b.rec - a.rec); return `<section class="rub" id="${c.id}" aria-label="${c.n}"><div><h3>${c.n}</h3><button type="button" class="vt" data-f="${c.id}">Ver los ${l.length}</button></div><ul>${l.map(card).join('')}</ul></section>`; }).join('');
let rubro = '', solofav = false;
function filtrar() {
  const q = norm($('#q').value.trim()), [mi, ma] = ($('#tope').value || '0-99999999').split('-').map(Number), or = +$('#orden').value, corto = !q && !rubro && !solofav && !$('#tope').value && !or; let hay = 0;
  document.querySelectorAll('.rub').forEach(r => {
    const en = q && norm(r.getAttribute('aria-label')).includes(q), ul = r.querySelector('ul'), l = [...ul.children].sort((a, b) => { const x = T[a.dataset.i], y = T[b.dataset.i]; return or ? (x.p - y.p) * or : y.rec - x.rec || x.i - y.i; }); let n = 0;
    l.forEach((li, k) => { const p = T[li.dataset.i], ok = (!q || en || norm(p.n + ' ' + p.d).includes(q)) && (!rubro || r.id === rubro) && (!solofav || fav.has(p.i)) && p.p >= mi && p.p <= ma && (!corto || k < 4); li.hidden = !ok; n += ok ? 1 : 0; ul.append(li); });
    r.hidden = !n; r.querySelector('.vt').hidden = !corto || l.length <= 4; hay += n;
  });
  $('#nada').hidden = hay > 0; $('#nada').textContent = solofav && !fav.size ? 'Todavía no guardaste favoritos. Tocá el corazón de un producto.' : 'No hay productos con esa búsqueda. Probá con otro precio o rubro.';
  $('#cuantos').textContent = corto ? `${T.length} productos en ${CATALOGO.length} rubros` : hay === 1 ? '1 producto' : `${hay} productos`;
  document.querySelectorAll('#rubros button').forEach(b => b.setAttribute('aria-pressed', !q && !solofav && b.dataset.f === rubro)); $('#verfav').setAttribute('aria-pressed', solofav);
}
const subir = () => scrollTo({ top: $('.orden').getBoundingClientRect().top + scrollY - $('.riel').offsetHeight });
function ir(f) { rubro = f; solofav = false; $('#q').value = ''; $('#tope').value = ''; filtrar(); const b = [...document.querySelectorAll('#rubros button')].find(x => x.dataset.f === f), n = $('#rubros'); n.scrollLeft = b.offsetLeft - n.offsetLeft - 40; subir(); history.replaceState(null, '', f ? '#' + f : '#tienda'); }
// ficha de producto
let ver = null;
function ficha(i) {
  const p = T[i], c = CATALOGO.find(x => x.id === p.c), pel = /P\d/.test(p.g) ? Object.keys(PEL)[(p.g.match(/P(\d)/)[1]) - 1] : '', ini = INI && !p.sel && !['servicios', 'regalos'].includes(p.c); ver = { i, pel, n: 1 };
  const rel = T.filter(x => x.c === p.c && x.i !== i).sort((a, b) => Math.abs(a.p - p.p) - Math.abs(b.p - p.p)).slice(0, 4);
  $('#fcont').innerHTML = `<div class="fic"><div id="fdib">${dib(p, pel)}</div><div class="fdat"><p class="miga">${c.n}</p><h2 id="fn">${p.n}</h2><p class="precio" id="fp"></p><p>${p.d}</p>${pel ? `<fieldset><legend>Pelaje</legend><div class="pel">${Object.keys(PEL).map(k => `<label><input type="radio" name="fpel" value="${k}"${k === pel ? ' checked' : ''}><svg viewBox="0 0 30 30" aria-hidden="true"><rect width="30" height="30" fill="url(#k${k})"/></svg>${k[0].toUpperCase() + k.slice(1)}</label>`).join('')}</div></fieldset>` : ''}${ini ? `<label class="ini">Iniciales a fuego, + ${plata(INI)}<input id="fini" maxlength="3" autocomplete="off" placeholder="Hasta 3 letras"></label>` : ''}<div class="fila"><span class="can"><button type="button" data-fn="-1" aria-label="Quitar uno">−</button><span id="fc">1</span><button type="button" data-fn="1" aria-label="Sumar uno">+</button></span>${p.ago ? '<span class="ago">Agotado por ahora</span>' : '<button type="button" class="b" id="fsuma">Agregar al carrito</button>'}</div><p class="nota">${p.sel ? 'Producto elegido por MI APERO, no lo hace el artesano.' : 'Hecho por el artesano, a pedido.'} Precio de ejemplo.</p>${ref(p) ? `<p class="nota">La foto es de referencia, no es la pieza que vas a recibir. <a href="${ref(p)[3]}" target="_blank" rel="noopener">Foto: ${ref(p)[1]}</a>, ${ref(p)[2]}, recortada.</p>` : ''}</div></div><h3 class="reltit">También en ${c.n}</h3><ul class="rel">${rel.map(x => `<li><button type="button" data-ver="${x.i}">${dib(x)}<b>${x.n}</b><span>${plata(x.p)}</span></button></li>`).join('')}</ul>`;
  fprecio(); const d = $('#ficha'); if (!d.open) d.showModal(); d.scrollTop = 0;
}
const inic = () => ($('#fini')?.value || '').toUpperCase().replace(/[^A-ZÑ]/g, '');
const fprecio = () => { $('#fp').textContent = plata((T[ver.i].p + (inic() ? INI : 0)) * ver.n); $('#fc').textContent = ver.n; };
$('#ficha').addEventListener('input', e => { if (e.target.name === 'fpel') { ver.pel = e.target.value; $('#fdib').innerHTML = dib(T[ver.i], ver.pel); } fprecio(); });
// carrito: clave = producto|pelaje|iniciales
const ped = new Map(lee('apero-carro2').filter(([k, n]) => { const x = POR[k.split('|')[0]]; return x && !x.ago && n > 0; }));
const sumar = (i, pel, ini, n) => { const k = [T[i].id, pel, ini].join('|'); ped.set(k, (ped.get(k) || 0) + n); pintar(); $('#aviso').textContent = `${T[i].n}: agregado al carrito`; $('#aviso').classList.add('va'); clearTimeout(sumar.t); sumar.t = setTimeout(() => $('#aviso').classList.remove('va'), 2200); };
let LIN = [], TOT = 0;
function pintar() {
  guarda('apero-carro2', [...ped]); const l = [...ped].map(([k, c]) => { const [i, pel, ini] = k.split('|'), p = POR[i], u = p.p + (ini ? INI : 0); return { k, c, p, pel, ini, u, ex: [pel && 'pelaje ' + pel, ini && 'iniciales ' + ini].filter(Boolean).join(', ') }; }), n = l.reduce((a, x) => a + x.c, 0), tot = l.reduce((a, x) => a + x.u * x.c, 0); LIN = l; TOT = tot;
  $('#cta').textContent = n; $('#vacio').hidden = n > 0; $('#cierre').hidden = !n; $('#total').textContent = `Total de ejemplo: ${plata(tot)}`;
  $('#items').innerHTML = l.map(x => `<li>${dib(x.p, x.pel)}<div><b>${x.p.n}</b>${x.ex ? `<small>${x.ex}</small>` : ''}<span class="can"><button type="button" data-c="${x.k}" data-d="-1" aria-label="Quitar uno">−</button><span>${x.c}</span><button type="button" data-c="${x.k}" data-d="1" aria-label="Sumar uno">+</button></span></div><strong>${plata(x.u * x.c)}</strong></li>`).join('');
  document.querySelectorAll('.card [data-sumar]').forEach(b => { const c = l.filter(x => x.p.i === +b.dataset.sumar).reduce((a, x) => a + x.c, 0); b.classList.toggle('si', !!c); b.textContent = c ? `Agregado, ${c}` : 'Agregar'; });
  $('#nfav').textContent = fav.size || '';
}
document.addEventListener('click', e => {
  const t = x => e.target.closest(x); let b;
  if (b = t('[data-f]')) { e.preventDefault(); return ir(b.dataset.f); }
  if (b = t('[data-ver]')) return ficha(+b.dataset.ver);
  if (b = t('[data-fav]')) { const i = +b.dataset.fav; fav.has(i) ? fav.delete(i) : fav.add(i); b.setAttribute('aria-pressed', fav.has(i)); guarda('apero-fav2', [...fav].map(i => T[i].id)); $('#nfav').textContent = fav.size || ''; if (solofav) filtrar(); return; }
  if (b = t('[data-sumar]')) { const p = T[b.dataset.sumar]; return sumar(p.i, defpel(p), '', 1); }
  if (b = t('[data-fn]')) { ver.n = Math.max(1, ver.n + +b.dataset.fn); return fprecio(); }
  if (t('#fsuma')) { sumar(ver.i, ver.pel, inic(), ver.n); $('#ficha').close(); return $('#carro').showModal(); }
  if (t('[data-abre]')) return $('#carro').showModal();
  if (b = t('[data-cierra]')) return b.closest('dialog').close();
  if (b = t('[data-c]')) { const k = b.dataset.c, d = b.dataset.d, n = ped.get(k) + +d; n > 0 ? ped.set(k, n) : ped.delete(k); pintar(); ([...document.querySelectorAll('[data-c]')].find(x => x.dataset.c === k && x.dataset.d === d) || $('#carro .cerrar')).focus(); return; }
  if (e.target.matches('dialog')) e.target.close();
});
$('#q').oninput = () => { rubro = ''; solofav = false; filtrar(); }; $('#tope').onchange = $('#orden').onchange = filtrar;
$('#verfav').onclick = () => { solofav = !solofav; rubro = ''; $('#q').value = ''; $('#tope').value = ''; filtrar(); if (solofav) subir(); };
if (FUNDA < 0) $('#sumafunda').hidden = true; else $('#inicio .precio').textContent = plata(T[FUNDA].p);
$('#sumafunda').onclick = () => { sumar(FUNDA, pelaje, '', 1); $('#carro').showModal(); };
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
  $('#ok').textContent = ''; if (!SB || ok) { ped.clear(); pintar(); } $('#lleno').hidden = true; $('#hecho').hidden = false; $('#cod').focus();
};
$('#copia').onclick = copiar; const otra = () => { $('#lleno').hidden = false; $('#hecho').hidden = true; }; $('#carro').addEventListener('close', otra);
pelaje = $('[name=p]:checked').value; dibujar(); pintar(); filtrar();
if (CATALOGO.some(c => '#' + c.id === location.hash)) ir(location.hash.slice(1));
$('#cred').innerHTML = Object.entries(FOTOS).map(([n, f]) => `<li>${n}: <a href="${f[3]}" target="_blank" rel="noopener">${f[1]}</a>, ${f[2]}</li>`).join('');
