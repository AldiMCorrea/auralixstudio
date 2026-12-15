/* Liquid glass: el desenfoque y los brillos son CSS (todos los navegadores).
   En Chrome/Edge se suma refracción real en los bordes, con un mapa por tamaño de botón. */
(() => {
  const SEL = ".btn,.opts button,.top,.chip,.choice label", made = new Set();
  addEventListener("pointermove", (e) => { const b = e.target.closest?.(SEL); if (!b) return; const r = b.getBoundingClientRect(); b.style.setProperty("--mx", (e.clientX - r.left) / r.width * 100 + "%"); b.style.setProperty("--my", (e.clientY - r.top) / r.height * 100 + "%"); }, { passive: true });
  if (!navigator.userAgentData) return;                       // Safari y Firefox no refractan con SVG
  const NS = "http://www.w3.org/2000/svg", svg = document.createElementNS(NS, "svg"); svg.setAttribute("width", 0); svg.setAttribute("height", 0); svg.style.position = "absolute"; svg.setAttribute("aria-hidden", "true"); document.body.append(svg);
  function lens(w, h, rad) {
    const id = `lg-${w}-${h}`; if (made.has(id)) return id; made.add(id);
    const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"), im = x.createImageData(w, h), R = Math.min(rad, w / 2, h / 2), edge = Math.min(20, h * .36);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const px = i + .5 - w / 2, py = j + .5 - h / 2, qx = Math.abs(px) - w / 2 + R, qy = Math.abs(py) - h / 2 + R, ox = Math.max(qx, 0), oy = Math.max(qy, 0), l = Math.hypot(ox, oy);
      const d = -(l + Math.min(Math.max(qx, qy), 0) - R), k = Math.pow(Math.max(0, 1 - d / edge), 2.2);
      const nx = l ? ox / l : qx > qy ? 1 : 0, ny = l ? oy / l : qx > qy ? 0 : 1, o = (j * w + i) * 4;
      im.data[o] = 128 - Math.sign(px) * nx * k * 127; im.data[o + 1] = 128 - Math.sign(py) * ny * k * 127; im.data[o + 2] = 128; im.data[o + 3] = 255;
    }
    x.putImageData(im, 0, 0);
    svg.insertAdjacentHTML("beforeend", `<filter id="${id}" x="0" y="0" width="${w}" height="${h}" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceGraphic" stdDeviation="2.5" result="b"/><feImage href="${c.toDataURL()}" x="0" y="0" width="${w}" height="${h}" result="m"/><feDisplacementMap in="b" in2="m" scale="46" xChannelSelector="R" yChannelSelector="G"/></filter>`);
    return id;
  }
  let q; const run = () => { q = 0; document.querySelectorAll(SEL).forEach((b) => { const w = b.offsetWidth, h = b.offsetHeight; if (w && h) b.style.setProperty("--lens", `url(#${lens(w, h, parseFloat(getComputedStyle(b).borderTopLeftRadius) || 0)})`); }); };
  const soon = () => { q ||= requestAnimationFrame(run); };
  new MutationObserver(soon).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden", "open"] });
  addEventListener("resize", soon); document.fonts?.ready.then(soon); soon();
})();
