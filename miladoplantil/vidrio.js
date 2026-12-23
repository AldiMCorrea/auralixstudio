// Vidrio líquido: refracción en los bordes. Solo Chromium admite filtros SVG en backdrop-filter; el resto usa el desenfoque del CSS.
(() => {
  if (!navigator.userAgentData) return;
  const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('width', 0); svg.setAttribute('height', 0); svg.style.position = 'absolute'; svg.setAttribute('aria-hidden', true); document.body.append(svg);
  const mapa = (w, h, r, borde) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), d = g.createImageData(w, h);
    for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) {
      const px = x + .5 - w / 2, py = y + .5 - h / 2, qx = Math.abs(px) - w / 2 + r, qy = Math.abs(py) - h / 2 + r;
      const mx = Math.max(qx, 0), my = Math.max(qy, 0), l = Math.hypot(mx, my), dentro = -(l + Math.min(Math.max(qx, qy), 0) - r);
      let nx = 0, ny = 0; if (l > 0) { nx = mx / l * Math.sign(px); ny = my / l * Math.sign(py); } else if (qx > qy) nx = Math.sign(px); else ny = Math.sign(py);
      const f = Math.max(0, 1 - dentro / borde), k = f * f * 127;
      d.data[i] = 128 - nx * k; d.data[i + 1] = 128 - ny * k; d.data[i + 2] = 128; d.data[i + 3] = 255;
    }
    g.putImageData(d, 0, 0); return c.toDataURL();
  };
  let n = 0;
  const lente = el => {
    const w = el.offsetWidth, h = el.offsetHeight; if (!w || !h || el._t === w + 'x' + h) return; el._t = w + 'x' + h;
    const id = el._id ||= 'lente' + n++, r = Math.min(parseFloat(getComputedStyle(el).borderRadius) || 0, h / 2, w / 2), borde = Math.min(34, h / 2);
    document.getElementById(id)?.remove();
    const f = document.createElementNS(NS, 'filter'); f.id = id;
    for (const [k, v] of Object.entries({ x: 0, y: 0, width: w, height: h, filterUnits: 'userSpaceOnUse', primitiveUnits: 'userSpaceOnUse', 'color-interpolation-filters': 'sRGB' })) f.setAttribute(k, v);
    f.innerHTML = `<feImage href="${mapa(w, h, r, borde)}" x="0" y="0" width="${w}" height="${h}" result="m"/><feGaussianBlur in="SourceGraphic" stdDeviation="${h > 120 ? 5 : 3}" result="b"/><feDisplacementMap in="b" in2="m" scale="${Math.min(90, h * .9)}" xChannelSelector="R" yChannelSelector="G"/>`;
    svg.append(f); el.style.backdropFilter = `url(#${id}) saturate(1.6)`;
  };
  const ro = new ResizeObserver(es => es.forEach(e => lente(e.target)));
  document.querySelectorAll('.glass:not(.rot):not(dialog)').forEach(e => ro.observe(e));
})();
