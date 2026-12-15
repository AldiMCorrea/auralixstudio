/* Amigos del mar, caparazón, coral y cofre. Usa las mismas piezas que dinos.js */
window.addSea = (K) => {
  addDinos(K); const { T, C, felt, gloss, ball, cyl, ring, caps, box, G, at, dark, star, cone, worm, eyes, blush, smile, hat, cream } = K, PI = Math.PI;
  const SK = "#d99b73", HAIR = "#5a3b36", fin = (m, s = 1) => { const g = G(at(ball(m, .24, 0, 0, 0, .62, 1.25, .28), -.15, .2, 0, 0, 0, .62), at(ball(m, .24, 0, 0, 0, .62, 1.25, .28), .15, .2, 0, 0, 0, -.62)); g.scale.setScalar(s); return g; };
  const shellTop = () => at(star(C.butter, false), 0, 0, 0);
  const girl = () => { const s = felt(SK), h = felt(HAIR), st = shellTop(); st.scale.setScalar(.17);
    return G(ball(s, .46, 0, 0, 0, 1.03, .96, .95), eyes(.17, -.01, .41, .066), smile(.075, -.14, .425), blush(.29, -.12, .34), ball(h, .5, 0, .09, -.1, 1.06, 1, .95), at(ball(h, .27, 0, 0, 0, 1.25, .62, .7), -.2, .33, .29, 0, 0, .42), at(ball(h, .25, 0, 0, 0, 1.15, .6, .7), .24, .32, .27, 0, 0, -.5), at(st, .37, .27, .32, 0, .6, .2)); };
  const D = {
    mermaid() {
      const s = felt(SK), h = felt(HAIR), top = felt(C.pop), t = felt(C.lilac), g = G(ball(top, .28, 0, -.2, 0, 1, 1.1, .85), ball(t, .3, 0, -.47, 0, 1, .9, .9), worm(t, [[0, -.5, 0], [0, -.78, .02], [.26, -.93, .12], [.58, -.76, .12]], .28, .09), at(fin(felt(C.pink), 1.05), .62, -.72, .12, 0, 0, -.35), ring(felt(C.butter), .27, .035, 0, -.38, 0, PI / 2));
      for (let i = 0; i < 7; i++) g.add(ball(felt(C.pink), .045, Math.sin(i * 2.1) * .14, -.5 - i * .055, .25 + (i % 2) * .015, 1, .7, .5));
      for (const d of [-1, 1]) g.add(caps(s, .075, .2, d * .33, -.2, .12, .5, 0, d * .75), ball(s, .09, d * .44, -.32, .2), worm(h, [[d * .36, .3, -.12], [d * .5, -.05, -.06], [d * .4, -.42, .02]], .19, .07));
      g.add(at(girl(), 0, .34, .04)); return g;
    },
    turtle() {
      const m = felt(C.leaf), sh = felt(C.pop), g = G(ball(sh, .58, -.08, -.28, 0, 1.15, .8, 1.05), ball(felt(cream), .56, -.06, -.5, 0, 1.12, .42, 1), ring(felt(C.pink), .6, .075, -.07, -.42, 0, PI / 2)); g.children[2].scale.set(1.1, 1, 1);
      for (let i = 0; i < 12; i++) { const y = .93 - i / 11 * .62, r = Math.sqrt(1 - y * y), a = i * 2.4; g.add(ball(felt(C.pink), .1, -.08 + Math.cos(a) * r * .66, -.28 + y * .465, Math.sin(a) * r * .6, 1.1, .5, 1.1)); }
      for (const [x, z, a, l] of [[.36, .5, -.7, 1.5], [-.5, .46, .7, 1.15], [.36, -.5, .7, 1.5], [-.5, -.46, -.7, 1.15]]) g.add(at(ball(m, .2, 0, 0, 0, .85, .42, l), x, -.6, z, .25 * Math.sign(z), a, 0));
      g.add(ball(m, .1, -.78, -.48, 0, 1.4, .7, .7), at(G(ball(m, .34, 0, 0, 0, 1, .95, 1), eyes(.17, .06, .29, .062), smile(.085, -.1, .33), blush(.26, -.07, .25), at(hat(C.butter, C.lilac, .8), .02, .29, 0, 0, 0, -.14)), .72, -.12, .12, 0, .5)); return g;
    },
    octopus() {
      const m = felt(C.lilac), p = felt(C.pink), g = G(ball(m, .56, 0, .18, 0, 1, 1.08, .95), face());
      function face() { return G(eyes(.2, .12, .49, .075), smile(.1, -.06, .525), blush(.34, -.03, .43)); }
      for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2 + .39, c = Math.cos(a), s = Math.sin(a); g.add(worm(m, [[c * .2, -.25, s * .2], [c * .46, -.66, s * .42], [c * .78, -.8, s * .7], [c * .92, -.6, s * .84]], .2, .07, 22), ball(p, .06, c * .62, -.71, s * .56 + .09, 1, 1, .6)); }
      g.add(ball(p, .09, -.28, .52, .36, 1, .8, .5), ball(p, .06, -.1, .64, .33, 1, .8, .5), at(hat(C.butter, C.pop), .12, .7, 0, 0, 0, -.2)); return g;
    },
    seahorse() {
      const m = felt(C.butter), p = felt(C.pop), g = G(worm(m, [[.05, .3, 0], [-.12, .02, 0], [-.02, -.34, 0], [.06, -.62, 0], [-.14, -.88, 0], [-.36, -.78, 0], [-.3, -.6, 0]], .3, .06, 44), worm(felt(cream), [[.09, .05, .14], [.14, -.28, .13], [.15, -.52, .1]], .2, .1), at(ball(p, .24, 0, 0, 0, 1.1, .85, .25), -.38, -.12, 0, 0, 0, .3));
      [[-.2, .78], [-.36, .6], [-.43, .38]].forEach(([x, y], i) => g.add(ball(p, .11 - i * .01, x, y, 0, .9, 1, .5)));
      g.add(at(G(ball(m, .36, 0, 0, 0), caps(m, .12, .2, 0, -.07, .4, PI / 2), ring(m, .09, .05, 0, -.07, .56), eyes(.2, .09, .28, .066), blush(.28, -.07, .24), cone(p, .06, .18, 0, .31, .05), cone(p, .05, .14, -.13, .29, .05, 0, 0, .3), cone(p, .05, .14, .13, .29, .05, 0, 0, -.3)), .1, .5, .04, 0, .55)); return g;
    },
    narwhal(t = 0) {
      const w = t * PI * 2, m = felt(C.sky), e = Math.sin(w) * .16, g = G(ball(m, .52, .05, 0, 0, 1.3, .94, .95), ball(felt(cream), .47, .1, -.11, .03, 1.2, .82, .95), worm(m, [[-.35, 0, 0], [-.78, .03 + e * .5, 0], [-1.12, .16 + e * 1.4, 0]], .38, .1), at(G(at(ball(m, .22, 0, 0, 0, .7, .3, 1.3), 0, 0, .2, 0, .45, 0), at(ball(m, .22, 0, 0, 0, .7, .3, 1.3), 0, 0, -.2, 0, -.45, 0)), -1.2, .2 + e * 1.7, 0, 0, 0, .3 + e));
      g.add(at(G(eyes(.24, .06, .45, .07), smile(.1, -.1, .485), blush(.38, -.06, .34)), .2, .02, .03, 0, .5), at(ball(m, .2, 0, 0, 0, 1.4, .45, .8), .12, -.34, .46, .4, .3, -.5 + e), at(ball(m, .2, 0, 0, 0, 1.4, .45, .8), .3, -.36, -.4, -.4, 0, -.5)); const h = cone(felt(C.butter), .085, .62, .5, .38, .12, .15, 0, -.75); for (let i = 1; i < 5; i++) h.add(ring(felt(C.pop), .085 - i * .013, .014, 0, i * .11, 0, PI / 2 - .3)); g.add(h); [[-.15, .44, .2], [.05, .47, .1], [-.35, .32, .25]].forEach(([x, y, z]) => g.add(ball(felt(C.lilac), .06, x, y, z, 1, .6, .8))); return g;
    },
    crab() {
      const m = felt(C.pop), g = G(ball(m, .56, 0, -.35, 0, 1.2, .82, .9), G(eyes(.0, 0, 0, .001)), smile(.12, -.4, .5), blush(.42, -.36, .38)); for (const d of [-1, 1]) { g.add(caps(m, .055, .22, d * .2, .16, .12), ball(m, .15, d * .2, .34, .12), ball(dark, .078, d * .2, .35, .235, 1, 1.15, .6), ball(felt("#fff"), .025, d * .2 + .025, .39, .285), caps(m, .09, .2, d * .72, -.2, .16, 0, 0, d * -.9), at(G(ball(m, .23, 0, 0, 0, .95, 1.1, .7), at(ball(m, .13, 0, 0, 0, .7, 1.5, .7), .12, .26, 0, 0, 0, -.35), at(ball(m, .1, 0, 0, 0, .7, 1.4, .7), -.13, .24, 0, 0, 0, .4)), d * .92, .08, .18, 0, 0, d * -.2)); for (let i = 0; i < 3; i++) g.add(worm(m, [[d * .45, -.55, .25 - i * .25], [d * .78, -.6, .3 - i * .3], [d * .86, -.92, .32 - i * .32]], .085, .05, 14)); }
      [[-.2, .02, .28], [.24, .0, .3], [.02, .09, .2]].forEach(([x, y, z]) => g.add(ball(felt(C.pink), .07, x, y - .02, z, 1, .5, 1))); return g;
    },
    swim(t) {   // la sirena nadando hacia la derecha
      const w = t * PI * 2, s = felt(SK), h = felt(HAIR), tl = felt(C.lilac), e = (p) => Math.sin(w - p) * .15, g = G(at(ball(felt(C.pop), .28, 0, 0, 0, 1.15, .9, .88), .12, -.14, 0, 0, 0, .15), ball(tl, .28, -.16, -.18, 0, 1.1, .95, .9), worm(tl, [[-.2, -.2, 0], [-.55, -.22 + e(.6), 0], [-.9, -.16 + e(1.5) * 1.3, 0], [-1.15, -.1 + e(2.3) * 1.6, 0]], .27, .08), at(fin(felt(C.pink), 1.15), -1.13, -.1 + e(2.3) * 1.6, 0, 0, .5, PI / 2 + e(1.2) * 2), at(ring(felt(C.butter), .26, .035, 0, 0, 0, 0, PI / 2, 0), -.06, -.16, 0));
      for (const z of [.2, -.16]) g.add(caps(s, .075, .34, .56, -.24 + e(z * 4) * .2, z + .08, 0, 0, -1.4), ball(s, .09, .8, -.2 + e(z * 4) * .2, z + .08));
      for (let i = 0; i < 4; i++) g.add(worm(h, [[.3, .5 - i * .13, -.12 + i * .03], [-.1, .52 - i * .12 + e(i) * .5, -.14 + i * .04], [-.5, .42 - i * .1 + e(i + 1.2), -.12 + i * .05]], .2, .06, 20)); g.add(at(girl(), .48, .26, .08, 0, .5, .06)); return g;
    },
    egg(part = "all") {   // caparazón con costillas; las dos valvas encajan
      const N = 300, M = 60, pos = [], col = [], idx = [], A = new T.Color(C.pink), B = new T.Color(C.lilac), I = new T.Color("#fff4ee"); for (let i = 0; i <= N; i++) { const a = i / N * PI * 2, rib = Math.cos(a * 16), cut = PI / 2 + .055 * rib, lo = part === "bottom" ? cut : 0, hi = part === "top" ? cut : PI;
        for (let j = 0; j <= M; j++) { const th = lo + (hi - lo) * j / M, sn = Math.pow(Math.sin(th), .82), k = 1 + .055 * rib * sn, y = Math.cos(th); pos.push(Math.cos(a) * sn * k, y * (y > 0 ? .62 : .58), Math.sin(a) * sn * k * .8); const c = A.clone().lerp(B, .5 + .5 * Math.sin(th * 9)).lerp(I, .2 + .2 * rib); col.push(c.r, c.g, c.b); if (i < N && j < M) { const q = i * (M + 1) + j; idx.push(q, q + 1, q + M + 1, q + 1, q + M + 2, q + M + 1); } } }
      const geo = new T.BufferGeometry(); geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); geo.setAttribute("color", new T.Float32BufferAttribute(col, 3)); geo.setIndex(idx); geo.computeVertexNormals(); const m = gloss("#ffffff"); m.vertexColors = true; m.side = T.DoubleSide; return G(new T.Mesh(geo, m));
    },
    coral() { const m = felt(C.pop), p = felt(C.lilac), g = G(ball(felt(C.butter), .5, 0, -.95, 0, 1.3, .3, .9)), b = (mm, a, z, r = .13) => g.add(worm(mm, a.map(([x, y]) => [x, y, z]), r, r * .8, 18)); b(m, [[0, -.95], [.02, -.4], [-.05, .3], [.05, .85]], 0, .17); b(m, [[0, -.4], [-.35, -.1], [-.42, .4]], 0); b(m, [[0, -.1], [.36, .12], [.42, .62]], 0); b(p, [[.42, -.95], [.6, -.5], [.58, -.12]], .22, .12); b(p, [[-.45, -.95], [-.65, -.6], [-.7, -.3]], .2, .1); return g; },
    chest() { const w = felt(C.wood), b = felt(C.butter), lid = at(new T.Mesh(new T.CylinderGeometry(.5, .5, 1.5, 48, 1, false, 0, PI), w), 0, .02, 0, 0, 0, 0), g = G(box(w, 1.5, .75, 1, 0, -.42, 0, 0, .08), box(b, 1.56, .12, 1.06, 0, -.02, 0, 0, .04)); lid.rotation.set(0, 0, PI / 2); lid.scale.set(1, 1, 1); g.add(lid); for (const x of [-.5, .5]) g.add(box(b, .15, .78, 1.05, x, -.42, 0, 0, .03), at(new T.Mesh(new T.TorusGeometry(.5, .05, 12, 40, PI), b), x, .02, 0, 0, PI / 2, 0)); g.add(box(b, .26, .3, .1, 0, -.1, .53, 0, .04), ball(dark, .045, 0, -.1, .59)); return G(at(g, 0, 0, 0, .05, .35)); },
    whale: () => K.toys.whale(),
  };
  return Object.assign(K, { dinos: D });
};
