/* Color y fuente del evento. Con ?estilo en la dirección aparece un panel para probar combinaciones. */
const COLORS = { rose: ["Rosa", "#f0b9c8", { sky: "#c9a9c9" }], lilac: ["Lila", "#c3b2e8", { sky: "#b3a0dc", pop: "#d48aa6" }], blue: ["Azul", "#8fb0f0", { sky: "#86a8ec", pink: "#f0cdb4" }], sage: ["Verde salvia", "#afc7ab", { sky: "#9dba9f", pink: "#ecd3b4" }], wine: ["Champagne", "#e7c391", { leaf: "#8fa283", pop: "#a8455c", butter: "#e8c07a", pink: "#eebcb2", lilac: "#d79aa2", sky: "#c9b6b0" }], sea: ["Sirena", "#cdb6ee", { leaf: "#79c4ba", sky: "#93c4e6", pop: "#ea8aa6", butter: "#f3cd85", pink: "#f7c3d1", lilac: "#b59ee2" }], dino: ["Jungla", "#9cc79b", { leaf: "#7fb37a", sky: "#85bdb9", pop: "#dc7f52", butter: "#efc465", pink: "#f3b99b", lilac: "#b3a2d3" }], honey: ["Miel", "#f2cf85", { sky: "#dfa386", pink: "#f1d3bb" }] };
const FONTS = { outfit: ["Moderna", "Outfit"], montserrat: ["Montserrat", "Montserrat"], quicksand: ["Redondeada", "Quicksand"], playfair: ["Elegante", "Playfair Display"] };
function applyStyle(E, panel) {
  document.querySelector(".picker")?.remove();
  const read = (k) => { try { return panel && localStorage.getItem("imd_" + k); } catch { return null; } };
  const root = document.documentElement, set = (c, f) => { root.dataset.color = c; root.dataset.font = f; };
  const c = COLORS[read("color")] ? read("color") : E.color, f = FONTS[read("font")] ? read("font") : E.font;
  set(c, f); window.TOY_COLORS = COLORS[c][2]; if (!panel) return;
  const p = document.createElement("div"); p.className = "picker";
  p.innerHTML = `<div><b>Color</b>${Object.entries(COLORS).map(([k, v]) => `<button data-c="${k}" aria-pressed="${k === c}"><i style="background:${v[1]}"></i>${v[0]}</button>`).join("")}</div><div><b>Fuente</b>${Object.entries(FONTS).map(([k, v]) => `<button data-f="${k}" aria-pressed="${k === f}" style="font-family:'${v[1]}'">${v[0]}</button>`).join("")}</div>`;
  p.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; e.stopPropagation();
    if (b.dataset.c) { localStorage.setItem("imd_color", b.dataset.c); location.reload(); return; }   // recarga: los muñecos 3D también cambian
    localStorage.setItem("imd_font", b.dataset.f); root.dataset.font = b.dataset.f; p.querySelectorAll("[data-f]").forEach((x) => x.setAttribute("aria-pressed", x === b)); });
  document.body.append(p);
}
