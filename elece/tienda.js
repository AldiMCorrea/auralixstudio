// Elecé: catálogo, ficha, probador de remeras, carrito y pedido por WhatsApp
const $ = (s, p = document) => p.querySelector(s), $$ = (s, p = document) => [...p.querySelectorAll(s)];
const plata = n => '$' + n.toLocaleString('es-AR'), llano = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const esc = t => String(t ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), porId = Object.fromEntries(TAPAS.map(t => [t.id, t]));
const waUrl = t => `https://wa.me/${TELEFONO}?text=${encodeURIComponent(t)}`, CONS = 'A consultar', tiene = (o, k) => typeof k === 'string' && Object.hasOwn(o, k);
const api = (ruta, op = {}) => fetch(`${SB}/rest/v1/${ruta}`, { ...op, headers: { apikey: SBKEY, 'Content-Type': 'application/json' } });
$$('[data-wa]').forEach(a => { a.href = waUrl(a.dataset.wa); a.target = '_blank'; a.rel = 'noopener'; });
const color = v => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
const contar = (e, d) => document.dispatchEvent(new CustomEvent('elece', { detail: [e, d] })); // lo escucha contador.js
const abrir = d => { $$('dialog[open]').forEach(x => x !== d && x.close()); if (!d.open) d.showModal(); d.scrollTop = 0; };
$$('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d || e.target.closest('.cerrar')) d.close(); }));

// Pestañas: un servicio a la vez. El # de la dirección abre la pestaña, y atrás vuelve a la anterior
const pest = $$('[role=tab]'), barraP = $('.pest'), esPest = id => pest.some(b => b.getAttribute('aria-controls') === id);
function activar(id) { pest.forEach(b => { const p = b.getAttribute('aria-controls'), si = p === id; b.setAttribute('aria-selected', si); b.tabIndex = si ? 0 : -1; $('#' + p).hidden = !si; if (si) barraP.scrollLeft = b.offsetLeft - (barraP.clientWidth - b.offsetWidth) / 2; }); }
function irA(id, subir = true) { if (location.hash !== '#' + id) history.pushState(null, '', '#' + id); activar(id); contar('seccion', id); const w = $('#servicios'); if (subir || w.getBoundingClientRect().top < 0) w.scrollIntoView({ behavior: 'instant' }); }
const deHash = () => { const id = location.hash.slice(1); activar(esPest(id) ? id : 'tapas'); if (esPest(id)) contar('seccion', id); return esPest(id); };
barraP.onclick = e => { const b = e.target.closest('[role=tab]'); if (b) irA(b.getAttribute('aria-controls'), false); };
barraP.onkeydown = e => { const l = pest.filter(b => !b.hidden), n = l.length, i = l.indexOf(document.activeElement), j = { ArrowRight: (i + 1) % n, ArrowLeft: (i + n - 1) % n, Home: 0, End: n - 1 }[e.key]; if (i < 0 || j === undefined) return; e.preventDefault(); irA(l[j].getAttribute('aria-controls'), false); l[j].focus({ preventScroll: true }); };
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'), id = a?.getAttribute('href').slice(1); if (a && esPest(id)) { e.preventDefault(); irA(id); } });
addEventListener('popstate', deHash); deHash(); addEventListener('load', () => { if (deHash()) $('#servicios').scrollIntoView({ behavior: 'instant' }); });

// Video de portada: una filmación de 8 escenas de 2,8 s. El cartel dice qué se ve y abre esa pestaña
{
  const v = $('.fuente'), lienzo = $('.peli'), caja = $('.ahora'), dice = $('.dice', caja), link = $('a', caja), bot = $('button', caja), chica = matchMedia('(max-width:820px)'), ESCENAS = [
    ['tapas', 'Agendas', 'Escribí tu nombre y mirala en 3D antes de pedirla.', 'Diseñar la mía'],
    ['tapas', 'Florales y pediátricos', 'Cuadernos para seguir los controles de tu bebé, y tapas con flores.', 'Ver tapas'],
    ['remeras', 'Remeras', 'Con tu logo chico adelante y grande en la espalda.', 'Probar mi remera'],
    ['eventos', 'Invitaciones', 'La invitación, el sobre y las tarjetas de tu fiesta.', 'Ver modelos'],
    ['marca', 'Tarjetas de presentación', 'Con tu logo, tus datos y el diseño incluido.', 'Armar lo mío'],
    ['ramo', 'Tu ramo enmarcado', 'El ramo de tu día especial, en vidrio y con tus fotos.', 'Guardar mi ramo'],
    ['enmarcados', 'Títulos enmarcados', 'El original, o una copia más chica que hacemos nosotros.', 'Ver marcos'],
    ['fotos', 'Fotos', 'Las mandás desde el celular y las imprimimos.', 'Imprimir fotos']];
  let pausa = matchMedia('(prefers-reduced-motion:reduce)').matches || !!navigator.connection?.saveData, visible = true, lista = false, n = 0;
  const seguir = () => { if (!lista) return; if (!pausa && visible) { if (!v.getAttribute('src')) elegir(); v.play().catch(() => {}); } else v.pause(); };
  const elegir = () => { v.src = `img/portada-${chica.matches ? 'm' : 'd'}.mp4?v=3`; };
  const boton = () => { caja.classList.toggle('quieto', pausa); bot.setAttribute('aria-label', pausa ? 'Reproducir el video' : 'Pausar el video'); };
  // El video trae el color y, al lado o abajo, la opacidad en grises. Acá se unen: el fondo del banner es el de la página (--banner)
  const gl = lienzo.getContext('webgl', { premultipliedAlpha: true, antialias: false });
  let dibujar = () => {};
  if (gl) {
    const parte = (tipo, s) => { const x = gl.createShader(tipo); gl.shaderSource(x, s); gl.compileShader(x); return x; }, pr = gl.createProgram();
    gl.attachShader(pr, parte(gl.VERTEX_SHADER, 'attribute vec2 p;varying vec2 u;void main(){u=vec2(p.x,1.-p.y);gl_Position=vec4(p*2.-1.,0.,1.);}'));
    gl.attachShader(pr, parte(gl.FRAGMENT_SHADER, 'precision highp float;varying vec2 u;uniform sampler2D t;uniform vec2 e,m;void main(){vec2 q=clamp(u*e,m,e-m);float a=clamp((texture2D(t,q+(vec2(1.)-e)).g-.015)/.97,0.,1.);gl_FragColor=vec4(min(texture2D(t,q).rgb,vec3(a)),a);}'));
    gl.linkProgram(pr); gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'p'); gl.linkProgram(pr); gl.useProgram(pr); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
    const e = gl.getUniformLocation(pr, 'e'), m = gl.getUniformLocation(pr, 'm');
    dibujar = () => { const W = v.videoWidth, H = v.videoHeight; if (!W || v.readyState < 2) return; const lado = v.src.includes('portada-m'), w = lado ? W / 2 : W, h = lado ? H : H / 2; if (lienzo.width !== w || lienzo.height !== h) { lienzo.width = w; lienzo.height = h; gl.viewport(0, 0, w, h); } gl.uniform2f(e, lado ? .5 : 1, lado ? 1 : .5); gl.uniform2f(m, 1 / W, 1 / H); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, v); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); lienzo.classList.add('ok'); lienzo.parentNode.classList.add('viva'); };
    lienzo.addEventListener('webglcontextlost', () => { dibujar = () => {}; lienzo.classList.remove('ok'); lienzo.parentNode.classList.remove('viva'); });
  }
  let ultimo = -1;
  const cuadro = () => { if (v.paused) { girando = false; return; } if (v.currentTime !== ultimo) { ultimo = v.currentTime; dibujar(); } requestAnimationFrame(cuadro); };
  let girando = false;
  v.muted = true; v.addEventListener('playing', () => { if (!girando) { girando = true; cuadro(); } });
  setInterval(() => { const i = Math.floor(v.currentTime / 2.8 + .17) % 8; if (i !== n) { n = i; dice.classList.add('cambia'); setTimeout(() => { const [id, h, p, b] = ESCENAS[n]; $('h2', dice).textContent = h; $('p', dice).textContent = p; link.textContent = b; link.setAttribute('href', '#' + id); dice.classList.remove('cambia'); }, 200); } }, 120);
  bot.onclick = () => { pausa = !pausa; boton(); seguir(); };
  chica.addEventListener('change', () => { lienzo.classList.remove('ok'); lienzo.parentNode.classList.remove('viva'); v.removeAttribute('src'); seguir(); });
  new IntersectionObserver(e => { visible = e.at(-1).isIntersecting; seguir(); }, { threshold: .05 }).observe(lienzo);
  boton(); addEventListener('load', () => { lista = true; seguir(); });
}

// Catálogo
let col = 'todas', enteras = false;
$('#cols').innerHTML = [['todas', 'Todas'], ...Object.entries(COLEC)].map(([k, n]) => `<button type="button" data-c="${k}">${n}</button>`).join('');
// Lo elegido en «Qué va adentro»: la tapa se abre con ese interior y muestra su precio
let interior = 'semana', hojasEl = '50';
const NOMINT = { ...INTERIOR, ...LIBRO }, claveP = (k, n = '50') => k === 'cuaderno' ? 'cuaderno' + n : k;
$('#tipos').innerHTML = Object.entries(NOMINT).map(([k, [n]]) => `<button type="button" data-t="${k}">${n}</button>`).join('');
const elegirInt = k => { interior = k; if (col === 'ped') col = 'todas'; pintar(); };
$('#tipos').onclick = e => { const k = e.target.dataset.t; if (k) elegirInt(k); };
const desde = t => { const p = PRECIO[t.c === 'ped' ? 'pediatrico' : claveP(interior)]; return p ? (t.c === 'ped' ? '' : interior === 'semana' ? 'Desde ' : '') + plata(p) : 'Precio a consultar'; };
function pintar() {
  const q = llano($('#q').value.trim()).split(/\s+/).filter(Boolean).map(x => x.length > 4 ? x.replace(/s$/, '') : x);
  const l = TAPAS.filter(t => !t.oculto && t.c !== 'propia' && (col === 'todas' || t.c === col) && q.every(x => llano(`${t.n} ${t.d} ${COLEC[t.c]} ${tr(t.n)} ${tr(t.d)} ${tr(COLEC[t.c])} ${t.c === 'ped' ? 'cuaderno pediatrico bebe notebook' : 'agenda cuaderno planner notebook'}`).includes(x)));
  $$('#cols button').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === col)); $$('#tipos button').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === interior)); $('#tipos').hidden = col === 'ped';
  const corta = !enteras && col === 'todas' && !q.length && l.length > 8; $('#vermas').parentNode.hidden = !corta; $('#vermas').textContent = `Ver las ${l.length} tapas`;
  const mia = !porId.propia.oculto && !porId.propia.agotado && col === 'todas' && !q.length ? `<button type="button" class="tapa mia" data-ver="propia"><span class="fot"><svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 16V5M7.5 9.5 12 5l4.5 4.5M4.5 15v3a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-3"/></svg><b>Subí tu foto o tu diseño</b></span><span class="et"><strong>Tu propia tapa</strong><small>${desde(porId.propia)}</small></span></button>` : '';
  $('#grilla').innerHTML = mia + (corta ? l.slice(0, 7) : l).map(t => `<button type="button" class="tapa${t.agotado ? ' no' : ''}" data-ver="${t.id}"><span class="fot"><img src="${t.foto}" width="800" height="1000" loading="lazy" alt=""></span><span class="et"><strong>${t.n}</strong><small>${t.agotado ? 'Sin stock' : desde(t)}</small></span></button>`).join('');
  $('#nada').hidden = l.length > 0;
  $$('[data-p]').forEach(b => b.textContent = plata(PRECIO[b.dataset.p]));
}
const ponerCol = c => { col = c; $('#q').value = ''; pintar(); };
$('#cols').onclick = e => { const c = e.target.dataset.c; if (c) { col = c; pintar(); } };
$('#q').oninput = () => { if ($('#q').value) col = 'todas'; pintar(); };
$('#todas').onclick = () => ponerCol('todas');
$('#vermas').onclick = () => { enteras = true; pintar(); $$('.tapa')[8]?.focus({ preventScroll: true }); };
$$('[data-col]').forEach(a => a.addEventListener('click', () => ponerCol(a.dataset.col)));
$('#grilla').onclick = e => { const b = e.target.closest('[data-ver]'); if (b) ver(b.dataset.ver, { desde: $('.fot', b) }); };
$('#grilla').addEventListener('pointerover', () => { motor(); }, { once: true });
$$('[data-disenar]').forEach(b => b.onclick = e => { e.preventDefault(); ver(b.dataset.disenar); });

// Ficha: el código del producto guarda lo elegido, por ejemplo ag:oceano:semana:2027:blanca
const FECHA = { 2027: 'con fechas 2027', perpetua: 'perpetua, sin fechas' }, RAYA = { liso: 'liso', punteado: 'punteado', rayado: 'rayado', cuadriculado: 'cuadriculado' }, HOJA = { blanca: 'hojas blancas', natural: 'hojas naturales' };
const radios = (n, t, o) => `<fieldset data-g="${n}"><legend>${t}</legend><div class="op">${o.map(([v, l, x], i) => `<label><input type="radio" name="${n}" value="${v}"${i ? '' : ' checked'}><span>${l}${x ? `<small>${x}</small>` : ''}</span></label>`).join('')}</div></fieldset>`;
const val = n => $(`[name=${n}]:checked`)?.value;
const describir = d => d.x ? `«${d.x}», letra ${LETRA[d.l][0].toLowerCase()} en ${TINTA[d.c][0].toLowerCase()}, ${LUGAR[d.p][0].toLowerCase()}${d.e === 'no' ? '' : ', con etiqueta'}` : '';
const limpiar = o => ({ x: String(o.x ?? '').slice(0, 60), l: tiene(LETRA, o.l) ? o.l : 'clasica', c: tiene(TINTA, o.c) ? o.c : 'ciruela', p: tiene(LUGAR, o.p) ? o.p : 'centro', e: o.e === 'no' ? 'no' : 'si' });
// Link de un diseño: #tapa=oceano&s=semana:2027:blanca&x=Sofía&l=clasica&c=ciruela&p=centro&e=si
const linkDe = (id, d) => { const [k, a, ...r] = id.split(':'), q = new URLSearchParams({ tapa: a }); if (k !== 'pe') q.set('s', (k === 'ag' ? r : [{ cu: 'cuaderno', bj: 'bullet', gr: 'gratitud' }[k], ...r]).join(':')); if (d?.x) for (const c of ['x', 'l', 'c', 'p', 'e']) q.set(c, d[c]); return `${location.origin}${location.pathname}#${q.toString().replaceAll('%3A', ':')}`; };
const avisar = t => { const a = $('#aviso'); a.textContent = t; if (a.showPopover) { if (a.matches(':popover-open')) a.hidePopover(); a.showPopover(); } a.classList.add('va'); clearTimeout(avisar.t); avisar.t = setTimeout(() => { a.classList.remove('va'); a.matches(':popover-open') && a.hidePopover(); }, 3200); };
const traer = u => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = u; }), planas = {}, plana = id => planas[id] ||= traer(`img/t/${id}.webp`);
let modulo, letras, motor = () => modulo ||= import('./estudio.js?v=9').catch(() => { modulo = null; return null; });
const CLARO = matchMedia('(prefers-reduced-motion:reduce)'), PLATA = ['margaritas', 'margaritas-celeste', 'petalos', 'rayas', 'negro'], quieta = () => CLARO.matches;
let agenda = null, fotoMia = null, turno = 0;
// o: { cod, d, i } para editar algo del carrito, { cod, d } desde un link
function ver(id, o = {}) { contar('tapa', id);
  const t = porId[id]; if (!t || t.oculto) return; const ped = t.c === 'ped', propia = id === 'propia', p = k => PRECIO[k] ? plata(PRECIO[k]) : CONS, d = { ...DISENO, ...(ped ? { p: 'abajo' } : {}), ...(o.d ? limpiar(o.d) : {}), z: 1, dx: .5, dy: .5 }, editar = o.i !== undefined, mio = ++turno; let q = editar ? carro[o.i].c : 1, vista = '2d', plano2 = null;
  const lista = (n, l) => `<div class="op chico">${l.map(([v, h]) => `<label><input type="radio" name="${n}" value="${v}"${d[n.slice(1)] === v ? ' checked' : ''}><span>${h}</span></label>`).join('')}</div>`;
  $('#fcont').innerHTML = `<div class="estudio"><img class="poster" src="${propia ? 'img/t/perla.webp' : t.foto}" width="800" height="1000" alt=""${propia ? ' hidden' : ''}><canvas id="f3" tabindex="0" role="img" aria-label="Vista previa de la agenda. Con las flechas la girás."></canvas><canvas id="f2" hidden role="img" aria-label="Vista previa de la tapa"></canvas>
  <div class="vista vidrio" role="group" aria-label="Qué querés ver"><button type="button" data-v="0" aria-pressed="true">Tapa</button><button type="button" data-v="1" aria-pressed="false">Por dentro</button></div><p class="pista" aria-hidden="true">Arrastrá para girarla</p>
  <div class="accs"><button type="button" class="vidrio" id="fcom"${propia ? ' hidden' : ''}>Compartir</button><button type="button" class="vidrio" id="fimg">Guardar<span> imagen</span></button></div></div>
  <div class="fd"><div class="fdt"><h2 id="ft">${t.n}</h2><p>${ped ? 'Cuaderno pediátrico. ' : ''}${t.d}</p></div>
  ${propia ? `<div class="sube"><label class="boton" for="fsub">Subir foto o diseño</label><input type="file" id="fsub" accept="image/png,image/jpeg,image/webp" class="oculto"></div><p class="nota" id="fnot" role="status">Queda en tu teléfono: después nos la mandás por WhatsApp. Cuanto más grande, mejor sale impresa.</p><div class="ajuste" id="faj" hidden><label>Tamaño<input type="range" data-a="z" min="1" max="2.6" step=".01" value="1"></label><label>Mover de lado<input type="range" data-a="dx" min="0" max="1" step=".01" value=".5"></label><label>Mover de alto<input type="range" data-a="dy" min="0" max="1" step=".01" value=".5"></label></div>` : ''}
  <label class="campo">${ped ? 'Nombre para la tapa (opcional)' : 'Nombre o frase para la tapa (opcional)'}<input id="fx" maxlength="60" autocomplete="off" placeholder="Escribilo y miralo en la tapa" value="${esc(d.x)}"></label>
  <div class="letras" id="flet"${d.x ? '' : ' hidden'}><fieldset><legend>Letra</legend>${lista('dl', Object.entries(LETRA).map(([k, [n, f]]) => [k, `<i style="font-family:'${f}'">${n}</i>`]))}</fieldset>
  <fieldset><legend>Color</legend><div class="mues">${Object.entries(TINTA).map(([k, [n, h]]) => `<label title="${n}"><input type="radio" name="dc" value="${k}" aria-label="${n}"${d.c === k ? ' checked' : ''}><span style="--k:${h}"></span></label>`).join('')}</div></fieldset>
  <fieldset><legend>Lugar</legend>${lista('dp', Object.entries(LUGAR).map(([k, [n]]) => [k, n]))}</fieldset><fieldset><legend>Fondo</legend>${lista('de', [['si', 'Con etiqueta'], ['no', 'Directo en la tapa']])}</fieldset></div>
  ${ped ? '' : `<fieldset data-g="ft"><legend>Qué va adentro</legend>${[['Agendas', ['semana', 'dia', 'turnos']], ['Para tu profesión', ['docente', 'estudiante', 'emprendedora', 'manicura', 'lashista', 'abogado']], ['Cuadernos y diarios', Object.keys(LIBRO)]].map(([g, l]) => `<p class="sub">${g}</p><div class="op">${l.map(v => `<label><input type="radio" name="ft" value="${v}"${v === interior ? ' checked' : ''}><span>${NOMINT[v][0]}${PRECIO[claveP(v)] ? `<small>${plata(PRECIO[claveP(v)])}</small>` : ''}</span></label>`).join('')}</div>`).join('')}</fieldset>` + radios('fn', 'Cantidad de hojas', CANTHOJAS.map(n => [n, n + ' hojas', p('cuaderno' + n)])).replace(`value="${hojasEl}"`, `value="${hojasEl}" checked`) + radios('ff', 'Fechas', [['2027', '2027'], ['perpetua', 'Perpetua']]) + radios('fr', 'Hojas del cuaderno', [['liso', 'Lisas'], ['punteado', 'Punteadas'], ['rayado', 'Rayadas'], ['cuadriculado', 'Cuadriculadas']]) + radios('fh', 'Papel', [['blanca', 'Blanco'], ['natural', 'Natural de caña']])}
  <p class="nota">Vista ilustrativa. Antes de imprimir te mandamos la muestra.</p>
  <div class="pagar"><p class="fp" id="fpr" aria-live="polite"></p><div class="comprar"><div class="cant"><button type="button" data-q="-1" aria-label="Quitar uno">−</button><span id="fq">1</span><button type="button" data-q="1" aria-label="Sumar uno">+</button></div><button type="button" class="boton" id="fa"${t.agotado ? ' disabled' : ''}>${t.agotado ? 'Sin stock' : editar ? 'Guardar cambios' : 'Agregar al carrito'}</button></div></div></div>`;
  const F = $('#fcont'), f3 = $('#f3'), f2 = $('#f2'), marcar = (n, v) => { const r = $(`[name=${n}][value="${v}"]`, F); if (r) r.checked = true; };
  if (o.cod && !ped) { const [k, , b, c, h] = o.cod.split(':'); if (k === 'cu') { marcar('ft', 'cuaderno'); marcar('fr', b); marcar('fh', c); marcar('fn', h || '50'); } else if (k === 'ag') { marcar('ft', b); marcar('ff', c); marcar('fh', h); } else { marcar('ft', k === 'bj' ? 'bullet' : 'gratitud'); marcar('fh', b); } }
  const cod = () => ped ? `pe:${id}` : val('ft') === 'cuaderno' ? `cu:${id}:${val('fr')}:${val('fh')}:${val('fn')}` : LIBRO[val('ft')] ? `${val('ft') === 'bullet' ? 'bj' : 'gr'}:${id}:${val('fh')}` : `ag:${id}:${val('ft')}:${val('ff')}:${val('fh')}`;
  const act = () => { if (!ped) { const c = val('ft') === 'cuaderno'; $('[data-g=ff]').hidden = !INTERIOR[val('ft')]; $('[data-g=fr]').hidden = $('[data-g=fn]').hidden = !c; } const pr = datosDe(cod()).precio; $('#fpr').textContent = pr ? plata(pr * q) : 'Precio por WhatsApp'; $('#fq').textContent = q; };
  // Dibujo: la tapa y las hojas se arman una sola vez y las usa el 3D o, si no hay, el canvas plano
  const base = () => propia ? fotoMia : plano2, sigue = () => mio === turno, hojasDe = () => componerHojas(ped ? { tipo: 'ped' } : { tipo: val('ft'), raya: val('fr'), fechas: val('ft') === 'bullet' ? '2027' : INTERIOR[val('ft')] ? val('ff') : '', hoja: val('fh') });
  let dentro = false; const plano = () => { if (dentro) { const [a, b] = hojasDe(); f2.width = AW * 2; f2.height = AH; const g = f2.getContext('2d'); g.drawImage(a, 0, 0); g.drawImage(b, AW, 0); } else componerTapa(f2, base(), d, propia); };
  const tapa = () => { if (vista === '3d') agenda.tapa(componerTapa(document.createElement('canvas'), base(), d, propia), { metal: ped || PLATA.includes(id) ? '#e4dfe6' : '#c08a4c', elastico: propia ? '#3a1230' : null }); else plano(); }, hojas = () => { if (vista === '3d') agenda.hojas(hojasDe(), !ped && val('fh') === 'natural' ? '#efe5d0' : '#fbf3ea'); else plano(); };
  const mirar = si => { if (dentro === si) return; dentro = si; $$('[data-v]', F).forEach(b => b.setAttribute('aria-pressed', (b.dataset.v === '1') === si)); if (vista === '3d') agenda.abrir(si); else plano(); };
  $$('[data-v]', F).forEach(b => b.onclick = () => mirar(b.dataset.v === '1'));
  let cuadro = 0; const redibujar = () => { cancelAnimationFrame(cuadro); cuadro = requestAnimationFrame(() => sigue() && tapa()); };
  F.onchange = e => { const n = e.target.name; if (/^d[lcpe]$/.test(n)) { d[n.slice(1)] = e.target.value; mirar(false); redibujar(); } else if (/^f[tfrhn]$/.test(n)) { act(); hojas(); mirar(!(n === 'ft' && e.target.value === 'cuaderno')); } };
  $('#fx').oninput = () => { d.x = $('#fx').value.trim(); $('#flet').hidden = !d.x; mirar(false); redibujar(); };
  $$('[data-a]', F).forEach(r => r.oninput = () => { d[r.dataset.a] = +r.value; mirar(false); redibujar(); });
  if (propia) { $('#faj').hidden = !fotoMia; $('#fsub').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; const u = URL.createObjectURL(f), im = await traer(u); if (!im) { URL.revokeObjectURL(u); $('#fnot').textContent = 'No pudimos abrir ese archivo. Probá con un JPG o PNG.'; return; }
    const k = Math.min(1, 1800 / Math.max(im.naturalWidth, im.naturalHeight)), [c, g] = lienzoDe(im.naturalWidth * k, im.naturalHeight * k); g.drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); fotoMia = c; $('#faj').hidden = false; const chica = Math.min(im.naturalWidth, im.naturalHeight) < 1000; $('#fnot').textContent = chica ? 'Esa imagen es chica y puede salir borrosa. Si tenés una más grande, mejor.' : 'Lista. Acomodala con los controles y después mandánosla por WhatsApp.'; mirar(false); redibujar(); }; }
  $$('[data-q]', F).forEach(b => b.onclick = () => { q = Math.max(1, Math.min(99, q + +b.dataset.q)); act(); });
  f3.onkeydown = e => { const g = { ArrowLeft: -.4, ArrowRight: .4 }[e.key]; if (g && vista === '3d') { e.preventDefault(); agenda.girar(g); } };
  f3.addEventListener('pointerdown', () => $('.pista', F).classList.add('no'), { once: true });
  $('#fcom').onclick = async () => { const url = linkDe(cod(), d); if (navigator.share && matchMedia('(pointer:coarse)').matches) { try { await navigator.share({ title: `Elecé, ${t.n}`, text: tr(d.x ? `Mirá la agenda que armé: «${d.x}»` : `Mirá esta tapa: ${t.n}`), url }); } catch {} return; } try { await navigator.clipboard.writeText(url); avisar('Link copiado. Quien lo abra ve este mismo diseño.'); } catch { prompt(tr('Copiá este link:'), url); } };
  $('#fimg').onclick = () => { const c = vista === '3d' ? agenda.foto(color('--e2'), color('--e1')) : f2, a = document.createElement('a'); a.download = `elece-${id}.png`; a.href = c.toDataURL('image/png'); a.click(); };
  $('#fa').onclick = () => { if (propia && !fotoMia && !editar) { $('#fnot').textContent = 'Subí una foto o un diseño para agregarla. Si todavía no lo tenés, escribinos y la diseñamos.'; $('#fsub').focus(); return; }
    const dis = { ...limpiar(d) }; if (propia) { const m = document.createElement('canvas'), g = m.getContext('2d'); m.width = 144; m.height = 204; g.drawImage(componerTapa(document.createElement('canvas'), fotoMia, d, true), 0, 0, 144, 204); dis.m = fotoMia ? m.toDataURL('image/jpeg', .8) : carro[o.i]?.d?.m; }
    const x = [propia ? 'con mi imagen (la mando por WhatsApp)' : '', describir(dis)].filter(Boolean).join(', '); if (editar) { carro[o.i] = { id: cod(), c: q, x, d: dis }; pintarCarro(); abrir($('#carrito')); } else agregar(cod(), q, x, dis); };
  if (propia && editar && !fotoMia) $('#fnot').textContent = 'Para verla en la agenda, volvé a subir tu imagen. El pedido ya la tiene anotada.';
  act();
  const dlg = $('#ficha'), entrar = () => abrir(dlg), de = o.desde;
  if (de && document.startViewTransition && !quieta()) { de.style.viewTransitionName = 'tapa'; const tr = document.startViewTransition(() => { de.style.viewTransitionName = ''; $('.estudio', F).style.viewTransitionName = 'tapa'; entrar(); }); tr.finished.finally(() => { const e = $('.estudio', F); if (e) e.style.viewTransitionName = ''; }); } else entrar();
  (async () => {
    letras ||= ponerLetras(); const [m, im] = await Promise.all([motor(), propia ? null : plana(id), letras]); if (!sigue() || !dlg.open) return; plano2 = im;
    try { if (!m) throw 0; agenda?.fin(); agenda = null; agenda = m.crearAgenda(f3, { quieto: quieta(), pie: () => matchMedia('(max-width:820px)').matches ? 60 : 0 }); vista = '3d'; } catch { vista = '2d'; f3.hidden = true; f2.hidden = false; $('.pista', F).hidden = true; }
    tapa(); hojas(); if (dentro && vista === '3d') agenda.abrir(true); $('.estudio', F).classList.add('lista');
  })();
}
const lienzoDe = (w, h) => { const c = document.createElement('canvas'); c.width = Math.round(w); c.height = Math.round(h); return [c, c.getContext('2d')]; };
const ponerLetras = () => new Promise(r => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Allura&family=Anton&family=Baloo+2:wght@600&family=Graduate&family=Pacifico&family=Permanent+Marker&display=swap'; l.onload = () => cargarLetras().then(r); l.onerror = r; document.head.append(l); setTimeout(r, 2500); });
$('#ficha').addEventListener('close', () => { turno++; agenda?.fin(); agenda = null; });
// Un link con un diseño abre el estudio directamente
function deLink() { const h = location.hash.slice(1); if (!h.startsWith('tapa=')) return; const q = new URLSearchParams(h), id = q.get('tapa'); if (!tiene(porId, id) || id === 'propia') return; const s = (q.get('s') || '').split(':'), k = { cuaderno: 'cu', bullet: 'bj', gratitud: 'gr' }[s[0]], cod = `${k || 'ag'}:${id}:${(k ? s.slice(1) : s).join(':')}`; ver(id, { cod: datosDe(cod) ? cod : null, d: Object.fromEntries(q) }); }

// Carrito: queda guardado en este navegador
const IMGEN = (a, b) => `img/enmarcado${b === 'metal' ? '-metal' : a.startsWith('foto') ? '-' + a : ''}.webp`;
const EVENTO = { casamiento: ['casamiento', 'Nos casamos', 'Lucía y Martín'], quince: ['15 años', 'Mis 15 años', 'Sofía'], cumple: ['cumpleaños', 'Te invito a mi cumple', 'Julieta'], bautismo: ['bautismo', 'Mi bautismo', 'Benjamín'], baby: ['baby shower', 'Baby shower', 'Esperando a Emma'], otro: ['otro evento', 'Te invitamos', 'Nuestro evento'] }, FOTOEV = ['lirios', 'volado', 'encaje', 'vegetal'], ESTEV = { lirios: 'modelo sobre de lirios', volado: 'modelo volado y lacre', encaje: 'modelo encaje y perla', vegetal: 'modelo foto y papel vegetal', flores: 'estilo con flores', clasica: 'estilo clásico', ciruela: 'estilo color pleno' };
const DIA = { boda: 'de tu boda', bebe: 'del nacimiento de tu bebé', recibida: 'de tu recibida', otro: 'de tu día especial' };
const CUADRO = { bebe: ['enmarcado-bebe', 'Cuadro de vidrio con flores secas, huellitas, juguetes y la tarjeta de nacimiento de Emma'], recibida: ['enmarcado-recibida', 'Cuadro de vidrio con flores secas, birrete, diploma y tarjeta de recibida'] }, cuadro = d => CUADRO[d] || ['enmarcado-fotos', 'Cuadro de vidrio con flores secas y seis fotos familiares'];
const MARCO = { original: 'título original', copia: 'copia de título', foto: 'foto', fotos: 'varias fotos' }, ESTILO = { flores: 'con flores secas', metal: 'marco metálico, sin flores' };
const CLAVE = 'elece-carrito'; let carro = [];
// Productos que se cargan desde el panel, sección Elecé. Sin base conectada se leen de este mismo navegador; con base, queda una copia sin fotos para no perder el carrito al recargar
const FOTOOK = /^data:image\/(jpeg|png|webp);base64,[\w+/=]+$/; let PROPIOS = [];
const sanear = l => (Array.isArray(l) ? l : []).filter(p => p && /^\d{1,15}$/.test(p.id) && p.nombre && p.estado !== 'oculto').map(p => ({ id: String(p.id), nombre: String(p.nombre), descripcion: String(p.descripcion || ''), medidas: String(p.medidas || ''), material: String(p.material || ''), precio: p.precio > 0 ? Math.round(p.precio) : null, foto: FOTOOK.test(p.foto) ? p.foto : '', agotado: p.estado === 'agotado' }));
const FICHA = {}; // cambios hechos en el panel a lo que ya se vende
const aplicar = l => l.forEach(({ id, tipo, precio, estado, descripcion, medidas, material, foto }) => { if (tiene(CASA, id)) { if (tipo !== undefined || precio !== undefined) PRECIO[id] = precio > 0 ? precio : null; FICHA[id] = Object.fromEntries(Object.entries({ descripcion, medidas, material, foto: FOTOOK.test(foto) ? foto : null }).filter(x => typeof x[1] === 'string')); } else if (tiene(porId, id) && estado) { porId[id].agotado = estado === 'agotado'; porId[id].oculto = estado === 'oculto'; } });
if (!SB) try { aplicar(Object.entries(JSON.parse(localStorage.getItem('elece-panel-1'))?.prod || {}).map(([id, c]) => ({ ...c, id }))); } catch {}
const leerPropios = () => { try { PROPIOS = sanear(SB ? JSON.parse(localStorage.getItem('elece-propios')) : JSON.parse(localStorage.getItem('elece-panel-1'))?.compras?.propios); } catch { PROPIOS = []; } }; leerPropios();
const remeras = () => carro.filter(x => x.id.startsWith('re:')).reduce((s, x) => s + x.c, 0);
function datosDe(id, nrem = remeras()) {
  const [k, a, b, c, d] = String(id).split(':'), t = tiene(porId, a) ? porId[a] : null;
  if (k === 're') return ['negra', 'blanca'].includes(a) ? { n: 'Remera ' + a, det: '', precio: nrem >= MINREM ? PRECIO.remera : null, img: `img/remera-${a}.webp`, r: 1 } : null;
  if (k === 'to') return ['cruda', 'negra'].includes(a) ? { n: 'Totebag ' + a, det: '', precio: PRECIO.tote, img: `img/tote-${a}.webp`, r: 1 } : null;
  if (k === 'ta') return ['blanca', 'negra'].includes(a) ? { n: 'Taza ' + a, det: '', precio: PRECIO.taza, img: `img/taza-${a}.webp?v=3`, r: 1 } : null;
  if (k === 'en') return tiene(MARCO, a) && tiene(ESTILO, b) ? { n: 'Enmarcado de ' + MARCO[a], det: ESTILO[b], precio: PRECIO.enmarcado, img: IMGEN(a, b) } : null;
  if (k === 'ra') return tiene(DIA, a) ? { n: 'Ramo enmarcado con fotos', det: DIA[a], precio: PRECIO.ramo, img: `img/${cuadro(a)[0]}.webp` } : null;
  if (k === 'ev') return tiene(EVENTO, a) && tiene(ESTEV, b) ? { n: 'Tarjetas para ' + EVENTO[a][0], det: ESTEV[b], precio: PRECIO.eventos, ...(FOTOEV.includes(b) ? { img: `img/tarjeta-${b}.webp` } : { esc: 'ev', e: b }) } : null;
  if (k === 'tc') return { n: 'Tarjetas de presentación', det: 'diseño incluido', precio: PRECIO.tarjetas, esc: 'ma' };
  if (k === 'st') return tiene(STICKER, a) ? { n: 'Plancha A4 de stickers', det: `${STICKER[a][0].replace(/^[PFV]/, c => c.toLowerCase())}, diseño incluido`, precio: PRECIO[a], img: `img/sticker-${a}.webp` } : null;
  if (k === 'co') return tiene(COMBO, a) ? { n: COMBO[a][0], det: COMBO[a][1], precio: PRECIO[a], img: `img/combo-${a}.webp?v=2` } : null;
  if (k === 'li') return { n: 'Pedido de librería', det: '', precio: PRECIO.libreria, img: 'img/cosidos.webp' };
  if (k === 'pr') { const p = PROPIOS.find(p => p.id === a); return p && !p.agotado ? { n: p.nombre, det: [p.medidas, p.material].filter(Boolean).join(', '), precio: p.precio, img: p.foto || 'img/simbolo.svg' } : null; }
  if (k === 'fo') return { n: 'Impresión de fotos', det: '', precio: PRECIO.fotos, img: 'img/foto1.webp' };
  if (!t || t.oculto) return null;
  if (k === 'pe') return t.c === 'ped' ? { n: 'Cuaderno pediátrico', det: t.n, precio: PRECIO.pediatrico, img: t.foto } : null;
  if (t.c === 'ped') return null;
  if (k === 'ag') return tiene(INTERIOR, b) && tiene(FECHA, c) && tiene(HOJA, d) ? { n: INTERIOR[b][1], det: `${t.n}, ${FECHA[c]}, ${HOJA[d]}`, precio: PRECIO[b], img: t.foto } : null;
  if (k === 'bj' || k === 'gr') { const l = k === 'bj' ? 'bullet' : 'gratitud'; return tiene(HOJA, b) ? { n: LIBRO[l][1], det: `${t.n}, ${HOJA[b]}`, precio: PRECIO[l], img: t.foto } : null; }
  return k === 'cu' && tiene(RAYA, b) && tiene(HOJA, c) && (!d || CANTHOJAS.includes(d)) ? { n: `Cuaderno anillado de ${d || 50} hojas`, det: `${t.n}, ${RAYA[b]}, ${HOJA[c]}`, precio: PRECIO['cuaderno' + (d || 50)], img: t.foto } : null;
}
// Estampa de remera o totebag: x texto, l letra, k tinta, z lugar, d dibujo, i lleva imagen propia
const limpiarG = o => ({ x: String(o.x ?? '').slice(0, 60), l: tiene(LETREM, o.l) ? o.l : 'clasica', k: TINTAS.some(t => t[1] === o.k) ? o.k : '#7b2460', z: ['ambas', 'grande', 'chica'].includes(o.z) ? o.z : '', d: tiene(DIBUJO, o.d) ? o.d : '', i: o.i ? 1 : 0 });
try { carro = JSON.parse(localStorage.getItem(CLAVE) || '[]').filter(x => datosDe(x.id) && x.c > 0).map(x => ({ id: x.id, c: Math.min(999, Math.floor(x.c)), x: String(x.x || '').slice(0, 300), ...(x.d ? { d: { ...limpiar(x.d), ...(/^data:image\/jpeg;base64,[\w+/=]+$/.test(x.d.m) ? { m: x.d.m } : {}) } } : {}), ...(x.g ? { g: limpiarG(x.g) } : {}) })); } catch { carro = []; }
const suma = () => carro.reduce((s, x) => s + (datosDe(x.id).precio || 0) * x.c, 0), falta = () => carro.some(x => !datosDe(x.id).precio);
function agregar(id, c, x = '', d, g) { const y = carro.find(z => z.id === id && z.x === x && z.d?.m === d?.m); y ? y.c = Math.min(999, y.c + c) : carro.push({ id, c, x, ...(d ? { d } : {}), ...(g ? { g } : {}) }); pintarCarro(); contar('carrito'); abrir($('#carrito')); }
function pintarCarro() {
  try { localStorage.setItem(CLAVE, JSON.stringify(carro)); } catch {}
  const n = carro.reduce((s, x) => s + x.c, 0), r = remeras(); $$('.cuenta').forEach(e => e.textContent = n);
  $('#items').innerHTML = carro.map((x, i) => { const p = datosDe(x.id); return `<li>${p.esc ? `<div class="mini esc ${p.esc}"${p.e ? ` data-e="${p.e}"` : ` style="${escMa.getAttribute('style')}"`}>${$('.marcoesc .' + p.esc).innerHTML}</div>` : x.d?.x || x.d?.m ? `<canvas class="mt" data-m="${i}" width="144" height="204"></canvas>` : `<img${p.r ? ' class="r"' : ''} src="${esc(p.img)}" width="72" height="90" alt="">`}<div><strong>${esc(p.n)}</strong>${p.det ? `<small>${esc(p.det)}</small>` : ''}${x.x ? `<small>${p.r ? 'Estampa' : /^(en|ra|ev|tc|st|fo|co|li):/.test(x.id) ? 'Detalles' : 'Personalización'}: ${esc(x.x)}</small>` : ''}<small>${p.precio ? plata(p.precio * x.c) : CONS}</small><div class="cant"><button type="button" data-i="${i}" data-d="-1" aria-label="Quitar uno de ${esc(p.n)}">−</button><span>${x.c}</span><button type="button" data-i="${i}" data-d="1" aria-label="Sumar uno de ${esc(p.n)}">+</button></div><p class="lk"><button type="button" class="txt" data-i="${i}" data-d="0" aria-label="Eliminar ${esc(p.n)}">Eliminar</button>${/^(ag|cu|bj|gr|pe):/.test(x.id) ? `<button type="button" class="txt" data-ed="${i}" aria-label="Editar ${p.n}">Editar</button>` : ''}</p></div></li>`; }).join('');
  $$('.mt').forEach(async c => { const x = carro[c.dataset.m]; if (x.d.m) { const im = await traer(x.d.m); if (im) c.getContext('2d').drawImage(im, 0, 0, 144, 204); return; } letras ||= ponerLetras(); const [im] = await Promise.all([plana(x.id.split(':')[1]), letras]); c.getContext('2d').drawImage(componerTapa(document.createElement('canvas'), im, x.d), 0, 0, 144, 204); });
  $('#total').textContent = suma() ? plata(suma()) + (falta() ? ' + a consultar' : '') : CONS;
  $('#aclara').textContent = (r && r < MINREM ? `Con ${MINREM - r} ${MINREM - r === 1 ? 'remera' : 'remeras'} más, salen ${plata(PRECIO.remera)} cada una. ` : '') + 'El total final lo confirmamos por WhatsApp. El envío va aparte.';
  $('#lleno').hidden = !n; $('#vacio').hidden = !!n; $('#listo').hidden = true;
}
$('#items').onclick = e => { const ed = e.target.closest('[data-ed]'); if (ed) { const i = +ed.dataset.ed, x = carro[i]; return ver(x.id.split(':')[1], { cod: x.id, d: x.d, i }); } const b = e.target.closest('[data-i]'); if (!b) return; const i = +b.dataset.i, d = +b.dataset.d; carro[i].c = d ? Math.min(999, carro[i].c + d) : 0; if (carro[i].c < 1) carro.splice(i, 1); pintarCarro(); ($(`#items [data-i="${i}"][data-d="${d}"]`) || $('#carrito .cerrar')).focus(); };
$$('.abrecarro').forEach(b => b.onclick = () => { pintarCarro(); abrir($('#carrito')); });
$('[data-ir]').onclick = e => { $('#carrito').close(); irA(e.target.dataset.ir.slice(1)); };
$$('[name=en]').forEach(r => r.onchange = () => { const v = val('en'); $('#donde').hidden = v === 'retiro'; $('#donde span').textContent = v === 'uber' ? 'Dirección en Córdoba' : 'Localidad y provincia'; });

// Enmarcados
const ALTEN = { metal: 'Título universitario con marco metálico plateado, sin flores, sobre el escritorio de un estudio jurídico', t: 'Título universitario enmarcado entre dos vidrios, rodeado de flores secas violetas y blancas', foto: 'Foto familiar enmarcada entre dos vidrios, rodeada de flores secas violetas', fotos: 'Seis fotos familiares enmarcadas entre dos vidrios, con flores secas amarillas y rosadas' };
const notaMarco = () => { $('#en').textContent = (PRECIO.enmarcado ? `Desde ${plata(PRECIO.enmarcado)}. ` : 'El precio depende del tamaño y te lo pasamos por WhatsApp. ') + { original: 'Coordinamos con vos la entrega del original.', copia: 'Nos mandás una foto o un escaneo y hacemos la copia reducida.', foto: 'Nos mandás la foto por WhatsApp.', fotos: 'Nos mandás las fotos por WhatsApp.' }[val('eq')]; const metal = val('ef') === 'metal'; $('#ei').src = IMGEN(val('eq'), val('ef')); $('#ei').alt = metal ? ALTEN.metal : ALTEN[val('eq')] || ALTEN.t; };
$('#fen').onchange = notaMarco; $('#fen').onsubmit = e => { e.preventDefault(); agregar(`en:${val('eq')}:${val('ef')}`, 1, $('#ex').value.trim()); };

// Tarjetas para eventos
const cant = (s, n) => Math.max(1, Math.min(9999, parseInt($(s).value.replace(/\D/g, '')) || n)), escEv = $('#eventos .esc'); let suyo = false;
function pintarEv() { const n = $('#vn').value.trim(); const mo = val('ve'), foto = FOTOEV.includes(mo); escEv.dataset.e = mo; if (foto) $('.real', escEv).src = `img/tarjeta-${mo}.webp`; $('#vnota').textContent = (foto ? 'La foto es una muestra: la tuya va con tus nombres y tu fecha. ' : '') + 'El precio depende de la cantidad y el papel. Te lo pasamos por WhatsApp.'; $('.tx small', escEv).textContent = EVENTO[val('vt')][1]; $('.tx strong', escEv).textContent = n; $('.tx span', escEv).textContent = $('#vf').value.trim(); $('.tx strong', escEv).style.fontSize = ''; const l = Math.max(...n.split(/\s+/).map(p => p.length), n.length / 3); if (l > 8) $('.tx strong', escEv).style.fontSize = (val('ve') === 'flores' ? 32 : 56) / l + 'cqw'; }
$$('[name=vt]').forEach(r => r.onchange = () => { if (!suyo) $('#vn').value = tr(EVENTO[r.value][2]); pintarEv(); }); $$('[name=ve]').forEach(r => r.onchange = pintarEv); $('#vn').oninput = () => { suyo = true; pintarEv(); }; $('#vf').oninput = pintarEv;
$('#fev').onsubmit = e => { e.preventDefault(); agregar(`ev:${val('vt')}:${val('ve')}`, 1, [`${cant('#vq', 50)} unidades`, $('#vn').value.trim(), $('#vf').value.trim()].filter(Boolean).join(', ')); };

// Stickers y tarjetas de presentación
const COLMA = [['Ciruela', '#5a1746'], ['Rosa', '#ee8fae'], ['Negro', '#1b1719'], ['Verde', '#24523d'], ['Azul', '#1f4468'], ['Terracota', '#b4532f'], ['Dorado', '#c08f35']], escMa = $('#marca .esc'); let logoMa = '';
$('#mcol').innerHTML = COLMA.map(([n, h], i) => `<label title="${n}"><input type="radio" name="mh" value="${h}" aria-label="${n}"${i ? '' : ' checked'}><span style="--k:${h}"></span></label>`).join('');
const EJEMPLO = { auralix: ['AURALIX', 'auralixstudio.com', '#0b0e12', '#fff', 'Aldana Correa'], shine: ['Shine Nails', '@shine.nails.cba', '#d9ae80', '#1d1712', 'Shine Nails'] };
const img = u => { const i = new Image(); i.src = u; i.alt = ''; return i; };
function marcaEn(s, ej) {
  const E = EJEMPLO[ej], k = E ? E[2] : val('mh'), n = E ? E[0] : $('#mn').value.trim() || tr('Tu marca');
  s.style.setProperty('--k', E ? E[2] : k); s.style.setProperty('--kt', E ? E[3] : ['#ee8fae', '#c08f35'].includes(k) ? '#2b1024' : '#fff');
  $$('.mk', s).forEach(b => { const color = b.parentNode.matches('.frente,.s1'), src = ej === 'auralix' ? `img/ej-auralix-${color ? 'b' : 'n'}.svg` : ej === 'shine' ? 'img/ej-shine-n.webp' : logoMa; b.replaceChildren(src ? img(src) : n); b.style.fontSize = Math.min(1, 9 / Math.max(8, ...n.split(/\s+/).map(p => p.length))) + 'em'; });
  $('.qn', s).textContent = E ? E[4] : 'Nombre y Apellido'; $('.ct', s).textContent = E ? E[1] : $('#mc').value.trim() || tr('@tumarca');
}
const pintarMa = () => marcaEn(escMa, val('mj')), propia = () => { $('[name=mj][value=propia]').checked = true; pintarMa(); };
$$('[name=mj]').forEach(r => r.onchange = () => { pintarMa(); if (r.value === 'propia' && !logoMa) $('#mn').focus(); });
$('#mn').oninput = $('#mc').oninput = $('#mcol').onchange = propia; const NOTAMA = $('#mnota').textContent;
$('#mf').onchange = e => { const f = e.target.files[0]; if (!f) return; const u = URL.createObjectURL(f), i = new Image(); i.onload = () => { logoMa = u; $('#mx').hidden = false; $('#mnota').textContent = NOTAMA; propia(); }; i.onerror = () => { $('#mnota').textContent = 'No pudimos abrir ese archivo. Probá con un PNG o JPG.'; }; i.src = u; e.target.value = ''; };
$('#mx').onclick = () => { logoMa = ''; $('#mx').hidden = true; pintarMa(); };
// Stickers: una ficha por material
$('#lst').innerHTML = Object.entries(STITULO).map(([k, n]) => `<form class="combo" data-st="${k}"><img src="img/sticker-${k}.webp" width="1080" height="810" loading="lazy" alt=""><div class="cinf"><h3>${n}</h3><p>${STICKER[k][1]}</p><p class="pc" data-ps="${k}"></p><div class="par"><label class="campo">Qué querés en los stickers<input type="text" maxlength="140" autocomplete="off" placeholder="Ej.: mi logo, redondos de 5 cm"></label><label class="campo">Planchas A4<input inputmode="numeric" value="1"></label></div><button class="boton">Agregar al carrito</button></div></form>`).join('');
const pintarSt = () => $$('[data-ps]').forEach(e => { const p = PRECIO[e.dataset.ps]; e.textContent = p ? plata(p) + ' la plancha' : 'Precio a consultar'; });
$$('#lst form').forEach(f => f.onsubmit = e => { e.preventDefault(); const k = f.dataset.st; agregar('st:' + k, cant(`[data-st=${k}] [inputmode]`, 1), $('input[type=text]', f).value.trim()); });
$('#fma').onsubmit = e => { e.preventDefault(); const nm = $('#mn').value.trim(); if (!nm && !logoMa) { $('#mnota').textContent = 'Escribí el nombre de tu marca o subí tu logo para agregarla.'; return $('#mn').focus(); } $('#mnota').textContent = NOTAMA; propia(); const x = [logoMa ? 'con mi logo (lo mando por WhatsApp)' : `marca «${nm}»`, $('#mc').value.trim(), 'color ' + COLMA.find(c => c[1] === val('mh'))[0].toLowerCase()].filter(Boolean).join(', '); agregar('tc:marca', 1, [`${cant('#mk', 100)} unidades`, val('mf2') === 'doble' ? 'doble faz' : 'una faz', val('mt') === 'otro' ? 'otro tamaño' : val('mt'), x].join(', ')); };

// Ramo
$('#fra').onchange = e => { if (e.target.name !== 'rd') return; const [a, t] = cuadro(e.target.value); $('#rimg').src = `img/${a}.webp`; $('#rimg').alt = t; if ($('#rimg').getBoundingClientRect().bottom < innerHeight * .4) $('#rimg').parentNode.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); };
$('#fra').onsubmit = e => { e.preventDefault(); const f = $('#rfecha').value.trim(); agregar('ra:' + val('rd'), 1, [f && 'fecha: ' + f, $('#rmas').value.trim()].filter(Boolean).join(', ')); };

// Fotos
$('#ffo').onsubmit = e => { e.preventDefault(); const n = cant('#fk', 20); agregar('fo:fotos', 1, [n === 1 ? '1 foto' : n + ' fotos', $('#fd').value.trim()].filter(Boolean).join(', ')); };

// Combos y librería
const notaCo = () => { for (const k in COMBO) $(`[data-pc="${k}"]`).textContent = PRECIO[k] ? plata(PRECIO[k]) : 'Precio a consultar'; };
$$('#combos form').forEach(f => f.onsubmit = e => { e.preventDefault(); const k = f.dataset.co, t = $('input[type=text]', f).value.trim(); agregar('co:' + k, cant(`[data-co=${k}] [inputmode]`, 1), t && (k === 'empresa' ? `marca «${t}»` : t)); });
const tarjetaProd = (p, casa) => { const no = casa ? '' : ' translate="no"', f = p.foto || (casa && p.ir === 'marca' ? 'img/ej-shine-n.webp' : ''); return `<article class="combo prop"><div class="pfoto${p.foto ? '' : ' sin'}"><img src="${esc(f || 'img/simbolo.svg')}" alt="" loading="lazy"></div><div class="cinf"><h3${no}>${esc(p.nombre)}</h3>${p.descripcion ? `<p class="pdes"${no && !p.propio ? no : p.propio ? ' translate="no"' : ''}>${esc(p.descripcion)}</p>` : ''}${p.medidas || p.material ? `<dl>${p.medidas ? `<div><dt>Medidas</dt><dd${no}>${esc(p.medidas)}</dd></div>` : ''}${p.material ? `<div><dt>Material</dt><dd translate="no">${esc(p.material)}</dd></div>` : ''}</dl>` : ''}<p class="pc">${p.precio ? plata(p.precio) : 'Precio a consultar'}</p>${casa ? `<button type="button" class="boton" data-casa="${casa}" aria-label="Elegir ${esc(p.nombre)}">Elegir</button>` : `<button type="button" class="boton" data-pr="${p.id}"${p.agotado ? ' disabled' : ''}>${p.agotado ? 'Sin stock' : 'Agregar al carrito'}</button>`}</div></article>`; };
function pintarPropios() { $('#lpropios').innerHTML = PROPIOS.map(p => tarjetaProd(p)).join('') + Object.entries(CASA).map(([k, c]) => { const h = FICHA[k] || {}; return tarjetaProd({ ...c, ...h, foto: h.foto || c.foto, propio: typeof h.descripcion === 'string' && h.descripcion !== c.descripcion, precio: PRECIO[k] }, k); }).join(''); }
$('#lpropios').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.pr) return agregar('pr:' + b.dataset.pr, 1); const k = b.dataset.casa, c = CASA[k]; if (!c) return;
  if (k === 'pediatrico') ponerCol('ped'); else if (c.ir === 'tapas') { elegirInt(k.replace(/\d+$/, '')); if (/\d/.test(k)) hojasEl = k.slice(8); } irA(c.ir); if (c.ir === 'stickers') $(`[data-st=${k}]`).scrollIntoView({ block: 'start', behavior: 'instant' }); };
const propiosNuevos = () => { carro = carro.filter(x => datosDe(x.id)); pintarPropios(); pintarCarro(); };
if (SB) api('propios?select=id,nombre,descripcion,medidas,material,precio,estado,foto&order=id').then(r => r.ok ? r.json() : Promise.reject()).then(l => { PROPIOS = sanear(l); try { localStorage.setItem('elece-propios', JSON.stringify(l.map(({ foto, ...p }) => p))); } catch {} propiosNuevos(); }).catch(() => {});
else addEventListener('storage', e => { if (e.key === 'elece-panel-1') { leerPropios(); propiosNuevos(); } });
$('#fli').onsubmit = e => { e.preventDefault(); const t = $('#lt').value.trim().replace(/\s*\n\s*/g, ', '); if (!t) { $('#ln').textContent = 'Escribí qué necesitás para sumarlo al pedido.'; return $('#lt').focus(); } agregar('li:pedido', 1, t.slice(0, 280)); $('#lt').value = ''; };

// Pedido: lleva número EL-XXXXX. Con el panel conectado también se guarda ahí; si falla, igual sale por WhatsApp
let ultimo = {};
$('#lleno').onsubmit = e => {
  e.preventDefault(); const cliente = $('#cn').value.trim(), whatsapp = $('#cw').value.trim(), num = whatsapp.replace(/\D/g, ''), entrega = val('en'), localidad = entrega === 'retiro' ? '' : $('#cl').value.trim(), nota = $('#no').value.trim();
  const mal = cliente.length < 2 ? ['#cn', 'Escribí tu nombre.'] : num.length < 8 || num.length > 15 ? ['#cw', 'Escribí tu WhatsApp con código de área.'] : entrega !== 'retiro' && localidad.length < 3 ? ['#cl', entrega === 'uber' ? 'Escribí la dirección de entrega.' : 'Escribí tu localidad y provincia.'] : null;
  $('#cerr').textContent = mal ? mal[1] : ''; if (mal) return $(mal[0]).focus();
  const promos = $('#cp').checked, p = { cliente, whatsapp, entrega, localidad, nota, promos, items: carro.map(x => ({ id: x.id, cantidad: x.c, detalle: [datosDe(x.id).det, x.x].filter(Boolean).join('. '), diseno: x.g || (x.d ? limpiar(x.d) : null) })) }, firma = JSON.stringify(p);
  if (ultimo.firma !== firma) ultimo = { firma, codigo: 'EL-' + Array.from(crypto.getRandomValues(new Uint8Array(5)), n => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[n % 32]).join('') };
  const este = ultimo;
  if (SB && !este.ok) { este.ok = true; api('rpc/crear_pedido', { method: 'POST', keepalive: true, body: JSON.stringify({ p: { ...p, codigo: este.codigo } }) }).then(r => { if (!r.ok) este.ok = false; }).catch(() => { este.ok = false; }); }
  const url = waUrl([`¡Hola Elecé! Quiero hacer este pedido (${este.codigo}):`, '', ...carro.map(x => { const d = datosDe(x.id); return `• ${x.c} x ${d.n}${d.det ? ` (${d.det})` : ''}: ${d.precio ? plata(d.precio) + (x.c > 1 ? ' c/u' : '') : 'precio a consultar'}${x.x ? `\n  ${d.r ? 'Estampa' : /^(en|ra|ev|tc|st|fo|co|li):/.test(x.id) ? 'Detalles' : 'Personalización'}: ${x.x}` : ''}${x.d && !x.id.includes(':propia') && x.d.x ? `\n  Ver diseño: ${linkDe(x.id, x.d)}` : ''}`; }), '', suma() ? `Total estimado: ${plata(suma())}${falta() ? ' + lo que está a consultar' : ''}` : 'Total: a consultar', `Entrega: ${entrega === 'retiro' ? 'retiro en Duarte Quirós 609' : entrega === 'uber' ? 'Uber Moto en Córdoba, a ' + localidad : (entrega === 'encomienda' ? 'encomienda desde Alta Córdoba, a ' : 'Andreani a ') + localidad}`, `Nombre: ${cliente}`, `WhatsApp: ${whatsapp}`, ...(promos ? ['Promociones por WhatsApp: sí, quiero recibirlas'] : []), ...(nota ? [`Aclaraciones: ${nota}`] : []), ...(idioma === 'en' ? ['Idioma del cliente: inglés'] : []), '', '¿Me confirman el total y me pasan los datos para transferir?'].join('\n'));
  contar('pedido'); $('#otra').href = url; $('#nped').textContent = este.codigo; window.open(url, '_blank', 'noopener');
  $('#lleno').hidden = true; $('#listo').hidden = false; $('#carrito').scrollTop = 0; $('#listo h3').focus();
};
$('#nuevo').onclick = () => { carro = []; ultimo = {}; $('#no').value = ''; pintarCarro(); $('#carrito').close(); };

// Probador de remeras: todo se dibuja en el navegador
const lz = $('#lienzo'); let logo = null, tocado = false;
$('#rcol').innerHTML = TINTAS.map(([n, h], i) => `<label title="${n}"><input type="radio" name="rk" value="${h}" aria-label="${n}"${i ? '' : ' checked'}><span style="--k:${h}"></span></label>`).join('');
$('#rlet').innerHTML = Object.entries(LETREM).map(([k, [n, f]], i) => `<label><input type="radio" name="rt" value="${k}"${i ? '' : ' checked'}><span><i style="font-family:'${f}'">${n}</i></span></label>`).join('');
// Ejemplos: el mismo logo en versión clara para la negra y oscura para la blanca
const EJREM = { shine: 'Shine Nails', servitec: 'ServiTec', auralix: 'AURALIX' }, ejLogo = {}; let ejr = 'shine';
$('#rejs').innerHTML = ['negra', 'blanca'].flatMap(c => Object.entries(EJREM).map(([k, n]) => `<label title="${n}, ${c}"><input type="radio" name="rj" value="${k}:${c}" aria-label="Remera ${c} con el logo de ${n}"><span><canvas width="260" height="284"></canvas></span></label>`)).join('');
function dibujar() {
  const c = val('rc'); $$('[name=rj]').forEach(r => r.checked = r.value === `${ejr}:${c}`);
  pintarRem(lz, { c, lado: val('rl'), logo: ejr ? ejLogo[ejr + c] : logo, texto: $('#rt').value.trim() || tr('Tu marca'), tinta: val('rk'), ej: ejr, letra: val('rt') });
}
const ladoEj = k => k === 'auralix' ? 'grande' : 'ambas';
const miniRem = () => $$('[name=rj]').forEach(r => { const [k, c] = r.value.split(':'); pintarRem($('canvas', r.parentNode), { c, lado: ladoEj(k), logo: ejLogo[k + c], ej: k }); });
for (const k in EJREM) for (const c of ['negra', 'blanca']) { const i = ejLogo[k + c] = new Image(), v = c === 'negra' ? 'b' : 'n'; i.onload = () => { miniRem(); dibujar(); }; i.src = `img/ej-${k}-${v}.${k === 'auralix' ? 'svg' : 'webp'}`; }
$$('[name=rj]').forEach(r => r.onchange = () => { const [k, c] = r.value.split(':'); ejr = k; $(`[name=rc][value=${c}]`).checked = true; $(`[name=rl][value=${ladoEj(k)}]`).checked = true; tintaPor(c); dibujar(); });
const tintaPor = c => { if (!tocado) $(`[name=rk][value="${c === 'negra' ? '#f9b9cd' : '#7b2460'}"]`).checked = true; }, mia = () => { ejr = ''; dibujar(); };
for (const c of ['negra', 'blanca', 'negra-espalda', 'blanca-espalda']) { remera[c] = new Image(); remera[c].onload = () => { miniRem(); dibujar(); }; remera[c].src = `img/remera-${c}.webp?v=3`; }
document.fonts?.load('100px Gloock').then(dibujar, () => {});
$('#rtal').innerHTML = TALLES.map(t => `<div><b>${t}</b><div class="cant"><button type="button" data-t="${t}" data-d="-1" aria-label="Quitar una ${t}">−</button><input data-tal="${t}" inputmode="numeric" value="0" aria-label="Cantidad en talle ${t}"><button type="button" data-t="${t}" data-d="1" aria-label="Sumar una ${t}">+</button></div></div>`).join('');
const talle = t => $(`[data-tal="${t}"]`), nTalle = t => Math.max(0, Math.min(999, parseInt(talle(t).value) || 0)), cantRem = () => TALLES.reduce((s, t) => s + nTalle(t), 0);
const precioRem = () => { const n = cantRem(); $('#rp').textContent = !n ? `Podés mezclar talles: desde ${MINREM} en total salen ${plata(PRECIO.remera)} cada una.` : n >= MINREM ? `${n} remeras: ${plata(n * PRECIO.remera)}` : `Llevás ${n}. Desde ${MINREM} salen ${plata(PRECIO.remera)} cada una; por menos, te pasamos el precio por WhatsApp.`; };
$$('[name=rc]').forEach(r => r.onchange = () => { tintaPor(r.value); dibujar(); });
$$('[name=rl]').forEach(r => r.onchange = dibujar); $('#rcol').onchange = () => { tocado = true; mia(); }; $('#rt').oninput = mia; $('#rlet').onchange = mia;
new IntersectionObserver((e, o) => { if (!e.some(x => x.isIntersecting)) return; o.disconnect(); letras ||= ponerLetras(); letras.then(() => cargarLetras(LETREM)).then(dibujar); }).observe($('#remeras'));
const NOTA = $('#rn').textContent;
$('#rf').onchange = e => { const f = e.target.files[0]; if (!f) return; const u = URL.createObjectURL(f), i = new Image(); i.onload = () => { if (!i.width) { i.width = i.height = 600; } logo = i; $('#rx').hidden = false; $('#rn').textContent = NOTA; mia(); }; i.onerror = () => { $('#rn').textContent = 'No pudimos abrir ese archivo. Probá con un PNG o JPG.'; }; i.src = u; e.target.value = ''; };
$('#rx').onclick = () => { logo = null; $('#rx').hidden = true; mia(); };
$('#rtal').onclick = e => { const b = e.target.closest('[data-t]'); if (!b) return; talle(b.dataset.t).value = Math.max(0, Math.min(999, nTalle(b.dataset.t) + +b.dataset.d)); precioRem(); };
$('#rtal').oninput = precioRem; $('#rtal').addEventListener('focusin', e => { if (e.target.dataset.tal) e.target.select(); }); $('#rtal').addEventListener('focusout', e => { const t = e.target.dataset.tal; if (t) { e.target.value = nTalle(t); precioRem(); } });
$('#radd').onclick = () => { if (ejr && !logo && !$('#rt').value.trim()) { $('#rn').textContent = 'Ese logo es un ejemplo. Escribí tu marca o subí tu logo para agregarla.'; $('#rt').focus(); return mia(); } if (ejr) mia(); $('#rn').textContent = NOTA; const t = $('#rt').value.trim(), l = { ambas: 'frente chica y espalda grande', chica: 'solo frente, chica en el pecho', grande: 'solo frente, grande al centro' }[val('rl')]; const tela = $('#rmat').value.trim(); if (!cantRem()) { $('#rp').textContent = 'Elegí cuántas querés de cada talle para agregarlas.'; return talle(TALLES[1]).focus(); } const det = logo ? `mi logo, ${l} (lo mando por WhatsApp)` : t ? `«${t}», letra ${LETREM[val('rt')][0].toLowerCase()} en ${TINTAS.find(x => x[1] === val('rk'))[0].toLowerCase()}, ${l}` : 'estampa a definir'; for (const t of TALLES) if (nTalle(t)) agregar('re:' + val('rc'), nTalle(t), `talle ${t}, ${det}${tela ? ', material: ' + tela : ''}`, null, { x: logo ? '' : $('#rt').value.trim(), l: val('rt'), k: val('rk'), z: val('rl'), d: '', i: logo ? 1 : 0 }); TALLES.forEach(t => talle(t).value = 0); precioRem(); };
$('#rg').onclick = () => { const c = document.createElement('canvas'); c.width = lz.width; c.height = lz.height; const q = c.getContext('2d'); q.fillStyle = color('--e2'); q.fillRect(0, 0, c.width, c.height); q.drawImage(lz, 0, 0); const a = document.createElement('a'); a.download = 'mi-remera-elece.png'; a.href = c.toDataURL('image/png'); a.click(); };

// Probador de totebags y tazas. p: primera letra de los campos (t o z)
function probador(p, { sec, form, cod, precio, col, foto, dibujar, ideas: IDEAS, ej: EJ, baja }) {
  const cz = $('#' + p + 'lz'), bolsa = {}, D = DIBUJO;
  let img = null, tinta = false;
  $('#' + p + 'ide').innerHTML = IDEAS.map(x => `<button type="button">${x}</button>`).join('');
  $('#' + p + 'let').innerHTML = Object.entries(LETREM).map(([k, [n, f]], i) => `<label><input type="radio" name="${p}l" value="${k}"${i ? '' : ' checked'}><span><i style="font-family:'${f}'">${n}</i></span></label>`).join('');
  $('#' + p + 'col').innerHTML = TINTAS.map(([n, h]) => `<label title="${n}"><input type="radio" name="${p}i" value="${h}" aria-label="${n}"${n === 'Ciruela' ? ' checked' : ''}><span style="--k:${h}"></span></label>`).join('');
  const pintarTo = () => {
    const c = val(p + 'c'), uso = val(p + 'u'), txt = $('#' + p + 't').value.trim(), d = val(p + 'd'), vacio = !txt && !img && !d;
    dibujar(cz, bolsa[c], { c, x: txt || (vacio && uso === 'regalo' ? tr(EJ.regalo[0]) : ''), l: val(p + 'l'), k: val(p + 'i'), d: d || (vacio && uso === 'regalo' ? 'corazon' : ''), img: img || (vacio && uso === 'empresa' ? ejLogo['shine' + (c === 'negra' ? 'negra' : 'blanca')] : null) });
  };
  const nota = () => { $('#' + p + 'p').textContent = PRECIO[precio] ? `${plata(PRECIO[precio])} cada una.` : 'El precio depende de la cantidad. Te lo pasamos por WhatsApp.'; }, NT = $('#' + p + 'n').textContent;
  for (const c of col) { bolsa[c] = new Image(); bolsa[c].onload = pintarTo; }
  new IntersectionObserver((e, o) => { if (!e.some(x => x.isIntersecting)) return; o.disconnect(); nota(); for (const c in bolsa) bolsa[c].src = `img/${foto}-${c}.webp?v=3`; letras ||= ponerLetras(); letras.then(() => cargarLetras(LETREM)).then(pintarTo); }).observe($('#' + sec));
  $(form).addEventListener('change', e => {
    const n = e.target.name; if (n === p + 'i') tinta = true;
    if (n === p + 'c' && !tinta) $(`[name=${p}i][value="${e.target.value === 'negra' ? '#f9b9cd' : '#7b2460'}"]`).checked = true;
    if (n === p + 'u') { const r = e.target.value === 'regalo', q = $('#' + p + 'k'); $('#' + p + 'id').hidden = !r; $('#' + p + 't').placeholder = EJ[e.target.value][1]; $('#' + p + 'fl').textContent = EJ[e.target.value][2]; if (q.value === (r ? '10' : '1')) q.value = r ? '1' : '10'; }
    pintarTo();
  });
  $('#' + p + 't').oninput = () => { $('#' + p + 'n').textContent = NT; pintarTo(); };
  $('#' + p + 'ide').onclick = e => { if (e.target.closest('button')) { $('#' + p + 't').value = e.target.textContent; $('#' + p + 't').oninput(); } };
  $('#' + p + 'f').onchange = e => { const f = e.target.files[0]; if (!f) return; const i = new Image(); i.onload = () => { if (!i.width) i.width = i.height = 600; img = i; $('#' + p + 'x').hidden = false; $('#' + p + 'n').textContent = NT; pintarTo(); }; i.onerror = () => { $('#' + p + 'n').textContent = 'No pudimos abrir ese archivo. Probá con un PNG o JPG.'; }; i.src = URL.createObjectURL(f); e.target.value = ''; };
  $('#' + p + 'x').onclick = () => { img = null; $('#' + p + 'x').hidden = true; pintarTo(); };
  $(form).onsubmit = e => {
    e.preventDefault(); const t = $('#' + p + 't').value.trim(), d = val(p + 'd'); if (!t && !img && !d) { $('#' + p + 'n').textContent = 'Lo que ves es un ejemplo. Escribí un texto, elegí un dibujo o subí tu imagen.'; return $('#' + p + 't').focus(); }
    const col = TINTAS.find(x => x[1] === val(p + 'i'))[0].toLowerCase();
    agregar(cod + ':' + val(p + 'c'), cant(`#${p}k`, 1), [val(p + 'u') === 'regalo' ? 'para regalo' : 'para mi marca', t && `«${t}», letra ${LETREM[val(p + 'l')][0].toLowerCase()} en ${col}`, d && `con ${D[d][0]}${t ? '' : ' en ' + col}`, img && 'con mi imagen (la mando por WhatsApp)', $('#' + p + 'mas').value.trim()].filter(Boolean).join(', '), null, { x: t, l: val(p + 'l'), k: val(p + 'i'), z: '', d, i: img ? 1 : 0 });
  };
  document.addEventListener('idioma', pintarTo);
  $('#' + p + 'g').onclick = () => { const c = document.createElement('canvas'); c.width = cz.width; c.height = cz.height; const q = c.getContext('2d'); q.fillStyle = color('--e2'); q.fillRect(0, 0, c.width, c.height); q.drawImage(cz, 0, 0); const a = document.createElement('a'); a.download = baja; a.href = c.toDataURL('image/png'); a.click(); };
}
probador('t', { sec: 'tote', form: '#fto', cod: 'to', precio: 'tote', col: ['cruda', 'negra'], foto: 'tote', dibujar: pintarTote, baja: 'mi-totebag-elece.png', ideas: ['La mejor amiga del mundo', 'Feliz cumple, Sofi', 'Seño favorita', 'Libros, mate y vos'], ej: { empresa: ['', 'Escribí tu marca y mirala en la bolsa', 'Subir mi logo'], regalo: ['La mejor amiga del mundo', 'Ej.: Feliz cumple, Sofi', 'Subir una foto o dibujo'] } });
probador('z', { sec: 'tazas', form: '#fta', cod: 'ta', precio: 'taza', col: ['blanca', 'negra'], foto: 'taza', dibujar: pintarTaza, baja: 'mi-taza-elece.png', ideas: ['Buen día, Sofi', 'La mejor amiga del mundo', 'Seño favorita', 'Primero, un café'], ej: { empresa: ['', 'Escribí tu marca y mirala en la taza', 'Subir mi logo'], regalo: ['Buen día, Sofi', 'Ej.: Buen día, Sofi', 'Subir una foto o dibujo'] } });

// Precios y stock del panel: pisan los de datos.js
if (SB) api('productos?select=id,tipo,precio,estado,descripcion,medidas,material,foto').then(r => r.ok ? r.json() : []).then(l => { aplicar(l); pintarPropios(); carro = carro.filter(x => datosDe(x.id)); pintar(); precioRem(); notaMarco(); pintarSt(); notaCo(); pintarCarro(); }).catch(() => {});
pintar(); precioRem(); notaMarco(); pintarEv(); pintarMa(); pintarSt(); notaCo(); pintarPropios(); pintarCarro(); deLink(); addEventListener('hashchange', deLink);

// Al cambiar de idioma se pasan también los ejemplos que están escritos en los campos y en los dibujos
document.addEventListener('idioma', () => { for (const s of ['#vn', '#vf']) { const c = $(s), es = ['Lucía y Martín', '14 de marzo de 2027', 'Esperando a Emma', 'Nuestro evento'].find(x => x === c.value || EN[x] === c.value); if (es) c.value = tr(es); } pintarEv(); pintarMa(); dibujar(); });

// Modo claro u oscuro: se recuerda en este navegador
{
  const raiz = document.documentElement, poner = () => { const o = raiz.classList.contains('osc'); $$('.modo').forEach(b => b.setAttribute('aria-label', o ? 'Volver al modo claro' : 'Activar el modo oscuro')); $('meta[name=theme-color]').content = o ? '#000000' : '#f6efe3'; };
  $$('.modo').forEach(b => b.onclick = () => { raiz.classList.toggle('osc'); poner(); try { localStorage.setItem('elece-modo', raiz.classList.contains('osc') ? 'oscuro' : 'claro'); } catch {} }); poner();
}

// Encabezado: menú de categorías y buscador de toda la tienda
{
  const CAT = { tapas: ['Agendas y cuadernos', 'Con tu nombre, en 3D', 'agenda cuaderno tapa a5 semanal diaria perpetua pediatrico docente maestra estudiante universitaria emprendedora manicura unas lashista pestanas abogado turnos bullet journal diario gratitud anillado hojas'], remeras: ['Remeras', 'Con tu logo o tu texto', 'remera estampa dtf vinilo ropa uniforme talle camiseta'], tote: ['Totebags', 'Con tu marca o para regalar', 'totebag tote bag bolsa tela lienzo empresa merchandising regalo amiga amigo cumpleaños'], tazas: ['Tazas', 'Con tu marca o para regalar', 'taza mug cafe desayuno ceramica sublimada sublimacion empresa merchandising regalo'], eventos: ['Eventos', 'Invitaciones, sobres y tarjetas', 'evento invitacion casamiento boda quince cumpleaños sobre fiesta tarjeta'], stickers: ['Stickers', 'DTF UV, vinilo y papel', 'sticker calco calcomania etiqueta dtf uv vinilo vinilico film transparente papel plancha logo termo frasco packaging'], marca: ['Tarjetas de presentación', 'Con tu logo y tus datos', 'marca logo tarjeta contacto personal presentacion'], ramo: ['Cuadros', 'Tu ramo y tus fotos, en vidrio', 'cuadros ramo flores boda casamiento nacimiento bebe recibida cuadro'], enmarcados: ['Enmarcados', 'Títulos, fotos y flores', 'enmarcado marco titulo diploma cuadro foto vidrio'], fotos: ['Fotos', 'Impresas desde el celular', 'foto impresion imprimir polaroid'], combos: ['Combos', 'Boxes para regalar o para tu empresa', 'combo box caja regalo limpieza energetica palo santo vela taza sales empresa empresarial gorra logo'], libreria: ['Librería', 'Pedinos los útiles que necesitás', 'libreria utiles escolar oficina lapicera carpeta papeleria'], comprar: ['Cómo comprar', 'Pasos, envíos y preguntas', 'comprar envio andreani uber retiro pago transferencia ayuda'] };
  const CATEN = { tapas: 'planner notebook cover weekly daily', remeras: 't-shirt tshirt shirt tee print', tote: 'tote bag gift', tazas: 'mug cup coffee gift', eventos: 'event wedding invitation birthday card envelope', stickers: 'sticker label decal vinyl dtf uv paper', marca: 'brand logo business card', ramo: 'bouquet flowers wedding baby graduation', enmarcados: 'frame framing diploma degree photo', fotos: 'photo print picture', combos: 'combo box gift bundle candle mug company', libreria: 'stationery school office supplies pens', comprar: 'order buy shipping delivery pickup payment help' };
  CAT.propios = ['Elecé', 'Todos los productos', 'elece productos catalogo todo']; CATEN.propios = 'products catalog';
  const mini = id => $('#p-' + id + ' img')?.getAttribute('src'), mega = $('#mega'), catb = $('#catb'), gr = $('#gr'), gq = $('#gq');
  const fila = id => `<a href="#${id}">${mini(id) ? `<img src="${mini(id)}" width="52" height="52" alt="">` : ''}<span><b>${CAT[id][0]}</b><small>${CAT[id][1]}</small></span></a>`;
  mega.innerHTML = `<div class="mcat">${Object.keys(CAT).filter(k => k !== 'comprar').map(fila).join('')}</div><div class="mcol"><b>Agendas y cuadernos</b>${Object.entries(NOMINT).map(([k, [n]]) => `<a href="#tapas" data-mi="${k}">${n}</a>`).join('')}</div><div class="mcol"><b>Tapas por colección</b>${Object.entries(COLEC).map(([k, n]) => `<a href="#tapas" data-mc="${k}">${n}</a>`).join('')}</div>`;
  const menu = si => { mega.hidden = !si; catb.setAttribute('aria-expanded', si); };
  catb.onclick = () => { gr.hidden = true; menu(mega.hidden); };
  mega.onclick = e => { const a = e.target.closest('a'); if (!a) return; if (a.dataset.mc) ponerCol(a.dataset.mc); if (a.dataset.mi) elegirInt(a.dataset.mi); menu(false); };
  const palabras = () => llano(gq.value.trim()).split(/\s+/).filter(Boolean).map(x => x.length > 4 ? x.replace(/s$/, '') : x);
  const hallar = () => { const q = palabras(); return { s: Object.keys(CAT).filter(k => q.every(x => llano([...CAT[k], tr(CAT[k][0]), tr(CAT[k][1]), CATEN[k], ...(k === 'propios' ? PROPIOS.map(p => `${p.nombre} ${p.descripcion} ${p.material}`) : [])].join(' ')).includes(x))), t: TAPAS.filter(t => !t.oculto && t.c !== 'propia' && q.every(x => llano(`${t.n} ${t.d} ${COLEC[t.c]} ${tr(t.n)} ${tr(t.d)} ${tr(COLEC[t.c])}`).includes(x))) }; };
  const buscar = () => { menu(false); if (!palabras().length) { gr.hidden = true; return; } const { s, t } = hallar(); gr.innerHTML = s.map(fila).join('') + t.slice(0, 5).map(t => `<button type="button" data-gv="${t.id}"><img src="${t.foto}" width="52" height="52" alt=""><span><b>${t.n}</b><small>${t.agotado ? 'Sin stock' : desde(t)}</small></span></button>`).join('') + (t.length > 5 ? `<button type="button" data-gt>Ver las ${t.length} tapas</button>` : '') || `<p>No encontramos eso. <a href="${esc(waUrl('¡Hola Elecé! Estoy buscando: ' + gq.value.trim()))}" target="_blank" rel="noopener">Preguntanos por WhatsApp</a></p>`; gr.hidden = false; };
  const verTapas = () => { $('#q').value = gq.value; col = 'todas'; pintar(); irA('tapas'); };
  gq.oninput = gq.onfocus = buscar;
  gr.onclick = e => { const b = e.target.closest('a,button'); if (!b) return; gr.hidden = true; if (b.dataset.gv) ver(b.dataset.gv); else if ('gt' in b.dataset) verTapas(); };
  $('#gf').onsubmit = e => { e.preventDefault(); if (!palabras().length) return gq.focus(); const { s, t } = hallar(); if (!s.length && !t.length) return buscar(); gr.hidden = true; gq.blur(); if (s.length) irA(s[0]); else if (t.length === 1) ver(t[0].id); else verTapas(); };
  document.addEventListener('click', e => { if (!e.target.closest('#mega,#catb')) menu(false); if (!e.target.closest('#gf')) gr.hidden = true; });
  $('#cab').addEventListener('keydown', e => { if (e.key !== 'Escape') return; if (!mega.hidden) { menu(false); catb.focus(); } if (!gr.hidden) { gr.hidden = true; gq.focus(); } });
  $('#cab').addEventListener('focusout', e => { if (!e.relatedTarget) return; if (!e.relatedTarget.closest('#mega,#catb')) menu(false); if (!e.relatedTarget.closest('#gf')) gr.hidden = true; });
}

// Vidrio líquido: refracción en los bordes. Solo Chromium admite filtros SVG en backdrop-filter; el resto usa el desenfoque del CSS
(() => {
  if (!navigator.userAgentData) return;
  const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'); svg.setAttribute('width', 0); svg.setAttribute('height', 0); svg.style.position = 'absolute'; svg.setAttribute('aria-hidden', true); document.body.append(svg);
  const mapa = (w, h, r, borde) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), d = g.createImageData(w, h);
    for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) { const px = x + .5 - w / 2, py = y + .5 - h / 2, qx = Math.abs(px) - w / 2 + r, qy = Math.abs(py) - h / 2 + r, mx = Math.max(qx, 0), my = Math.max(qy, 0), l = Math.hypot(mx, my), dentro = -(l + Math.min(Math.max(qx, qy), 0) - r); let nx = 0, ny = 0; if (l > 0) { nx = mx / l * Math.sign(px); ny = my / l * Math.sign(py); } else if (qx > qy) nx = Math.sign(px); else ny = Math.sign(py); const f = Math.max(0, 1 - dentro / borde), k = f * f * 127; d.data[i] = 128 - nx * k; d.data[i + 1] = 128 - ny * k; d.data[i + 2] = 128; d.data[i + 3] = 255; }
    g.putImageData(d, 0, 0); return c.toDataURL(); };
  let n = 0;
  const lente = el => { const w = el.offsetWidth, h = el.offsetHeight; if (!w || !h || el._t === w + 'x' + h) return; el._t = w + 'x' + h; const id = el._id ||= 'lente' + n++, r = Math.min(parseFloat(getComputedStyle(el).borderRadius) || 0, h / 2, w / 2); $('#' + id)?.remove();
    const f = document.createElementNS(NS, 'filter'); f.id = id; for (const [k, v] of Object.entries({ x: 0, y: 0, width: w, height: h, filterUnits: 'userSpaceOnUse', primitiveUnits: 'userSpaceOnUse', 'color-interpolation-filters': 'sRGB' })) f.setAttribute(k, v);
    f.innerHTML = `<feImage href="${mapa(w, h, r, Math.min(34, h / 2))}" x="0" y="0" width="${w}" height="${h}" result="m"/><feGaussianBlur in="SourceGraphic" stdDeviation="${h > 120 ? 6 : 4}" result="b"/><feDisplacementMap in="b" in2="m" scale="${Math.min(90, h * .9)}" xChannelSelector="R" yChannelSelector="G"/>`; svg.append(f); el.style.backdropFilter = `url(#${id}) saturate(1.5)`; };
  const ro = new ResizeObserver(es => es.forEach(e => lente(e.target))); $$('.panel, .dock').forEach(e => ro.observe(e));
})();
// Los banners llevan directo a su box
[['[data-kit]', 'empresa'], ['[data-box]', 'limpieza']].forEach(([s, k]) => $(s).addEventListener('click', e => { e.preventDefault(); e.stopImmediatePropagation(); irA('combos'); $(`[data-co=${k}]`).scrollIntoView({ block: 'start', behavior: 'instant' }); }, true));
