// Junta el catálogo del archivo con lo que May cambia en el panel, y después arranca la tienda.
const slug = n => n.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const GEN = { true: 'P4:M30 26C70 34 130 34 170 26C162 60 162 92 172 126C130 116 70 116 28 126C38 92 38 60 30 26Z', false: 'S:r 34 30 132 92 10;t:r 42 38 116 76 7' };
CATALOGO.forEach(c => c.l.forEach(p => p.id = slug(p.n)));
const mezclar = filas => { const base = Object.fromEntries(CATALOGO.flatMap(c => c.l).map(p => [p.id, p])); CATALOGO.forEach(c => c.l = filas.filter(f => f.rubro === c.id).map(f => ({ id: f.id, n: f.nombre, d: f.descripcion, p: f.precio, rec: f.recomendado, sel: f.seleccion, st: f.en_stock, foto: f.foto, ago: f.estado === 'agotado', nuevo: !base[f.id], g: base[f.id]?.g || GEN[f.con_pelo] }))); };
async function traerProductos() {
  const r = await fetch(`${SB}/rest/v1/productos?select=id,rubro,nombre,descripcion,precio,estado,foto,recomendado,seleccion,con_pelo,en_stock&estado=neq.oculto&order=orden,id`, { headers: { apikey: SBKEY }, signal: AbortSignal.timeout(3500) });
  const l = r.ok ? await r.json() : []; if (l.length) mezclar(l);
}
if (document.currentScript.dataset.tienda) (SB ? traerProductos().catch(() => {}) : Promise.resolve()).then(() => { const s = document.createElement('script'); s.src = document.querySelector('[data-tienda]').dataset.tienda; document.body.append(s); });
