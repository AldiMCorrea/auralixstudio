// Mi lado plantil
const TELEFONO = ''; // completar con el WhatsApp del vivero, por ejemplo 549351...
const $ = (s, p = document) => p.querySelector(s), $$ = (s, p = document) => [...p.querySelectorAll(s)];
const PL = Object.fromEntries(JSON.parse($('#datos').textContent).map(p => [p.id, p]));
const { cajones: CAJ, yuyos: YU } = JSON.parse($('#extra').textContent);
const PROMO = { desde: 200000, off: .1 }; // más de $ 200.000, 10% off
const plata = n => '$ ' + n.toLocaleString('es-AR');
const guardar = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
const HOY = new Date().getMonth() + 1;
// Un ítem del carrito: un producto o un cajón armado, por ejemplo "cajon-b:romero,tomillo"
const item = k => {
  if (Object.hasOwn(PL, k)) return PL[k];
  const m = /^cajon-([bcp]):([a-z,]+)$/.exec(k); if (!m) return null;
  const c = CAJ[m[1]], l = m[2].split(','); if (l.length !== c.cupo || !l.every(y => Object.hasOwn(YU, y))) return null;
  const q = {}; l.forEach(y => q[y] = (q[y] || 0) + 1);
  return { id: 'cajon', n: `Huerto en cajón ${c.n.toLowerCase()}`, p: c.p, det: Object.entries(q).map(([y, n]) => (n > 1 ? n + ' ' : '') + YU[y].n.toLowerCase()).join(', ') };
};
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
  $$('.grilla .card, .cuarto, .pasos li').forEach(e => { e.classList.add('sube'); io.observe(e); });
})();

// Filtros
const filtrar = () => {
  const f = $('#filtros'), tipo = $('[name=tipo]:checked').value, luz = f.luz.value; let n = 0;
  $$('[data-de]', f).forEach(x => x.hidden = x.dataset.de !== tipo);
  $$('.grilla .card').forEach(c => { const d = c.dataset, va = (d.tipo === tipo || (tipo === 'mascota' && d.mascota === '1') || (tipo === 'plantin' && d.grupo)) && (tipo !== 'plantin' || f.grupo.value === '0' || d.grupo === f.grupo.value) && (tipo !== 'planta' || ((luz === '0' || d.luz === luz) && (!f.mascota.checked || d.mascota === '1') && (!f.facil.checked || d.facil === '1'))) && (tipo !== 'semilla' || !f.ahora.checked || d.meses.split(',').includes(String(HOY))); c.hidden = !va; n += va ? 1 : 0; });
  const [u, v] = { planta: ['planta', 'plantas'], maceta: ['producto', 'productos'], plantin: ['plantín', 'plantines'], lista: ['planta lista', 'plantas listas'], semilla: ['sobre', 'sobres'], mascota: ['producto', 'productos'] }[tipo];
  $('#cuantas').textContent = `${n} ${n === 1 ? u : v}`; $('#nada').hidden = n > 0; f.hidden = tipo === 'maceta' || tipo === 'lista';
};
$('#filtros').onchange = filtrar; $$('[name=tipo]').forEach(r => r.onchange = filtrar); $('#limpiar').onclick = () => { $('#filtros').reset(); filtrar(); }; filtrar();

// Ficha
const ficha = $('#ficha'), dcarro = $('#carro');
$$('dialog').forEach(d => { $('.x', d).onclick = () => d.close(); d.addEventListener('click', e => { if (e.target === d) { const r = d.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close(); } }); });
function ver(id) {
  const p = PL[id];
  const filas = p.filas ? p.filas : p.t === 'planta' ? [['Luz', p.luz], ['Agua', p.riego], ['Mascotas', p.mascota ? 'No es tóxica para perros ni gatos' : id === 'cactus' ? 'Dejalo fuera de su alcance, por las espinas' : 'Le puede hacer mal si la come: ponela fuera de su alcance']] : p.t === 'semilla' ? [['Siembra', p.sie], ['Cosecha', p.cos]] : p.para ? [['Para', p.para], ['Detalle', p.med]] : [['Medida', p.med]];
  $('#fcont').innerHTML = `${p.foto ? `<figure class="real"><img src="fotos/${id}.webp" alt="${p.n}"><figcaption>Foto: ${p.foto}</figcaption></figure>` : `<div class="tile">${dibujo(id)}</div>`}<div><h2 id="fn">${p.n}</h2>${p.lat ? `<p class="lat">${p.lat}</p>` : ''}<dl>${filas.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl><p>${p.d}</p><p class="total" style="border:0"><strong>${plata(p.p)}</strong></p><div class="fila"><button type="button" class="b" data-sumar="${id}">Agregar al carrito</button>${p.t === 'planta' ? `<button type="button" class="b linea" data-riego="${id}">Recordarme el riego</button>` : ''}</div></div>`;
  ficha.showModal(); ficha.scrollTop = 0;
}

// Carrito
let carro = {};
try { for (const [k, v] of Object.entries(JSON.parse(localStorage.getItem('mlp-carro')) || {})) if (item(k) && v > 0) carro[k] = Math.min(99, Math.floor(v)); } catch {}
const total = () => Object.entries(carro).reduce((s, [k, c]) => s + item(k).p * c, 0), rebaja = () => total() > PROMO.desde ? Math.round(total() * PROMO.off) : 0;
function pintar() {
  const l = Object.entries(carro), n = l.reduce((s, x) => s + x[1], 0); guardar('mlp-carro', JSON.stringify(carro));
  $('#cuenta').textContent = n; $('#vacio').hidden = n > 0; $('#lleno').hidden = !n; $('#listo').hidden = true; $('#total').textContent = plata(total() - rebaja()); $('#ldesc').hidden = !rebaja(); $('#desc').textContent = '− ' + plata(rebaja());
  $('#promo p').textContent = rebaja() ? '¡Tenés el 10% off!' : `Sumá más de ${plata(PROMO.desde - total())} y tenés 10% off.`; $('#promo b').style.width = Math.min(100, total() / PROMO.desde * 100) + '%';
  $('#items').innerHTML = l.map(([k, c]) => { const p = item(k); return `<li>${dibujo(p.id)}<div><strong>${p.n}</strong>${p.det ? `<br><small>${p.det}</small>` : ''}<br>${plata(p.p * c)}</div><div class="cant"><button type="button" data-c="${k}" data-d="-1" aria-label="Quitar: ${p.n}">−</button><span>${c}</span><button type="button" data-c="${k}" data-d="1" aria-label="Agregar: ${p.n}">+</button></div></li>`; }).join('');
}
document.addEventListener('click', e => {
  const v = e.target.closest('[data-ver]'), s = e.target.closest('[data-sumar]'), c = e.target.closest('[data-c]');
  const rg = e.target.closest('[data-riego]'), ri = e.target.closest('[data-rincon]'), sa = e.target.closest('[data-saca]');
  const tb = e.target.closest('[data-tab]'); if (tb) { $(`[name=tipo][value=${tb.dataset.tab}]`).checked = true; filtrar(); $('#plantas').scrollIntoView(); }
  if (rg) recordar(rg.dataset.riego); if (ri) poner(ri.dataset.rincon); if (sa) sacar(+sa.dataset.saca);
  const yu = e.target.closest('[data-yuyo]'), qu = e.target.closest('[data-quita]'); if (yu) plantar(yu.dataset.yuyo); if (qu) arrancar(+qu.dataset.quita);
  if (v) ver(v.dataset.ver);
  if (s) { const k = s.dataset.sumar; carro[k] = Math.min(99, (carro[k] || 0) + 1); pintar(); if (ficha.open) ficha.close(); dcarro.showModal(); }
  if (c) { const { c: k, d } = c.dataset; carro[k] = Math.min(99, carro[k] + +d); if (carro[k] < 1) delete carro[k]; pintar(); ($(`[data-c="${k}"][data-d="${d}"]`) || $('.x', dcarro)).focus(); }
});
$('.abre').onclick = () => { pintar(); dcarro.showModal(); };
$$('[name=entrega]').forEach(r => r.onchange = () => { $('#ldir').hidden = $('[name=entrega]:checked').value === 'retiro'; });
$('#regalo').onchange = () => { $('#lcarta').hidden = !$('#regalo').checked; };
const codigo = () => { const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; return 'MLP-' + [...crypto.getRandomValues(new Uint8Array(5))].map(x => abc[x % 32]).join(''); };
$('#lleno').onsubmit = e => {
  e.preventDefault(); const nom = $('#nombre').value.trim(), envio = $('[name=entrega]:checked').value === 'envio', dir = $('#dir').value.trim(), err = (t, s) => { $('#err').textContent = t; $(s).focus(); };
  if (nom.length < 2) return err('Escribí tu nombre.', '#nombre'); if (envio && dir.length < 5) return err('Escribí la dirección para el envío.', '#dir'); $('#err').textContent = '';
  const cod = codigo(), carta = $('#carta').value.trim();
  const t = [`¡Hola Mi lado plantil! Soy ${nom}. Mi pedido es el ${cod}:`, '', ...Object.entries(carro).map(([k, c]) => { const p = item(k); return `• ${c} x ${p.n}${p.det ? ` (${p.det})` : ''}: ${plata(p.p * c)}`; }), '', ...(rebaja() ? [`Descuento 10%: − ${plata(rebaja())}`] : []), `Total estimado: ${plata(total() - rebaja())}`, envio ? `Envío a: ${dir}` : 'Retiro en el vivero', ...($('#regalo').checked ? ['Es para regalo.', ...(carta ? ['', 'Carta escrita a mano:', `«${carta}»`] : [])] : []), '', '¿Me confirman el stock y cómo pago?'].join('\n');
  $('#nped').textContent = cod; $('#msj').textContent = t; $('#wsp').href = `https://wa.me/${TELEFONO}?text=${encodeURIComponent(t)}`; $('#lleno').hidden = true; $('#listo').hidden = false; dcarro.scrollTop = 0;
};
const copiar = async (de, av) => { try { await navigator.clipboard.writeText($(de).textContent); $(av).textContent = 'Mensaje copiado.'; } catch { $(av).textContent = 'No se pudo copiar. Seleccioná el texto a mano.'; } };
$('#copiar').onclick = () => copiar('#msj', '#cop'); $('#vcop').onclick = () => copiar('#vmsj', '#vcopt');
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
  $('#invita').hidden = n > 0; $('#rincon .dock').hidden = !n; $('#rtotal').textContent = plata(rin.reduce((s, k) => s + PL[k].p, 0));
  $('#consejo').textContent = !n ? '' : luces.has(1) && luces.has(3) ? 'Ojo: mezclaste plantas de sol con plantas de poca luz. Conviene ponerlas en lugares distintos.' : n === 5 ? 'Rincón completo. Tocá una para sacarla.' : n === 1 ? 'Sumá otra para acompañarla.' : 'Se llevan bien: piden una luz parecida.';
  $$('[data-rincon]').forEach(b => b.disabled = n >= 5);
}
function poner(k) { if (rin.length < 5) { rin.push(k); rincon(); $('#estante li:last-child').classList.add('cae'); } }
function sacar(i) { rin.splice(i, 1); rincon(); ($('#estante button') || $('[data-rincon]')).focus(); }
$('#rsumar').onclick = () => { rin.forEach(k => carro[k] = Math.min(99, (carro[k] || 0) + 1)); rin = []; rincon(); pintar(); dcarro.showModal(); };
rincon();

// Tu huerto en un cajón: las que piden poca agua van juntas, de un lado
const MEZCLA = ['romero', 'oregano', 'tomillo', 'albahaca', 'perejil', 'verdeo', 'lechuga', 'ciboulette', 'albahaca', 'perejil', 'menta', 'lechuga'];
let caja = 'b', surco = MEZCLA.slice(0, 6);
const suelta = (y, solo) => $(`[data-su="${y}"] .su`).outerHTML.replace('class="su"', `class="su ${solo}"`);
function huerto() {
  const c = CAJ[caja], n = surco.length, orden = Object.keys(YU), falta = c.cupo - n; surco.sort((a, b) => orden.indexOf(a) - orden.indexOf(b));
  $('.huerta').dataset.caja = caja; $('.huerta').style.setProperty('--n', c.cupo);
  $('#surco').innerHTML = Array.from({ length: c.cupo }, (_, i) => surco[i] ? `<li><button type="button" data-quita="${i}" aria-label="Sacar ${YU[surco[i]].n}">${suelta(surco[i], i < c.cupo / 2 ? 'solo-e' : 'solo-l')}</button></li>` : '<li></li>').join('');
  $$('[data-yuyo]').forEach(b => b.disabled = !falta);
  const seca = surco.some(y => YU[y].agua === 1), moja = surco.some(y => YU[y].agua === 2);
  $('#ctip').textContent = falta ? `${falta === 1 ? 'Falta 1 planta' : `Faltan ${falta} plantas`} para completar el cajón.` : 'Cajón completo. Tocá una planta para sacarla y poner otra.' + (seca && moja ? ' Romero, orégano y tomillo piden menos agua, por eso van juntos de un lado.' : '');
  $('#csumar').disabled = falta > 0; $('#csumar').textContent = `Agregar por ${plata(c.p)}`;
}
function plantar(y) { if (surco.length < CAJ[caja].cupo) { surco.push(y); huerto(); } }
function arrancar(i) { surco.splice(i, 1); huerto(); ($('#surco button') || $('[data-yuyo]')).focus(); }
$$('[name=cajon]').forEach(r => r.onchange = () => { caja = r.value; surco = MEZCLA.slice(0, CAJ[caja].cupo); huerto(); });
$('#cmezcla').onclick = () => { surco = MEZCLA.slice(0, CAJ[caja].cupo); huerto(); };
$('#csumar').onclick = () => { const k = `cajon-${caja}:${surco.join(',')}`; carro[k] = Math.min(99, (carro[k] || 0) + 1); pintar(); dcarro.showModal(); };
huerto();

// Servicio en casa: precios de EJEMPLO, para ajustar con Mayra
const SERV = { depto: { max: 6, base: 60000, m2: 160000, riego: 120000, riegoM2: 12000 }, casa: { max: 20, base: 90000, m2: 85000, desde: 6, m2b: 65000, riego: 250000, riegoM2: 8000 }, celular: 190000 };
let pres = {};
function calcular() {
  const f = $('#calc'), que = f.que.value, donde = f.donde.value, s = SERV[donde], cel = f.smart.value === '1', m = $('#m2'), conR = que !== 'huerta', conH = que !== 'riego', r5 = n => Math.round(n / 5000) * 5000, det = [];
  m.max = s.max; const n = +m.value;
  $('#m2v').textContent = n + ' m²'; $('#friego').hidden = !conR; $('#rexp').textContent = cel ? 'Mide la humedad de la tierra, riega solo cuando hace falta y lo manejás desde el celular.' : 'Un programador riega todos los días a la hora que elijas.';
  if (conH) det.push([donde === 'depto' ? 'Cajones, tierra, plantas y armado' : 'Preparar la tierra, plantas y armado', r5(s.base + s.m2 * Math.min(n, s.desde || 99) + (s.m2b || 0) * Math.max(0, n - (s.desde || 99)))]);
  if (conR) { det.push(['Riego por goteo instalado', r5(s.riego + s.riegoM2 * n)]); if (cel) det.push(['Sensor de humedad y control por celular', SERV.celular]); }
  const t = det.reduce((a, x) => a + x[1], 0); pres = { det, t, n, donde, que };
  $('#det').innerHTML = det.map(([a, b]) => `<li><span>${a}</span><span>${plata(b)}</span></li>`).join(''); $('#est').textContent = plata(t);
  const e = $('.escena'); e.classList.toggle('conriego', conR); e.classList.toggle('concel', conR && cel); e.dataset.donde = donde;
  const pl = Math.min(8, 3 + Math.ceil(n / 3)), ys = ['lechuga', 'romero', 'albahaca', 'verdeo', 'perejil', 'oregano', 'lechuga', 'menta'];
  $('#cantero').innerHTML = ys.slice(0, pl).map((y, i) => `<li>${suelta(y, i < pl / 2 ? 'solo-e' : 'solo-l')}</li>`).join('');
}
$('#calc').oninput = calcular; $('#calc').onsubmit = e => e.preventDefault(); calcular();
const QUE = { todo: 'una huerta desde cero con riego automático', huerta: 'una huerta desde cero', riego: 'automatizar el riego de mi huerta' }, DON = { depto: 'depto o balcón', casa: 'casa con patio' };
$('#visita').onclick = () => { $('#vres').textContent = `Quiero ${QUE[pres.que]}, en ${DON[pres.donde]}, de ${pres.n} m². Estimado: ${plata(pres.t)}.`; $('#fvis').hidden = false; $('#vlisto').hidden = true; $('#dvis').showModal(); };
$('#fvis').onsubmit = e => {
  e.preventDefault(); const nom = $('#vnom').value.trim(), bar = $('#vbar').value.trim(), dia = $('#vdia').value.trim(), err = (t, s) => { $('#verr').textContent = t; $(s).focus(); };
  if (nom.length < 2) return err('Escribí tu nombre.', '#vnom'); if (bar.length < 3) return err('Escribí tu barrio y ciudad.', '#vbar'); $('#verr').textContent = '';
  const cod = codigo(), t = [`¡Hola Mi lado plantil! Soy ${nom}. Quiero ${QUE[pres.que]}. Mi pedido es el ${cod}:`, '', `Lugar: ${DON[pres.donde]}, ${pres.n} m², en ${bar}`, ...pres.det.map(([a, b]) => `• ${a}: ${plata(b)}`), `Estimado de la web: ${plata(pres.t)}`, ...(dia ? [`Días que me quedan bien: ${dia}`] : []), '', '¿Cuándo pueden venir a verlo?'].join('\n');
  $('#vped').textContent = cod; $('#vmsj').textContent = t; $('#vwsp').href = `https://wa.me/${TELEFONO}?text=${encodeURIComponent(t)}`; $('#fvis').hidden = true; $('#vlisto').hidden = false;
};
pintar();
