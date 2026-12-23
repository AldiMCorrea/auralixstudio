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
const elegidos = new Set(), norm = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), limpio = t => t.replace(/^[*~]/, '');
let rubro = '';
const mensaje = () => {
  const l = [...elegidos], f = l.includes('Funda para notebook de 13"');
  $('#msj').value = !l.length || (f && l.length === 1) ? `Hola May, quiero encargar una funda de cuero para notebook de 13", pelaje ${pelaje}. Vi que sale $ 89.000. ¿Cuánto tarda y cómo es la entrega?` : `Hola May, me interesan estas cosas de MI APERO:\n${l.map(t => '- ' + t + (t === 'Funda para notebook de 13"' ? `, pelaje ${pelaje}, $ 89.000` : '')).join('\n')}\n¿Me pasás precio y tiempo de entrega?`;
  const b = $('.barra'); b.hidden = !l.length; b.textContent = l.length === 1 ? 'Ver pedido, 1 elegido' : `Ver pedido, ${l.length} elegidos`;
};
$('#lista').innerHTML = CATALOGO.map(([n, d, l]) => `<div class="rub" data-r="${n}"><div><svg viewBox="0 0 200 150" aria-hidden="true">${d}</svg><h3>${n}</h3></div><ul>${l.map(t => `<li><button type="button" aria-pressed="false" data-n="${limpio(t).replace(/"/g, '&quot;')}"><span>${limpio(t)}${t[0] === '*' ? '<small>Recomendado</small>' : t[0] === '~' ? '<small>Selección</small>' : ''}</span><i></i></button></li>`).join('')}</ul></div>`).join('');
$('#rubros').innerHTML = ['Todo', ...CATALOGO.map(c => c[0])].map((n, i) => `<button type="button" aria-pressed="${!i}" data-f="${i ? n : ''}">${n}</button>`).join('');
const filtrar = () => {
  const q = norm($('#q').value.trim()); let hay = 0;
  document.querySelectorAll('.rub').forEach(r => { let n = 0; const en = norm(r.dataset.r).includes(q); r.querySelectorAll('li').forEach(li => { li.hidden = !(en || norm(li.firstChild.dataset.n).includes(q)); n += li.hidden ? 0 : 1; }); r.hidden = (rubro && r.dataset.r !== rubro) || !n; hay += r.hidden ? 0 : n; });
  $('#nada').hidden = hay > 0;
};
$('#q').oninput = () => { if ($('#q').value && rubro) { rubro = ''; document.querySelectorAll('#rubros button').forEach((b, i) => b.setAttribute('aria-pressed', !i)); } filtrar(); };
$('#rubros').onclick = e => { const b = e.target.closest('button'); if (!b) return; rubro = b.dataset.f; $('#q').value = ''; document.querySelectorAll('#rubros button').forEach(x => x.setAttribute('aria-pressed', x === b)); filtrar(); };
$('#lista').onclick = e => { const b = e.target.closest('button'); if (!b) return; const n = b.dataset.n, si = !elegidos.has(n); si ? elegidos.add(n) : elegidos.delete(n); b.setAttribute('aria-pressed', si); mensaje(); };
document.querySelectorAll('[name=p]').forEach(i => i.onchange = () => { pelaje = i.value; dibujar(); mensaje(); });
$('form').onsubmit = async e => { e.preventDefault(); try { await navigator.clipboard.writeText($('#msj').value); $('#ok').textContent = 'Copiado. Pegalo en el chat de May.'; } catch { $('#msj').select(); $('#ok').textContent = 'No se pudo copiar solo. Ya está seleccionado: copialo a mano.'; } };
pelaje = $('[name=p]:checked').value; dibujar(); mensaje();
