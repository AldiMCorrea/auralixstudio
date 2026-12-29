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
// solo: escala para imprimir. Deja nada más que el texto y la etiqueta, sin fondo ni sombras
function componerTapa(c, im, d, propia, solo) {
  c.width = AW * (solo || 1); c.height = AH * (solo || 1); const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; if (solo) { g.scale(solo, solo); im = null; } else { g.fillStyle = '#fdeaf0'; g.fillRect(0, 0, AW, AH); }
  if (im) { const iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height, k = Math.max(AW / iw, AH / ih) * (propia ? d.z || 1 : 1), w = iw * k, h = ih * k; g.drawImage(im, (AW - w) * (propia ? d.dx ?? .5 : .5), (AH - h) * (propia ? d.dy ?? .5 : .5), w, h); }
  const t = (d.x || '').trim(); if (!t) return c;
  const [, fam, peso, esc] = LETRA[d.l] || LETRA.clasica, col = (TINTA[d.c] || TINTA.ciruela)[1], cx = AW * (propia ? .52 : .45), cy = AH * (LUGAR[d.p] || LUGAR.centro)[1], eti = d.e !== 'no';
  const fuente = s => `${peso} ${s}px "${fam}", Georgia, serif`; g.font = fuente(100); g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  let { L, s } = renglones(g, t, AW * (eti ? .52 : .62)); s = Math.max(22, s * Math.min(esc, AW * .64 / (Math.max(...L.map(l => g.measureText(l).width)) * s / 100))); g.font = fuente(s);
  const alto = s * (d.l === 'manuscrita' ? .92 : 1.12), M = L.map(l => g.measureText(l)), sube = Math.max(...M.map(m => m.actualBoundingBoxAscent)), baja = M.at(-1).actualBoundingBoxDescent, H = sube + alto * (L.length - 1) + baja, y0 = cy - H / 2 + sube, W = Math.max(...M.map(m => m.width));
  if (eti) {
    const w = Math.min(AW * .72, W + 92), h = H + 78, x = cx - w / 2, y = cy - h / 2, claro = d.c === 'blanco';
    g.save(); if (!solo) { g.shadowColor = '#2b102455'; g.shadowBlur = 16; g.shadowOffsetY = 5; } g.fillStyle = claro ? '#5a1746' : '#fffaf6'; g.beginPath(); g.roundRect(x, y, w, h, 14); g.fill(); g.restore();
    g.strokeStyle = claro ? '#f9d5e1' : col; g.lineWidth = 2; g.beginPath(); g.roundRect(x + 11, y + 11, w - 22, h - 22, 7); g.stroke();
  }
  g.save(); if (!eti && !solo) { g.shadowColor = d.c === 'blanco' || d.c === 'dorado' || d.c === 'rosa' ? '#1b1018aa' : '#ffffffcc'; g.shadowBlur = 14; }
  if (d.c === 'dorado') { const o = g.createLinearGradient(cx - W / 2, y0 - sube, cx + W / 2, y0 + H); [[0, '#9a6b22'], [.3, '#d8ab58'], [.5, '#b58433'], [.75, '#e3bd70'], [1, '#9c6d25']].forEach(q => o.addColorStop(...q)); g.fillStyle = o; } else g.fillStyle = col;
  L.forEach((l, i) => g.fillText(l, cx, y0 + i * alto)); g.restore(); return c;
}
// Hojas propias de cada agenda: qué va a la izquierda y, a la derecha, el título, las columnas y cuánto ocupa cada una
const PAGINA = { docente: ['semana', 'Alumnos', ['Nombre', 'Asist.', 'Nota', 'Nota'], [.46, .18, .18, .18]], estudiante: ['semana', 'Exámenes y entregas', ['Materia', 'Fecha', 'Nota'], [.52, .28, .2]], emprendedora: ['semana', 'Ventas y gastos', ['Detalle', 'Entra', 'Sale'], [.5, .25, .25]], manicura: ['turnos', 'Clientas', ['Nombre', 'Servicio', 'Color', 'Valor'], [.3, .28, .21, .21]], lashista: ['turnos', 'Clientas', ['Nombre', 'Efecto', 'Curva', 'Largo'], [.32, .26, .21, .21]], abogado: ['semana', 'Vencimientos', ['Expediente', 'Fecha', 'Trámite'], [.4, .24, .36]] };
// Hojas de muestra. q: { tipo: semana | dia | cuaderno | ped | uno de PAGINA | turnos | bullet | gratitud, raya, fechas, hoja }. Enero de 2027 empieza la semana el lunes 4
function componerHojas(q) {
  const nat = q.hoja === 'natural', con = q.fechas === '2027', T = '#4f1a3d', R = nat ? '#b99f74' : '#9c9194', S = nat ? '#80684a' : '#6a6066';
  return [0, 1].map(der => {
    const [c, g] = lienzo(AW, AH), a = der ? 88 : 46, b = der ? AW - 46 : AW - 88, f = (t, x, y, s, w = 400, col = T, fam = 'Figtree', al = 'left') => { g.font = `${w} ${s}px "${fam}", sans-serif`; g.fillStyle = col; g.textAlign = al; g.fillText(t, x, y); }, li = (x, y, u, v, col = R, w = 2) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(u, v); g.stroke(); };
    g.fillStyle = nat ? '#f4eddf' : '#fffefd'; g.fillRect(0, 0, AW, AH);
    if (nat) for (let i = 0; i < 900; i++) { const r = k => { const s = Math.sin(i * 12.9898 + k * 78.233 + der * 7) * 43758.5453; return s - Math.floor(s); }; g.fillStyle = `rgba(150,115,65,${.05 + r(1) * .12})`; g.fillRect(r(2) * AW, r(3) * AH, 1 + r(4) * 5, 1); }
    const pg = PAGINA[q.tipo], tipo = pg && !der ? pg[0] : pg ? 'tabla' : q.tipo;
    if (tipo === 'tabla') {
      const [, ti, C, P] = pg; f(ti, a, 92, 44, 400, T, 'Gloock'); g.fillStyle = '#ead6c4'; g.fillRect(a, 128, b - a, 50); let x = a; const X = [a]; C.forEach((t, i) => { f(t, x + 12, 161, 20, 600); x += (b - a) * P[i]; X.push(x); }); for (let y = 178; y < AH - 60; y += 54) li(a, y, b, y); X.forEach(x => li(x, 128, x, 934));
    } else if (tipo === 'turnos') {
      const D = der ? [['Jue', 7], ['Vie', 8], ['Sáb', 9]] : [['Lun', 4], ['Mar', 5], ['Mié', 6]], x0 = a + 66, w = (b - x0) / 3; f(der ? 'Turnos' : con ? 'Enero' : 'Semana del', a, 84, 42, 400, T, 'Gloock'); con && f('2027', b, 84, 24, 600, S, 'Figtree', 'right'); g.fillStyle = '#ead6c4'; g.fillRect(x0, 118, b - x0, 50); D.forEach(([n, k], i) => { f(n, x0 + i * w + 12, 151, 21, 600); con && f(k, x0 + (i + 1) * w - 12, 153, 25, 400, T, 'Gloock', 'right'); });
      for (let i = 0; i < 13; i++) { const y = 168 + i * 60; li(i ? a : x0, y, b, y); f(`${8 + i}:00`, a, y + 28, 18, 600, S); } for (let i = 0; i <= 3; i++) li(x0 + i * w, 118, x0 + i * w, 948);
    } else if (tipo === 'bullet') {
      f(der ? 'Hábitos' : con ? 'Enero' : 'Mes', a, 92, 48, 400, T, 'Gloock'); g.fillStyle = S; g.globalAlpha = .75; for (let y = der ? 620 : 140; y < AH - 40; y += 27) for (let x = a; x <= b; x += 27) { g.beginPath(); g.arc(x, y, 2.4, 0, 7); g.fill(); } g.globalAlpha = 1;
      if (der) for (let r = 0; r < 7; r++) { li(a, 190 + r * 56, a + 190, 190 + r * 56); for (let k = 0; k < 10; k++) { g.strokeStyle = R; g.lineWidth = 2; g.strokeRect(a + 210 + k * 35, 166 + r * 56, 26, 26); } }
    } else if (tipo === 'gratitud') {
      let y = 92; const bl = (t, n, num) => { f(t, a, y, 34, 400, T, 'Gloock'); for (let i = 0; i < n; i++) { y += 62; num && f(`${i + 1}.`, a, y - 6, 23, 600, S); li(a + (num ? 36 : 0), y, b, y); } y += 92; }; if (der) { bl('Lo mejor de hoy', 4); bl('Algo que aprendí', 3); bl('Mañana quiero', 3); } else { f(con ? '4 de enero' : 'Fecha', b, 92, 22, 600, S, 'Figtree', 'right'); bl('Hoy agradezco', 3, 1); bl('Me hizo bien', 3); bl('A quién le doy las gracias', 3); }
    } else if (tipo === 'semana') {
      if (!der) f(con ? 'Enero' : 'Semana del', a, 84, 46, 400, T, 'Gloock'), con ? f('2027', b, 84, 24, 600, S, 'Figtree', 'right') : li(a + 262, 86, b, 86, S);
      else f('Esta semana', a, 84, 24, 600, S), li(a + 150, 84, b, 84);
      const D = der ? [['Jueves', 7], ['Viernes', 8], ['Sábado', 9], ['Domingo', 10]] : [['Lunes', 4], ['Martes', 5], ['Miércoles', 6]], h = (AH - 170) / D.length;
      D.forEach(([n, k], i) => { const y = 122 + i * h; li(a, y, b, y, T, 2); f(n, a, y + 34, 23, 600); con ? f(k, b, y + 40, 34, 400, T, 'Gloock', 'right') : li(b - 44, y + 38, b, y + 38, S); for (let r = y + 76; r < y + h - 14; r += 34) li(a, r, b, r); });
    } else if (q.tipo === 'dia') {
      f(der ? 'Martes' : 'Lunes', a, 88, 48, 400, T, 'Gloock'); con ? f(`${4 + der} de enero`, b, 86, 23, 600, S, 'Figtree', 'right') : li(b - 170, 86, b, 86, S); li(a, 116, b, 116, T, 2);
      for (let i = 0; i < 13; i++) { const y = 160 + i * 49; f(`${8 + i}:00`, a, y, 19, 600, S); li(a + 74, y + 6, b, y + 6); } f('Notas', a, 826, 23, 600); for (let y = 866; y < AH - 40; y += 34) li(a, y, b, y);
    } else if (q.tipo === 'ped') {
      f(der ? 'Vacunas' : 'Controles', a, 92, 48, 400, T, 'Gloock'); const C = der ? ['Vacuna', 'Dosis', 'Fecha'] : ['Fecha', 'Edad', 'Peso', 'Talla'], w = (b - a) / C.length; g.fillStyle = '#ead6c4'; g.fillRect(a, 128, b - a, 50); C.forEach((t, i) => f(t, a + i * w + 14, 161, 21, 600)); for (let y = 178; y < AH - 60; y += 54) li(a, y, b, y); for (let i = 0; i <= C.length; i++) li(a + i * w, 128, a + i * w, 934);
    } else if (q.raya === 'rayado') { for (let y = 96; y < AH - 40; y += 36) li(a, y, b, y); }
    else if (q.raya === 'cuadriculado') { for (let y = 52; y < AH - 40; y += 26) li(a, y, a + 21 * 26, y, R, 1.5); for (let i = 0; i <= 21; i++) li(a + i * 26, 52, a + i * 26, 52 + 34 * 26, R, 1.5); }
    else if (q.raya === 'punteado') { g.fillStyle = S; g.globalAlpha = .8; for (let y = 60; y < AH - 40; y += 27) for (let x = a; x <= b; x += 27) { g.beginPath(); g.arc(x, y, 2.5, 0, 7); g.fill(); } g.globalAlpha = 1; }
    const s = g.createLinearGradient(der ? 0 : AW, 0, der ? 90 : AW - 90, 0); s.addColorStop(0, '#1d151838'); s.addColorStop(1, '#1d151800'); g.fillStyle = s; g.fillRect(0, 0, AW, AH);
    return c;
  });
}

// Remeras y totebags: las usan los probadores de la tienda y el panel de taller
const TINTAS = [['Rosa', '#f9b9cd'], ['Blanco', '#ffffff'], ['Ciruela', '#7b2460'], ['Negro', '#161214'], ['Dorado', '#e0ad4a'], ['Verde', '#2f7d5b'], ['Azul', '#2f6fb5']], remera = {};
// Dónde va cada estampa: centro x, centro y, ancho, alto y letra más grande, en proporción a la prenda
const ESTAMPA = { espalda: [.5, .36, .46, .3, .17], grande: [.5, .42, .42, .36, .17], chica: [.635, .3, .17, .13, .062] };
const DIBUJO = { corazon: ['un corazón', 'M50 88C12 60 4 40 12 24 21 7 42 9 50 27 58 9 79 7 88 24 96 40 88 60 50 88Z'], flor: ['una flor', [0, 72, 144, 216, 288].map(a => { const r = a * Math.PI / 180, x = 50 + 25 * Math.sin(r), y = 50 - 25 * Math.cos(r); return `M${x + 20} ${y}A20 20 0 1 1 ${x - 20} ${y}A20 20 0 1 1 ${x + 20} ${y}Z`; }).join('')], estrella: ['una estrella', 'M50 6 63 37 96 40 71 62 79 95 50 77 21 95 29 62 4 40 37 37Z'] };
// Acomoda el texto en 1 a 4 renglones, lo más grande que entre
function ponerTexto(g, texto, letra, tinta, cx, cy, mw, mh, tope) {
  const [, fam, peso, ek] = LETREM[letra] || LETREM.clasica, fu = s => `${peso} ${s}px "${fam}", Georgia, serif`; tope *= ek;
  const pal = texto.split(/\s+/).filter(Boolean); let L = [], t = 0; g.font = fu(100);
  for (let n = 1; n <= Math.min(4, pal.length); n++) { const M = ['']; for (const p of pal) { const a = M.at(-1); if (a && M.length < n && (a + ' ' + p).length > texto.length / n * 1.12) M.push(p); else M[M.length - 1] = a ? a + ' ' + p : p; } const u = Math.min(mw / Math.max(...M.map(l => g.measureText(l).width)) * 100, mh / M.length / 1.12, tope); if (u > t * 1.05) { t = u; L = M; } }
  if (L.length) { g.font = fu(t); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = tinta; L.forEach((l, i) => g.fillText(l, cx, cy + (i - (L.length - 1) / 2) * t * 1.12)); }
}
// lado: 'grande' o 'chica' en el frente, 'espalda' con la estampa grande
function unaRem(g, z, x, y, aw, lado, { c, logo, texto, tinta, ej, letra }) {
  const esp = lado === 'espalda', chica = lado === 'chica', im = remera[c + (esp ? '-espalda' : '')]; if (!im?.naturalWidth) return; const ah = aw * im.height / im.width;
  g.save(); g.shadowColor = '#5a174655'; g.shadowBlur = 46 * z; g.shadowOffsetY = 26 * z; g.drawImage(im, x, y, aw, ah); g.restore();
  const m = ESTAMPA[lado], cx = x + aw * m[0], cy = y + ah * m[1], mw = aw * (ej && !chica ? .46 : m[2]), mh = ah * (ej && !chica ? .3 : m[3]); g.globalAlpha = .95;
  if (logo) { if (logo.naturalWidth || logo.width) { const e = Math.min(mw / logo.width, mh / logo.height); g.drawImage(logo, cx - logo.width * e / 2, cy - logo.height * e / 2, logo.width * e, logo.height * e); } }
  else {
    ponerTexto(g, texto, letra, tinta, cx, cy, mw, mh, aw * m[4]);
  }
  g.globalAlpha = 1;
}
function pintarRem(lz, o) {
  const g = lz.getContext('2d'), z = lz.width / 1000; g.setTransform(z, 0, 0, z, 0, 0); g.clearRect(0, 0, 1000, lz.height / z); g.imageSmoothingQuality = 'high';
  if (o.lado === 'ambas') { unaRem(g, z, 352, 18, 640, 'espalda', o); unaRem(g, z, 8, 268, 590, 'chica', o); } else unaRem(g, z, 131, 24, 738, o.lado, o);
}
// Taza. o: { c taza, x texto, l letra, k tinta, d dibujo, img }. La estampa se hace plana y se curva sobre la foto (mismas medidas que herramientas/tazas.html). Con «solo» queda plana, para imprimir
function planoTaza(g, o) {
  const W = 760, H = 560, fig = o.img, txt = o.x, dib = DIBUJO[o.d], uno = !fig && !txt; g.imageSmoothingQuality = 'high'; let cy = H / 2, mh = H * .8;
  if (dib) { const e = (uno ? 3 : 1.35), y = uno ? cy : H * .17; g.save(); g.translate(W / 2 - 50 * e, y - 50 * e); g.scale(e, e); g.fillStyle = o.k; g.fill(new Path2D(dib[1])); if (o.d === 'flor') { g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(50, 50, 12, 0, 7); g.fill(); } g.restore(); if (uno) return; cy = H * .63; mh = H * .58; }
  if (fig?.width) { const h = txt ? mh * .66 : mh, e = Math.min(W * .84 / fig.width, h / fig.height); g.drawImage(fig, W / 2 - fig.width * e / 2, cy - (txt ? mh * .16 : 0) - fig.height * e / 2, fig.width * e, fig.height * e); if (txt) ponerTexto(g, txt, o.l, o.k, W / 2, cy + mh * .38, W * .84, mh * .22, 80); }
  else if (txt) ponerTexto(g, txt, o.l, o.k, W / 2, cy, W * .84, mh, 130);
}
function pintarTaza(cz, im, o) {
  const g = cz.getContext('2d'); g.clearRect(0, 0, 1000, 900); if (!im?.naturalWidth) return; g.drawImage(im, 0, 0, 1000, 900);
  const f = document.createElement('canvas'); f.width = 760; f.height = 560; planoTaza(f.getContext('2d'), o);
  const s = 1000 / 1.42, r = .41 * s, A = 14 * Math.PI / 180, cx = 500 - .1 * s, al = .7 * s * Math.cos(A), y0 = 450 - s * (.82 - .5) * Math.cos(A), abre = 1.02; g.save(); g.globalAlpha = .95; g.imageSmoothingQuality = 'high';
  for (let x = -Math.ceil(r); x < r; x++) { const a = Math.asin(Math.max(-1, Math.min(1, (x + .5) / r))); if (Math.abs(a) > abre) continue; const u = (a / abre + 1) / 2 * 760, w = Math.max(1, 760 / (2 * abre * r * Math.cos(a))); g.drawImage(f, Math.min(760 - w, Math.max(0, u - w / 2)), 0, w, 560, cx + x, y0 + r * Math.cos(a) * Math.sin(A), 1, al); }
  g.restore();
}
// Totebag. o: { c bolsa, x texto, l letra, k tinta, d dibujo, img }. Con «solo» dibuja nada más que la estampa, sin la bolsa
function pintarTote(cz, im, o, solo) {
  const g = cz.getContext('2d'); if (!solo) g.clearRect(0, 0, 1000, 1180); if (!im?.naturalWidth) return; g.imageSmoothingQuality = 'high';
  const ah = 1090, aw = ah * im.width / im.height, x = 500 - aw / 2, y = 34; if (!solo) { g.save(); g.shadowColor = '#5a174655'; g.shadowBlur = 46; g.shadowOffsetY = 26; g.drawImage(im, x, y, aw, ah); g.restore(); }
  const cx = 500, mw = aw * .68, fig = o.img, txt = o.x; let cy = y + ah * .69, mh = ah * .38; g.globalAlpha = solo ? 1 : .94;
  if (DIBUJO[o.d]) { const uno = !fig && !txt, e = (uno ? .5 : .26) * aw / 100; g.save(); g.translate(cx - 50 * e, (uno ? cy : y + ah * .54) - 50 * e); g.scale(e, e); g.fillStyle = o.k; g.fill(new Path2D(DIBUJO[o.d][1])); if (o.d === 'flor') { g.globalAlpha = 1; if (solo) g.globalCompositeOperation = 'destination-out'; g.fillStyle = o.c === 'negra' ? '#39363a' : '#eee3cf'; g.beginPath(); g.arc(50, 50, 12, 0, 7); g.fill(); } g.restore(); if (uno) { g.globalAlpha = 1; return; } cy = y + ah * .765; mh = ah * .27; }
  if (fig && txt) { const e = Math.min(mw / fig.width, mh * .66 / fig.height); g.drawImage(fig, cx - fig.width * e / 2, cy - mh * .16 - fig.height * e / 2, fig.width * e, fig.height * e); ponerTexto(g, txt, o.l, o.k, cx, cy + mh * .38, mw, mh * .22, aw * .12); }
  else if (fig) { if (fig.width) { const e = Math.min(mw / fig.width, mh / fig.height); g.drawImage(fig, cx - fig.width * e / 2, cy - fig.height * e / 2, fig.width * e, fig.height * e); } }
  else if (txt) ponerTexto(g, txt, o.l, o.k, cx, cy, mw, mh, aw * .19);
  g.globalAlpha = 1;
}
