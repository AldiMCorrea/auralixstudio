// Dibuja la tapa personalizada y las hojas de adentro en canvas. Lo usan el estudio 3D, las miniaturas del carrito y las herramientas
const LETRA = { clasica: ['Clásica', 'Gloock', 400, 1], moderna: ['Moderna', 'Figtree', 600, .92], manuscrita: ['Manuscrita', 'Allura', 400, 1.3], redonda: ['Redonda', 'Baloo 2', 600, 1] };
// Letras de las remeras: las de la tapa y cuatro con más presencia
const LETREM = { ...LETRA, deportiva: ['Deportiva', 'Anton', 400, 1.15], universitaria: ['Universitaria', 'Graduate', 400, 1], retro: ['Retro', 'Pacifico', 400, 1], marcador: ['Marcador', 'Permanent Marker', 400, 1] };
const TINTA = { ciruela: ['Ciruela', '#5a1746'], negro: ['Negro', '#1b1719'], dorado: ['Dorado', '#b98a3c'], rosa: ['Rosa', '#e37a9e'], blanco: ['Blanco', '#ffffff'] };
const LUGAR = { arriba: ['Arriba', .17], centro: ['Al centro', .5], abajo: ['Abajo', .82] };
const DISENO = { x: '', l: 'clasica', c: 'ciruela', p: 'centro', e: 'si' };
const AW = 704, AH = 998;
const lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const cargarLetras = (l = LETRA) => Promise.all(Object.values(l).map(([, f, w]) => document.fonts.load(`${w} 60px "${f}"`, 'Áñ').catch(() => 0)));
function renglones(g, t, max) {
  const pal = t.split(/\s+/).filter(Boolean); let mejor = null;
  for (let n = 1; n <= Math.min(4, pal.length); n++) {
    const tope = t.length / n, L = ['']; for (const p of pal) { const a = L.at(-1); if (a && L.length < n && (a + ' ' + p).length > tope * 1.12) L.push(p); else L[L.length - 1] = a ? a + ' ' + p : p; }
    const s = Math.min(max / Math.max(...L.map(l => g.measureText(l).width)) * 100, 118 - (L.length - 1) * 14, 250 / L.length); if (!mejor || s > mejor.s * 1.08) mejor = { L, s };
  }
  return mejor;
}
// d: { x texto, l letra, c tinta, p lugar, e etiqueta, z zoom, dx, dy }
function componerTapa(c, im, d, propia) {
  c.width = AW; c.height = AH; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.fillStyle = '#fdeaf0'; g.fillRect(0, 0, AW, AH);
  if (im) { const iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height, k = Math.max(AW / iw, AH / ih) * (propia ? d.z || 1 : 1), w = iw * k, h = ih * k; g.drawImage(im, (AW - w) * (propia ? d.dx ?? .5 : .5), (AH - h) * (propia ? d.dy ?? .5 : .5), w, h); }
  const t = (d.x || '').trim(); if (!t) return c;
  const [, fam, peso, esc] = LETRA[d.l] || LETRA.clasica, col = (TINTA[d.c] || TINTA.ciruela)[1], cx = AW * (propia ? .52 : .45), cy = AH * (LUGAR[d.p] || LUGAR.centro)[1], eti = d.e !== 'no';
  const fuente = s => `${peso} ${s}px "${fam}", Georgia, serif`; g.font = fuente(100); g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  let { L, s } = renglones(g, t, AW * (eti ? .52 : .62)); s = Math.max(22, s * Math.min(esc, AW * .64 / (Math.max(...L.map(l => g.measureText(l).width)) * s / 100))); g.font = fuente(s);
  const alto = s * (d.l === 'manuscrita' ? .92 : 1.12), M = L.map(l => g.measureText(l)), sube = Math.max(...M.map(m => m.actualBoundingBoxAscent)), baja = M.at(-1).actualBoundingBoxDescent, H = sube + alto * (L.length - 1) + baja, y0 = cy - H / 2 + sube, W = Math.max(...M.map(m => m.width));
  if (eti) {
    const w = Math.min(AW * .72, W + 92), h = H + 78, x = cx - w / 2, y = cy - h / 2, claro = d.c === 'blanco';
    g.save(); g.shadowColor = '#2b102455'; g.shadowBlur = 16; g.shadowOffsetY = 5; g.fillStyle = claro ? '#5a1746' : '#fffaf6'; g.beginPath(); g.roundRect(x, y, w, h, 14); g.fill(); g.restore();
    g.strokeStyle = claro ? '#f9d5e1' : col; g.lineWidth = 2; g.beginPath(); g.roundRect(x + 11, y + 11, w - 22, h - 22, 7); g.stroke();
  }
  g.save(); if (!eti) { g.shadowColor = d.c === 'blanco' || d.c === 'dorado' || d.c === 'rosa' ? '#1b1018aa' : '#ffffffcc'; g.shadowBlur = 14; }
  if (d.c === 'dorado') { const o = g.createLinearGradient(cx - W / 2, y0 - sube, cx + W / 2, y0 + H); [[0, '#9a6b22'], [.3, '#d8ab58'], [.5, '#b58433'], [.75, '#e3bd70'], [1, '#9c6d25']].forEach(q => o.addColorStop(...q)); g.fillStyle = o; } else g.fillStyle = col;
  L.forEach((l, i) => g.fillText(l, cx, y0 + i * alto)); g.restore(); return c;
}
// Hojas de muestra. q: { tipo: semana | dia | cuaderno | ped, raya, fechas, hoja }. Enero de 2027 empieza la semana el lunes 4
function componerHojas(q) {
  const nat = q.hoja === 'natural', con = q.fechas === '2027', T = '#5a1746', R = nat ? '#cdb793' : '#e3c3d1', S = nat ? '#80684a' : '#7d5a70';
  return [0, 1].map(der => {
    const [c, g] = lienzo(AW, AH), a = der ? 88 : 46, b = der ? AW - 46 : AW - 88, f = (t, x, y, s, w = 400, col = T, fam = 'Figtree', al = 'left') => { g.font = `${w} ${s}px "${fam}", sans-serif`; g.fillStyle = col; g.textAlign = al; g.fillText(t, x, y); }, li = (x, y, u, v, col = R, w = 1.5) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(u, v); g.stroke(); };
    g.fillStyle = nat ? '#f4eddf' : '#fffefd'; g.fillRect(0, 0, AW, AH);
    if (nat) for (let i = 0; i < 900; i++) { const r = k => { const s = Math.sin(i * 12.9898 + k * 78.233 + der * 7) * 43758.5453; return s - Math.floor(s); }; g.fillStyle = `rgba(150,115,65,${.05 + r(1) * .12})`; g.fillRect(r(2) * AW, r(3) * AH, 1 + r(4) * 5, 1); }
    if (q.tipo === 'semana') {
      if (!der) f(con ? 'Enero' : 'Semana del', a, 84, 46, 400, T, 'Gloock'), con ? f('2027', b, 84, 24, 600, S, 'Figtree', 'right') : li(a + 262, 86, b, 86, S);
      else f('Esta semana', a, 84, 24, 600, S), li(a + 150, 84, b, 84);
      const D = der ? [['Jueves', 7], ['Viernes', 8], ['Sábado', 9], ['Domingo', 10]] : [['Lunes', 4], ['Martes', 5], ['Miércoles', 6]], h = (AH - 170) / D.length;
      D.forEach(([n, k], i) => { const y = 122 + i * h; li(a, y, b, y, T, 2); f(n, a, y + 34, 23, 600); con ? f(k, b, y + 40, 34, 400, T, 'Gloock', 'right') : li(b - 44, y + 38, b, y + 38, S); for (let r = y + 76; r < y + h - 14; r += 34) li(a, r, b, r); });
    } else if (q.tipo === 'dia') {
      f(der ? 'Martes' : 'Lunes', a, 88, 48, 400, T, 'Gloock'); con ? f(`${4 + der} de enero`, b, 86, 23, 600, S, 'Figtree', 'right') : li(b - 170, 86, b, 86, S); li(a, 116, b, 116, T, 2);
      for (let i = 0; i < 13; i++) { const y = 160 + i * 49; f(`${8 + i}:00`, a, y, 19, 600, S); li(a + 74, y + 6, b, y + 6); } f('Notas', a, 826, 23, 600); for (let y = 866; y < AH - 40; y += 34) li(a, y, b, y);
    } else if (q.tipo === 'ped') {
      f(der ? 'Vacunas' : 'Controles', a, 92, 48, 400, T, 'Gloock'); const C = der ? ['Vacuna', 'Dosis', 'Fecha'] : ['Fecha', 'Edad', 'Peso', 'Talla'], w = (b - a) / C.length; g.fillStyle = '#f9d5e1'; g.fillRect(a, 128, b - a, 50); C.forEach((t, i) => f(t, a + i * w + 14, 161, 21, 600)); for (let y = 178; y < AH - 60; y += 54) li(a, y, b, y); for (let i = 0; i <= C.length; i++) li(a + i * w, 128, a + i * w, 934);
    } else if (q.raya === 'rayado') { for (let y = 96; y < AH - 40; y += 36) li(a, y, b, y); }
    else if (q.raya === 'cuadriculado') { for (let y = 52; y < AH - 40; y += 26) li(a, y, a + 21 * 26, y, R, 1.1); for (let i = 0; i <= 21; i++) li(a + i * 26, 52, a + i * 26, 52 + 34 * 26, R, 1.1); }
    else if (q.raya === 'punteado') { g.fillStyle = S; g.globalAlpha = .55; for (let y = 60; y < AH - 40; y += 27) for (let x = a; x <= b; x += 27) { g.beginPath(); g.arc(x, y, 1.9, 0, 7); g.fill(); } g.globalAlpha = 1; }
    const s = g.createLinearGradient(der ? 0 : AW, 0, der ? 90 : AW - 90, 0); s.addColorStop(0, '#5a174626'); s.addColorStop(1, '#5a174600'); g.fillStyle = s; g.fillRect(0, 0, AW, AH);
    return c;
  });
}
