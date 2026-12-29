// Proveedores, gastos y costos. Los costos se restan del precio para ver cuánto queda por producto
let COMPRAS = { propios: [], clientes: [], proveedores: [], gastos: [], costos: [] };
const TC = ['propios', 'clientes', 'proveedores', 'gastos', 'costos'], linkSano = u => /^https?:\/\//i.test(u || '') ? u : u ? 'https://' + u.replace(/^@/, 'instagram.com/') : '', mesDe = f => String(f).slice(0, 7);
const botones = id => `<span class="acc2"><button type="button" class="txt" data-edita="${id}">Editar</button><button type="button" class="txt" data-borra="${id}">Borrar</button></span>`;
const opcProv = v => `<option value="">Sin proveedor</option>` + [...new Set([...COMPRAS.proveedores.map(p => p.nombre), v].filter(Boolean))].map(n => `<option${n === v ? ' selected' : ''}>${esc(n)}</option>`).join('');
// Los productos propios también se pueden elegir en Costos y al cargar un pedido a mano
const enVenta = () => { for (let i = VENTA.length; i--;) if (VENTA[i][0].startsWith('pr:')) VENTA.splice(i, 1); VENTA.push(...COMPRAS.propios.map(p => ['pr:' + p.id, p.nombre, 'pr:' + p.id])); };
async function cargarPropios() { try { COMPRAS.propios = [...await datos.compras('propios')]; enVenta(); } catch { avisar('No se pudieron cargar los productos Elecé.'); } }
// Lo que ya se vende: lo de fábrica (datos.js) con los cambios hechos acá encima
const deCasa = id => { const c = CASA[id], p = PROD.find(x => x.id === id) || {}; return { ...c, id, descripcion: p.descripcion ?? c.descripcion, medidas: p.medidas ?? c.medidas, material: p.material ?? c.material, precio: precioDe(id), propia: /^data:/.test(p.foto) ? p.foto : '', foto: /^data:/.test(p.foto) ? p.foto : c.foto }; };
const conCosto = () => [...PRECIOS, ...COMPRAS.propios.map(p => ['pr:' + p.id, p.nombre])], ESTP = { disponible: 'A la venta', agotado: 'Sin stock', oculto: 'Oculto, no se ve en la tienda' };
// La foto se achica acá mismo para que la tienda cargue rápido
async function achicar(a) { const i = await createImageBitmap(a); for (let l = 900, q = .82; ; l *= .8, q -= .05) { const e = Math.min(1, l / Math.max(i.width, i.height)), c = document.createElement('canvas'); c.width = Math.round(i.width * e); c.height = Math.round(i.height * e); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(i, 0, 0, c.width, c.height); const d = c.toDataURL('image/jpeg', q); if (d.length < 180000 || l < 350) return d; } }
const verFoto = d => { const f = $('.compra[data-t=propios]'); f.elements.foto.value = d || ''; $('#mfoto').hidden = $('#sfoto').hidden = !d; if (d) $('#mfoto').src = d; };
$('#ifoto').onchange = async e => { const a = e.target.files[0]; if (!a) return; try { verFoto(await achicar(a)); } catch { avisar('No se pudo leer esa foto. Probá con una JPG o PNG.'); } e.target.value = ''; };
$('#sfoto').onclick = () => { verFoto(''); $('#ifoto').focus(); };
async function verCompras() {
  try { for (const t of TC) COMPRAS[t] = [...await datos.compras(t)]; if (!PROD.length) { PROD = await datos.productos(); pintarProds(); } enVenta(); } catch { return avisar('No se pudo cargar. Probá de nuevo.'); }
  pintarCompras();
}
function pintarCompras() {
  const { propios: X, proveedores: P, gastos: G, costos: C } = COMPRAS;
  $$('.compra').forEach(f => { const s = f.elements.proveedor; if (s) s.innerHTML = opcProv(s.value); });
  const sp = $('.compra [name=producto]'); sp.innerHTML = opc(conCosto(), sp.value); if (!$('.compra [name=fecha]').value) $('.compra [name=fecha]').value = fechaISO(new Date());
  const Y = Object.keys(CASA).map(deCasa), sin = Y.filter(p => !p.descripcion).length; $('#sindesc').textContent = sin ? `A ${sin} ${sin === 1 ? 'producto le' : 'productos les'} falta la descripción. Tocá Editar para agregarla.` : ''; $('#lcasa').innerHTML = Y.map(p => `<article class="fi pro">${p.foto ? `<img src="${esc(p.foto)}" alt="" loading="lazy">` : '<i></i>'}<div><strong>${esc(p.nombre)}</strong><small${p.descripcion ? '' : ' class="falta"'}>${esc(p.descripcion || 'Falta la descripción')}</small></div><div><b class="num">${p.precio ? plata(p.precio) : 'A consultar'}</b><small>${esc([p.medidas, p.material].filter(Boolean).join('. '))}</small></div><span class="acc2"><button type="button" class="txt" data-casa="${p.id}" aria-label="Editar ${esc(p.nombre)}">Editar</button></span></article>`).join('');
  pintarClientes(); $('#lelece').innerHTML = X.map(p => `<article class="fi pro">${p.foto ? `<img src="${esc(p.foto)}" alt="">` : '<i></i>'}<div><strong>${esc(p.nombre)}</strong><small>${esc([p.descripcion, p.medidas, p.material].filter(Boolean).map(t => t.replace(/\.$/, '')).join('. '))}</small></div><div><b class="num">${p.precio ? plata(p.precio) : 'A consultar'}</b><small>${ESTP[p.estado] || ''}</small></div>${botones(p.id)}</article>`).join('') || '<p>Todavía no cargaste productos nuevos.</p>';
  $('#lproveedores').innerHTML = P.map(p => `<article class="fi"><div><strong>${esc(p.nombre)}</strong><small>${esc([p.rubro, p.nota].filter(Boolean).join('. '))}</small></div><div>${p.contacto ? `<span>${esc(p.contacto)}</span>` : ''}${p.link ? `<a href="${esc(linkSano(p.link))}" target="_blank" rel="noopener noreferrer">Ver página</a>` : ''}</div>${botones(p.id)}</article>`).join('') || '<p>Todavía no cargaste proveedores.</p>';
  // Gastos del mes elegido
  const hoy = mesDe(fechaISO(new Date())), meses = [...new Set([hoy, ...G.map(g => mesDe(g.fecha))])].sort().reverse(), sel = meses.includes($('#mgasto').value) ? $('#mgasto').value : hoy, nom = m => { const [a, b] = m.split('-'); return new Date(a, b - 1, 1).toLocaleDateString('es-AR', { month: 'long', year: 'numeric' }); };
  $('#mgasto').innerHTML = opc(meses.map(m => [m, nom(m)]), sel); const l = G.filter(g => mesDe(g.fecha) === sel).sort((a, b) => b.fecha.localeCompare(a.fecha)), gasto = l.reduce((s, g) => s + g.monto, 0), cobro = PED.filter(p => COBRADO.includes(p.estado) && p.pagado_el && mesDe(fechaISO(new Date(p.pagado_el))) === sel).reduce((s, p) => s + p.total_productos, 0);
  $('#rgastos').innerHTML = [['Cobrado en productos', cobro], ['Gastado', gasto], ['Diferencia', cobro - gasto]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b < 0 ? '−' : ''}${plata(Math.abs(b))}</dd></div>`).join('');
  $('#lgastos').innerHTML = l.map(g => `<article class="fi"><div><strong>${esc(g.concepto)}</strong><small>${g.fecha.split('-').reverse().join('/')}${g.proveedor ? ', ' + esc(g.proveedor) : ''}</small></div><b class="num">${plata(g.monto)}</b>${botones(g.id)}</article>`).join('') || '<p>No hay gastos anotados en este mes.</p>';
  $('#lcostos').innerHTML = conCosto().filter(([k]) => C.some(c => c.producto === k)).map(([k, n]) => {
    const m = C.filter(c => c.producto === k), s = m.reduce((a, c) => a + (c.monto || 0), 0), faltan = m.filter(c => c.monto == null).length, pr = precioDe(k), q = pr ? pr - s : null;
    const pie = faltan ? `Falta averiguar ${faltan === 1 ? '1 costo' : faltan + ' costos'}${pr ? '' : ' y poner el precio'}.` : q === null ? 'Falta poner el precio en Precios y stock.' : q < 0 ? `Perdés ${plata(-q)} por unidad.` : `Te quedan ${plata(q)} por unidad, el ${Math.round(q / pr * 100)} % del precio.`;
    return `<article class="caja cos"><h2>${esc(n)}</h2>${m.map(c => `<div class="fi"><div><strong>${esc(c.concepto)}</strong>${c.proveedor ? `<small>${esc(c.proveedor)}</small>` : ''}</div><b class="num">${c.monto == null ? 'Por averiguar' : plata(c.monto)}</b>${botones(c.id)}</div>`).join('')}<dl><div><dt>Costo</dt><dd>${plata(s)}</dd></div><div><dt>Precio</dt><dd>${pr ? plata(pr) : 'A consultar'}</dd></div></dl><p class="que${q < 0 && !faltan ? ' mal' : ''}">${pie}</p></article>`;
  }).join('') || '<p>Todavía no cargaste costos.</p>';
}
$('#mgasto').onchange = pintarCompras;
const limpiarF = f => { f.reset(); delete f.dataset.id; if (f.elements.foto) { delete f.dataset.casa; f.elements.nombre.readOnly = false; $('#festado').hidden = false;  verFoto(''); $('h2', f).textContent = 'Agregar un producto'; } $('[data-cancela]', f).hidden = true; if (f.elements.fecha) f.elements.fecha.value = fechaISO(new Date()); };
$$('.compra').forEach(f => {
  const t = f.dataset.t; $('[data-cancela]', f).onclick = () => limpiarF(f);
  f.onsubmit = async e => {
    e.preventDefault(); const o = Object.fromEntries([...new FormData(f)].map(([k, v]) => [k, v.trim()])); if ('monto' in o) o.monto = o.monto === '' ? null : Math.round(+o.monto); if ('precio' in o) o.precio = o.precio === '' ? null : Math.round(+o.precio); if (f.dataset.id) o.id = +f.dataset.id;
    if (f.elements.promos) o.promos = f.elements.promos.checked; if ('cumple' in o) o.cumple ||= null;
    if ('concepto' in o && !o.concepto || 'nombre' in o && !o.nombre) return avisar('Completá el nombre.');
    if (f.dataset.casa) { const id = f.dataset.casa, { nombre, estado, ...c } = o; c.foto ||= null; try { await datos.producto(id, c); PROD = await datos.productos(); limpiarF(f); pintarProds(); pintarCompras(); avisar(DEMO ? 'Guardado de prueba, solo en este navegador.' : 'Guardado. Se ve en la tienda al recargarla.'); $(`[data-casa="${id}"]`).focus(); } catch { avisar('No se pudo guardar.'); } return; }
    if (t === 'clientes') { const y = o.whatsapp && COMPRAS.clientes.find(y => y.id !== o.id && mismoTel(y.whatsapp, o.whatsapp)); if (y && !await preguntar(`Ese WhatsApp ya es de ${nomCli(y)}. ¿Guardar igual?`)) return; }
    try { await datos.guardarCompra(t, o); limpiarF(f); if (o.fecha) { await verCompras(); $('#mgasto').value = mesDe(o.fecha); pintarCompras(); } else await verCompras(); avisar(DEMO ? 'Guardado de prueba, solo en este navegador.' : t !== 'propios' ? 'Guardado.' : o.estado === 'oculto' ? 'Guardado. Queda oculto en la tienda.' : 'Guardado. Ya está en la tienda.'); } catch (e) { avisar(e.message === 'sin lugar' ? 'No entra más en este navegador. Probá con una foto más chica o sin foto.' : 'No se pudo guardar.'); }
  };
  $(t === 'propios' ? '#elece' : '#' + t).addEventListener('click', async e => {
    if (e.target.dataset.casa) { const p = deCasa(e.target.dataset.casa); limpiarF(f); f.dataset.casa = p.id; for (const n of ['nombre', 'descripcion', 'medidas', 'material']) f.elements[n].value = p[n]; f.elements.precio.value = p.precio ?? ''; f.elements.nombre.readOnly = true; $('#festado').hidden = true; verFoto(p.propia); $('h2', f).textContent = 'Editar el producto'; $('[data-cancela]', f).hidden = false; f.scrollIntoView({ block: 'center' }); f.elements.descripcion.focus({ preventScroll: true }); return; }
    const ed = e.target.dataset.edita, bo = e.target.dataset.borra, x = COMPRAS[t].find(y => y.id === +(ed || bo)); if (!x) return;
    if (ed) { if (f.elements.proveedor) f.elements.proveedor.innerHTML = opcProv(x.proveedor); if (f.dataset.casa) limpiarF(f); for (const c of f.elements) if (c.type === 'checkbox') c.checked = !!x[c.name]; else if (c.name) c.value = x[c.name] ?? ''; f.dataset.id = x.id; if (t === 'propios') { verFoto(x.foto); $('h2', f).textContent = 'Editar el producto'; } $('[data-cancela]', f).hidden = false; f.scrollIntoView({ block: 'center' }); $('input', f).focus({ preventScroll: true }); }
    else if (await preguntar(`¿Borrar «${x.nombre || x.concepto}»?`)) { try { await datos.borrarCompra(t, x.id); if (+f.dataset.id === x.id) limpiarF(f); await verCompras(); } catch { avisar('No se pudo borrar.'); } }
  });
});

// Lo que se cargó cuando el panel era de prueba quedó en el navegador: se puede pasar a la base. Cada cosa se saca de la lista recién cuando se guardó
const VIEJO = 'elece-panel-1', viejo = () => { try { return JSON.parse(localStorage.getItem(VIEJO)); } catch { return null; } };
const deEjemplo = (t, x) => t === 'proveedores' ? x.nombre === 'Pencilbag Librería' : t === 'costos' ? x.monto == null : t === 'clientes' && /^0+\d$/.test(x.whatsapp || '');
const paraSubir = m => m ? TC.flatMap(t => (m.compras?.[t] || []).filter(x => !deEjemplo(t, x)).map(x => [t, x])) : [], cambiosProd = m => Object.entries(m?.prod || {});
function ofrecerSubir() { const m = viejo(), n = paraSubir(m).length + cambiosProd(m).length; $('#subir').hidden = !n; $('#subir span').textContent = n === 1 ? 'En este navegador hay 1 cosa que cargaste cuando el panel era de prueba.' : `En este navegador hay ${n} cosas que cargaste cuando el panel era de prueba.`; }
$('#subir button').onclick = async e => {
  const b = e.currentTarget, m = viejo(), ids = m.mapa ||= {}; b.disabled = true; const anotar = () => localStorage.setItem(VIEJO, JSON.stringify(m)); let n = 0;
  try {
    for (const [id, c] of cambiosProd(m)) { await datos.producto(id, c); delete m.prod[id]; anotar(); n++; }
    for (const [t, x] of paraSubir(m)) { const { id, ...o } = x; if (t === 'costos') o.producto = ids[o.producto] || o.producto; const [r] = await real(db.from(t).insert(o).select('id')); if (t === 'propios') ids['pr:' + id] = 'pr:' + r.id; m.compras[t] = m.compras[t].filter(y => y !== x); anotar(); n++; }
    avisar(`Listo: ${n === 1 ? 'se guardó 1 cosa' : `se guardaron ${n} cosas`} en la base.`);
  } catch { avisar(`Se guardaron ${n}. El resto sigue en este navegador: probá de nuevo.`); }
  b.disabled = false; PROD = []; await verCompras(); ofrecerSubir();
};
