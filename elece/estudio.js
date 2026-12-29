// Agenda en 3D: gira, se abre y muestra la tapa y las hojas que arma diseno.js. Se carga recién al abrir una tapa
import * as T from './lib/three.module.min.js';
const W = 1.48, H = 2.1, D = .2, TAU = Math.PI * 2;
export function crearAgenda(canvas, { quieto = false, pie = () => 0 } = {}) {
  const ren = new T.WebGLRenderer({ canvas, antialias: true, alpha: true }); ren.toneMapping = T.NeutralToneMapping; ren.toneMappingExposure = 1.02; ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFShadowMap;
  const S = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, .5, 60), M = (color, o = {}) => new T.MeshPhysicalMaterial({ color, roughness: .7, ...o });
  { const e = new T.Scene(); e.background = new T.Color('#b3aeaa'); for (const [x, y, z, w, h, i] of [[-6, 5, 5, 5, 7, 7], [7, 3, 3, 2, 8, 5], [0, 8, 0, 8, 4, 4], [2, 1, 9, 6, 2, 1.6]]) { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(i, i, i), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m); } const p = new T.PMREMGenerator(ren); S.environment = p.fromScene(e, .03).texture; S.environmentIntensity = .55; p.dispose(); }
  const sol = new T.DirectionalLight('#fffaf6', 2.5); sol.position.set(-3.2, 4.6, 5.4); sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024); sol.shadow.radius = 5; sol.shadow.bias = -.0006; sol.shadow.normalBias = .02; Object.assign(sol.shadow.camera, { left: -2.4, right: 2.4, top: 2.2, bottom: -2.2, near: 1, far: 16 }); S.add(sol, new T.HemisphereLight('#fffdfa', '#ddd7d0', 1.25));
  const tex = () => { const t = new T.CanvasTexture(document.createElement('canvas')); t.colorSpace = T.SRGBColorSpace; t.anisotropy = Math.min(8, ren.capabilities.getMaxAnisotropy()); return t; };
  const poner = (m, c) => { const t = tex(); t.image = c; t.needsUpdate = true; m.map?.dispose(); m.map = t; m.needsUpdate = true; };
  const mTapa = M('#fff', { roughness: .38, clearcoat: .7, clearcoatRoughness: .16 }), mIzq = M('#fff', { roughness: .92 }), mDer = M('#fff', { roughness: .92 }), borde = M('#efe6dc'), papel = M('#fbf3ea', { roughness: .95 }), metal = M('#c08a4c', { metalness: 1, roughness: .28 }), hueco = M('#2a1c1c');
  const caja = (w, h, d, m) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.castShadow = b.receiveShadow = true; return b; };
  // El eje del anillado es x = 0. "del" (tapa y mitad de las hojas) gira sobre ese eje; "atr" queda fija
  const todo = new T.Group(), libro = new T.Group(), del = new T.Group(), atr = new T.Group(); S.add(todo); todo.add(libro); libro.add(del, atr);
  const mitad = (g, s, mT, mH) => {
    const t = caja(W, H, .03, s > 0 ? [borde, borde, borde, borde, mT, borde] : borde); t.position.set(.02 + W / 2, 0, s * D / 2); const e = D / 2 - .02, h = caja(W - .09, H - .08, e, s > 0 ? [papel, papel, papel, papel, papel, mH] : [papel, papel, papel, papel, mH, papel]); h.position.set(.02 + (W - .06) / 2, 0, s * (e / 2 + .001)); g.add(t, h);
    for (let i = 0; i < 15; i++) for (const z of [s * (D / 2 + .0165), s * .0015]) { const o = new T.Mesh(new T.PlaneGeometry(.045, .062), hueco); o.position.set(.115, -H / 2 + .13 + i * (H - .26) / 14, z); o.rotation.y = (z > 0) === (Math.abs(z) > .05) ? 0 : Math.PI; g.add(o); }
  };
  // Fondo del anillado: tapa el hueco entre las hojas cuando está abierta
  const lomo = caja(.084, H - .08, .01, M('#cfc6bd', { roughness: 1 })); lomo.castShadow = false; lomo.position.set(0, 0, -.004); lomo.visible = false; libro.add(lomo);
  mitad(del, 1, mTapa, mIzq); mitad(atr, -1, null, mDer);
  { const ge = new T.TorusGeometry(.145, .0105, 8, 36); for (let i = 0; i < 15; i++) for (const k of [-.017, .017]) { const r = new T.Mesh(ge, metal); r.rotation.x = Math.PI / 2; r.position.set(0, -H / 2 + .13 + i * (H - .26) / 14 + k, 0); r.castShadow = true; libro.add(r); } }
  const elas = caja(.052, H + .012, .012, M('#fff', { roughness: .85 })); elas.position.set(.02 + W * .87, 0, D / 2 + .021); elas.visible = false; del.add(elas);
  const piso = new T.Mesh(new T.PlaneGeometry(14, 9), new T.ShadowMaterial({ color: '#1d1518', opacity: .2 })); piso.rotation.x = -Math.PI / 2; piso.position.y = -H / 2 - .16; piso.receiveShadow = true; S.add(piso);
  let k = 0, kF = 0, gy = -.42, gx = .1, vy = 0, meta = [-.3, .07], pend = 0, vivo = true, antes = 0, t = 0, dedo = null, tocado = quieto, asp = 1, bajo = 0;
  const suave = x => x * x * (3 - 2 * x), dib = () => { pend = 0; ren.render(S, cam); };
  function pose() {
    const s = suave(k); lomo.visible = s > .6; del.rotation.y = -Math.PI * s; libro.position.x = -(W / 2 + .02) * (1 - s); const vaiven = tocado ? 0 : Math.sin(t * .7) * .13 * (1 - s); todo.rotation.set(gx, gy + vaiven, 0); todo.position.y = 0;
    const an = 1.95 + 1.55 * s, al = quieto && asp === .8 ? 2.62 : 2.62 / (1 - bajo) + .2, f = Math.tan(cam.fov * Math.PI / 360); const dist = Math.max(al / 2 / f, an / 2 / f / asp); cam.position.set(0, .22, dist); cam.lookAt(0, -.04, 0);
  }
  function paso(ms) {
    pend = 0; if (!vivo) return; const dt = Math.min(.05, (ms - antes) / 1000 || .016); antes = ms; t += dt; const q = quieto ? 1 : 1 - Math.exp(-dt * 7);
    k = quieto ? kF : k + Math.sign(kF - k) * Math.min(Math.abs(kF - k), dt * 1.15); if (dedo === null) { if (Math.abs(vy) > .02 && !quieto) { gy += vy * dt; meta[0] = gy; vy *= Math.exp(-dt * 4); } else { gy += (meta[0] - gy) * q; gx += (meta[1] - gx) * q; } }
    pose(); dib(); if (!tocado || k !== kF || dedo !== null || Math.abs(vy) > .02 || Math.abs(meta[0] - gy) + Math.abs(meta[1] - gx) > .002) pedir();
  }
  const pedir = () => { if (!pend && vivo) { if (performance.now() - antes > 100) antes = performance.now(); pend = requestAnimationFrame(paso); } };
  const medir = () => { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; ren.setPixelRatio(Math.min(2, devicePixelRatio)); ren.setSize(w, h, false); asp = w / h; cam.aspect = asp; bajo = pie() / h; if (bajo) cam.setViewOffset(w, h, 0, pie() / 2, w, h); else cam.clearViewOffset(); cam.updateProjectionMatrix(); pose(); dib(); };
  const ro = new ResizeObserver(medir); ro.observe(canvas);
  canvas.addEventListener('pointerdown', e => { dedo = e.pointerId; canvas.setPointerCapture(dedo); tocado = true; vy = 0; canvas._x = e.clientX; canvas._y = e.clientY; canvas._t = e.timeStamp; pedir(); });
  canvas.addEventListener('pointermove', e => { if (e.pointerId !== dedo) return; const dx = (e.clientX - canvas._x) * .009, dy = (e.clientY - canvas._y) * .006, d = Math.max(1, e.timeStamp - canvas._t); gy += dx; gx = Math.max(-.5, Math.min(.6, gx + dy)); vy = Math.max(-7, Math.min(7, dx / d * 1000)) * .6 + vy * .4; meta = [gy, gx]; canvas._x = e.clientX; canvas._y = e.clientY; canvas._t = e.timeStamp; pedir(); });
  const soltar = e => { if (e.pointerId === dedo) { dedo = null; if (e.timeStamp - canvas._t > 80) vy = 0; pedir(); } }; canvas.addEventListener('pointerup', soltar); canvas.addEventListener('pointercancel', soltar);
  // vuelve al frente por el camino corto
  const frente = (y, x) => { gy = ((gy + Math.PI) % TAU + TAU) % TAU - Math.PI; vy = 0; meta = [y, x]; };
  return {
    fin() { vivo = false; if (pend) cancelAnimationFrame(pend); pend = 0; ro.disconnect(); S.traverse(o => { o.geometry?.dispose(); [o.material].flat().forEach(m => { m?.map?.dispose(); m?.dispose(); }); }); S.environment.dispose(); ren.dispose(); ren.forceContextLoss(); },
    tapa(c, op = {}) { poner(mTapa, c);
      // Los bordes y el lado de adentro llevan el color de la tapa
      { const m = document.createElement('canvas'); m.width = m.height = 48; const g = m.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, 48, 48); const p = g.getImageData(0, 0, 48, 48).data, s = [0, 0, 0]; for (let i = 0; i < p.length; i += 4) for (let j = 0; j < 3; j++) s[j] += p[i + j] / 2304; const gris = (s[0] + s[1] + s[2]) / 3; borde.color.set(`rgb(${s.map(x => Math.round((x * .7 + gris * .3) * .94)).join()})`); } if ('elastico' in op) { elas.visible = !!op.elastico; if (op.elastico) elas.material.color.set(op.elastico); } if (op.metal) metal.color.set(op.metal); if (op.metal) metal.roughness = op.metal === '#c08a4c' ? .28 : .24; pedir(); },
    hojas([i, d], color) { poner(mIzq, i); poner(mDer, d); papel.color.set(color); pedir(); },
    abrir(si) { kF = si ? 1 : 0; tocado = tocado || si; frente(si ? 0 : -.3, si ? .12 : .07); pedir(); },
    girar(d) { tocado = true; vy = 0; meta[0] += d; pedir(); }, get abierta() { return kF === 1; },
    pose(y, x) { tocado = true; gy = y; gx = x; meta = [y, x]; k = kF; pose(); dib(); },
    foto(e2, e1 = '#ffffff') { pose(); dib(); const c = document.createElement('canvas'); c.width = canvas.width; c.height = canvas.height; const g = c.getContext('2d'), r = g.createRadialGradient(c.width / 2, c.height * .42, 0, c.width / 2, c.height * .42, c.height * .75); if (e2) { r.addColorStop(0, e1); r.addColorStop(1, e2); g.fillStyle = r; g.fillRect(0, 0, c.width, c.height); } g.drawImage(canvas, 0, 0); return c; },
    pausa(si) { vivo = !si; if (vivo) { antes = performance.now(); pedir(); } else if (pend) { cancelAnimationFrame(pend); pend = 0; } }, medir
  };
}
