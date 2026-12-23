const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const DEMO = !SB || new URLSearchParams(location.search).has('prueba'), db = DEMO ? null : supabase.createClient(SB, SBKEY);
const plata = n => '$ ' + Math.round(n || 0).toLocaleString('es-AR');
const esc = t => String(t ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const llano = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const EST = { nuevo: ['Nuevo', 'Nuevos'], confirmado: ['Confirmado', 'Confirmados'], en_taller: ['En el taller', 'En el taller'], listo: ['Listo', 'Listos'], entregado: ['Entregado', 'Entregados'], cancelado: ['Cancelado', 'Cancelados'] };
const ABIERTO = ['confirmado', 'en_taller', 'listo'], RUB = Object.fromEntries(CATALOGO.map(c => [c.id, c.n])), REFE = Object.fromEntries(Object.entries(FOTOS).map(([n, f]) => [slug(n), f[0]]));
let PED = [], PROD = [], AJ = {}, filtro = 'nuevo';
function avisar(t) { const a = $('#aviso'); a.textContent = t; clearTimeout(avisar.t); avisar.t = setTimeout(() => a.textContent = '', 4000); }
const preguntar = t => new Promise(si => { const d = $('#dlg'); let r = false; $('p', d).textContent = t; $('[data-ok]', d).onclick = () => { r = true; d.close(); }; $('[data-no]', d).onclick = () => d.close(); d.onclose = () => si(r); d.showModal(); });
const dia = (s, o = { day: 'numeric', month: 'short' }) => new Date(s.length === 10 ? s + 'T12:00' : s).toLocaleDateString('es-AR', o);
const mas = d => { const f = new Date(Date.now() + d * 864e5); return new Date(f - f.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };

const local = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch { return d; } }, guardar = (k, v) => localStorage.setItem(k, JSON.stringify(v));
// Datos: la base real o, sin conectar, ejemplos en memoria
const real = q => q.then(({ data, error }) => { if (error) throw error; return data; });
const una = async q => { if (!(await real(q)).length) throw Error('sin cambios'); }; // confirma que la fila realmente cambió
const datos = DEMO ? {
  async pedidos() {
    const it = (id, nombre, precio, cantidad = 1, detalle = '', artesano = true) => ({ id, nombre, precio, cantidad, detalle, artesano });
    const p = (id, cliente, estado, h, items, x = {}) => ({ id, codigo: 'AP-EJMP' + (20 + id), cliente, whatsapp: '000000000' + id, estado, creado: new Date(Date.now() - h * 36e5).toISOString(), entrega: 'retiro', total_productos: items.reduce((s, i) => s + i.precio * i.cantidad, 0), ajuste: 0, costo_envio: null, cobrado: 0, para_el: null, pedido_items: items, ...x });
    let mios = []; try { mios = JSON.parse(localStorage.getItem('apero-demo')) || []; } catch {}
    return [...mios.map((m, k) => p(900 + k, m.cliente, 'nuevo', 0, m.items.map((i, n) => ({ ...i, id: 9000 + k * 50 + n })), { codigo: m.codigo, creado: m.creado, whatsapp: m.whatsapp, entrega: m.entrega, localidad: m.localidad, nota: m.nota })),
      p(1, 'Clienta de ejemplo', 'nuevo', 2, [it(1, 'Funda para notebook de 13"', 95000, 1, 'pelaje overo, iniciales MC'), it(2, 'Llavero con iniciales', 9500, 2)], { nota: 'Es para un regalo, ¿llega antes del 20?' }),
      p(2, 'Cliente de prueba', 'nuevo', 7, [it(3, 'Poncho', 175000, 1, '', false)], { entrega: 'andreani', localidad: 'Rosario, Santa Fe' }),
      p(3, 'Ejemplo tres', 'confirmado', 30, [it(4, 'Matera', 128000, 1, 'pelaje rosillo')], { para_el: mas(18) }),
      p(4, 'Ejemplo cuatro', 'en_taller', 120, [it(5, 'Riendas', 78000), it(6, 'Cabezada', 92000)], { para_el: mas(5), cobrado: 85000, entrega: 'encomienda', localidad: 'Tandil, Buenos Aires', costo_envio: 9000 }),
      p(5, 'Ejemplo cinco', 'en_taller', 200, [it(7, 'Cinto trenzado', 68000, 2)], { para_el: mas(-1), cobrado: 68000 }),
      p(6, 'Ejemplo seis', 'entregado', 400, [it(8, 'Billetera', 46000)], { cobrado: 46000 })];
  },
  async precios() { return local('apero-precios', []); }, async precio(o) { const l = local('apero-precios', []), n = { id: Date.now() + l.length, creado: new Date().toISOString(), ...o }; guardar('apero-precios', [...l, n]); return n; }, async quitarPrecio(id) { guardar('apero-precios', local('apero-precios', []).filter(x => x.id !== id)); },
  async stock() { return local('apero-stock', []); }, async guardarStock(s) { guardar('apero-stock', [...local('apero-stock', []).filter(x => x.producto_id !== s.producto_id), s]); },
  async arrep() { return []; }, async pedido() {}, async quitar() {}, async producto() {}, async crear() {}, async foto(b) { return URL.createObjectURL(b); }, async ajustes() { return { sena: '50', retiro: 'Duarte Quirós 609, zona centro, Córdoba' }; }, async guardarAjustes() {},
  async productos() { return CATALOGO.flatMap(c => c.l.map(p => ({ id: p.id, rubro: c.id, nombre: p.n, descripcion: p.d, precio: p.p, estado: 'disponible', foto: null, recomendado: p.rec, seleccion: p.sel, en_stock: false, con_pelo: /P\d/.test(p.g) }))); }
} : {
  pedidos: () => real(db.from('pedidos').select('*, pedido_items(id,nombre,detalle,precio,cantidad,artesano)').order('creado', { ascending: false }).limit(1000)),
  precios: () => real(db.from('insumo_precios').select('*').order('creado')),
  precio: async o => (await real(db.from('insumo_precios').insert(o).select('*')))[0],
  quitarPrecio: id => una(db.from('insumo_precios').delete().eq('id', id).select('id')),
  stock: () => real(db.from('stock').select('*')),
  guardarStock: s => una(db.from('stock').upsert(s).select('producto_id')),
  arrep: () => real(db.from('arrepentimientos').select('*').eq('resuelto', false).order('creado')),
  resolver: id => una(db.from('arrepentimientos').update({ resuelto: true }).eq('id', id).select('id')),
  pedido: (id, c) => una(db.from('pedidos').update(c).eq('id', id).select('id')),
  quitar: id => una(db.from('pedido_items').delete().eq('id', id).select('id')),
  producto: (id, c) => una(db.from('productos').update(c).eq('id', id).select('id')),
  crear: p => real(db.from('productos').insert(p)),
  foto: async b => { const n = crypto.randomUUID() + '.jpg'; await real(db.storage.from('fotos').upload(n, b, { contentType: 'image/jpeg', cacheControl: '31536000' })); return db.storage.from('fotos').getPublicUrl(n).data.publicUrl; },
  productos: () => real(db.from('productos').select('*').order('orden').order('id')),
  ajustes: async () => Object.fromEntries((await real(db.from('ajustes').select('*'))).map(x => [x.clave, x.valor || ''])),
  guardarAjustes: o => real(db.from('ajustes').upsert(Object.entries(o).map(([clave, valor]) => ({ clave, valor }))))
};

// Ingreso: contraseña o link, más el código del celular
let factor = null;
const vista = v => { ['vLogin', 'vMfa', 'vNo', 'vApp'].forEach(x => $('#' + x).hidden = x !== v); $('#salir').hidden = DEMO || v === 'vLogin'; };
async function arrancar() {
  if (DEMO) { $('#prueba').hidden = false; $('#fpass').hidden = true; } else {
    const { data: { session } } = await db.auth.getSession(); if (!session) return vista('vLogin');
    $('#quien').textContent = session.user.email;
    const { data: esta, error } = await db.rpc('en_lista_admin'); if (error) { vista('vLogin'); return avisar('No se pudo conectar. Probá de nuevo.'); }
    if (!esta) return vista('vNo');
    const { data: n } = await db.auth.mfa.getAuthenticatorAssuranceLevel();
    if (n?.currentLevel !== 'aal2') return codigo(n?.nextLevel === 'aal2');
  }
  vista('vApp');
  try { AJ = await datos.ajustes(); for (const e of $('#faj').elements) if (e.name) e.value = AJ[e.name] || ''; } catch { avisar('No se pudieron cargar los ajustes.'); }
  await traer();
}
async function codigo(tiene) {
  vista('vMfa'); $('#mqr').hidden = tiene;
  const { data: f, error: e1 } = await db.auth.mfa.listFactors(); if (e1) return $('#fMfa .msg').textContent = 'No se pudo conectar. Recargá la página.';
  if (tiene) { factor = f.totp[0].id; $('#mtxt').textContent = 'Abrí tu app autenticadora y escribí el código de MI APERO.'; }
  else {
    for (const x of f.all.filter(x => x.status !== 'verified')) await db.auth.mfa.unenroll({ factorId: x.id });
    const { data, error } = await db.auth.mfa.enroll({ factorType: 'totp', friendlyName: 'Panel MI APERO', issuer: 'MI APERO' });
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
  $$('#tabs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); ['pedidos', 'taller', 'productos', 'stock', 'materia', 'ajustes'].forEach(x => $('#' + x).hidden = x !== v);
  if (v === 'productos' && !PROD.length) try { PROD = await datos.productos(); pintarProds(); } catch { avisar('No se pudieron cargar los productos.'); }
  if (v === 'stock') abrirStock(); if (v === 'materia') abrirMateria();
};

// Pedidos
async function arrep() { try { const l = await datos.arrep(); $('#arrep').hidden = !l.length; $('#arrep').innerHTML = `<h2>Se arrepintieron de la compra</h2>` + l.map(a => `<div><p><strong>${esc(a.cliente)}</strong>, ${esc(a.codigo)}, ${dia(a.creado)}${a.pedido ? `, pedido ${esc(a.pedido)}` : ''}${a.detalle ? `<br>${esc(a.detalle)}` : ''}<br>WhatsApp ${esc(a.whatsapp)}</p><button type="button" class="b linea" data-arr="${a.id}">Ya está resuelto</button></div>`).join(''); } catch { avisar('No se pudieron cargar los arrepentimientos.'); } }
$('#arrep').onclick = async e => { const b = e.target.closest('[data-arr]'); if (b && await preguntar('¿Ya devolviste el dinero y cerraste esta devolución?')) { try { await datos.resolver(+b.dataset.arr); arrep(); } catch { avisar('No se pudo guardar el cambio.'); } } };
async function traer() { arrep(); try { PED = await datos.pedidos(); pintar(); return true; } catch { avisar('No se pudieron cargar los pedidos.'); } }
const correo = p => ['andreani', 'encomienda'].includes(p.entrega), MEDIO = { uber: 'Uber Moto', andreani: 'Andreani', encomienda: 'encomienda' }; // correo: lleva costo de envío y seguimiento
const total = p => p.total_productos + p.ajuste + (p.costo_envio || 0), saldo = p => total(p) - p.cobrado;
function pintar() {
  const q = llano($('#pbus').value.trim()), n = {}; PED.forEach(p => n[p.estado] = (n[p.estado] || 0) + 1);
  $('#resumen').innerHTML = [['Para responder', n.nuevo || 0], ['En el taller', n.en_taller || 0], ['Falta cobrar', plata(PED.filter(p => ABIERTO.includes(p.estado)).reduce((s, p) => s + Math.max(0, saldo(p)), 0))]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
  $('#chips').innerHTML = Object.entries(EST).map(([k, v]) => `<button type="button" data-f="${k}" aria-pressed="${k === filtro}">${v[1]}<span>${n[k] || 0}</span></button>`).join('') + `<button type="button" data-f="todos" aria-pressed="${filtro === 'todos'}">Todos<span>${PED.length}</span></button>`;
  const l = PED.filter(p => q ? llano([p.codigo, p.cliente, p.whatsapp].join(' ')).includes(q) : filtro === 'todos' || p.estado === filtro);
  $('#nada').hidden = l.length > 0; $('#lista').innerHTML = l.map(tarjeta).join(''); pintarTaller();
}
function tarjeta(p) {
  const nuevo = p.estado === 'nuevo', vivo = nuevo || ABIERTO.includes(p.estado), b = (a, t, c = '') => `<button type="button" class="b ${c}" data-a="${a}">${t}</button>`, num = (k, t, v, x = '') => `<label for="${k}${p.id}">${t}</label>${vivo ? `<input id="${k}${p.id}" type="number" step="100" ${x} data-k="${k}" value="${v ?? ''}">` : `<span class="num">${plata(v)}</span>`}`;
  const acc = { nuevo: b('confirmar', 'Confirmar y escribirle'), confirmado: b('taller', 'Pasar al taller') + b('hablar', 'Escribirle', 'linea'), en_taller: b('listo', 'Está listo, avisarle'), listo: b('entregado', 'Marcar entregado') + b('hablar', 'Escribirle', 'linea') }[p.estado] || b('hablar', 'Escribirle', 'linea');
  return `<article class="ped" data-id="${p.id}"><div class="cab"><h3>${esc(p.codigo)}</h3><time>${dia(p.creado)}</time><span class="est ${p.estado}">${EST[p.estado][0]}</span></div>
  <p><strong>${esc(p.cliente)}</strong><br><a href="https://wa.me/${tel(p.whatsapp)}" target="_blank" rel="noopener">${esc(p.whatsapp)}</a></p>
  <div class="dato">${p.entrega === 'retiro' ? 'Retira en el centro' : `Por ${MEDIO[p.entrega]}${p.entrega === 'uber' ? ' (lo paga el cliente)' : ''} a ${esc(p.localidad || 'confirmar dirección')}`}${p.nota ? `<br>Nota: ${esc(p.nota)}` : ''}</div>
  <ul class="items">${p.pedido_items.map(i => `<li><span>${i.cantidad} x ${esc(i.nombre)}${i.detalle ? `<small>${esc(i.detalle)}</small>` : ''}</span><span class="num">${plata(i.precio * i.cantidad)}</span>${nuevo && p.pedido_items.length > 1 ? `<button type="button" class="txt" data-quitar="${i.id}" aria-label="Quitar ${esc(i.nombre)}">Quitar</button>` : ''}</li>`).join('')}</ul>
  <div class="tot"><span>Productos</span><span class="num">${plata(p.total_productos)}</span>${num('ajuste', 'Ajuste, más o menos', p.ajuste || (vivo ? '' : 0), 'placeholder="0"')}${correo(p) ? num('costo_envio', 'Envío', p.costo_envio, 'min="0" placeholder="A definir"') : ''}<span class="fin">Total</span><span class="fin num">${plata(total(p))}</span>${num('cobrado', 'Ya cobrado', p.cobrado || (vivo ? '' : 0), 'min="0" placeholder="0"')}${p.cobrado && saldo(p) ? `<span>${saldo(p) > 0 ? 'Falta cobrar' : 'Cobrado de más'}</span><span class="num">${plata(Math.abs(saldo(p)))}</span>` : ''}</div>
  ${vivo ? `<label>Fecha prometida<input type="date" data-k="para_el" value="${p.para_el || ''}"></label>` : ''}${correo(p) && ['en_taller', 'listo'].includes(p.estado) ? `<label>Número de seguimiento<input data-k="seguimiento" maxlength="80" value="${esc(p.seguimiento)}"></label>` : ''}
  <div class="acc">${acc}</div><details${p.nota_interna ? ' open' : ''}><summary>Nota interna</summary><textarea data-k="nota_interna" maxlength="1000" aria-label="Nota interna" placeholder="Solo se ve en el panel">${esc(p.nota_interna)}</textarea></details>
  ${vivo ? '<button type="button" class="txt" data-a="cancelar">Cancelar pedido</button>' : p.estado === 'cancelado' ? '<button type="button" class="txt" data-a="reabrir">Reabrir pedido</button>' : ''}</article>`;
}
function tel(t) {
  let d = String(t || '').replace(/\D/g, '').replace(/^00/, '');
  if (d.startsWith('54')) d = d.slice(2).replace(/^9/, '');
  d = d.replace(/^0/, '');
  if (d.length === 12) for (const a of [2, 3, 4]) if (d.substr(a, 2) === '15') { d = d.slice(0, a) + d.slice(a + 2); break; }
  return '549' + d;
}
const wa = (p, t) => { if (DEMO) { preguntar('Así saldría el WhatsApp:\n\n' + t); return; } window.open(`https://wa.me/${tel(p.whatsapp)}?text=${encodeURIComponent(t)}`, '_blank', 'noopener'); };
const pago = () => [['Alias', 'alias'], ['Titular', 'titular']].filter(x => AJ[x[1]]).map(x => `${x[0]}: ${AJ[x[1]]}`).join('\n');
async function cambiar(p, c) { try { await datos.pedido(p.id, c); Object.assign(p, c); return true; } catch { avisar('No se pudo guardar el cambio.'); return false; } }
$('#lista').onclick = async e => {
  const t = e.target.closest('button'); if (!t) return;
  const p = PED.find(x => x.id === +t.closest('.ped').dataset.id), a = t.dataset.a, nom = p.cliente.trim().split(/\s+/)[0];
  if (t.dataset.quitar) {
    const i = p.pedido_items.find(x => x.id === +t.dataset.quitar); if (!await preguntar(`¿Quitar ${i.nombre} del pedido ${p.codigo}?`)) return;
    try { await datos.quitar(i.id); } catch { return avisar('No se pudo quitar.'); }
    p.pedido_items = p.pedido_items.filter(x => x !== i); await cambiar(p, { total_productos: p.pedido_items.reduce((s, x) => s + x.precio * x.cantidad, 0) });
  }
  if (a === 'confirmar') {
    const falta = [!p.para_el && 'No pusiste la fecha prometida.', correo(p) && p.costo_envio == null && 'No cargaste el costo de envío.', !pago() && 'Todavía no cargaste el alias en Ajustes.'].filter(Boolean);
    if (falta.length && !await preguntar(falta.join('\n') + '\n¿Seguir igual?')) return;
    const s = Math.min(100, +AJ.sena || 0);
    if (!await cambiar(p, { estado: 'confirmado' })) return;
    wa(p, `¡Hola ${nom}! Tu pedido ${p.codigo} de MI APERO está confirmado:\n\n${p.pedido_items.map(i => `• ${i.cantidad} x ${i.nombre}${i.detalle ? ` (${i.detalle})` : ''}`).join('\n')}\n\n${p.entrega === 'retiro' ? (AJ.retiro ? `Lo retirás en ${AJ.retiro}.\n` : '') : `Va por ${MEDIO[p.entrega]} a ${p.localidad || 'la dirección que nos pases'}.${p.entrega === 'uber' ? ' El viaje lo pagás vos.' : ''}\n`}${p.costo_envio ? `Envío: ${plata(p.costo_envio)}\n` : ''}Total: ${plata(total(p))}${correo(p) && p.costo_envio == null ? '\nEl costo de envío te lo paso aparte.' : ''}${p.para_el ? `\nEstaría para el ${dia(p.para_el, { day: 'numeric', month: 'long' })}.` : ''}${s ? `\n\n${s < 100 ? `Para empezar pedimos una seña de ${plata(total(p) * s / 100)}.` : `Para empezar pedimos el pago completo.`}` : ''}${pago() ? `\n${pago()}` : ''}\n\n¿Lo hacemos?`);
  }
  if (a === 'taller') { if (!p.cobrado && +AJ.sena && !await preguntar('No hay ninguna seña cargada en este pedido.\n¿Pasarlo al taller igual?')) return; await cambiar(p, { estado: 'en_taller' }); }
  if (a === 'listo') {
    if (!await cambiar(p, { estado: 'listo' })) return;
    wa(p, `¡${nom}, tu pedido ${p.codigo} está listo!${p.entrega === 'retiro' ? `${AJ.retiro ? ` Lo retirás en ${AJ.retiro}.` : ''} ¿Qué día te queda bien?` : ` Va por ${MEDIO[p.entrega]} a ${p.localidad || 'la dirección que nos pases'}.${p.entrega === 'uber' ? ' El viaje lo pagás vos.' : ''}${p.seguimiento ? `\nNúmero de seguimiento: ${p.seguimiento}` : ''}`}${saldo(p) > 0 ? `\n\nQueda un saldo de ${plata(saldo(p))}.${pago() ? `\n${pago()}` : ''}` : ''}`);
  }
  if (a === 'entregado') { if (saldo(p) > 0 && !await preguntar(`Todavía figuran ${plata(saldo(p))} sin cobrar.\n¿Marcarlo entregado igual?`)) return; await cambiar(p, { estado: 'entregado' }); }
  if (a === 'hablar') wa(p, `¡Hola ${nom}! `);
  if (a === 'cancelar') { if (!await preguntar(`¿Cancelar el pedido ${p.codigo}? Después lo podés reabrir.`)) return; await cambiar(p, { estado: 'cancelado' }); }
  if (a === 'reabrir') await cambiar(p, { estado: 'nuevo' });
  pintar();
};
$('#lista').onchange = async e => {
  const k = e.target.dataset.k; if (!k) return; const p = PED.find(x => x.id === +e.target.closest('.ped').dataset.id), v = e.target.value.trim(), n = Math.round(+v || 0);
  const c = k === 'ajuste' ? Math.max(-p.total_productos, n) : k === 'cobrado' ? Math.max(0, n) : k === 'costo_envio' ? (v === '' ? null : Math.max(0, n)) : v || null;
  if (await cambiar(p, { [k]: c })) avisar('Guardado.'); if (k !== 'nota_interna') pintar();
};
$('#chips').onclick = e => { const b = e.target.closest('button'); if (b) { filtro = b.dataset.f; $('#pbus').value = ''; pintar(); } };
$('#pbus').oninput = pintar; $('#recargar').onclick = async () => { if (await traer()) avisar('Pedidos actualizados.'); };
if (!DEMO) setInterval(() => { if (!$('#vApp').hidden && !document.hidden && !$('dialog[open]') && !document.activeElement.matches('input,textarea,select')) traer(); }, 60000);

// Taller: solo lo que hace el artesano
const taller = () => PED.filter(p => p.estado === 'en_taller').map(p => ({ p, l: p.pedido_items.filter(i => i.artesano) })).filter(x => x.l.length).sort((a, b) => (a.p.para_el || '9').localeCompare(b.p.para_el || '9'));
function pintarTaller() { $('#tlista').innerHTML = taller().map(({ p, l }) => `<div class="ta"><div><strong>${esc(p.codigo)}</strong><br><span class="${p.para_el && p.para_el < mas(0) ? 'tarde' : ''}">${p.para_el ? `Para el ${dia(p.para_el, { day: 'numeric', month: 'long' })}${p.para_el < mas(0) ? ', atrasado' : ''}` : 'Sin fecha'}</span></div><ul>${l.map(i => `<li>${i.cantidad} x ${esc(i.nombre)}${i.detalle ? `<small>${esc(i.detalle)}</small>` : ''}</li>`).join('')}${p.nota ? `<li><small>Nota: ${esc(p.nota)}</small></li>` : ''}</ul></div>`).join('') || '<p class="ta">No hay nada en el taller.</p>'; }
$('#tcopiar').onclick = async () => { try { await navigator.clipboard.writeText('Para hacer en el taller\n' + taller().map(({ p, l }) => `\n${p.codigo}${p.para_el ? `, para el ${dia(p.para_el)}` : ''}\n${l.map(i => `- ${i.cantidad} x ${i.nombre}${i.detalle ? `, ${i.detalle}` : ''}`).join('\n')}${p.nota ? `\nNota: ${p.nota}` : ''}`).join('\n')); avisar('Lista copiada.'); } catch { avisar('No se pudo copiar.'); } };
$('#timprimir').onclick = () => print();

// Productos
const OPR = CATALOGO.map(c => `<option value="${c.id}">${c.n}</option>`).join(''); $('#mrubro').innerHTML = '<option value="">Todos los rubros</option>' + OPR; $('#edrub').innerHTML = OPR;
const img = p => p.foto || (REFE[p.id] ? 'fotos/' + REFE[p.id] : '');
function pintarProds() {
  const q = llano($('#qprod').value.trim());
  $('#prods').innerHTML = PROD.filter(p => llano(p.nombre + ' ' + RUB[p.rubro]).includes(q)).map(p => `<div class="pr" data-id="${esc(p.id)}"><span class="mini">${img(p) ? `<img src="${esc(img(p))}" alt="" loading="lazy">` : '<small>Sin foto</small>'}</span><div><strong>${esc(p.nombre)}</strong><small>${RUB[p.rubro]}${p.foto ? '' : REFE[p.id] ? ', foto de referencia' : ', con dibujo'}</small></div><input type="number" min="1" step="100" value="${p.precio}" data-k="precio" aria-label="Precio de ${esc(p.nombre)}"><select data-k="estado" aria-label="Estado de ${esc(p.nombre)}">${[['disponible', 'Disponible'], ['agotado', 'Agotado'], ['oculto', 'Oculto']].map(([k, t]) => `<option value="${k}"${k === p.estado ? ' selected' : ''}>${t}</option>`).join('')}</select><button type="button" class="b linea" data-ed aria-label="Editar ${esc(p.nombre)}">Editar</button><span class="ok" role="status"></span></div>`).join('') || '<p>No hay productos con ese nombre.</p>';
}
$('#qprod').oninput = pintarProds;
$('#prods').onchange = async e => {
  const f = e.target.closest('.pr'), p = PROD.find(x => x.id === f.dataset.id), k = e.target.dataset.k, v = k === 'precio' ? Math.round(+e.target.value) : e.target.value;
  if (k === 'precio' && !(v > 0 && v <= 5e7)) { avisar('El precio tiene que ser mayor que cero.'); e.target.value = p.precio; return; }
  try { await datos.producto(p.id, { [k]: v }); p[k] = v; $('.ok', f).textContent = 'Guardado'; setTimeout(() => $('.ok', f).textContent = '', 1800); } catch { avisar('No se pudo guardar.'); e.target.value = p[k]; }
};
$('#fmasa').onsubmit = async e => {
  e.preventDefault(); const por = +$('#mpor').value, l = PROD.filter(p => !$('#mrubro').value || p.rubro === $('#mrubro').value); if (!por || !l.length) return;
  const nuevo = p => Math.max(100, Math.round(p.precio * (1 + por / 100) / 100) * 100);
  if (!await preguntar(`${por > 0 ? 'Subir' : 'Bajar'} ${Math.abs(por)} % el precio de ${l.length} productos.\nEjemplo: ${l[0].nombre} pasa de ${plata(l[0].precio)} a ${plata(nuevo(l[0]))}.`)) return;
  const r = await Promise.allSettled(l.map(async p => { const v = nuevo(p); await datos.producto(p.id, { precio: v }); p.precio = v; })), mal = r.filter(x => x.status === 'rejected').length;
  $('#mpor').value = ''; pintarProds(); avisar(mal ? `${mal} precios no se pudieron cambiar. Revisalos.` : `Listo: ${l.length} precios cambiados.`);
};
let edita = null, blob = null;
function editar(p) {
  edita = p; blob = null; const f = $('#fed'); f.reset(); $('.msg', f).textContent = ''; $('#edt').textContent = p ? 'Editar producto' : 'Producto nuevo'; $('#edimg').hidden = !p || !img(p); if (p) { $('#edimg').src = img(p); for (const k of ['nombre', 'descripcion', 'rubro', 'precio']) f.elements[k].value = p[k]; f.elements.recomendado.checked = p.recomendado; f.elements.noart.checked = p.seleccion; f.elements.en_stock.checked = p.en_stock; }
  $('#edpelo').hidden = !!p; $('#ed').showModal();
}
$('#nuevo').onclick = () => editar(null); $('#edno').onclick = () => $('#ed').close();
$('#prods').onclick = e => { if (e.target.closest('[data-ed]')) editar(PROD.find(x => x.id === e.target.closest('.pr').dataset.id)); };
// La foto se recorta a 4:3 y se achica en el teléfono antes de subirla (también le saca la ubicación)
$('#edfile').onchange = async e => {
  const a = e.target.files[0]; if (!a) return;
  try { const b = await createImageBitmap(a), W = 1200, H = 900, s = Math.max(W / b.width, H / b.height), c = Object.assign(document.createElement('canvas'), { width: W, height: H }); c.getContext('2d').drawImage(b, (W - b.width * s) / 2, (H - b.height * s) / 2, b.width * s, b.height * s); blob = await new Promise(r => c.toBlob(r, 'image/jpeg', .84)); $('#edimg').src = c.toDataURL('image/jpeg', .6); $('#edimg').hidden = false; $('#fed .msg').textContent = ''; } catch { blob = null; $('#fed .msg').textContent = 'No se pudo abrir esa foto. Probá con otra, en JPG o PNG.'; }
};
$('#fed').onsubmit = async e => {
  e.preventDefault(); const f = e.target.elements, m = $('#fed .msg'), c = { nombre: f.nombre.value.trim(), descripcion: f.descripcion.value.trim(), rubro: f.rubro.value, precio: Math.round(+f.precio.value), recomendado: f.recomendado.checked, seleccion: f.noart.checked, en_stock: f.en_stock.checked };
  if (c.nombre.length < 2 || !(c.precio > 0)) return m.textContent = 'Faltan el nombre o el precio.';
  const id = edita?.id || slug(c.nombre).slice(0, 80); if (!edita && (id.length < 2 || PROD.some(p => p.id === id))) return m.textContent = 'Ya hay un producto con ese nombre.';
  $('#edok').disabled = true; m.textContent = 'Guardando…';
  try { if (blob) c.foto = await datos.foto(blob); if (edita) { await datos.producto(id, c); Object.assign(edita, c); } else { const n = { id, estado: 'disponible', foto: null, con_pelo: f.con_pelo.checked, ...c }; await datos.crear(n); PROD.unshift(n); } $('#ed').close(); pintarProds(); avisar(DEMO ? 'Guardado de prueba: se pierde al recargar.' : 'Guardado. Ya se ve en la tienda.'); } catch { m.textContent = 'No se pudo guardar. Revisá la conexión y probá de nuevo.'; }
  $('#edok').disabled = false;
};

// Stock: lo hecho, lo que hay que encargar al artesano y lo que se compra al por mayor
let STK = {}, sfil = 'todos'; const DIB = new Set(CATALOGO.flatMap(c => c.l.map(p => p.id)));
const ent = v => Math.max(0, Math.min(99999, Math.round(+v || 0))), sk = p => STK[p.id] || { producto_id: p.id, tengo: 0, quiero: 0, costo: null }, falta = p => Math.max(0, sk(p).quiero - sk(p).tengo);
const SFIL = { todos: ['Todos', () => true], artesano: ['Lo hace el artesano', p => !p.seleccion], mayor: ['Se compra hecho', p => p.seleccion], falta: ['Falta', p => falta(p) > 0], hay: ['Hay', p => sk(p).tengo > 0] };
const vendibles = () => PROD.filter(p => p.rubro !== 'servicios' && p.estado !== 'oculto');
async function abrirStock() { try { if (!PROD.length) PROD = await datos.productos(); STK = Object.fromEntries((await datos.stock()).map(s => [s.producto_id, s])); pintarStock(); } catch { avisar('No se pudo cargar el stock.'); } }
function cuentas() {
  const l = vendibles(), con = l.filter(p => falta(p) && sk(p).costo);
  $('#sres').innerHTML = [['Piezas en stock', l.reduce((s, p) => s + sk(p).tengo, 0)], ['Piezas que faltan', l.reduce((s, p) => s + falta(p), 0)], ['Reponer cuesta', con.length ? plata(con.reduce((s, p) => s + falta(p) * sk(p).costo, 0)) : 'Sin costos']].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
  $('#schips').innerHTML = Object.entries(SFIL).map(([k, [t, f]]) => `<button type="button" data-f="${k}" aria-pressed="${k === sfil}">${t}<span>${l.filter(f).length}</span></button>`).join('');
}
const detalle = p => { const s = sk(p), f = falta(p); return `${f ? `<b>Faltan ${f}</b>` : s.quiero ? 'Completo' : ''}${s.costo ? `<span>Ganás ${plata(p.precio - s.costo)} por pieza</span>` : ''}`; };
function pintarStock() {
  cuentas(); const q = llano($('#qstock').value.trim()), l = vendibles().filter(p => SFIL[sfil][1](p) && (!q || llano(p.nombre + ' ' + p.descripcion).includes(q)));
  $('#slista').innerHTML = CATALOGO.map(c => [c, l.filter(p => p.rubro === c.id)]).filter(x => x[1].length).map(([c, x]) => `<h2>${esc(c.n)}</h2>` + x.map(p => { const s = sk(p), n = esc(p.nombre); return `<article class="st" data-id="${p.id}"><div class="mini">${img(p) || DIB.has(p.id) ? `<img src="${esc(img(p) || `dibujos/${p.id}.webp`)}" alt="" loading="lazy">` : ''}</div><div><h3>${n}</h3><p>${esc(p.descripcion)}</p><p class="pv">Se vende a <strong>${plata(p.precio)}</strong>, ${p.seleccion ? 'se compra hecho' : 'lo hace el artesano'}</p></div><div class="nums"><label>Tengo<input type="number" min="0" inputmode="numeric" data-s="tengo" value="${s.tengo}"></label><label>Quiero tener<input type="number" min="0" inputmode="numeric" data-s="quiero" value="${s.quiero}"></label><label>Me cuesta<input type="number" min="0" step="100" inputmode="numeric" data-s="costo" value="${s.costo ?? ''}" placeholder="$"></label></div><div class="fal">${detalle(p)}</div></article>`; }).join('')).join('') || '<p>No hay productos acá.</p>';
}
$('#slista').onchange = async e => {
  const k = e.target.dataset.s; if (!k) return; const a = e.target.closest('.st'), p = PROD.find(x => x.id === a.dataset.id), antes = sk(p), s = { ...antes, [k]: k === 'costo' ? (e.target.value.trim() === '' ? null : Math.max(0, Math.round(+e.target.value || 0))) : ent(e.target.value) };
  try { await datos.guardarStock(s); STK[p.id] = s; if (!!s.tengo !== !!antes.tengo) { await datos.producto(p.id, { en_stock: !!s.tengo }); p.en_stock = !!s.tengo; } avisar(k === 'tengo' && !!s.tengo !== !!antes.tengo ? (s.tengo ? 'Guardado. En la tienda figura en stock.' : 'Guardado. En la tienda ya no figura en stock.') : 'Guardado.'); } catch { avisar('No se pudo guardar el cambio.'); }
  e.target.value = sk(p)[k] ?? ''; $('.fal', a).innerHTML = detalle(p); cuentas();
};
$('#schips').onclick = e => { const b = e.target.closest('button'); if (b) { sfil = b.dataset.f; pintarStock(); } }; $('#qstock').oninput = pintarStock;
$('#stock').addEventListener('click', e => {
  const t = e.target.dataset.lista; if (!t) return; const l = vendibles().filter(p => falta(p) && (t === 'mayor') === !!p.seleccion);
  if (!l.length) return avisar(`No falta nada ${t === 'mayor' ? 'para comprar' : 'para encargar'}. Cargá cuántos querés tener.`);
  pasar(`${t === 'mayor' ? 'Hola, busco precio al por mayor de' : 'Hola, para hacer'}:\n\n${l.map(p => `• ${falta(p)} x ${p.nombre}. ${p.descripcion}`).join('\n')}\n\n${t === 'mayor' ? '¿Qué precio me hacés por esa cantidad y cuál es el mínimo?' : '¿Para cuándo podrían estar y cuánto me sale cada uno?'}\nMI APERO`);
});
const pasar = t => window.open('https://wa.me/?text=' + encodeURIComponent(t), '_blank', 'noopener');

// Materia prima: lista fija en insumos.js, precios en la base
let PRE = []; const TODOS = INSUMOS.flatMap(g => g.l);
async function abrirMateria() { try { PRE = await datos.precios(); pintarMateria(); } catch { avisar('No se pudieron cargar los precios.'); } }
function pintarMateria() {
  $('#mlista').innerHTML = INSUMOS.map(g => `<h2>${g.g}</h2>` + g.l.map(m => { const l = PRE.filter(x => x.insumo === m.id).sort((a, b) => a.por.localeCompare(b.por) || a.precio - b.precio); return `<article class="mp" data-id="${m.id}"><img src="${FINS[m.id][0]}" alt="" loading="lazy" width="480" height="360"><div><h3>${m.n}</h3><p>${m.para}</p><p>${m.pedir}</p><p class="pv">Para probar: ${m.cant}</p>${l.length ? `<ul class="pre">${l.map(x => `<li><span><strong>${plata(x.precio)}</strong>${x.por ? ` por ${esc(x.por)}` : ''}<small>${[x.lugar, x.nota].filter(Boolean).map(esc).join('. ') || 'Sin datos del lugar'}, ${dia(x.creado)}</small></span><button type="button" class="txt" data-qp="${x.id}">Quitar</button></li>`).join('')}</ul>` : ''}<details><summary>Agregar un precio</summary><form class="fpre"><label>Precio<input name="precio" type="number" min="1" max="100000000" required></label><label>Por<select name="por">${m.por.map(u => `<option>${u}</option>`).join('')}</select></label><label>Dónde<input name="lugar" maxlength="120" placeholder="Negocio y teléfono"></label><label>Nota<input name="nota" maxlength="300" placeholder="Mínimo, envío, calidad"></label><button class="b">Guardar</button></form></details></div></article>`; }).join('')).join('') + `<details class="caja"><summary>Créditos de las fotos</summary><ul>${credInsumos()}</ul></details>`;
}
$('#mlista').onsubmit = async e => { e.preventDefault(); const f = e.target.elements; try { PRE.push(await datos.precio({ insumo: e.target.closest('.mp').dataset.id, precio: Math.round(+f.precio.value), por: f.por.value, lugar: f.lugar.value.trim(), nota: f.nota.value.trim() })); pintarMateria(); avisar('Precio guardado.'); } catch { avisar('No se pudo guardar el precio.'); } };
$('#mlista').onclick = async e => { const id = +e.target.dataset.qp; if (!id || !await preguntar('¿Quitar este precio?')) return; try { await datos.quitarPrecio(id); PRE = PRE.filter(x => x.id !== id); pintarMateria(); } catch { avisar('No se pudo quitar.'); } };
$('#mpasar').onclick = () => pasar(`Hola, te paso la lista de lo que necesitamos conseguir para MI APERO, con fotos. Podés anotar los precios ahí mismo y mandármelos:\n${new URL('compras.html', location.href).href.split('?')[0]}`);
$('#fpegar').onsubmit = async e => {
  e.preventDefault(); const m = $('#fpegar .msg'), l = leerPrecios($('#mtexto').value); if (!l.length) return m.textContent = 'No encontré precios en ese mensaje. Copialo completo, tal como llegó.';
  const nuevos = l.filter(o => !PRE.some(x => ['insumo', 'precio', 'por', 'lugar', 'nota'].every(k => x[k] === o[k]))); let ok = 0;
  try { for (const o of nuevos) { PRE.push(await datos.precio(o)); ok++; } $('#mtexto').value = ''; m.textContent = ok ? ok === 1 ? 'Se cargó 1 precio.' : `Se cargaron ${ok} precios.` : 'Esos precios ya estaban cargados.'; } catch { m.textContent = `Se cargaron ${ok} de ${nuevos.length}. Revisá la conexión y volvé a tocar el botón.`; }
  pintarMateria();
};

// Ajustes
$('#faj').onsubmit = async e => { e.preventDefault(); const o = Object.fromEntries([...new FormData(e.target)].map(([k, v]) => [k, v.trim()])); try { await datos.guardarAjustes(o); Object.assign(AJ, o); $('#faj .msg').textContent = 'Guardado.'; } catch { $('#faj .msg').textContent = 'No se pudo guardar.'; } };
$('#fpass').onsubmit = async e => { e.preventDefault(); const m = $('#fpass .msg'); if ($('#p1').value !== $('#p2').value) return m.textContent = 'Las contraseñas no coinciden.'; const { error } = await db.auth.updateUser({ password: $('#p1').value }); m.textContent = error ? 'No se pudo cambiar. Probá con otra.' : 'Contraseña cambiada.'; if (!error) e.target.reset(); };
$('#copia').onclick = async () => { try { const o = { creado: new Date().toISOString(), pedidos: await datos.pedidos(), productos: await datos.productos(), stock: await datos.stock(), materia_prima: await datos.precios(), ajustes: await datos.ajustes() }, a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(o, null, 1)], { type: 'application/json' })); a.download = `mi-apero-copia-${o.creado.slice(0, 10)}.json`; a.click(); URL.revokeObjectURL(a.href); } catch { avisar('No se pudo preparar la copia.'); } };
arrancar();
