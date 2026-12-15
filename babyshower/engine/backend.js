/* Modo demo: todo queda en este navegador. Para clientes reales se reemplazan
   solo estas cuatro funciones por llamadas a una base de datos. */
function makeBackend(slug, seed = {}) {
  const key = "imd_" + slug;
  const read = () => { try { return JSON.parse(localStorage.getItem(key)) || {}; } catch { return {}; } };
  const all = (type) => read()[type] ?? seed[type] ?? [];
  const write = (type, rows) => localStorage.setItem(key, JSON.stringify({ ...read(), [type]: rows }));
  return {
    async list(type) { return all(type); },
    async add(type, row) {
      if (type === "gifts" && !row.group && all(type).some((r) => r.id === row.id)) return { ok: false, error: "taken" };
      write(type, [...all(type), { ...row, at: new Date().toISOString() }]);
      return { ok: true };
    },
    async remove(type, test) { write(type, all(type).filter((r) => !test(r))); return { ok: true }; },
    async release(id) { write("gifts", all("gifts").filter((r) => !(r.id === id && r.mine))); return { ok: true }; },
  };
}
