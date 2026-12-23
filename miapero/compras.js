// Lista para buscar precios. Lo anotado queda en este celular y sale por WhatsApp; no se guarda en ningún servidor.
const $ = s => document.querySelector(s), CL = 'apero-compras', MATS = INSUMOS.flatMap(g => g.l);
let NOTAS = {}; try { NOTAS = JSON.parse(localStorage.getItem(CL)) || {}; } catch {}
const esc = t => String(t ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), avisar = t => { $('#aviso').textContent = t; clearTimeout(avisar.t); avisar.t = setTimeout(() => $('#aviso').textContent = '', 4000); };
const llenos = () => MATS.flatMap(m => (NOTAS[m.id] || []).filter(x => x.precio > 0).map(x => ({ insumo: m.id, precio: x.precio, por: x.por || m.por[0], lugar: (x.lugar || '').trim(), nota: (x.nota || '').trim() })));
const fila = (m, x, k) => `<fieldset class="cot" data-k="${k}"><legend>${k ? `Otro precio` : 'Tu precio'}</legend><div class="dos"><label>Precio<input data-c="precio" type="text" inputmode="numeric" autocomplete="off" placeholder="$" value="${x.precio ? x.precio.toLocaleString('es-AR') : ''}"></label><label>Por<select data-c="por">${m.por.map(u => `<option${u === x.por ? ' selected' : ''}>${u}</option>`).join('')}</select></label></div><label>Dónde<input data-c="lugar" maxlength="120" autocomplete="off" placeholder="Negocio y teléfono" value="${esc(x.lugar)}"></label><label>Nota<input data-c="nota" maxlength="300" autocomplete="off" placeholder="Mínimo, envío, calidad" value="${esc(x.nota)}"></label></fieldset>`;
const filas = m => (NOTAS[m.id]?.length ? NOTAS[m.id] : [{}]).map((x, k) => fila(m, x, k)).join('');
$('#saltos').innerHTML = INSUMOS.map((g, i) => `<a href="#g${i}">${g.g}</a>`).join('');
$('#lista').innerHTML = INSUMOS.map((g, i) => `<section id="g${i}"><h2>${g.g}</h2>${g.nota ? `<p>${g.nota}</p>` : ''}${g.l.map(m => `<article class="mp" data-id="${m.id}"><img src="${FINS[m.id][0]}" alt="" loading="lazy" width="480" height="360"><div><h3>${m.n}</h3><p><strong>Para:</strong> ${m.para}</p><p><strong>Pedilo así:</strong> ${m.pedir}</p><p class="pv">Cantidad para probar: ${m.cant}</p><div class="cots">${filas(m)}</div><button type="button" class="txt" data-otro>Agregar otro precio</button></div></article>`).join('')}</section>`).join('');
$('#cred').innerHTML = credInsumos();
function contar() { const n = llenos().length; $('#cuantos').textContent = n ? `${n} ${n === 1 ? 'precio anotado' : 'precios anotados'}` : 'Todavía no anotaste precios'; $('#mandar').disabled = !n; }
const guardar = () => { try { localStorage.setItem(CL, JSON.stringify(NOTAS)); } catch { avisar('Este celular no deja guardar. Mandá los precios antes de cerrar.'); } contar(); };
$('#lista').addEventListener('input', e => {
  const c = e.target.dataset.c; if (!c) return; const id = e.target.closest('.mp').dataset.id, k = +e.target.closest('.cot').dataset.k, l = NOTAS[id] ||= [{}]; let v = e.target.value;
  if (c === 'precio') { v = Math.min(1e8, +v.replace(/,\d*$/, '').replace(/\D/g, '')); e.target.value = v ? v.toLocaleString('es-AR') : ''; }
  l[k] = { ...l[k], [c]: v }; guardar();
});
$('#lista').addEventListener('click', e => { if (!('otro' in e.target.dataset)) return; const a = e.target.closest('.mp'), id = a.dataset.id, m = MATS.find(x => x.id === id), l = NOTAS[id]?.length ? NOTAS[id] : [{}]; if (!l.at(-1).precio) { a.querySelector('.cot:last-child input').focus(); return avisar('Completá primero el precio anterior.'); } NOTAS[id] = [...l, {}]; a.querySelector('.cots').innerHTML = filas(m); a.querySelector('.cot:last-child input').focus(); guardar(); });
$('#mandar').onclick = () => window.open(`https://wa.me/${TEL.cordoba}?text=${encodeURIComponent('Precios para MI APERO\n\n' + armarPrecios(llenos()))}`, '_blank', 'noopener');
contar();
