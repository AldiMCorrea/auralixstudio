const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
// Link privado: panel.html#llave=… Se guarda en este dispositivo y se saca de la dirección. La base compara su huella, nunca la llave
const LLAVE = (() => { const k = 'elece-llave', h = new URLSearchParams(location.hash.slice(1)).get('llave'); try { if (h) localStorage.setItem(k, h); } catch {} if (h) history.replaceState(null, '', location.pathname + location.search); try { return h || localStorage.getItem(k) || ''; } catch { return h || ''; } })();
const DEMO = !SB, db = DEMO ? null : supabase.createClient(SB, SBKEY, LLAVE ? { global: { headers: { 'x-llave': LLAVE } } } : {});
const plata = n => '$ ' + Math.round(n || 0).toLocaleString('es-AR');
const esc = t => String(t ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const llano = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const EST = { nuevo: ['Nuevo', 'Nuevos'], esperando_pago: ['Esperando pago', 'Esperando pago'], pagado: ['Pagado', 'Pagados'], enviado: ['Enviado', 'Enviados'], resena_pedida: ['Reseña pedida', 'Reseña pedida'], entregado: ['Entregado', 'Entregados'], cancelado: ['Cancelado', 'Cancelados'] };
const COBRADO = ['pagado', 'enviado', 'resena_pedida', 'entregado'];
const TIPOS = { propia: 'Tapa con imagen propia', precio: 'Precios', magna: 'Tapas Magna', pulso: 'Tapas Pulso', nova: 'Tapas Nova', floral: 'Tapas florales y más', ped: 'Cuadernos pediátricos' };
const PRECIOS = [['semana', 'Agenda semana a la vista'], ...Object.entries(INTERIOR).slice(1).map(([k, n]) => [k, n[1]]), ...CANTHOJAS.map(n => ['cuaderno' + n, `Cuaderno anillado de ${n} hojas`]), ['bullet', 'Bullet journal 2027'], ['gratitud', 'Diario de gratitud'], ['pediatrico', 'Cuaderno pediátrico'], ['remera', 'Remera, desde 10 unidades'], ['tote', 'Totebag'], ['taza', 'Taza'], ['enmarcado', 'Enmarcado, precio desde'], ['ramo', 'Ramo enmarcado con fotos'], ['eventos', 'Tarjetas para eventos'], ['tarjetas', 'Tarjetas de presentación'], ...Object.entries(STICKER).map(([k, n]) => [k, `Stickers, plancha A4: ${n[0]}`]), ['fotos', 'Impresión de fotos'], ...Object.entries(COMBO).map(([k, n]) => [k, n[0]]), ['libreria', 'Pedido de librería']];
const grupo = p => p.tipo === 'precio' ? 'precio' : p.grupo;
let PED = [], PROD = [], AJ = {}, filtro = 'nuevo';

function avisar(t) { const a = $('#aviso'); a.textContent = t; clearTimeout(avisar.t); avisar.t = setTimeout(() => a.textContent = '', 4000); }
const preguntar = t => new Promise(si => { const d = $('#dlg'); let r = false; $('p', d).textContent = t; $('[data-ok]', d).onclick = () => { r = true; d.close(); }; $('[data-no]', d).onclick = () => d.close(); d.onclose = () => si(r); d.showModal(); });

// Datos: la base real o, sin conectar, ejemplos en memoria
const real = q => q.then(({ data, error }) => { if (error) throw error; return data; });
// Sin base conectada, todo se guarda solo en este navegador
const CAJA = 'elece-panel-1', hace = h => new Date(Date.now() - h * 36e5).toISOString(), dentroDe = n => fechaISO(new Date(Date.now() + n * 864e5));
function fechaISO(d) { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
function ejemplos() {
  let n = 0; const it = (ref, nombre, precio, cantidad, detalle, etapa = 'diseno', diseno = null) => ({ id: ++n, ref, nombre, precio, cantidad, detalle, etapa, diseno }), tp = (x, l, c, p = 'centro', e = 'si') => ({ x, l, c, p, e }), es = (x, l, k, z = '', d = '', i = 0) => ({ x, l, k, z, d, i });
  const p = (id, codigo, cliente, estado, h, items, x = {}) => ({ id, codigo, cliente, whatsapp: '000000000' + id, estado, creado: hace(h), entrega: 'retiro', localidad: null, notas: null, nota_interna: null, seguimiento: null, origen: 'web', para_el: null, total_productos: items.reduce((s, i) => s + (i.precio || 0) * i.cantidad, 0), costo_envio: null, pagado_el: null, pedido_items: items, ...x });
  return [
    p(1, 'EL-EJ7K2', 'Clienta de ejemplo', 'nuevo', 1, [it('ag:purpura:semana:2027:blanca', 'Agenda semana a la vista', 28000, 2, 'Magna Púrpura, con fechas 2027, hojas blancas. «Sofía», letra clásica en ciruela', 'diseno', tp('Sofía', 'clasica', 'ciruela'))], { notas: '¿Llega antes de marzo?' }),
    p(2, 'EL-EJ4M9', 'Cliente de prueba', 'nuevo', 5, [it('en:copia:flores', 'Enmarcado de copia de título', null, 1, 'con flores secas. 30 x 40 cm'), it('ag:nova-black:dia:perpetua:natural', 'Agenda día por día', 34000, 1, 'Nova Black, perpetua, sin fechas, hojas naturales')], { entrega: 'envio', localidad: 'Rosario, Santa Fe', promos: true }),
    p(3, 'EL-EJ8T3', 'Ejemplo tres', 'esperando_pago', 26, [it('re:negra', 'Remera negra', 21000, 12, 'talle L, «Tu marca» en rosa, solo frente, grande al centro', 'diseno', es('Tu marca', 'clasica', '#f9b9cd', 'grande'))]),
    p(4, 'EL-EJ2W6', 'Ejemplo cuatro', 'pagado', 40, [it('ag:oceano:semana:2027:blanca', 'Agenda semana a la vista', 28000, 1, 'Magna Océano, con fechas 2027, hojas blancas. «Martín Ruiz», letra moderna en blanco, con etiqueta', 'imprimir', tp('Martín Ruiz', 'moderna', 'blanco'))], { entrega: 'envio', localidad: 'Salta, Salta', costo_envio: 7000, pagado_el: hace(30), para_el: dentroDe(-1) }),
    p(5, 'EL-EJ5N8', 'Club de ejemplo', 'pagado', 70, [it('re:negra', 'Remera negra', 21000, 6, 'talle M, «Club Norte», letra universitaria en rosa, frente chica y espalda grande', 'imprimir', es('Club Norte', 'universitaria', '#f9b9cd', 'ambas')), it('re:negra', 'Remera negra', 21000, 8, 'talle L, «Club Norte», letra universitaria en rosa, frente chica y espalda grande', 'armar', es('Club Norte', 'universitaria', '#f9b9cd', 'ambas'))], { pagado_el: hace(60), para_el: dentroDe(2) }),
    p(6, 'EL-EJ3R5', 'Ejemplo seis', 'pagado', 20, [it('to:cruda', 'Totebag cruda', 15000, 1, 'para regalo, «Feliz cumple, Sofi», letra retro en ciruela, con una flor', 'ok', es('Feliz cumple, Sofi', 'retro', '#7b2460', '', 'flor'))], { origen: 'Instagram', pagado_el: hace(18), para_el: dentroDe(0), nota_interna: 'Es sorpresa: escribirle solo por Instagram.' }),
    p(7, 'EL-EJ9B4', 'Ejemplo siete', 'pagado', 12, [it('pe:ped-osito', 'Cuaderno pediátrico', 26000, 1, 'Osito otoñal. «Benicio», letra redonda en ciruela, abajo', 'diseno', tp('Benicio', 'redonda', 'ciruela', 'abajo')), it('ra:bebe', 'Ramo enmarcado con fotos', 90000, 1, 'del nacimiento de tu bebé. 14 de marzo')], { pagado_el: hace(10), para_el: dentroDe(6) }),
    p(8, 'EL-EJ6C1', 'Ejemplo ocho', 'pagado', 96, [it('cu:margaritas:punteado:natural:100', 'Cuaderno anillado de 100 hojas', 18000, 2, 'Margaritas rosa, punteado, hojas naturales. «Ideas», letra manuscrita en ciruela', 'listo', tp('Ideas', 'manuscrita', 'ciruela'))], { pagado_el: hace(90), para_el: dentroDe(1) })];
}
const M = (() => {
  if (!DEMO) return null; let m; try { m = JSON.parse(localStorage.getItem(CAJA)); } catch {}
  return m?.ped ? m : { ped: ejemplos(), prod: {}, aj: { retiro: 'Duarte Quirós 609, Centro, Córdoba', link_resena: 'https://www.instagram.com/elece.estudiografico/', dias: '7' } };
})();
// Lo que quedó anotado en el documento: falta averiguar los montos
const comprasM = () => { const c = M.compras ||= { proveedores: [{ id: 1, nombre: 'Pencilbag Librería', rubro: 'Librería', contacto: '', link: 'https://pencilbaglibreria.com.ar/', nota: 'Página de referencia para la librería' }], gastos: [], costos: [{ id: 1, producto: 'ramo', concepto: 'Papel secante', monto: null, proveedor: '' }, { id: 2, producto: 'ramo', concepto: 'Marco', monto: null, proveedor: '' }, { id: 3, producto: 'enmarcado', concepto: 'Marco', monto: null, proveedor: '' }, { id: 4, producto: 'dtf', concepto: 'Plancha impresa por el proveedor', monto: null, proveedor: '' }] }; c.propios ||= []; c.clientes ||= []; return c; };
const guardar = () => { try { localStorage.setItem(CAJA, JSON.stringify(M)); } catch { throw Error('sin lugar'); } }, elItem = id => M.ped.flatMap(p => p.pedido_items).find(i => i.id === id);
const datos = DEMO ? {
  async pedidos() { return M.ped.sort((a, b) => b.creado.localeCompare(a.creado)); },
  async pedido(id, c) { Object.assign(M.ped.find(p => p.id === id), c); guardar(); },
  async quitar(id) { M.ped.forEach(p => p.pedido_items = p.pedido_items.filter(i => i.id !== id)); guardar(); },
  async item(id, c) { Object.assign(elItem(id), c); guardar(); },
  async crear(p) { const n = Math.max(0, ...M.ped.flatMap(p => p.pedido_items.map(i => i.id))), id = Math.max(0, ...M.ped.map(p => p.id)) + 1; M.ped.push({ costo_envio: null, notas: null, seguimiento: null, creado: new Date().toISOString(), ...p, id, pedido_items: p.pedido_items.map((i, k) => ({ ...i, id: n + 1 + k, etapa: 'diseno' })) }); guardar(); },
  async producto(id, c) { M.prod[id] = { ...M.prod[id], ...c }; guardar(); },
  async compras(t) { return comprasM()[t]; }, async guardarCompra(t, o) { const l = comprasM()[t], y = l.find(x => x.id === o.id); y ? Object.assign(y, o) : l.push({ ...o, id: Date.now() }); try { guardar(); } catch (e) { if (!y) l.pop(); throw e; } }, async borrarCompra(t, id) { const c = comprasM(); c[t] = c[t].filter(x => x.id !== id); guardar(); },
  async visitas(d) { return visitasEjemplo(d); },
  async ajustes() { return { ...M.aj }; }, async guardarAjustes(o) { Object.assign(M.aj, o); guardar(); },
  async productos() { return PRECIOS.map(([id, nombre]) => ({ id, nombre, tipo: 'precio', precio: PRECIO[id], estado: 'disponible', ...M.prod[id] })).concat(TAPAS.map(t => ({ id: t.id, nombre: t.n, tipo: 'tapa', grupo: t.c, precio: null, estado: 'disponible', foto: t.img, ...M.prod[t.id] }))); }
} : {
  pedidos: () => real(db.from('pedidos').select('*, pedido_items(id,ref,nombre,detalle,precio,cantidad,etapa,diseno)').order('creado', { ascending: false }).limit(1000)),
  // .select() confirma que la fila realmente cambió
  pedido: async (id, c) => { if (!(await real(db.from('pedidos').update(c).eq('id', id).select('id'))).length) throw Error('sin cambios'); },
  item: async (id, c) => { if (!(await real(db.from('pedido_items').update(c).eq('id', id).select('id'))).length) throw Error('sin cambios'); },
  quitar: async id => { if (!(await real(db.from('pedido_items').delete().eq('id', id).select('id'))).length) throw Error('sin cambios'); },
  producto: async (id, c) => { if (!(await real(db.from('productos').update(c).eq('id', id).select('id'))).length) throw Error('sin cambios'); },
  crear: p => real(db.rpc('crear_manual', { p })),
  compras: t => real(db.from(t).select('*').order('id')),
  guardarCompra: async (t, { id, ...o }) => { if (!(await real(id ? db.from(t).update(o).eq('id', id).select('id') : db.from(t).insert(o).select('id'))).length) throw Error('sin cambios'); },
  borrarCompra: async (t, id) => { if (!(await real(db.from(t).delete().eq('id', id).select('id'))).length) throw Error('sin cambios'); },
  visitas: d => real(db.rpc('estadisticas', { p_dias: d })),
  productos: () => real(db.from('productos').select('*').order('orden')),
  ajustes: async () => Object.fromEntries((await real(db.from('ajustes').select('*'))).map(x => [x.clave, x.valor || ''])),
  guardarAjustes: o => real(db.from('ajustes').upsert(Object.entries(o).map(([clave, valor]) => ({ clave, valor }))))
};

// Ingreso
let factor = null, conLlave = false;
const vista = v => { ['vLogin', 'vMfa', 'vNo', 'vApp'].forEach(x => $('#' + x).hidden = x !== v); $('#salir').hidden = DEMO || conLlave || v === 'vLogin'; };
async function arrancar() {
  if (DEMO) { $('#prueba').hidden = false; $('#fpass').hidden = true; } else if (LLAVE && await db.rpc('es_admin').then(({ data, error }) => { if (error) throw error; return data; }).catch(() => { avisar('No se pudo conectar. Recargá la página.'); return false; })) { conLlave = true; $('#fpass').hidden = true; } else {
    const { data: { session } } = await db.auth.getSession(); if (!session) return vista('vLogin');
    $('#quien').textContent = session.user.email;
    const { data: esta, error } = await db.rpc('en_lista_admin'); if (error) { vista('vLogin'); return avisar('No se pudo conectar. Probá de nuevo.'); }
    if (!esta) return vista('vNo');
    const { data: n } = await db.auth.mfa.getAuthenticatorAssuranceLevel();
    if (n?.currentLevel !== 'aal2') return codigo(n?.nextLevel === 'aal2');
  }
  if (!DEMO) try { localStorage.setItem('elece-nocontar', '1'); } catch {} // las visitas de quien administra no cuentan
  vista('vApp');
  try { AJ = await datos.ajustes(); for (const e of $('#faj').elements) if (e.name) e.value = AJ[e.name] || ''; } catch { avisar('No se pudieron cargar los ajustes.'); }
  await cargarPropios(); await traer(); if (!DEMO) ofrecerSubir();
}
async function codigo(tiene) {
  vista('vMfa'); $('#mqr').hidden = tiene;
  const { data: f, error: e1 } = await db.auth.mfa.listFactors(); if (e1) return $('#fMfa .msg').textContent = 'No se pudo conectar. Recargá la página.';
  if (tiene) { factor = f.totp[0].id; $('#mtxt').textContent = 'Abrí tu app autenticadora y escribí el código de Elecé.'; }
  else {
    for (const x of f.all.filter(x => x.status !== 'verified')) await db.auth.mfa.unenroll({ factorId: x.id });
    const { data, error } = await db.auth.mfa.enroll({ factorType: 'totp', friendlyName: 'Panel Elecé', issuer: 'Elecé' });
    if (error) return $('#fMfa .msg').textContent = 'No se pudo preparar el código. Recargá la página.';
    factor = data.id; $('#mtit').textContent = 'Activá el código de seguridad'; $('#mtxt').textContent = 'Es una sola vez. Instalá Google Authenticator, tocá +, escaneá este QR y escribí el código que aparece.';
    $('#mimg').src = data.totp.qr_code; $('#msec').textContent = data.totp.secret;
  }
  $('#mcod').focus();
}
$('#fLogin').onsubmit = async e => { e.preventDefault(); const m = $('#fLogin .msg'); m.textContent = 'Entrando…'; const { error } = await db.auth.signInWithPassword({ email: $('#lmail').value.trim(), password: $('#lpass').value }); m.textContent = error ? 'El mail o la contraseña no coinciden.' : ''; if (!error) arrancar(); };
$('#blink').onclick = async () => { const m = $('#fLogin .msg'), email = $('#lmail').value.trim(); if (!email) return m.textContent = 'Escribí tu mail primero.'; const { error } = await db.auth.signInWithOtp({ email, options: { shouldCreateUser: false, emailRedirectTo: location.href.split('#')[0] } }); m.textContent = error ? 'No se pudo mandar el link. Esperá un rato y probá de nuevo.' : 'Listo: revisá tu mail y tocá el link.'; };
$('#fMfa').onsubmit = async e => { e.preventDefault(); const m = $('#fMfa .msg'); m.textContent = 'Verificando…'; const { error } = await db.auth.mfa.challengeAndVerify({ factorId: factor, code: $('#mcod').value.replace(/\D/g, '') }); m.textContent = error ? 'El código no coincide o venció. Probá con el que aparece ahora.' : ''; if (!error) arrancar(); };
$('#salir').onclick = async () => { await db.auth.signOut(); location.reload(); };

$('#tabs').onclick = async e => {
  const v = e.target.dataset.v; if (!v) return;
  $$('#tabs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); ['taller', 'pedidos', 'elece', 'precios', 'clientes', 'visitas', 'proveedores', 'gastos', 'costos', 'ajustes'].forEach(x => $('#' + x).hidden = x !== v);
  if (['elece', 'clientes', 'proveedores', 'gastos', 'costos'].includes(v)) verCompras(v); if (v === 'visitas') verVisitas();
  if (v === 'precios' && !PROD.length) try { PROD = await datos.productos(); pintarProds(); } catch { avisar('No se pudieron cargar los productos.'); }
};

// Pedidos
async function traer() { try { PED = await datos.pedidos(); pintar(); return true; } catch { avisar('No se pudieron cargar los pedidos.'); } }
const correo = p => ['envio', 'encomienda'].includes(p.entrega), MEDIO = { envio: ' por Andreani', encomienda: ' por encomienda desde Alta Córdoba' }, sinPrecio = p => p.pedido_items.filter(i => i.precio == null); // lo que lleva costo de envío y seguimiento
const total = p => p.total_productos + (p.costo_envio || 0);
function pintar() {
  pintarTaller();
  const q = llano($('#pbus').value.trim()), n = {}; PED.forEach(p => n[p.estado] = (n[p.estado] || 0) + 1);
  const hoy = new Date(), mes = PED.filter(p => COBRADO.includes(p.estado) && p.pagado_el && new Date(p.pagado_el).getMonth() === hoy.getMonth() && new Date(p.pagado_el).getFullYear() === hoy.getFullYear());
  $('#resumen').innerHTML = [['Para responder', n.nuevo || 0], ['Para preparar', n.pagado || 0], ['Cobrado este mes', plata(mes.reduce((s, p) => s + total(p), 0))]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
  $('#chips').innerHTML = Object.entries(EST).map(([k, v]) => `<button type="button" data-f="${k}" aria-pressed="${k === filtro}">${v[1]}<span>${n[k] || 0}</span></button>`).join('') + `<button type="button" data-f="todos" aria-pressed="${filtro === 'todos'}">Todos<span>${PED.length}</span></button>`;
  const l = PED.filter(p => q ? llano([p.codigo, p.cliente, p.whatsapp].join(' ')).includes(q) : filtro === 'todos' || p.estado === filtro);
  $('#nada').hidden = l.length > 0; $('#lista').innerHTML = l.map(tarjeta).join('');
}
function tarjeta(p) {
  const f = new Date(p.creado), nuevo = p.estado === 'nuevo', b = (a, t, c = '') => `<button type="button" class="b ${c}" data-a="${a}">${t}</button>`;
  const acc = { nuevo: b('confirmar', 'Confirmar y pasar datos de pago'), esperando_pago: b('pagado', 'Recibí la transferencia') + b('recordar', 'Recordarle el pago', 'linea'), pagado: b('enviado', p.entrega === 'retiro' ? 'Avisar que está listo' : 'Avisar que salió'), enviado: b('resena', 'Pedir reseña') + b('entregado', 'Marcar entregado', 'linea') }[p.estado] || b('hablar', 'Escribirle', 'linea');
  return `<article class="ped" data-id="${p.id}"><div class="cab"><h2>${esc(p.codigo)}</h2><time>${f.toLocaleDateString('es-AR', { day: 'numeric', month: 'short' })}, ${f.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })}</time><span class="est ${p.estado}">${EST[p.estado][0]}</span></div>
  <p><strong>${esc(p.cliente)}</strong><br><a href="https://wa.me/${tel(p.whatsapp)}" target="_blank" rel="noopener">${esc(p.whatsapp)}</a></p>
  <div class="dato">${p.entrega === 'retiro' ? 'Retira en Córdoba' : `${p.entrega === 'uber' ? 'Uber Moto (lo paga el cliente) a' : `Envío${MEDIO[p.entrega] || ''} a`} ${esc(p.localidad || (p.entrega === 'uber' ? 'confirmar dirección' : 'confirmar localidad'))}`}${p.notas ? `<br>Nota: ${esc(p.notas)}` : ''}${p.origen && p.origen !== 'web' ? `<br>Llegó por ${esc(p.origen)}` : ''}</div>
  ${['nuevo', 'esperando_pago', 'pagado'].includes(p.estado) ? `<label class="fecha">Entregar el<input type="date" data-para value="${esc(p.para_el)}"></label>` : ''}
  <ul class="items">${p.pedido_items.map(i => `<li><span>${i.cantidad} x ${esc(i.nombre)}${i.detalle ? `<small>${esc(i.detalle)}</small>` : ''}</span>${nuevo || i.precio == null ? `<input type="number" min="0" step="100" placeholder="Precio c/u" value="${i.precio ?? ''}" data-item="${i.id}" aria-label="Precio por unidad de ${esc(i.nombre)}">` : `<span class="num">${plata(i.precio * i.cantidad)}</span>`}${nuevo && p.pedido_items.length > 1 ? `<button type="button" class="txt" data-quitar="${i.id}" aria-label="Quitar ${esc(i.nombre)}">Quitar</button>` : ''}</li>`).join('')}</ul>
  <div class="tot"><span>Productos</span><span class="num">${plata(p.total_productos)}</span>${correo(p) ? `<label for="e${p.id}">Envío</label>${nuevo || p.estado === 'esperando_pago' ? `<input id="e${p.id}" type="number" min="0" step="100" placeholder="A definir" value="${p.costo_envio ?? ''}" data-envio>` : `<span class="num">${p.costo_envio == null ? 'Aparte' : plata(p.costo_envio)}</span>`}` : ''}<span class="fin">Total</span><span class="fin num">${plata(total(p))}</span></div>
  ${p.estado === 'pagado' && correo(p) ? `<label>Número de seguimiento<input data-seg maxlength="80" value="${esc(p.seguimiento)}"></label>` : p.seguimiento ? `<p>Seguimiento: ${esc(p.seguimiento)}</p>` : ''}
  <div class="acc">${acc}</div><details${p.nota_interna ? ' open' : ''}><summary>Nota interna</summary><textarea data-nota maxlength="1000" aria-label="Nota interna" placeholder="Solo se ve en el panel">${esc(p.nota_interna)}</textarea></details>
  ${['nuevo', 'esperando_pago', 'pagado'].includes(p.estado) ? '<button type="button" class="txt" data-a="cancelar">Cancelar pedido</button>' : p.estado === 'cancelado' ? '<button type="button" class="txt" data-a="reabrir">Reabrir pedido</button>' : ''}</article>`;
}
function tel(t) {
  let d = String(t || '').replace(/\D/g, '').replace(/^00/, '');
  if (d.startsWith('54')) d = d.slice(2).replace(/^9/, '');
  d = d.replace(/^0/, '');
  if (d.length === 12) for (const a of [2, 3, 4]) if (d.substr(a, 2) === '15') { d = d.slice(0, a) + d.slice(a + 2); break; }
  return '549' + d;
}
const wa = (p, t) => { if (DEMO) { preguntar('Así saldría el WhatsApp:\n\n' + t); return; } window.open(`https://wa.me/${tel(p.whatsapp)}?text=${encodeURIComponent(t)}`, '_blank', 'noopener'); };
const pago = () => [['Alias', 'alias'], ['CBU o CVU', 'cbu'], ['Titular', 'titular'], ['Banco', 'banco']].filter(x => AJ[x[1]]).map(x => `${x[0]}: ${AJ[x[1]]}`).join('\n');
async function cambiar(p, c) { try { await datos.pedido(p.id, c); Object.assign(p, c); return true; } catch { avisar('No se pudo guardar el cambio.'); return false; } }
$('#lista').onclick = async e => {
  const t = e.target.closest('button'); if (!t) return;
  const p = PED.find(x => x.id === +t.closest('.ped').dataset.id), a = t.dataset.a;
  if (t.dataset.quitar) {
    const i = p.pedido_items.find(x => x.id === +t.dataset.quitar); if (!await preguntar(`¿Quitar ${i.nombre} del pedido ${p.codigo}?`)) return;
    try { await datos.quitar(i.id); } catch { return avisar('No se pudo quitar.'); }
    p.pedido_items = p.pedido_items.filter(x => x !== i); await cambiar(p, { total_productos: p.pedido_items.reduce((s, x) => s + (x.precio || 0) * x.cantidad, 0) });
  }
  await accion(p, a, ($('[data-seg]', t.closest('.ped'))?.value || '').trim()); pintar();
};
// Pasos del pedido: arma el WhatsApp y cambia el estado. s: número de seguimiento
async function accion(p, a, s = '') {
  const yo = new Date().toISOString(), nom = p.cliente.trim().split(/\s+/)[0];
  if (a === 'confirmar') {
    const falta = [sinPrecio(p).length && `Falta el precio de: ${sinPrecio(p).map(i => i.nombre).join(', ')}.`, correo(p) && p.costo_envio == null && 'No cargaste el costo de envío.', !pago() && 'Todavía no cargaste los datos bancarios en Ajustes.'].filter(Boolean);
    if (falta.length && !await preguntar(falta.join('\n') + '\n¿Seguir igual?')) return;
    wa(p, `¡Hola ${nom}! Tu pedido ${p.codigo} de Elecé está confirmado:\n\n${p.pedido_items.map(i => `• ${i.cantidad} x ${i.nombre}${i.detalle ? ` (${i.detalle})` : ''}`).join('\n')}\n\nProductos: ${plata(p.total_productos)}${correo(p) ? (p.costo_envio == null ? '\nEl costo de envío te lo paso aparte.' : `\nEnvío: ${plata(p.costo_envio)}`) : ''}\nTotal a transferir: ${plata(total(p))}\n\n${p.entrega === 'retiro' ? `Lo retirás en ${AJ.retiro}.` : p.entrega === 'uber' ? `Te lo mandamos por Uber Moto a ${p.localidad || 'la dirección que nos pases'}. El viaje está a tu cargo y no está incluido en el total.` : `Te lo enviamos${MEDIO[p.entrega] || ''} a ${p.localidad || 'la dirección que nos pases'}.`}${pago() ? `\n\nDatos para la transferencia:\n${pago()}` : ''}\n\nCuando transfieras, mandanos el comprobante por acá. ¡Gracias!`);
    await cambiar(p, { estado: 'esperando_pago' });
  }
  if (a === 'recordar') wa(p, `¡Hola ${nom}! Te escribimos por tu pedido ${p.codigo} (${plata(total(p))}). ¿Pudiste hacer la transferencia?${pago() ? `\n\n${pago()}` : ''}`);
  if (a === 'pagado') { wa(p, `¡Recibimos tu pago, ${nom}! Ya preparamos tu pedido ${p.codigo}. Te avisamos cuando ${p.entrega === 'retiro' ? 'esté listo para retirar' : 'salga'}.`); const dias = parseInt(AJ.dias); await cambiar(p, { estado: 'pagado', pagado_el: yo, ...(!p.para_el && dias > 0 ? { para_el: fechaISO(new Date(Date.now() + dias * 864e5)) } : {}) }); }
  if (a === 'enviado') {
    wa(p, p.entrega === 'retiro' ? `¡${nom}, tu pedido ${p.codigo} está listo! Podés retirarlo en ${AJ.retiro}. ¿Qué día y horario te queda bien?` : p.entrega === 'uber' ? `¡${nom}, tu pedido ${p.codigo} ya sale por Uber Moto${p.localidad ? ` a ${p.localidad}` : ''}! Acordate de que el viaje está a tu cargo.` : `¡${nom}, tu pedido ${p.codigo} ya salió${MEDIO[p.entrega] || ''}!${s ? `\nNúmero de seguimiento: ${s}` : ''}`);
    await cambiar(p, { estado: 'enviado', enviado_el: yo, seguimiento: s || null });
  }
  if (a === 'resena') { wa(p, `¡Hola ${nom}! ¿Qué te pareció tu pedido? Si querés, dejanos tu opinión acá:\n${AJ.link_resena || ''}\n\n¡Gracias por elegirnos!`); await cambiar(p, { estado: 'resena_pedida', resena_pedida_el: yo }); }
  if (a === 'entregado') await cambiar(p, { estado: 'entregado' });
  if (a === 'hablar') wa(p, `¡Hola ${nom}! `);
  if (a === 'cancelar') { if (!await preguntar(`¿Cancelar el pedido ${p.codigo}? Después lo podés reabrir.`)) return; await cambiar(p, { estado: 'cancelado' }); }
  if (a === 'reabrir') await cambiar(p, { estado: 'nuevo' });
}
$('#lista').onchange = async e => {
  const p = PED.find(x => x.id === +e.target.closest('.ped').dataset.id), d = e.target.dataset;
  if ('envio' in d) { await cambiar(p, { costo_envio: e.target.value === '' ? null : Math.max(0, Math.round(+e.target.value)) }); pintar(); }
  if ('item' in d) { const i = p.pedido_items.find(x => x.id === +d.item), v = e.target.value === '' ? null : Math.max(0, Math.round(+e.target.value)); try { await datos.item(i.id, { precio: v }); i.precio = v; await cambiar(p, { total_productos: p.pedido_items.reduce((s, x) => s + (x.precio || 0) * x.cantidad, 0) }); } catch { avisar('No se pudo guardar el precio.'); } pintar(); }
  if ('nota' in d && await cambiar(p, { nota_interna: e.target.value.trim() || null })) avisar('Nota guardada.');
  if ('para' in d) { await cambiar(p, { para_el: e.target.value || null }); pintar(); }
  if ('seg' in d) await cambiar(p, { seguimiento: e.target.value.trim() || null });
};
$('#chips').onclick = e => { const b = e.target.closest('button'); if (b) { filtro = b.dataset.f; $('#pbus').value = ''; pintar(); } };
$('#pbus').oninput = pintar; $('#recargar').onclick = async () => { if (await traer()) avisar('Pedidos actualizados.'); };
if (!DEMO) setInterval(() => { if (!$('#vApp').hidden && !document.hidden && !$('dialog[open]') && !document.activeElement.matches('input,textarea,select')) traer(); }, 60000);

// Precios y stock
function pintarProds() {
  const q = llano($('#qprod').value.trim());
  $('#prods').innerHTML = PROD.filter(p => llano(p.nombre + ' ' + TIPOS[grupo(p)]).includes(q)).map(p => `<div class="pr" data-id="${esc(p.id)}">${p.foto ? `<img src="${esc(p.foto)}" alt="" loading="lazy">` : '<i></i>'}<div><strong>${esc(p.nombre)}</strong><small>${TIPOS[grupo(p)]}</small>${p.tipo === 'precio' ? mercado(p) : ''}</div>${p.tipo === 'precio' ? `<input type="number" min="1" step="100" placeholder="A consultar" value="${p.precio ?? ''}" data-k="precio" aria-label="Precio de ${esc(p.nombre)}"><span></span>` : `<span></span><select data-k="estado" aria-label="Estado de ${esc(p.nombre)}">${[['disponible', 'Disponible'], ['agotado', 'Agotado'], ['oculto', 'Oculto']].map(([k, t]) => `<option value="${k}"${k === p.estado ? ' selected' : ''}>${t}</option>`).join('')}</select>`}<span class="ok" role="status"></span></div>`).join('') || '<p>No hay productos con ese nombre.</p>';
}
$('#qprod').oninput = pintarProds;
$('#prods').onchange = async e => {
  const f = e.target.closest('.pr'), p = PROD.find(x => x.id === f.dataset.id), k = e.target.dataset.k, v = k === 'precio' ? e.target.value === '' ? null : Math.round(+e.target.value) : e.target.value;
  if (k === 'precio' && v !== null && !(v > 0 && v <= 5000000)) { avisar('El precio tiene que ser mayor que cero.'); e.target.value = p.precio ?? ''; return; }
  try { await datos.producto(p.id, { [k]: v }); p[k] = v; const mk = $('.mer', f); if (mk) { const ab = mk.open; mk.outerHTML = mercado(p); $('.mer', f).open = ab; } $('.ok', f).textContent = 'Guardado'; setTimeout(() => $('.ok', f).textContent = '', 1800); } catch { avisar('No se pudo guardar.'); e.target.value = p[k]; }
};
// Ajustes
$('#faj').onsubmit = async e => { e.preventDefault(); const o = Object.fromEntries([...new FormData(e.target)].map(([k, v]) => [k, v.trim()])); try { await datos.guardarAjustes(o); Object.assign(AJ, o); $('#faj .msg').textContent = 'Guardado.'; } catch { $('#faj .msg').textContent = 'No se pudo guardar.'; } };
$('#fpass').onsubmit = async e => { e.preventDefault(); const m = $('#fpass .msg'); if ($('#p1').value !== $('#p2').value) return m.textContent = 'Las contraseñas no coinciden.'; const { error } = await db.auth.updateUser({ password: $('#p1').value }); m.textContent = error ? 'No se pudo cambiar. Probá con otra.' : 'Contraseña cambiada.'; if (!error) e.target.reset(); };
$('#copia').onclick = async () => { try { const o = { creado: new Date().toISOString(), pedidos: await datos.pedidos(), productos: await datos.productos(), ajustes: await datos.ajustes(), propios: await datos.compras('propios'), clientes: await datos.compras('clientes'), proveedores: await datos.compras('proveedores'), gastos: await datos.compras('gastos'), costos: await datos.compras('costos') }, a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(o, null, 1)], { type: 'application/json' })); a.download = `elece-copia-${o.creado.slice(0, 10)}.json`; a.click(); URL.revokeObjectURL(a.href); } catch { avisar('No se pudo preparar la copia.'); } };
