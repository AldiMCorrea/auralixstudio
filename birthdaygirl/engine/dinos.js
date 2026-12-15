/* Dinosaurios, huevo y cosas de fiesta, con los mismos materiales que los peluches de toys.js */
window.addDinos = (K) => {
  const { T, C, felt, gloss, ball, cyl, ring, caps, box, lathe, G, at, dark, star } = K, PI = Math.PI;
  const cream = "#f6ecd2", cone = (m, r, h, x, y, z, rx = 0, ry = 0, rz = 0) => at(G(cyl(m, r * .18, r, h, 0, h / 2, 0), ball(m, r * .2, 0, h, 0)), x, y, z, rx, ry, rz);
  const worm = (m, pts, a, b, n = 42) => { const c = new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p))), g = G(); for (let i = 0; i <= n; i++) { const p = c.getPoint(i / n); g.add(ball(m, a + (b - a) * Math.pow(i / n, .8), p.x, p.y, p.z)); } return g; };
  const eyes = (dx, y, z, r = .07) => G([-1, 1].map((d) => G(ball(dark, r, d * dx, y, z, 1, 1.2, .6), ball(felt("#ffffff"), r * .3, d * dx + r * .3, y + r * .45, z + r * .5))));
  const blush = (dx, y, z, ry = .7) => G([-1, 1].map((d) => at(ball(felt("#eda08c"), .085, 0, 0, 0, 1, .75, .35), d * dx, y, z, 0, d * ry)));
  const smile = (r, y, z) => ring(dark, r, .018, 0, y, z, 0, 0, PI, PI);
  const hat = (a, b, s = 1) => { const g = G(cone(felt(a), .2, .42, 0, 0, 0), ball(felt(b), .085, 0, .45, 0), ring(felt(b), .19, .035, 0, .02, 0, PI / 2)); g.scale.setScalar(s); return g; };
  const quad = (m, w = 0) => { const g = G(ball(m, .5, 0, -.25, 0, 1.35, .95, .95), ball(felt(cream), .44, .02, -.36, 0, 1.3, .86, .96)); [[.36, .24, 0], [-.36, .24, PI], [.36, -.24, PI], [-.36, -.24, 0]].forEach(([x, z, p]) => g.add(at(caps(m, .155, .2, 0, 0, 0), x + .07 * Math.sin(w + p) * (w ? 1 : 0), -.72, z), ball(felt(cream), .06, x + .05, -.9, z + .13, 1.3, .6, .6))); return g; };

  const D = {
    rex(t = 0, run = false) {
      const m = felt(C.leaf), w = t * PI * 2, g = G(ball(m, .46, 0, -.3, 0, 1, 1.12, .95), ball(felt(cream), .4, 0, -.34, .12, .88, 1.05, .9), worm(m, [[0, -.45, -.25], [-.3, -.64, -.62], [-.86, -.5, -.6]], .3, .05));
      const h = G(ball(m, .5, 0, 0, 0, 1.08, .94, .95), ball(m, .4, 0, -.12, .3, 1.06, .72, .95), eyes(.26, .16, .41, .075), ball(dark, .025, -.09, 0, .655), ball(dark, .025, .09, 0, .655), smile(.13, -.14, .68), blush(.4, -.06, .46), at(hat(C.pop, C.butter), .12, .42, 0, 0, 0, -.18));
      g.add(at(h, 0, .42 + (run ? .03 * Math.sin(w * 2) : 0), .04, run ? -.04 : 0));
      [[.1, -.42], [-.18, -.5], [-.45, -.66]].forEach(([y, z], i) => g.add(at(ball(felt(C.pop), .13 - i * .02, 0, 0, 0, .45, 1.1, 1), 0, y, z, -.5)));
      for (const d of [-1, 1]) { const s = run ? Math.sin(w + (d > 0 ? PI : 0)) : 0, up = run ? Math.max(0, Math.cos(w + (d > 0 ? PI : 0))) : 0; g.add(caps(m, .075, .14, d * .37, -.2, .36, .9, 0, d * .3), ball(m, .21, d * .26, -.62 + up * .06, s * .1), ball(m, .17, d * .26, -.86 + up * .2, .12 + s * .3, 1, .62, 1.4)); }
      return g;
    },
    trike(t = 0) {
      const m = felt(C.sky), h = G(cyl(felt(C.pop), .54, .5, .1, 0, .16, -.16, PI / 2)); for (let i = 0; i < 11; i++) { const a = -.35 + i / 10 * (PI + .7); h.add(ball(felt(C.butter), .085, Math.cos(a) * .54, .16 + Math.sin(a) * .54, -.16)); }
      h.add(ball(m, .4, 0, 0, .02), ball(m, .28, 0, -.14, .3, 1, .8, 1), eyes(.21, .08, .36, .065), smile(.09, -.2, .575), blush(.3, -.08, .34), cone(felt(cream), .075, .34, -.17, .28, .22, .5, 0, .12), cone(felt(cream), .075, .34, .17, .28, .22, .5, 0, -.12), cone(felt(cream), .06, .16, 0, 0, .52, .5));
      return G(quad(m), worm(m, [[-.5, -.3, 0], [-.9, -.42, 0], [-1.2, -.28, .05]], .26, .05), at(h, .62, .1, .14, 0, .5));
    },
    stego() {
      const m = felt(C.butter), p = felt(C.pop), g = G(quad(m), ball(m, .42, -.05, -.05, 0, 1.2, .8, .8), worm(m, [[-.5, -.3, 0], [-.95, -.42, 0], [-1.28, -.2, .05]], .26, .06));
      [[.52, .06, .7], [.3, .3, .95], [.04, .42, 1.15], [-.24, .36, 1.1], [-.5, .14, .9], [-.74, -.1, .65]].forEach(([x, y, s], i) => g.add(at(ball(p, .2 * s, 0, 0, 0, .9, 1.35, .32), x, y, i % 2 ? .07 : -.07, 0, 0, -x * .6)));
      g.add(cone(felt(cream), .05, .2, -1.16, -.18, .05, .8), cone(felt(cream), .05, .2, -1.22, -.16, 0, -.8));
      g.add(at(G(ball(m, .33, 0, 0, 0), ball(m, .22, 0, -.08, .24, 1, .8, 1), eyes(.17, .08, .28, .058), smile(.075, -.12, .455), blush(.25, -.06, .27)), .86, -.08, .12, 0, .5)); return g;
    },
    bronto() {
      const m = felt(C.lilac), g = G(quad(m), worm(m, [[.4, -.15, 0], [.72, .25, .02], [.7, .72, .08]], .3, .17), worm(m, [[-.5, -.25, 0], [-.95, -.42, 0], [-1.35, -.1, .08]], .28, .045));
      g.add(at(G(ball(m, .32, 0, 0, 0, 1, .95, 1), ball(m, .23, 0, -.09, .22, 1.05, .78, 1), eyes(.17, .08, .27, .06), smile(.08, -.13, .445), blush(.25, -.07, .25), at(hat(C.butter, C.pop, .8), .03, .28, -.02, 0, 0, -.12)), .76, .88, .14, 0, .5));
      [[-.3, .16, .3, .1], [-.05, .12, .4, .07], [.2, .13, .32, .09], [-.5, -.05, .34, .07]].forEach(([x, y, z, r]) => g.add(ball(felt(C.pink), r, x, y, z, 1, .8, .5))); return g;
    },
    ankylo() {
      const m = felt(C.pop), s = felt(C.butter), g = G(quad(m), ball(s, .52, -.04, -.1, 0, 1.3, .78, 1.02), worm(m, [[-.5, -.35, 0], [-.9, -.45, 0], [-1.15, -.36, .03]], .22, .1), ball(s, .2, -1.25, -.32, .04, 1, .9, 1.1));
      for (let i = 0; i < 26; i++) { const y = 1 - (i + .5) / 26 * .75, r = Math.sqrt(1 - y * y), a = i * 2.4; g.add(ball(felt(cream), .075, -.04 + Math.cos(a) * r * .66, -.1 + y * .4, Math.sin(a) * r * .52, 1, .9, 1)); }
      g.add(at(G(ball(m, .35, 0, 0, 0, 1.1, .9, 1), ball(m, .24, 0, -.08, .24, 1.1, .75, 1), eyes(.19, .08, .29, .06), smile(.08, -.12, .475), blush(.29, -.06, .26), cone(felt(cream), .06, .14, -.28, .16, -.05, 0, 0, .9), cone(felt(cream), .06, .14, .28, .16, -.05, 0, 0, -.9)), .74, -.1, .14, 0, .5)); return g;
    },
    ptero(t = 0) {
      const m = felt(C.pink), p = felt(C.pop), w = t * PI * 2, flap = Math.sin(w), g = G(ball(m, .34, -.05, 0, 0, 1.5, .88, .95), ball(felt(cream), .29, 0, -.08, .02, 1.4, .8, .95), caps(m, .06, .22, -.62, -.12, .12, 0, 0, 1.35 + .15 * flap), caps(m, .06, .22, -.62, -.12, -.12, 0, 0, 1.35 - .15 * flap));
      for (const d of [-1, 1]) { const N = 14, M = 18, pos = [], idx = []; for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) { const v = j / M, u = i / N, ch = .95 * Math.pow(1 - v, .7) + .05, sc = .06 * Math.sin(u * PI) ; pos.push(.28 - u * ch - v * .42 - .05 * Math.sin(v * PI * 3) * u, .08 + v * .12 + flap * .78 * v * v + (.28 + .3 * flap) * v + sc, d * (.16 + v * 1.12 * (1 - .18 * Math.abs(flap)))); if (i < N && j < M) { const q = j * (N + 1) + i; idx.push(q, q + 1, q + N + 1, q + 1, q + N + 2, q + N + 1); } }
        const geo = new T.BufferGeometry(); geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals(); const wm = felt(C.pop); wm.side = T.DoubleSide; wm.bumpMap = null; g.add(new T.Mesh(geo, wm)); }
      g.add(at(G(ball(m, .34, 0, 0, 0, 1, .96, 1), cone(felt(C.butter), .15, .5, 0, -.08, .26, PI / 2 + .08), cone(p, .13, .5, 0, .16, -.16, -1.05), eyes(.19, .08, .27, .065), blush(.27, -.07, .22)), .56, .22, .08, 0, .85)); return g;
    },
    /* parte: "all", "top" o "bottom"; las dos mitades encajan en la misma línea quebrada */
    egg(part = "all") {
      const N = 330, M = 150, pos = [], col = [], idx = [], A = new T.Color(cream), B = [C.leaf, C.pop, C.sky].map((c) => new T.Color(c)), spots = []; for (let i = 0; i < 17; i++) { const y = 1 - (i + .5) / 17 * 2, a = i * 2.4; spots.push([Math.cos(a) * Math.sqrt(1 - y * y), y, Math.sin(a) * Math.sqrt(1 - y * y), .17 + (i % 3) * .05, B[i % 3]]); }
      for (let i = 0; i <= N; i++) { const a = i / N * PI * 2, z = Math.abs(((i / N * 11) % 1) * 2 - 1), cut = 1.42 + (z - .5) * .34, lo = part === "bottom" ? cut : 0, hi = part === "top" ? cut : PI;
        for (let j = 0; j <= M; j++) { const th = lo + (hi - lo) * j / M, y = Math.cos(th), r = Math.sin(th), k = y > 0 ? 1 - .16 * y : 1; pos.push(Math.cos(a) * r * .74 * k, y * (y > 0 ? 1.06 : .84), Math.sin(a) * r * .74 * k); let c = A; for (const s of spots) { const d = Math.acos(Math.min(1, Math.cos(a) * r * s[0] + y * s[1] + Math.sin(a) * r * s[2])), q = Math.min(1, Math.max(0, (s[3] * 1.5 - d) / .03 + .5)); if (q > 0) c = c.clone().lerp(s[4], q); } col.push(c.r, c.g, c.b); if (i < N && j < M) { const q = i * (M + 1) + j; idx.push(q, q + 1, q + M + 1, q + 1, q + M + 2, q + M + 1); } } }
      const geo = new T.BufferGeometry(); geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); geo.setAttribute("color", new T.Float32BufferAttribute(col, 3)); geo.setIndex(idx); geo.computeVertexNormals(); const m = felt("#ffffff"); m.vertexColors = true; m.side = T.DoubleSide; m.bumpMap = null; return G(new T.Mesh(geo, m));
    },
    present(c = C.pop, b = C.butter) { const g = G(box(felt(c), 1.3, 1, 1.3, 0, -.3, 0, 0, .1), box(felt(c), 1.42, .3, 1.42, 0, .3, 0, 0, .08), box(felt(b), .26, 1.05, 1.34, 0, -.28, 0, 0, .04), box(felt(b), .28, .32, 1.46, 0, .3, 0, 0, .04), box(felt(b), 1.34, 1.05, .26, 0, -.28, 0, 0, .04), box(felt(b), 1.46, .32, .28, 0, .3, 0, 0, .04)); for (const d of [-1, 1]) g.add(at(ball(felt(b), .25, 0, 0, 0, 1.35, .75, .6), d * .27, .62, 0, 0, 0, d * .35)); g.add(ball(felt(b), .13, 0, .57, .05)); return G(at(g, 0, 0, 0, 0, .5)); },
    cupcake() { const g = G(lathe(felt(C.sky), [[0, -.8], [.5, -.79], [.62, -.4], [.74, 0]])); for (let i = 0; i < 24; i++) { const a = i / 24 * PI * 2; g.add(at(caps(felt(C.sky), .045, .66, 0, 0, 0), Math.cos(a) * .64, -.4, Math.sin(a) * .64, -Math.sin(a) * .28, 0, Math.cos(a) * -.28)); } const f = felt(C.pink); [[.62, .06, .24], [.46, .34, .22], [.28, .58, .19], [.1, .76, .15]].forEach(([r, y, t]) => g.add(ring(f, r, t, 0, y, 0, PI / 2))); g.add(ball(f, .5, 0, .15, 0, 1, .8, 1), ball(gloss(C.pop), .17, 0, 1, 0)); return g; },
  };
  Object.assign(K.toys, D); return Object.assign(K, { dinos: D, hat, cone, worm, eyes, blush, smile, cream });
};
/* Foto de un muñeco sobre fondo transparente (la usa la tarjeta para descargar) */
window.snapToy = (K, o, size) => { const { T } = K, r = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }); r.setSize(size, size); r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = 1.05; const s = new T.Scene(), { k, f } = K.lights(); s.environment = K.env(r); s.environmentIntensity = .55; s.add(k, f); const g = new T.Group(); g.add(o); g.rotation.set(.12, -.22, 0); s.add(g); g.updateMatrixWorld(true); const b = new T.Box3().setFromObject(g, true), c = b.getCenter(new T.Vector3()), d = b.getSize(new T.Vector3()), cam = new T.PerspectiveCamera(22, 1, .1, 50); cam.position.set(c.x, c.y, b.max.z + Math.max(d.x, d.y) * .54 / Math.tan(.192)); r.render(s, cam); const cv = document.createElement("canvas"); cv.width = cv.height = size; cv.getContext("2d").drawImage(r.domElement, 0, 0); r.dispose(); r.forceContextLoss(); return cv; };
