// Taller: en qué paso está cada producto pagado, su ficha, el archivo para imprimir y la carga a mano de pedidos
const ETAPA = { diseno: ['Diseñar', 'Mandar la muestra'], ok: ['Esperando el visto bueno', 'Ya la aprobó'], imprimir: ['Imprimir', 'Ya está impreso'], armar: ['Armar', 'Terminado'], listo: ['Listo', ''] }, PASOS = Object.keys(ETAPA);
const etapaDe = i => ETAPA[i.etapa] ? i.etapa : 'diseno', enTaller = () => PED.filter(p => p.estado === 'pagado').flatMap(p => p.pedido_items.map(i => ({ p, i })));
const faltan = p => { if (!p.para_el) return null; const [a, m, d] = p.para_el.split('-').map(Number), h = new Date(); return Math.round((Date.UTC(a, m - 1, d) - Date.UTC(h.getFullYear(), h.getMonth(), h.getDate())) / 864e5); };
const cuando = p => { const n = faltan(p); if (n === null) return ['Sin fecha', '']; if (n < 0) return [n === -1 ? 'Atrasado 1 día' : `Atrasado ${-n} días`, 'tarde']; if (n < 2) return [n ? 'Para mañana' : 'Para hoy', 'ya']; const [a, m, d] = p.para_el.split('-').map(Number); return [new Date(a, m - 1, d).toLocaleDateString('es-AR', { weekday: 'short', day: 'numeric', month: 'short' }), '']; };

// Dibujo de cada producto, con el mismo código que usa la tienda
const imagenes = {}, imagen = u => imagenes[u] ||= new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = u; });
let letrasListas; const conLetras = () => letrasListas ||= cargarLetras(LETREM);
const DETAPA = ['ag', 'cu', 'bj', 'gr', 'pe'], partes = i => String(i.ref || '').split(':'), tapaDe = i => DETAPA.includes(partes(i)[0]) ? partes(i)[1] : null;
const foto = i => { const [k, a] = partes(i); if (k === 'pr') return COMPRAS.propios.find(p => String(p.id) === a)?.foto || 'img/simbolo.svg'; return { en: 'img/enmarcado.webp', ra: { bebe: 'img/enmarcado-bebe.webp', recibida: 'img/enmarcado-recibida.webp' }[a] || 'img/enmarcado-fotos.webp', ev: 'img/tarjeta-lirios.webp', fo: 'img/foto1.webp', tc: 'img/ej-shine-n.webp', st: 'img/ej-shine-n.webp', co: `img/combo-${a}.webp`, li: 'img/cosidos.webp' }[k] || 'img/simbolo.svg'; };
async function dibujo(i, c) {
  await conLetras(); const [k, a] = partes(i), d = i.diseno || {};
  if (tapaDe(i)) return componerTapa(c, await imagen(`img/t/${a === 'propia' ? 'perla' : a}.webp`), { ...DISENO, ...d }, false);
  if (k === 're') { for (const n of [a, a + '-espalda']) remera[n] = await imagen(`img/remera-${n}.webp?v=2`); c.width = 1000; c.height = 1090; pintarRem(c, { c: a, lado: d.z || 'grande', texto: d.x || '', tinta: d.k || '#7b2460', letra: d.l }); return c; }
  if (k === 'ta') { c.width = 1000; c.height = 900; pintarTaza(c, await imagen(`img/taza-${a}.webp?v=3`), { c: a, ...d }); return c; }
  if (k === 'to') { c.width = 1000; c.height = 1180; pintarTote(c, await imagen(`img/tote-${a}.webp`), { c: a, ...d }); return c; }
  const im = await imagen(foto(i)); c.width = 800; c.height = 800; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 800, 800); if (im) { const w = im.width || 600, h = im.height || 600, llena = /webp/.test(im.src) && !/ej-/.test(im.src), e = llena ? Math.max(800 / w, 800 / h) : Math.min(560 / w, 560 / h); g.drawImage(im, 400 - w * e / 2, 400 - h * e / 2, w * e, h * e); } return c;
}

// Tablero
function pintarTaller() {
  const T = enTaller(), ns = PED.filter(p => p.estado === 'pagado').map(faltan).filter(n => n !== null);
  $('#tres').innerHTML = [['Pedidos atrasados', ns.filter(n => n < 0).length], ['Para hoy', ns.filter(n => n === 0).length], ['En los próximos 7 días', ns.filter(n => n > 0 && n < 8).length], ['Productos en el taller', T.filter(x => etapaDe(x.i) !== 'listo').reduce((s, x) => s + x.i.cantidad, 0)]].map(([a, b], k) => `<div${!k && b ? ' class="tarde"' : ''}><dt>${a}</dt><dd>${b}</dd></div>`).join('');
  $('#tnada').hidden = T.length > 0; $('#tablero').hidden = !T.length;
  $('#tablero').innerHTML = PASOS.map(e => {
    const l = T.filter(x => etapaDe(x.i) === e).sort((a, b) => (a.p.para_el || '9').localeCompare(b.p.para_el || '9') || a.p.creado.localeCompare(b.p.creado));
    return `<section class="col" data-e="${e}" aria-label="${ETAPA[e][0]}"><h2>${ETAPA[e][0]}<span>${l.length}</span></h2>${l.map(({ p, i }) => { const [t, c] = cuando(p), resto = p.pedido_items.filter(x => etapaDe(x) !== 'listo').length;
      return `<article class="pz" draggable="true" data-i="${i.id}"><button type="button" class="abre" data-abre><canvas width="112" height="140" aria-hidden="true"></canvas><span><strong>${i.cantidad} x ${esc(i.nombre)}</strong><small>${esc(i.diseno?.x ? `«${i.diseno.x}»` : i.detalle)}</small><small>${esc(p.cliente)} <span class="nb">${esc(p.codigo)}</span></small></span></button><p class="cu ${c}">${t}</p>${e !== 'listo' ? `<button type="button" class="b linea" data-sigue>${ETAPA[e][1]}</button>` : resto ? `<p class="esp">${resto === 1 ? 'Falta 1 producto' : `Faltan ${resto} productos`} de este pedido</p>` : `<button type="button" class="b" data-avisa>${p.entrega === 'retiro' ? 'Avisar que está listo' : 'Avisar que salió'}</button>`}</article>`; }).join('') || '<p class="vac">Nada por ahora</p>'}</section>`;
  }).join('');
  $$('#tablero .pz').forEach(async a => { const x = buscar(+a.dataset.i), c = $('canvas', a), v = await dibujo(x.i, document.createElement('canvas')), e = Math.min(112 / v.width, 140 / v.height), g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.clearRect(0, 0, 112, 140); g.drawImage(v, 56 - v.width * e / 2, 70 - v.height * e / 2, v.width * e, v.height * e); });
}
const buscar = id => { for (const p of PED) { const i = p.pedido_items.find(x => x.id === id); if (i) return { p, i }; } };
async function mover(i, e) { if (!ETAPA[e] || etapaDe(i) === e) return; try { await datos.item(i.id, { etapa: e }); i.etapa = e; } catch { avisar('No se pudo guardar el cambio.'); } pintar(); }
function mandarMuestra(p, i) { wa(p, `¡Hola ${p.cliente.trim().split(/\s+/)[0]}! Te paso la muestra de tu pedido ${p.codigo}: ${i.nombre}${i.diseno?.x ? `, «${i.diseno.x}»` : ''}. Fijate bien el nombre, la letra y el color. ¿Lo hacemos así?`); }
async function sigue({ p, i }) { const e = etapaDe(i); if (e === 'diseno') { mandarMuestra(p, i); await bajar(await dibujo(i, document.createElement('canvas')), nombreArchivo(p, i, 'muestra')); avisar('Bajó la imagen de la muestra: adjuntala en el chat.'); } await mover(i, PASOS[PASOS.indexOf(e) + 1]); }
$('#tablero').onclick = async e => { const a = e.target.closest('.pz'); if (!a) return; const x = buscar(+a.dataset.i); if (e.target.closest('[data-abre]')) return ficha(x); if (e.target.closest('[data-sigue]')) return sigue(x); if (e.target.closest('[data-avisa]')) { await accion(x.p, 'enviado', x.p.seguimiento || ''); pintar(); } };
let llevo = null; const tab = $('#tablero');
tab.ondragstart = e => { const a = e.target.closest('.pz'); if (a) { llevo = +a.dataset.i; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', ''); } };
tab.ondragover = e => { const c = e.target.closest('.col'); if (llevo === null || !c) return; e.preventDefault(); $$('.col', tab).forEach(x => x.classList.toggle('va', x === c)); };
tab.ondrop = e => { const c = e.target.closest('.col'); if (llevo === null || !c) return; e.preventDefault(); const x = buscar(llevo); llevo = null; if (x) mover(x.i, c.dataset.e); };
tab.ondragend = () => { llevo = null; $$('.col', tab).forEach(x => x.classList.remove('va')); };

// Archivo para imprimir: PNG transparente a 300 puntos por pulgada, con la medida guardada adentro
const PPP = 300, nombreArchivo = (p, i, t) => `${p.codigo}-${llano(i.nombre).replace(/[^a-z0-9]+/g, '-')}-${t}.png`;
const crc = b => { let c = ~0; for (const x of b) { c ^= x; for (let k = 0; k < 8; k++) c = c >>> 1 ^ (c & 1 ? 0xedb88320 : 0); } return ~c >>> 0; };
async function conMedida(c) {
  const b = new Uint8Array(await (await new Promise(r => c.toBlob(r, 'image/png'))).arrayBuffer()), t = new Uint8Array(21), v = new DataView(t.buffer), m = Math.round(PPP / .0254);
  v.setUint32(0, 9); t.set([112, 72, 89, 115], 4); v.setUint32(8, m); v.setUint32(12, m); t[16] = 1; v.setUint32(17, crc(t.subarray(4, 17)));
  return new Blob([b.subarray(0, 33), t, b.subarray(33)], { type: 'image/png' });
}
async function bajar(c, nombre) { const a = document.createElement('a'); a.href = URL.createObjectURL(await conMedida(c)); a.download = nombre; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
function recortar(c) {
  const w = c.width, h = c.height, D = c.getContext('2d').getImageData(0, 0, w, h).data; let a = w, b = -1, u = h, v = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (D[(y * w + x) * 4 + 3] > 4) { if (x < a) a = x; if (x > b) b = x; if (y < u) u = y; if (y > v) v = y; }
  if (b < 0) return null; const [o, g] = lienzo(b - a + 1, v - u + 1); g.drawImage(c, -a, -u); return o;
}
// Qué archivos salen de un producto: [clave, título, ancho máximo en cm o null si es la hoja A5 entera]
function archivos(i) {
  const [k] = partes(i), d = i.diseno; if (!d || (!d.x && !d.d)) return [];
  if (tapaDe(i)) return [['tapa', 'Texto de la tapa, hoja A5', null]];
  if (k === 're') return { ambas: [['chica', 'Frente chica', 9], ['espalda', 'Espalda grande', 28]], chica: [['chica', 'Frente chica', 9]] }[d.z] || [['grande', 'Frente grande', 28]];
  if (k === 'ta') return [['taza', 'Estampa de la taza', 8]];
  return k === 'to' ? [['tote', 'Estampa de la bolsa', 26]] : [];
}
async function arte(i, clave, cm) {
  await conLetras(); const d = i.diseno, px = Math.round((cm || 14.8) / 2.54 * PPP);
  if (clave === 'tapa') return componerTapa(document.createElement('canvas'), null, { ...DISENO, ...d }, partes(i)[1] === 'propia', px / AW);
  if (clave === 'taza') { const [c, g] = lienzo(px, Math.ceil(px * 560 / 760)); g.scale(px / 760, px / 760); planoTaza(g, d); return recortar(c); }
  if (clave === 'tote') { const im = await imagen(`img/tote-${partes(i)[1]}.webp`), aw = 1090 * im.width / im.height, k = px / (aw * .68), [c, g] = lienzo(Math.ceil(aw * .8 * k), Math.ceil(1090 * .5 * k)); g.setTransform(k, 0, 0, k, -(500 - aw * .4) * k, -(34 + 1090 * .44) * k); pintarTote(c, im, { c: partes(i)[1], ...d }, true); return recortar(c); }
  const m = ESTAMPA[clave], im = await imagen(`img/remera-${partes(i)[1]}${clave === 'espalda' ? '-espalda' : ''}.webp?v=2`), aw = px / m[2], alto = aw * im.height / im.width * m[3], [c, g] = lienzo(Math.ceil(px * 1.1), Math.ceil(alto * 1.4)); ponerTexto(g, d.x, d.l, d.k, c.width / 2, c.height / 2, px, alto, aw * m[4]); return recortar(c);
}

// Ficha de un producto
function ficha({ p, i }) {
  const [t, c] = cuando(p), A = archivos(i), propia = partes(i)[1] === 'propia' || i.diseno?.i;
  $('#pcont').innerHTML = `<div class="pv"><canvas id="pcan" role="img" aria-label="Vista del producto"></canvas></div><div class="pd"><h2 id="ptit">${i.cantidad} x ${esc(i.nombre)}</h2><p>${esc(p.cliente)}, pedido ${esc(p.codigo)} <span class="cu ${c}">${t}</span></p><p class="dato">${esc(i.detalle) || 'Sin detalle'}</p>${p.notas ? `<p class="dato">Nota del cliente: ${esc(p.notas)}</p>` : ''}${p.nota_interna ? `<p class="dato">Nota interna: ${esc(p.nota_interna)}</p>` : ''}
  <div class="dos"><label>Paso<select id="ppaso">${PASOS.map(e => `<option value="${e}"${e === etapaDe(i) ? ' selected' : ''}>${ETAPA[e][0]}</option>`).join('')}</select></label><label>Entregar el pedido el<input type="date" id="pfecha" value="${esc(p.para_el)}"></label></div>
  <h3>Para imprimir</h3>${A.map(([k, n, cm]) => `<div class="arch" data-k="${k}"><span>${n}</span>${cm ? `<label>Ancho en cm<input type="number" min="3" max="${partes(i)[0] === 'to' ? 32 : partes(i)[0] === 'ta' ? 20 : 36}" step=".5" value="${cm}"></label>` : '<span></span>'}<button type="button" class="b" data-baja>Descargar</button></div>`).join('')}
  <p class="ay">${propia ? 'La clienta manda su imagen por WhatsApp: usá ese archivo original. ' : ''}${A.length ? tapaDe(i) ? 'PNG transparente, para poner sobre tu archivo original de la tapa.' : 'PNG transparente a 300 ppp. El ancho es el máximo: si el texto es corto, sale más angosto, igual que en la vista.' : propia ? '' : 'Este producto no lleva un diseño armado en la tienda.'}</p>
  <div class="acc"><button type="button" class="b linea" id="pmues">Mandar la muestra</button><button type="button" class="b linea" id="phoja">Hoja de taller</button></div></div>`;
  dibujo(i, $('#pcan')); const d = $('#pieza'); d.scrollTop = 0; d.showModal();
  $('#ppaso').onchange = e => mover(i, e.target.value);
  $('#pfecha').onchange = async e => { if (await cambiar(p, { para_el: e.target.value || null })) { avisar('Fecha guardada.'); pintar(); } };
  $('#pmues').onclick = async () => { mandarMuestra(p, i); await bajar(await dibujo(i, document.createElement('canvas')), nombreArchivo(p, i, 'muestra')); };
  $('#phoja').onclick = () => hojaTaller(p);
  $$('[data-baja]', d).forEach(b => b.onclick = async () => { const f = b.closest('.arch'), n = $('input', f), cm = n ? Math.max(3, Math.min(+n.max, +n.value || 0)) : null; if (n) n.value = cm; b.disabled = true; b.textContent = 'Armando…'; try { const a = await arte(i, f.dataset.k, cm); if (!a) throw 0; await bajar(a, nombreArchivo(p, i, f.dataset.k + (cm ? `-${cm}cm` : '-a5'))); } catch { avisar('No se pudo armar el archivo. Probá con un ancho menor.'); } b.disabled = false; b.textContent = 'Descargar'; });
}
// Hoja con todo el pedido, para tener en la mesa de trabajo
async function hojaTaller(p) {
  const F = await Promise.all(p.pedido_items.map(async i => { const v = await dibujo(i, document.createElement('canvas')), e = Math.min(1, 520 / v.height), [c, g] = lienzo(v.width * e, v.height * e); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(v, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', .85); }));
  $('#hoja').innerHTML = `<div class="hc"><strong>${esc(p.codigo)}</strong><span>${esc(p.cliente)}</span><b>${p.para_el ? 'Entregar: ' + cuando(p)[0] + ` (${p.para_el.split('-').reverse().join('/')})` : 'Sin fecha de entrega'}</b></div><p>${p.entrega === 'retiro' ? 'Retira en Córdoba' : `${p.entrega === 'uber' ? 'Uber Moto a' : p.entrega === 'encomienda' ? 'Encomienda Alta Córdoba a' : 'Andreani a'} ${esc(p.localidad || 'confirmar')}`}${p.notas ? `. Nota: ${esc(p.notas)}` : ''}${p.nota_interna ? `. Interna: ${esc(p.nota_interna)}` : ''}</p>${p.pedido_items.map((i, n) => `<div class="hi"><img src="${F[n]}" alt=""><div><strong>${i.cantidad} x ${esc(i.nombre)}</strong><p>${esc(i.detalle)}</p><p class="ck">${['Diseño', 'Aprobado', 'Impreso', 'Armado', 'Revisado'].map(x => `<span><i></i>${x}</span>`).join('')}</p></div></div>`).join('')}`;
  await Promise.all($$('#hoja img').map(i => i.decode().catch(() => 0))); print();
}
$$('dialog [data-x]').forEach(b => b.onclick = () => b.closest('dialog').close());

// Cargar un pedido a mano
const VENTA = [...Object.entries(INTERIOR).map(([k, n]) => ['ag:' + k, n[1], k]), ...CANTHOJAS.map(n => ['cu:' + n, `Cuaderno anillado de ${n} hojas`, 'cuaderno' + n]), ['bj', 'Bullet journal 2027', 'bullet'], ['gr', 'Diario de gratitud', 'gratitud'], ['pe', 'Cuaderno pediátrico', 'pediatrico'], ['re:negra', 'Remera negra', 'remera'], ['re:blanca', 'Remera blanca', 'remera'], ['to:cruda', 'Totebag cruda', 'tote'], ['to:negra', 'Totebag negra', 'tote'], ['ta:blanca', 'Taza blanca', 'taza'], ['ta:negra', 'Taza negra', 'taza'], ['en:foto', 'Enmarcado', 'enmarcado'], ['ra:otro', 'Ramo enmarcado con fotos', 'ramo'], ['ev:otro', 'Tarjetas para evento', 'eventos'], ['tc:marca', 'Tarjetas de presentación', 'tarjetas'], ...Object.entries(STICKER).map(([k, n]) => ['st:' + k, 'Plancha A4 de stickers, ' + n[0], k]), ['fo:fotos', 'Impresión de fotos', 'fotos'], ...Object.entries(COMBO).map(([k, n]) => ['co:' + k, n[0], k]), ['li:pedido', 'Pedido de librería', 'libreria'], ['ot', 'Otro', '']];
const opc = (l, v) => l.map(([k, n]) => `<option value="${esc(k)}"${k === v ? ' selected' : ''}>${esc(n)}</option>`).join('');
const filaAlta = () => `<fieldset class="fila"><legend>Producto</legend><div class="dos"><label>Qué es<select data-c="q">${opc(VENTA)}</select></label><label data-s="tapa">Tapa<select data-c="t"></select></label><label data-s="z" hidden>Dónde va la estampa<select data-c="z">${opc([['ambas', 'Frente chica y espalda grande'], ['grande', 'Solo frente, grande'], ['chica', 'Solo frente, chica']])}</select></label><label data-s="x">Texto (opcional)<input data-c="x" maxlength="60" autocomplete="off"></label><label data-s="x">Letra<select data-c="l"></select></label><label data-s="x">Color del texto<select data-c="k"></select></label><label data-s="d" hidden>Dibujo<select data-c="d">${opc([['', 'Ninguno'], ['corazon', 'Corazón'], ['flor', 'Flor'], ['estrella', 'Estrella']])}</select></label><label>Detalle<input data-c="det" maxlength="200" placeholder="Talle, hojas, medida" autocomplete="off"></label><label>Cantidad<input data-c="n" type="number" min="1" max="999" value="1"></label><label>Precio por unidad<input data-c="p" type="number" min="0" step="100" placeholder="A definir"></label></div><button type="button" class="txt" data-saca>Quitar este producto</button></fieldset>`;
const precioDe = k => k && (k.startsWith('pr:') ? COMPRAS.propios.find(p => 'pr:' + p.id === k)?.precio : M?.prod[k]?.precio !== undefined ? M.prod[k].precio : PROD.find(x => x.id === k)?.precio ?? PRECIO[k]);
function ajustarFila(f, primera) {
  const v = n => $(`[data-c="${n}"]`, f), q = v('q').value, k = q.split(':')[0], tapa = DETAPA.includes(k), estampa = ['re', 'to', 'ta'].includes(k), s = (n, si) => $$(`[data-s="${n}"]`, f).forEach(e => e.hidden = !si);
  s('tapa', tapa); s('x', tapa || estampa); s('z', k === 're'); s('d', k === 'to' || k === 'ta');
  if (primera) { v('t').innerHTML = opc(TAPAS.filter(t => (t.c === 'ped') === (k === 'pe')).map(t => [t.id, t.n])); v('l').innerHTML = opc(Object.entries(estampa ? LETREM : LETRA).map(([a, b]) => [a, b[0]])); v('k').innerHTML = estampa ? opc(TINTAS.map(([n, h]) => [h, n]), /negra/.test(q) ? '#f9b9cd' : '#7b2460') : opc(Object.entries(TINTA).map(([a, b]) => [a, b[0]])); v('p').value = precioDe(VENTA.find(x => x[0] === q)[2]) || ''; }
}
function sumarFila() { $('#aitems').insertAdjacentHTML('beforeend', filaAlta()); ajustarFila($('#aitems').lastElementChild, true); sacables(); }
const sacables = () => $$('#aitems [data-saca]').forEach((b, _, l) => b.hidden = l.length < 2);
$$('[data-nuevo]').forEach(b => b.onclick = () => { $('#falta').reset(); $('#falta .msg').textContent = ''; $('#aitems').innerHTML = ''; $('#aloc').hidden = true; const n = parseInt(AJ.dias); if (n > 0) $('#falta').para_el.value = fechaISO(new Date(Date.now() + n * 864e5)); sumarFila(); $('#alta').showModal(); $('#alta').scrollTop = 0; });
$('#amas').onclick = sumarFila;
$('#aitems').onclick = e => { if (e.target.closest('[data-saca]')) { e.target.closest('.fila').remove(); sacables(); } };
$('#aitems').onchange = e => { if (e.target.dataset.c === 'q') ajustarFila(e.target.closest('.fila'), true); };
$('#falta').entrega.onchange = e => $('#aloc').hidden = e.target.value === 'retiro';
$('#falta').onsubmit = async e => {
  e.preventDefault(); const f = e.target, m = $('.msg', f), num = f.whatsapp.value.replace(/\D/g, ''), mal = (t, c) => { m.textContent = t; c.focus(); };
  if (f.cliente.value.trim().length < 2) return mal('Escribí el nombre.', f.cliente); if (num.length < 8 || num.length > 15) return mal('Escribí el WhatsApp con código de área.', f.whatsapp);
  const items = $$('#aitems .fila').map(r => {
    const v = n => $(`[data-c="${n}"]`, r).value.trim(), q = v('q'), [k, b] = q.split(':'), nom = VENTA.find(x => x[0] === q)[1], x = v('x'), t = DETAPA.includes(k), es = ['re', 'to', 'ta'].includes(k), tapa = t && TAPAS.find(y => y.id === v('t')), L = es ? LETREM : LETRA, col = es ? TINTAS.find(y => y[1] === v('k'))[0] : t ? TINTA[v('k')][0] : '';
    const diseno = t ? { x, l: v('l'), c: v('k'), p: k === 'pe' ? 'abajo' : 'centro', e: 'si' } : es ? { x, l: v('l'), k: v('k'), z: k === 're' ? v('z') : '', d: k === 'to' || k === 'ta' ? v('d') : '', i: 0 } : null;
    return { ref: k === 'ag' ? `ag:${v('t')}:${b}` : t ? `${k}:${v('t')}` : q, nombre: nom, cantidad: Math.max(1, Math.min(999, Math.round(+v('n')) || 1)), precio: v('p') === '' ? null : Math.max(0, Math.round(+v('p'))), detalle: [tapa?.n, v('det'), (t || es) && x && `«${x}», letra ${L[v('l')][0].toLowerCase()} en ${col.toLowerCase()}`, k === 're' && $('[data-c="z"]', r).selectedOptions[0].text.toLowerCase(), (k === 'to' || k === 'ta') && v('d') && 'con ' + DIBUJO[v('d')][0]].filter(Boolean).join(', '), diseno };
  });
  const pagado = f.pagado.checked; if (pagado && items.some(i => i.precio === null)) return mal('Para marcarlo como pagado, poné el precio de cada producto.', $$('[data-c="p"]', f).find(x => x.value === ''));
  const codigo = 'EL-' + Array.from(crypto.getRandomValues(new Uint8Array(5)), n => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[n % 32]).join(''), b = $('button.b:not(.linea)', f); b.disabled = true;
  try { await datos.crear({ codigo, cliente: f.cliente.value.trim(), whatsapp: f.whatsapp.value.trim(), origen: f.origen.value, entrega: f.entrega.value, localidad: f.entrega.value === 'retiro' ? null : f.localidad.value.trim() || null, para_el: f.para_el.value || null, nota_interna: f.nota_interna.value.trim() || null, estado: pagado ? 'pagado' : 'nuevo', pagado_el: pagado ? new Date().toISOString() : null, total_productos: items.reduce((s, i) => s + (i.precio || 0) * i.cantidad, 0), pedido_items: items }); $('#alta').close(); filtro = pagado ? 'pagado' : 'nuevo'; await traer(); avisar(`Pedido ${codigo} guardado${pagado ? ' y en el taller' : ''}.`); } catch { m.textContent = 'No se pudo guardar. Probá de nuevo.'; }
  b.disabled = false;
};
$('#cero').onclick = async () => { if (await preguntar('¿Borrar lo que cargaste de prueba y volver a los ejemplos?')) { localStorage.removeItem(CAJA); location.reload(); } };

arrancar();
