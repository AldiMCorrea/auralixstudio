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
const T = CATALOGO.flatMap(c => c.l.map(p => ({ ...p, c: c.id }))), FUNDA = 0, ped = new Map(), norm = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), plata = n => '$ ' + n.toLocaleString('es-AR');
T.forEach((p, i) => p.i = i);
const forma = d => { const [k, ...v] = d.split(' '), n = v.map(Number); if (k === 'r') { const [x, y, w, h, r] = n; return `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${2 * r - w}a${r} ${r} 0 0 1 ${-r} ${-r}v${2 * r - h}a${r} ${r} 0 0 1 ${r} ${-r}z`; } if (k === 'o') { const [x, y, a, b] = n; return `M${x - a} ${y}a${a} ${b} 0 1 0 ${2 * a} 0a${a} ${b} 0 1 0 ${-2 * a} 0z`; } return d; };
const dib = p => `<svg class="dib" viewBox="0 0 200 150" aria-hidden="true">${p.g.split(';').map(x => { const k = x.indexOf(':'); return `<path class="${x.slice(0, k)}" d="${forma(x.slice(k + 1))}"/>`; }).join('')}</svg>`;
// texturas: el mismo pelo de la funda, en chico
{ const c2 = document.createElement('canvas'); c2.width = 420; c2.height = 315; const x2 = c2.getContext('2d'), gu = pelaje; let defs = '';
  for (const k in PEL) { pelaje = k; semilla = 11; for (let i = 0; i < 9000; i++) { const x = azar() * 420, y = azar() * 315, q = PEL[k](x * 2.6 + 200, y * 2.6 + 150, false), z = .78 + azar() * .44, a = 1.4 + (azar() - .5) * .9, l = 5 + azar() * 7; if (!i) { x2.fillStyle = `rgb(${q})`; x2.fillRect(0, 0, 420, 315); } x2.strokeStyle = `rgb(${q.map(v => Math.min(255, v * z) | 0)})`; x2.lineWidth = 2.4; x2.beginPath(); x2.moveTo(x, y); x2.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); x2.stroke(); } defs += `<pattern id="k${k}" width="200" height="150" patternUnits="userSpaceOnUse"><image href="${c2.toDataURL('image/jpeg', .82)}" width="200" height="150" preserveAspectRatio="none"/></pattern>`; }
  pelaje = gu; document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${defs}</defs></svg>`); }
const card = p => `<li class="card" data-i="${p.i}">${p.rec ? '<small>Recomendado</small>' : p.sel ? '<small>Selección</small>' : ''}${dib(p)}<h4>${p.n}</h4><p>${p.d}</p><div class="pie"><strong>${plata(p.p)}</strong><button type="button" class="b" data-sumar="${p.i}" aria-label="Agregar ${p.n.replace(/"/g, '&quot;')}">Agregar</button></div></li>`;
$('#portada').innerHTML = CATALOGO.map(c => `<a href="#${c.id}" data-f="${c.id}">${dib(c.l.find(p => p.rec) || c.l[0])}<strong>${c.n}</strong><span>${c.l.length} opciones</span></a>`).join('');
$('#rubros').innerHTML = [{ n: 'Todo', id: '' }, ...CATALOGO].map(c => `<button type="button" aria-pressed="${!c.id}" data-f="${c.id}">${c.n}</button>`).join('');
$('#lista').innerHTML = CATALOGO.map(c => { const l = T.filter(p => p.c === c.id).sort((a, b) => b.rec - a.rec); return `<section class="rub" id="${c.id}" aria-label="${c.n}"><div><h3>${c.n}</h3><button type="button" class="vt" data-f="${c.id}">Ver los ${l.length}</button></div><ul>${l.map(card).join('')}</ul></section>`; }).join('');
let rubro = '';
function filtrar() {
  const q = norm($('#q').value.trim()); let hay = 0;
  document.querySelectorAll('.rub').forEach(r => { let n = 0; const en = q && norm(r.getAttribute('aria-label')).includes(q); r.querySelectorAll('.card').forEach((li, k) => { const p = T[li.dataset.i], ok = q ? en || norm(p.n + ' ' + p.d).includes(q) : rubro ? r.id === rubro : k < 4; li.hidden = !ok; n += ok ? 1 : 0; }); r.hidden = !n; r.querySelector('.vt').hidden = !!(q || rubro) || r.querySelectorAll('.card').length <= 4; hay += n; });
  $('#nada').hidden = hay > 0; document.querySelectorAll('#rubros button').forEach(b => b.setAttribute('aria-pressed', !q && b.dataset.f === rubro));
}
function ir(f) { rubro = f; $('#q').value = ''; filtrar(); const b = [...document.querySelectorAll('#rubros button')].find(x => x.dataset.f === f), n = $('#rubros'); n.scrollLeft = b.offsetLeft - n.offsetLeft - 40; const r = $('.riel'); scrollTo({ top: $('#lista').getBoundingClientRect().top + scrollY - r.offsetHeight }); history.replaceState(null, '', f ? '#' + f : '#tienda'); }
document.addEventListener('click', e => {
  const f = e.target.closest('[data-f]'); if (f) { e.preventDefault(); return ir(f.dataset.f); }
  const s = e.target.closest('[data-sumar]'); if (s) { const i = +s.dataset.sumar; ped.set(i, (ped.get(i) || 0) + 1); return pintar(); }
  const c = e.target.closest('[data-c]'); if (c) { const i = +c.dataset.c, d = +c.dataset.d, n = (ped.get(i) || 0) + d; n > 0 ? ped.set(i, n) : ped.delete(i); pintar(); ($(`[data-c="${i}"][data-d="${d}"]`) || $('#msj')).focus(); }
});
$('#q').oninput = () => { rubro = ''; filtrar(); };
$('#sumafunda').onclick = () => { ped.set(FUNDA, (ped.get(FUNDA) || 0) + 1); pintar(); };
function pintar() {
  const l = [...ped], n = l.reduce((a, [, c]) => a + c, 0), tot = l.reduce((a, [i, c]) => a + T[i].p * c, 0), ex = i => i === FUNDA ? `, pelaje ${pelaje}` : '';
  $('#cta').textContent = n; $('#vacio').hidden = n > 0; $('#total').textContent = n ? `Total de ejemplo: ${plata(tot)}` : '';
  $('#items').innerHTML = l.map(([i, c]) => `<li><b>${T[i].n}${ex(i)}</b><span class="can"><button type="button" data-c="${i}" data-d="-1" aria-label="Quitar uno">−</button><span>${c}</span><button type="button" data-c="${i}" data-d="1" aria-label="Sumar uno">+</button></span><span>${plata(T[i].p * c)}</span></li>`).join('');
  $('#msj').value = n ? `Hola May, quiero encargar en MI APERO:\n${l.map(([i, c]) => `- ${c} x ${T[i].n}${ex(i)}: ${plata(T[i].p * c)}`).join('\n')}\nTotal: ${plata(tot)}\n¿Me confirmás precio y tiempo de entrega?` : 'Hola May, vi MI APERO y quería consultarte por: ';
  const b = $('.barra'); b.hidden = !n; b.textContent = `Ver pedido, ${plata(tot)}`;
  document.querySelectorAll('[data-sumar]').forEach(x => { const c = ped.get(+x.dataset.sumar); x.classList.toggle('si', !!c); x.textContent = c ? `Agregado, ${c}` : 'Agregar'; });
}
document.querySelectorAll('[name=p]').forEach(i => i.onchange = () => { pelaje = i.value; dibujar(); pintar(); });
$('form').onsubmit = async e => { e.preventDefault(); try { await navigator.clipboard.writeText($('#msj').value); $('#ok').textContent = 'Copiado. Pegalo en el chat de May.'; } catch { $('#msj').select(); $('#ok').textContent = 'No se pudo copiar solo. Ya está seleccionado: copialo a mano.'; } };
pelaje = $('[name=p]:checked').value; dibujar(); pintar(); filtrar();
if (CATALOGO.some(c => '#' + c.id === location.hash)) ir(location.hash.slice(1));
