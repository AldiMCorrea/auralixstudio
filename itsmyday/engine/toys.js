/* Peluches 3D hechos con código (sin modelos externos). Los usan el móvil y tools/bake.html */
window.loadToys = async function () {
  const T = await import("three");
  const { RoundedBoxGeometry } = await import("three/addons/geometries/RoundedBoxGeometry.js");
  const { RoomEnvironment } = await import("three/addons/environments/RoomEnvironment.js");
  const C = { butter: "#e6c88f", pop: "#c98d82", sky: "#c9a9c9", leaf: "#a3b5a3", pink: "#e0bfb6", white: "#f6f2ea", ink: "#2b3648", wood: "#c9a47c", grey: "#b4bcc8", skin: "#e6b896", brown: "#7a5a45", orange: "#d9a679", lilac: "#b9b5cc" };

  Object.assign(C, window.TOY_COLORS || {});
  // trama de tela
  const cv = document.createElement("canvas"); cv.width = cv.height = 128; const cx = cv.getContext("2d");
  const im = cx.createImageData(128, 128); for (let i = 0; i < im.data.length; i += 4) { const v = 120 + Math.random() * 110; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; } cx.putImageData(im, 0, 0);
  const weave = new T.CanvasTexture(cv); weave.wrapS = weave.wrapT = T.RepeatWrapping; weave.repeat.set(5, 4);
  const felt = (c) => new T.MeshPhysicalMaterial({ color: c, roughness: .92, sheen: .7, sheenRoughness: .45, sheenColor: new T.Color(c).lerp(new T.Color("#fff"), .55), bumpMap: weave, bumpScale: .9 });
  const gloss = (c) => new T.MeshPhysicalMaterial({ color: c, roughness: .32, clearcoat: .6, clearcoatRoughness: .25 });

  const G = (...k) => { const g = new T.Group(); k.flat().forEach((o) => g.add(o)); return g; };
  const at = (o, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); return o; };
  const ball = (m, r, x, y, z, sx = 1, sy = 1, sz = 1) => { const o = new T.Mesh(new T.SphereGeometry(r, 40, 30), m); o.scale.set(sx, sy, sz); return at(o, x, y, z); };
  const caps = (m, r, l, x, y, z, rx, ry, rz) => at(new T.Mesh(new T.CapsuleGeometry(r, l, 10, 24), m), x, y, z, rx, ry, rz);
  const box = (m, w, h, d, x, y, z, ry = 0, r = .07) => at(new T.Mesh(new RoundedBoxGeometry(w, h, d, 6, r), m), x, y, z, 0, ry, 0);
  const cyl = (m, a, b, h, x, y, z, rx = 0, ry = 0, rz = 0) => at(new T.Mesh(new T.CylinderGeometry(a, b, h, 48), m), x, y, z, rx, ry, rz);
  const ring = (m, r, t, x, y, z, rx = 0, ry = 0, rz = 0, arc = Math.PI * 2) => at(new T.Mesh(new T.TorusGeometry(r, t, 14, 48, arc), m), x, y, z, rx, ry, rz);
  const lathe = (m, pts, x = 0, y = 0, z = 0) => { const s = new T.SplineCurve(pts.map((p) => new T.Vector2(...p))).getPoints(50); s.forEach((p) => p.x = Math.max(0, p.x)); const mm = m.clone(); mm.side = T.DoubleSide; return at(new T.Mesh(new T.LatheGeometry(s, 56), mm), x, y, z); };

  const dark = new T.MeshStandardMaterial({ color: C.ink, roughness: .6 }), blush = new T.MeshStandardMaterial({ color: "#dba79d", roughness: 1 });
  function face(x, y, z, s = 1, awake = false) {
    const g = new T.Group();
    [-1, 1].forEach((d) => {
      g.add(awake ? ball(dark, .062, d * .2, .04, 0, 1, 1.15, .6) : ring(dark, .085, .02, d * .2, .06, 0, 0, 0, Math.PI, Math.PI));
      g.add(ball(blush, .085, d * .36, -.09, -.04, 1, .75, .4));
    });
    g.add(ring(dark, .06, .018, 0, -.05, .015, 0, 0, Math.PI, Math.PI)); g.scale.setScalar(s); return at(g, x, y, z);
  }
  // almohadón: una esfera inflada hasta la silueta R(θ), con pespunte
  function pillow(m, R, depth, stitch = C.white) {
    const geo = new T.SphereGeometry(1, 120, 60); geo.rotateX(Math.PI / 2); const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), r = Math.hypot(x, y), k = Math.pow(r, .8) * R(Math.atan2(y, x)), a = Math.atan2(y, x); p.setXYZ(i, Math.cos(a) * k, Math.sin(a) * k, z * depth); }
    geo.computeVertexNormals(); const g = G(new T.Mesh(geo, m)), th = felt(stitch), n = 44;
    for (let i = 0; i < n; i++) { const a = i / n * 6.2832, rr = .86, pt = (t) => new T.Vector3(Math.cos(t) * R(t) * rr, Math.sin(t) * R(t) * rr, depth * Math.sqrt(1 - Math.pow(rr, 2.5)) + .012), A = pt(a), B = pt(a + .07); const s = new T.Mesh(new T.CapsuleGeometry(.014, .06, 4, 8), th); s.position.copy(A); s.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), B.sub(A).normalize()); g.add(s); }
    return g;
  }
  const starR = (a) => .74 + .2 * Math.cos(5 * (a - Math.PI / 2)) + .035 * Math.cos(10 * (a - Math.PI / 2));
  const star = (c = C.butter, f = true) => { const g = pillow(felt(c), starR, .36); if (f) g.add(face(0, 0, .37, .95)); return g; };
  const heartTab = Array.from({ length: 721 }, () => 0); for (let i = 0; i < 20000; i++) { const t = i / 20000 * 6.28319, x = 16 * Math.sin(t) ** 3, y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t) + 1.5; heartTab[Math.round((Math.atan2(y, x) + Math.PI) / 6.28319 * 720)] = Math.hypot(x, y) / 17.5; }
  const heart = (c = C.pop) => pillow(felt(c), (a) => heartTab[Math.round((((a + Math.PI) % 6.28319 + 6.28319) % 6.28319) / 6.28319 * 720)] || .6, .34);
  const puffs = (m) => [[0, 0, .56], [-.55, -.1, .42], [.56, -.08, .44], [-.28, .28, .42], [.27, .33, .46], [0, -.16, .5]].map(([x, y, r]) => ball(m, r, x, y, 0, 1, .95, .85));

  const toys = {
    star: () => star(), starPink: () => star(C.pink), starBlue: () => star(C.sky), heart,
    moon() {
      const m = felt(C.butter), A = .62, M = 2.15, pos = [], idx = [], N = 90, K = 36;
      for (let i = 0; i <= N; i++) { const t = -M + 2 * M * i / N, r = .015 + .47 * Math.pow(Math.max(0, Math.cos(t / M * Math.PI / 2)), .75); for (let k = 0; k <= K; k++) { const a = k / K * 6.28318, d = A + r * Math.cos(a); pos.push(-Math.cos(t) * d, Math.sin(t) * d, r * .82 * Math.sin(a)); if (i < N && k < K) { const q = i * (K + 1) + k; idx.push(q, q + 1, q + K + 1, q + 1, q + K + 2, q + K + 1); } } }
      const geo = new T.BufferGeometry(); geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals(); const nn = geo.attributes.normal; for (let i = 0; i <= N; i++) { const p = i * (K + 1), q = p + K, v = new T.Vector3().fromBufferAttribute(nn, p).add(new T.Vector3().fromBufferAttribute(nn, q)).normalize(); nn.setXYZ(p, v.x, v.y, v.z); nn.setXYZ(q, v.x, v.y, v.z); } m.bumpMap = null; m.side = T.DoubleSide;
      const hat = G(lathe(felt(C.sky), [[.4, 0], [.36, .2], [.2, .55], [.03, .85]]), ring(felt(C.white), .3, .045, 0, .33, 0, Math.PI / 2), ring(felt(C.white), .39, .1, 0, 0, 0, Math.PI / 2), ball(felt(C.pink), .15, 0, .9, 0));
      at(hat, -.36, .74, 0, 0, 0, .42); hat.scale.setScalar(.82);
      const g = G(new T.Mesh(geo, m), face(-.58, -.02, .39, 1.05), hat); g.position.x = .12; const o = G(g); o.userData.glow = m; o.userData.top = 1.35; return o;
    },
    cloud() { const g = G(puffs(felt(C.white)), face(0, -.04, .5, 1.1)); [[-.4, C.sky], [0, C.pink], [.4, C.sky]].forEach(([x, c], i) => g.add(ball(felt(c), .1, x, -.78 - (i % 2) * .14, 0, .85, 1.35, .85))); g.userData.top = .72; return g; },
    bunny() {
      const m = felt(C.white), p = felt(C.pink);
      const g = G(ball(m, .5, 0, .18, 0, 1.06, .95, .95), ball(m, .42, 0, -.52, 0, 1, 1.05, .9), ball(p, .28, 0, -.52, .2, 1, 1.05, .75), face(0, .14, .47, 1.1),
        caps(m, .14, .5, -.22, .86, 0, 0, 0, .16), caps(p, .075, .42, -.22, .86, .085, 0, 0, .16), caps(m, .14, .26, .24, .76, 0, 0, 0, -.2), caps(m, .135, .22, .45, .9, .06, 0, 0, -1.9), caps(p, .07, .1, .28, .75, .085, 0, 0, -.2),
        caps(m, .12, .2, -.42, -.42, .12, .3, 0, -.7), caps(m, .12, .2, .42, -.42, .12, .3, 0, .7), ball(m, .18, -.24, -.92, .12, 1, .8, 1.3), ball(m, .18, .24, -.92, .12, 1, .8, 1.3), ball(p, .08, -.24, -.93, .31, 1, 1, .4), ball(p, .08, .24, -.93, .31, 1, 1, .4), ring(felt(C.pop), .34, .07, 0, -.22, 0, Math.PI / 2));
      g.scale.setScalar(.88); const o = G(g); o.userData.top = 1.05; return o;
    },
    whale() {
      const m = felt(C.sky), w = felt(C.white); const g = G(ball(m, .72, 0, 0, 0, 1.18, .86, .88), ball(w, .66, -.06, -.16, .03, 1.12, .76, .88), caps(m, .16, .28, .86, .22, 0, 0, 0, -1), ball(m, .24, .96, .56, .0, .75, 1.2, .6), ball(m, .24, 1.2, .42, 0, 1.3, .7, .6), at(ball(m, .22, 0, 0, 0, 1.5, .5, .9), .1, -.3, .62, .3, 0, -.5), face(-.22, .12, .61, 1.1));
      [[-.16, .3], [.16, -.3]].forEach(([x, r]) => g.add(caps(felt(C.white), .06, .18, x * .8 - .1, .82, 0, 0, 0, r))); g.userData.top = .6; return g;
    },
    balloon() {
      const geo = new T.SphereGeometry(.74, 48, 36).toNonIndexed(), p = geo.attributes.position, col = [], cs = [C.pop, C.white, C.butter, C.white].map((c) => new T.Color(c));
      for (let i = 0; i < p.count; i += 3) { const x = p.getX(i) + p.getX(i + 1) + p.getX(i + 2), z = p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2), c = cs[Math.floor((Math.atan2(z, x) + Math.PI) / 6.28319 * 12) % 4]; for (let k = 0; k < 3; k++) col.push(c.r, c.g, c.b); }
      for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y < 0) { const k = 1 - .32 * Math.pow(-y / .74, 2); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); p.setY(i, y * 1.2); } }
      geo.setAttribute("color", new T.Float32BufferAttribute(col, 3)); const m = felt("#ffffff"); m.vertexColors = true;
      const g = G(at(new T.Mesh(geo, m), 0, .3, 0), box(felt(C.wood), .42, .32, .42, 0, -1, 0, 0, .1), face(0, .22, .74, 1.1)); for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) g.add(cyl(dark, .012, .012, .42, x * .17, -.7, z * .17)); g.userData.top = 1.04; return g;
    },
    books: () => G(box(gloss(C.pop), 1.5, .3, 1.1, 0, -.6, 0, .1), box(felt(C.white), 1.42, .2, 1.08, .06, -.6, .04, .1, .03), box(gloss(C.butter), 1.35, .28, 1, .04, -.28, 0, -.16), box(felt(C.white), 1.28, .18, .98, .08, -.28, .04, -.16, .03), box(gloss(C.leaf), 1.2, .28, .95, -.03, .02, 0, .12), box(felt(C.white), 1.13, .18, .93, .02, .02, .04, .12, .03), at(((s) => { s.scale.setScalar(.55); return s; })(star()), 0, .66, .05, -.12, 0, .12)),
    swaddle() { const g = G(); [[C.sky, -.62], [C.pink, -.22], [C.butter, .18]].forEach(([c, y], i) => { for (const d of [-.1, .1]) g.add(box(felt(c), 1.55 - i * .1, .21, 1.05, 0, y + d, 0, 0, .1)); }); g.add(box(felt(C.pop), .2, 1.25, 1.12, 0, -.2, 0, 0, .04), at(ball(felt(C.pop), .24, 0, 0, 0, 1.3, .75, .6), -.27, .52, .3, 0, 0, -.35), at(ball(felt(C.pop), .24, 0, 0, 0, 1.3, .75, .6), .27, .52, .3, 0, 0, .35), ball(felt(C.pop), .12, 0, .48, .34)); return g; },
    giraffe() { const m = felt(C.butter), b = felt(C.brown); const g = G(cyl(m, .24, .42, 1.2, 0, -.5, 0), ball(m, .43, 0, .38, 0, 1, .95, .9), ball(felt("#ffe5a3"), .33, 0, .17, .24, 1.1, .8, .8), face(0, .36, .46, 1, true), ball(b, .03, -.08, .16, .505), ball(b, .03, .08, .16, .505)); for (const d of [-1, 1]) g.add(caps(m, .05, .22, d * .17, .87, 0, 0, 0, -d * .12), ball(b, .1, d * .19, 1.05, 0), at(ball(m, .18, 0, 0, 0, 1.5, .7, .5), d * .54, .55, 0, 0, 0, d * .35)); [[.12, -.2, .27], [-.15, -.45, .3], [.17, -.68, .33], [-.08, -.92, .39]].forEach(([x, y, z], i) => g.add(ball(b, .11, x, y, z, 1.1, .9, .3))); return g; },
    bath() { const g = G(lathe(gloss(C.white), [[0, -.75], [.6, -.73], [.86, -.4], [.96, 0], [1.05, .04], [1.0, .09]]), ring(gloss(C.pink), 1, .07, 0, .06, 0, Math.PI / 2)); const f = gloss("#ffffff"); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = .85 * Math.sqrt(i / 26); g.add(ball(f, .16 + (i % 4) * .04, Math.cos(a) * r, .1, Math.sin(a) * r)); } const y = gloss(C.butter); g.add(ball(y, .34, .05, .34, .1, 1.2, .85, 1), ball(y, .27, -.15, .73, .16), ball(gloss(C.orange), .1, -.22, .69, .43, 1.3, .55, 1), ball(dark, .035, -.26, .8, .4), ball(dark, .035, -.05, .8, .405), at(ball(y, .14, 0, 0, 0, 1, 1.5, .8), .45, .52, .05, 0, 0, -.6)); g.scale.z = .85; return G(at(g, 0, 0, 0, .28)); },
    carrier() { const m = felt(C.orange), w = felt("#ffe0bd"); const head = (s) => { const h = G(ball(m, .36, 0, 0, 0, 1, .95, .95), ball(w, .2, 0, -.12, .25, 1.15, .8, .8), face(0, .02, .345, .9, true)); for (const d of [-1, 1]) h.add(at(ball(m, .14, 0, 0, 0, .8, 2, .6), d * .2, .46, 0, 0, 0, -d * .25), at(ball(felt(C.pink), .09, 0, 0, 0, .7, 1.9, .4), d * .2, .46, .07, 0, 0, -d * .25)); h.scale.setScalar(s); return h; }; return G(ball(m, .55, 0, -.4, 0, 1, 1.15, .9), at(head(1), 0, .45, .05), at(head(.58), 0, -.12, .5), ball(felt(C.leaf), .42, 0, -.52, .25, 1, .85, .75), ring(felt(C.leaf), .36, .05, 0, -.3, .34, Math.PI / 2.3), caps(m, .11, .28, -.5, -.18, .25, .5, 0, -.5), caps(m, .11, .28, .5, -.18, .25, .5, 0, .5), ball(m, .22, -.32, -1, .2, 1, .6, 1.6), ball(m, .22, .32, -1, .2, 1, .6, 1.6), caps(m, .13, .5, .68, -.85, -.15, 0, 0, 1.2)); },
    noise() { const g = G(at(new T.Mesh(new RoundedBoxGeometry(1.5, 1.25, .8, 8, .32), gloss(C.lilac)), 0, -.15, 0), cyl(felt(C.white), .4, .4, .08, 0, -.2, .4, Math.PI / 2)); for (let i = 0; i < 19; i++) { const a = i * 2.4, r = .33 * Math.sqrt(i / 19); g.add(ball(dark, .025, Math.cos(a) * r, -.2 + Math.sin(a) * r, .445)); } const c = G(puffs(felt(C.white)), face(0, 0, .5, 1.2)); c.scale.setScalar(.5); g.add(at(c, 0, .72, .05)); for (const d of [-1, 1]) for (const k of [0, 1]) g.add(ring(gloss(C.butter), .2 + k * .18, .035, d * .82, -.15, 0, 0, 0, d > 0 ? -1 : Math.PI - 1, 2)); return g; },
    stroller() { const m = felt(C.pop), w = gloss(C.white); const hood = new T.Mesh(new T.SphereGeometry(.78, 48, 30, 0, Math.PI * 2, 0, Math.PI / 2), felt(C.pink)); hood.material.side = T.DoubleSide; hood.scale.z = .8; const tub = new T.Mesh(new T.SphereGeometry(.8, 48, 30, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), m); tub.scale.set(1.08, .78, .82); const g = G(at(hood, .05, .08, 0, 0, 0, -.5), at(tub, 0, .05, 0), ring(felt(C.white), .83, .06, 0, .05, 0, Math.PI / 2), ball(felt(C.skin), .27, -.36, .22, .2), face(-.36, .2, .455, .62), caps(dark, .04, .62, -1.02, .28, 0, 0, 0, .9), caps(gloss(C.butter), .07, .5, -1.28, .48, 0, Math.PI / 2)); g.children[2].scale.y = .8; for (const x of [-.48, .48]) for (const z of [-.42, .42]) g.add(ring(dark, .25, .06, x, -.82, z), cyl(w, .2, .2, .07, x, -.82, z, Math.PI / 2), ball(gloss(C.butter), .07, x, -.82, z + .05)); return G(at(g, .1, .05, 0)); },
    diapers() { const m = felt(C.white), g = G(); const roll = (x, y) => { const o = G(cyl(m, .33, .33, .95, 0, 0, 0, Math.PI / 2), ring(m, .24, .1, 0, 0, .46), ball(m, .18, 0, 0, .42, 1, 1, .6), ring(felt(C.sky), .34, .03, 0, 0, .22), ring(felt(C.pink), .34, .03, 0, 0, .05)); g.add(at(o, x, y, 0)); }; [[-.68, -.66], [0, -.66], [.68, -.66], [-.34, -.08], [.34, -.08], [0, .5]].forEach((p) => roll(...p)); const h = heart(); h.scale.setScalar(.38); g.add(at(h, 0, .5, .62)); return G(at(g, 0, 0, 0, .05, -.35)); },
    dinner() { const m = gloss(C.pop), g = G(lathe(m, [[0, -.7], [.7, -.68], [.82, -.4], [.82, .05], [.86, .08]]), lathe(m, [[.86, .1], [.75, .25], [.4, .42], [0, .47]]), ball(gloss(C.butter), .13, 0, .56, 0), face(0, -.26, .82, 1.4)); for (const d of [-1, 1]) g.add(ring(m, .16, .06, d * .88, -.1, 0, Math.PI / 2)); const h = heart(C.pink); h.scale.setScalar(.3); g.add(at(h, .28, 1, 0, 0, 0, -.2)); const i = heart(C.pink); i.scale.setScalar(.2); g.add(at(i, -.2, .92, 0, 0, 0, .25)); return g; },
    mom() { const s = felt("#e9a87c"), h = felt("#3b2320"); const g = G(ball(felt(C.butter), .62, 0, -.95, 0, 1, 1, .8), ball(felt(C.butter), .36, 0, -.92, .34, 1, 1, .8), ball(s, .56, 0, .08, 0, 1, 1, .95), face(0, 0, .52, 1.25, true), ball(h, .6, 0, .2, -.12, 1.03, 1, .95), ball(h, .3, -.24, .5, .28, 1.35, .6, .75), ball(h, .26, .32, .48, .26, 1, .65, .8), ball(h, .28, 0, .9, -.05), ring(felt(C.pop), .16, .05, 0, .73, -.05, Math.PI / 2)); for (const d of [-1, 1]) g.add(ball(gloss(C.pop), .07, d * .55, -.15, .12), caps(felt(C.butter), .13, .34, d * .52, -.8, .28, .7, 0, d * .85)); const t = heart(); t.scale.setScalar(.2); g.add(at(t, 0, -.82, .64)); return g; },
    dad() { const s = felt(C.skin), h = felt("#a85524"), w = felt(C.sky); const g = G(ball(w, .62, 0, -.95, 0, 1.05, 1, .8), ball(h, .55, 0, -.1, .02, 1.02, 1, .93), ball(s, .55, 0, .1, .04, 1, .88, .94), face(0, .08, .56, 1.25, true), ball(h, .58, 0, .24, -.13, 1.04, .95, .93)); [[-.36, .5], [-.12, .62], [.14, .63], [.37, .5], [0, .78], [-.25, .72], [.25, .73]].forEach(([x, y]) => g.add(ball(h, .2, x, y, .2))); for (const d of [-1, 1]) g.add(ball(s, .11, d * .56, .02, .02), ring(dark, .14, .02, d * .25, .13, .6), caps(w, .13, .34, d * .54, -.8, .2, .5, 0, d * .5)); const b = star(C.butter, false); b.scale.setScalar(.25); g.add(at(b, 0, -.85, .52)); return g; },
    papaya: () => G(at(G(ball(felt(C.orange), .66, 0, -.12, 0, 1, 1.2, .95), ball(felt(C.orange), .42, 0, .55, 0, 1, 1.1, .95), ball(felt(C.leaf), .13, 0, 1, 0, 1, .6, 1), face(0, -.15, .63, 1.4)), 0, 0, 0, 0, 0, -.15)),
    cauliflower() { const g = G(), w = felt("#fff6dc"); for (let i = 0; i < 34; i++) { const y = 1 - i / 33 * 1.1, r = Math.sqrt(1 - y * y), a = i * 2.4; g.add(ball(w, .24, Math.cos(a) * r * .6, y * .55 + .1, Math.sin(a) * r * .6)); } g.add(ball(w, .62, 0, .1, 0)); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + .5; g.add(at(ball(felt(C.leaf), .42, 0, 0, 0, .9, 1.35, .35), Math.sin(a) * .62, -.42, Math.cos(a) * .62, .35 * Math.cos(a), a, -.35 * Math.sin(a) * 0)); } g.add(face(0, .12, .9, 1.35)); return g; },
    eggplant: () => G(at(G(ball(gloss("#6d3fa8"), .66, 0, -.2, 0, 1, 1.12, .95), ball(gloss("#6d3fa8"), .44, 0, .42, 0, 1, 1.1, .95), ball(felt(C.leaf), .4, 0, .72, 0, 1.05, .5, 1), caps(felt(C.leaf), .08, .2, .02, .98, 0, 0, 0, -.2), ((f) => { f.traverse((o) => { if (o.material === dark) o.material = new T.MeshStandardMaterial({ color: C.white }); }); return f; })(face(0, -.2, .64, 1.4))), 0, 0, 0, 0, 0, .18)),
    pineapple() { const g = G(ball(felt(C.butter), .66, 0, -.25, 0, .95, 1.15, .95)); for (let i = 0; i < 70; i++) { const y = 1 - i / 69 * 2, r = Math.sqrt(1 - y * y), a = i * 2.4; if (Math.sin(a) * r > .75 && y < .45 && y > -.4) continue; g.add(ball(felt(C.orange), .065, Math.cos(a) * r * .63, y * .76 - .25, Math.sin(a) * r * .63)); } for (let i = 0; i < 12; i++) { const a = i * 2.4, k = i / 12; g.add(at(ball(felt(C.leaf), .13, 0, 0, 0, .9, 3, .5), Math.cos(a) * .2 * (1 - k), .72 + k * .2, Math.sin(a) * .2 * (1 - k), Math.sin(a) * .6 * (1 - k), 0, -Math.cos(a) * .7 * (1 - k))); } g.add(face(0, -.2, .65, 1.35)); return g; },
    watermelon() { const geo = new T.SphereGeometry(.95, 160, 60), p = geo.attributes.position, col = [], A = new T.Color("#4fb06a"), B = new T.Color("#176043"); for (let i = 0; i < p.count; i++) { const y = p.getY(i), a = Math.atan2(p.getZ(i), p.getX(i)), v = Math.sin(a * 9 + Math.sin(y * 14) * .55), c = A.clone().lerp(B, Math.min(1, Math.max(0, v * 4 + .2))); col.push(c.r, c.g, c.b); } geo.setAttribute("color", new T.Float32BufferAttribute(col, 3)); const m = gloss("#ffffff"); m.vertexColors = true; const o = new T.Mesh(geo, m); o.scale.set(1.1, .92, .95); return G(o, face(0, 0, .91, 1.6), caps(felt(C.leaf), .05, .18, .03, .95, 0, 0, 0, -.4)); },
  };
  // Bebé volador: t de 0 a 1 es un ciclo completo (capa y piernas). Vuela hacia la derecha.
  function baby(t) {
    const w = t * Math.PI * 2, skin = felt(C.skin), suit = felt(C.white), hair = felt(C.brown), g = G();
    const fc = face(0, -.03, .5, 1.12, true); [1, 3].forEach((i, n) => at(fc.children[i], (n ? 1 : -1) * .36, -.12, -.17, 0, (n ? 1 : -1) * .85)); const head = G(ball(skin, .56, 0, 0, 0, 1.04, .97, .95), ball(skin, .11, -.57, -.04, 0), ball(skin, .11, .57, -.04, 0), fc, ring(hair, .1, .035, .02, .58, .1, 0, .3, -.4, 4.6), caps(hair, .04, .1, -.1, .55, .12, 0, 0, .7));
    g.add(at(head, .55, .24 + .02 * Math.sin(w), .12, -.05, .42, .05));
    g.add(at(ball(suit, .42, 0, 0, 0, 1.35, .92, .95), -.2, -.12, 0, 0, 0, .12), ball(suit, .4, -.58, -.18, 0, 1, .95, 1), at(ring(felt(C.sky), .33, .075, 0, 0, 0, 0, Math.PI / 2 - .2), .22, -.02, .04));
    const st = star(C.butter, false); st.scale.setScalar(.2); g.add(at(st, -.2, -.1, .42, 0, 0, .1));
    g.add(caps(suit, .135, .36, .72, -.32, .34, 0, 0, -1.35), ball(skin, .145, 1.04, -.25, .34), caps(suit, .13, .3, .1, -.42, .4, 0, 0, .5), ball(skin, .14, .22, -.64, .42));
    [[1, .24], [-1, -.2]].forEach(([d, z]) => { const a = .2 * Math.sin(w * 2) * d, leg = G(caps(suit, .16, .3, -.22, 0, 0, 0, 0, Math.PI / 2), ball(skin, .165, -.52, .04, 0, 1, 1.1, .9)); g.add(at(leg, -.78, -.2, z, 0, 0, -.12 + a)); });
    const N = 26, M = 12, pos = [], idx = []; for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) { const u = i / N, v = j / M, k = .34 + u * .5, f = u * u * .17 * Math.sin(w - u * 5.5 + v * 1.2) + .035 * u * Math.sin(w * 2 + v * 7); pos.push(.2 - u * 1.65, .16 + u * .26 + v * k + f, .12 - v * .5 + f * .6); if (i < N && j < M) { const q = i * (M + 1) + j; idx.push(q, q + 1, q + M + 1, q + 1, q + M + 2, q + M + 1); } }
    const geo = new T.BufferGeometry(); geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals(); const cm = felt(C.sky); cm.side = T.DoubleSide; cm.bumpMap = null; g.add(new T.Mesh(geo, cm)); return g;
  }
  const env = (r) => new T.PMREMGenerator(r).fromScene(new RoomEnvironment(), .04).texture;
  const lights = () => { const k = new T.DirectionalLight("#fff3df", 2.1); k.position.set(-3, 5, 6); const f = new T.DirectionalLight("#b9ccff", .8); f.position.set(5, 0, 3); return { k, f }; };
  return { T, C, toys, baby, caps, box, lathe, face, star, dark, felt, gloss, ball, cyl, ring, G, at, env, lights };
};
