// Mi lado plantil
const TELEFONO = ''; // completar con el WhatsApp del vivero, por ejemplo 549351...
const $ = (s, p = document) => p.querySelector(s), $$ = (s, p = document) => [...p.querySelectorAll(s)];
const PL = Object.fromEntries(JSON.parse($('#datos').textContent).map(p => [p.id, p]));
const plata = n => '$ ' + n.toLocaleString('es-AR');
const guardar = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
const dibujo = id => $(`.card[data-id="${id}"] .pl`).outerHTML;

// Claro u oscuro
$('.tema').onclick = () => { const r = document.documentElement, osc = getComputedStyle(r).colorScheme === 'dark'; r.dataset.tema = osc ? 'claro' : 'oscuro'; guardar('mlp-tema', r.dataset.tema); };

// Portada: la división entre color y dibujo se arrastra; la selva acompaña al cursor
(() => {
  const h = $('.hero'), c = $('#lado'), quieto = matchMedia('(prefers-reduced-motion: reduce)').matches; let tocado = false;
  const poner = v => { const w = h.clientWidth, m = 38; h.style.setProperty('--x', m + (w - 2 * m) * v / 1000 + 'px'); };
  c.oninput = () => { tocado = true; poner(+c.value); }; addEventListener('resize', () => poner(+c.value)); poner(+c.value);
  if (quieto) return;
  h.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; h.style.setProperty('--mx', (e.clientX / innerWidth - .5).toFixed(3)); h.style.setProperty('--my', (e.clientY / innerHeight - .5).toFixed(3)); });
  const fin = +c.value, t0 = performance.now(), paso = t => { if (tocado) return; const p = Math.min(1, Math.max(0, (t - t0 - 300) / 1900)), v = fin * (1 - Math.pow(1 - p, 4)); c.value = v; poner(v); if (p < 1) requestAnimationFrame(paso); };
  poner(0); requestAnimationFrame(paso);
  // entrada suave de las tarjetas
  const io = new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting) { e.target.classList.add('ya'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.card, .cuarto, .pasos li').forEach(e => { e.classList.add('sube'); io.observe(e); });
})();

// Filtros
const filtrar = () => {
  const f = $('#filtros'), luz = f.luz.value; let n = 0;
  $$('.card').forEach(c => { const d = c.dataset, va = (luz === '0' || d.luz === luz) && (!f.mascota.checked || d.mascota === '1') && (!f.facil.checked || d.facil === '1'); c.hidden = !va; n += va; });
  $('#cuantas').textContent = n === 1 ? '1 planta' : `${n} plantas`; $('#nada').hidden = n > 0;
};
$('#filtros').onchange = filtrar; $('#limpiar').onclick = () => { $('#filtros').reset(); filtrar(); }; filtrar();

// Ficha
const ficha = $('#ficha'), dcarro = $('#carro');
$$('dialog').forEach(d => { $('.x', d).onclick = () => d.close(); d.addEventListener('click', e => { if (e.target === d) { const r = d.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close(); } }); });
function ver(id) {
  const p = PL[id];
  $('#fcont').innerHTML = `<div class="tile">${dibujo(id)}</div><div><h2 id="fn">${p.n}</h2><p class="lat">${p.lat}</p><dl><div><dt>Luz</dt><dd>${p.luz}</dd></div><div><dt>Agua</dt><dd>${p.riego}</dd></div><div><dt>Mascotas</dt><dd>${p.mascota ? 'No es tóxica para perros ni gatos' : id === 'cactus' ? 'Dejalo fuera de su alcance, por las espinas' : 'Tóxica si la muerden: ponela fuera de su alcance'}</dd></div></dl><p>${p.d}</p><p class="total" style="border:0"><strong>${plata(p.p)}</strong></p><div class="fila"><button type="button" class="b" data-sumar="${id}">Agregar al carrito</button><button type="button" class="b linea" data-riego="${id}">Recordarme el riego</button></div></div>`;
  ficha.showModal(); ficha.scrollTop = 0;
}

// Carrito
let carro = {};
try { for (const [k, v] of Object.entries(JSON.parse(localStorage.getItem('mlp-carro')) || {})) if (Object.hasOwn(PL, k) && v > 0) carro[k] = Math.min(99, Math.floor(v)); } catch {}
const total = () => Object.entries(carro).reduce((s, [k, c]) => s + PL[k].p * c, 0);
function pintar() {
  const l = Object.entries(carro), n = l.reduce((s, x) => s + x[1], 0); guardar('mlp-carro', JSON.stringify(carro));
  $('#cuenta').textContent = n; $('#vacio').hidden = n > 0; $('#lleno').hidden = !n; $('#listo').hidden = true; $('#total').textContent = plata(total());
  $('#items').innerHTML = l.map(([k, c]) => `<li>${dibujo(k)}<div><strong>${PL[k].n}</strong><br>${plata(PL[k].p * c)}</div><div class="cant"><button type="button" data-c="${k}" data-d="-1" aria-label="Quitar una ${PL[k].n}">−</button><span>${c}</span><button type="button" data-c="${k}" data-d="1" aria-label="Agregar una ${PL[k].n}">+</button></div></li>`).join('');
}
document.addEventListener('click', e => {
  const v = e.target.closest('[data-ver]'), s = e.target.closest('[data-sumar]'), c = e.target.closest('[data-c]');
  const rg = e.target.closest('[data-riego]'), ri = e.target.closest('[data-rincon]'), sa = e.target.closest('[data-saca]');
  if (rg) recordar(rg.dataset.riego); if (ri) poner(ri.dataset.rincon); if (sa) sacar(+sa.dataset.saca);
  if (v) ver(v.dataset.ver);
  if (s) { const k = s.dataset.sumar; carro[k] = Math.min(99, (carro[k] || 0) + 1); pintar(); if (ficha.open) ficha.close(); dcarro.showModal(); }
  if (c) { const { c: k, d } = c.dataset; carro[k] = Math.min(99, carro[k] + +d); if (carro[k] < 1) delete carro[k]; pintar(); ($(`[data-c="${k}"][data-d="${d}"]`) || $('.x', dcarro)).focus(); }
});
$('.abre').onclick = () => { pintar(); dcarro.showModal(); };
$$('[name=entrega]').forEach(r => r.onchange = () => { $('#ldir').hidden = $('[name=entrega]:checked').value === 'retiro'; });
$('#regalo').onchange = () => { $('#lcarta').hidden = !$('#regalo').checked; };
$('#lleno').onsubmit = e => {
  e.preventDefault(); const nom = $('#nombre').value.trim(), envio = $('[name=entrega]:checked').value === 'envio', dir = $('#dir').value.trim(), err = (t, s) => { $('#err').textContent = t; $(s).focus(); };
  if (nom.length < 2) return err('Escribí tu nombre.', '#nombre'); if (envio && dir.length < 5) return err('Escribí la dirección para el envío.', '#dir'); $('#err').textContent = '';
  const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', cod = 'MLP-' + [...crypto.getRandomValues(new Uint8Array(5))].map(x => abc[x % 32]).join(''), carta = $('#carta').value.trim();
  const t = [`¡Hola Mi lado plantil! Soy ${nom}. Mi pedido es el ${cod}:`, '', ...Object.entries(carro).map(([k, c]) => `• ${c} x ${PL[k].n}: ${plata(PL[k].p * c)}`), '', `Total estimado: ${plata(total())}`, envio ? `Envío a: ${dir}` : 'Retiro en el vivero', ...($('#regalo').checked ? ['Es para regalo.', ...(carta ? ['', 'Carta escrita a mano:', `«${carta}»`] : [])] : []), '', '¿Me confirman el stock y cómo pago?'].join('\n');
  $('#nped').textContent = cod; $('#msj').textContent = t; $('#wsp').href = `https://wa.me/${TELEFONO}?text=${encodeURIComponent(t)}`; $('#lleno').hidden = true; $('#listo').hidden = false; dcarro.scrollTop = 0;
};
$('#copiar').onclick = async () => { try { await navigator.clipboard.writeText($('#msj').textContent); $('#cop').textContent = 'Pedido copiado.'; } catch { $('#cop').textContent = 'No se pudo copiar. Seleccioná el texto a mano.'; } };
// Recordatorio de riego: un evento que se repite, para cualquier calendario
function recordar(id) {
  const p = PL[id], d = new Date(Date.now() + p.dias * 864e5), z = n => String(n).padStart(2, '0'), dia = `${d.getFullYear()}${z(d.getMonth() + 1)}${z(d.getDate())}`;
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Mi lado plantil//Riego//ES', 'BEGIN:VEVENT', `UID:riego-${id}-${Date.now()}@miladoplantil`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, '')}`, `DTSTART:${dia}T100000`, 'DURATION:PT10M', `RRULE:FREQ=DAILY;INTERVAL=${p.dias}`, `SUMMARY:Fijate si tu ${p.n} necesita agua`, `DESCRIPTION:${p.riego.replace(/([,;])/g, '\\$1')}`, 'BEGIN:VALARM', 'TRIGGER:PT0M', 'ACTION:DISPLAY', 'DESCRIPTION:Riego', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })); a.download = `riego-${id}.ics`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

// Tu rincón
let rin = [];
function rincon() {
  const luces = new Set(rin.map(k => PL[k].nl)), n = rin.length;
  $('#estante').innerHTML = rin.map((k, i) => `<li><button type="button" data-saca="${i}" aria-label="Sacar ${PL[k].n}">${dibujo(k)}</button></li>`).join('');
  $('#invita').hidden = n > 0; $('.dock').hidden = !n; $('#rtotal').textContent = plata(rin.reduce((s, k) => s + PL[k].p, 0));
  $('#consejo').textContent = !n ? '' : luces.has(1) && luces.has(3) ? 'Ojo: mezclaste plantas de sol con plantas de poca luz. Conviene ponerlas en lugares distintos.' : n === 5 ? 'Rincón completo. Tocá una para sacarla.' : n === 1 ? 'Sumá otra para acompañarla.' : 'Se llevan bien: piden una luz parecida.';
  $$('[data-rincon]').forEach(b => b.disabled = n >= 5);
}
function poner(k) { if (rin.length < 5) { rin.push(k); rincon(); $('#estante li:last-child').classList.add('cae'); } }
function sacar(i) { rin.splice(i, 1); rincon(); ($('#estante button') || $('[data-rincon]')).focus(); }
$('#rsumar').onclick = () => { rin.forEach(k => carro[k] = Math.min(99, (carro[k] || 0) + 1)); rin = []; rincon(); pintar(); dcarro.showModal(); };
rincon();
pintar();
