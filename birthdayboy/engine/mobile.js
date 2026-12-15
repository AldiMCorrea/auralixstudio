/* El móvil de cuna: se gira arrastrando, cada muñeco suena, y de noche la luna es el velador. */
window.mountMobile = async function (host, names, { tap, calm }) {
  const K = await loadToys(), { T, G, ball, cyl, ring, felt, C } = K;
  const r = new T.WebGLRenderer({ alpha: true, antialias: true });
  r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = 1.05; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
  const sc = new T.Scene(), cam = new T.PerspectiveCamera(24, 1, .1, 100); sc.environment = K.env(r);
  const { k, f } = K.lights(); k.castShadow = true; k.shadow.mapSize.set(1024, 1024); Object.assign(k.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5 }); k.shadow.normalBias = .04; k.shadow.radius = 5;
  const lamp = new T.PointLight("#ffd88a", 0, 14, 1.4); sc.add(k, f, lamp);

  const wood = new T.MeshStandardMaterial({ color: C.wood, roughness: .55 }), thread = new T.MeshStandardMaterial({ color: "#fffaf0", roughness: .9 });
  const spin = new T.Group(); sc.add(spin); let R = 2.3;
  const hoop = G(ring(wood, 1, .04, 0, 0, 0, Math.PI / 2)); spin.add(hoop);
  const bars = [0, 1].map((i) => cyl(wood, .05, .05, 2, 0, 0, 0, 0, 0, Math.PI / 2)); bars[1].rotation.set(Math.PI / 2, 0, 0); hoop.add(...bars);
  spin.add(ball(felt(C.pop), .2, 0, .06, 0), ball(felt(C.butter), .13, 0, .34, 0), cyl(thread, .022, .022, 8, 0, 4.3, 0));

  const glow = (() => { const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d"), g = x.createRadialGradient(128, 128, 10, 128, 128, 128); g.addColorStop(0, "rgba(255,222,130,.85)"); g.addColorStop(.35, "rgba(255,205,100,.28)"); g.addColorStop(1, "rgba(255,200,90,0)"); x.fillStyle = g; x.fillRect(0, 0, 256, 256); const s = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(c), transparent: true, opacity: 0, depthWrite: false })); s.scale.setScalar(6.4); return s; })(); sc.add(glow);

  const drops = [2.55, 1.35, 2.0, 1.15, 1.85, 1.25, 2.05], beads = [C.pop, C.butter, C.pink, C.leaf, C.sky];
  const items = names.map((n, i) => {
    const toy = K.toys[n](), hang = new T.Group(), pivot = new T.Group(), top = toy.userData.top || .92, s = i ? .74 : .98, drop = drops[i % drops.length];
    toy.traverse((o) => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; } o.userData.i = i; });
    const body = G(toy); body.scale.setScalar(s); body.position.y = -drop - top * s; const len = drop + top * s;
    hang.add(pivot); pivot.add(cyl(thread, .014, .014, len, 0, -len / 2, 0), ball(felt(beads[i % 5]), .085, 0, -drop + .12, 0), ball(felt(beads[(i + 2) % 5]), .06, 0, -drop + .26, 0), body);
    spin.add(hang); return { toy, hang, pivot, body, s, a: i ? (i - 1) / (names.length - 1) * Math.PI * 2 : null, kick: 0, v: 0, sq: 0 };
  });
  const moonMat = items[0].toy.userData.glow;
  host.replaceChildren(r.domElement);

  function size() {
    const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.setSize(w, h);
    const asp = w / h; R = asp < 1 ? 1.75 : asp < 1.5 ? 2.1 : 2.75; hoop.scale.set(R, 1, R); items.forEach((o) => o.a !== null && o.hang.position.set(Math.sin(o.a) * R, 0, Math.cos(o.a) * R));
    cam.aspect = asp; const t = Math.tan(cam.fov * Math.PI / 360), need = Math.max(5.5 / 2 / t, (R + .95) / t / asp); cam.position.set(0, -1.15, need + R * .7); cam.lookAt(0, -2.12, 0); cam.updateProjectionMatrix(); dirty = true;
  }
  let ang = .35, vel = .004, drag = null, dark = 0, want = 0, vis = true, dirty = true, hover = -1;
  const ray = new T.Raycaster(), pt = new T.Vector2();
  const pick = (e) => { const b = r.domElement.getBoundingClientRect(); pt.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); ray.setFromCamera(pt, cam); const hit = ray.intersectObjects(items.map((o) => o.body), true)[0]; if (hit) return hit.object.userData.i;
    let best = -1, near = 62; items.forEach((o, i) => { const v = o.body.getWorldPosition(new T.Vector3()).project(cam), d = Math.hypot(b.left + (v.x + 1) / 2 * b.width - e.clientX, b.top + (1 - v.y) / 2 * b.height - e.clientY); if (d < near) { near = d; best = i; } }); return best; };   // si el dedo cae cerca, suena el más próximo
  const el = r.domElement;
  el.addEventListener("pointerdown", (e) => { drag = { x: e.clientX, x0: e.clientX, y0: e.clientY, t: e.timeStamp }; el.setPointerCapture(e.pointerId); });
  el.addEventListener("pointermove", (e) => { if (drag) { const d = e.clientX - drag.x; drag.x = e.clientX; ang += d * .008; vel = d * .008; dirty = true; } else { hover = pick(e); el.style.cursor = hover < 0 ? "grab" : "pointer"; } });
  el.addEventListener("pointerup", (e) => { if (drag && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 8 && e.timeStamp - drag.t < 600) { const i = pick(e); if (i >= 0) tap(i); } drag = null; });
  el.addEventListener("pointercancel", () => drag = null); el.addEventListener("pointerleave", () => hover = -1);

  const mix = T.MathUtils.lerp, base = items[0].toy; let last = 0, dead = false;
  function frame(now) {
    if (dead) return; requestAnimationFrame(frame); if (!vis || document.hidden) { last = now; return; }
    const dt = Math.min(.05, (now - last) / 1000) * 60, t = now / 1000; last = now; if (calm && !dirty && !drag && Math.abs(want - dark) < .01 && items.every((o) => Math.abs(o.sq) < .002)) return; dirty = false;
    if (!drag) { vel = mix(vel, calm ? 0 : want ? .0022 : .004, .025 * dt); ang += vel * dt; }
    spin.rotation.y = ang; if (!calm) { spin.rotation.z = Math.sin(t * .6) * .018; spin.rotation.x = Math.cos(t * .5) * .014; }
    items.forEach((o, i) => {
      o.v += (-o.kick * .05 - o.v * .07) * dt; o.kick += o.v * dt; o.sq *= Math.pow(.93, dt);
      const sway = calm ? 0 : Math.sin(t * .9 + i * 1.7) * .035;
      o.hang.rotation.y = -ang; o.pivot.rotation.z = sway + o.kick + T.MathUtils.clamp(-vel * 1.6, -.3, .3); o.pivot.rotation.x = calm ? 0 : Math.cos(t * .8 + i) * .025;
      o.body.rotation.y = (calm ? 0 : Math.sin(t * .55 + i * 2.1) * .3) - T.MathUtils.clamp(vel * 5, -.8, .8);
      const q = Math.sin(o.sq * 16) * o.sq * .3, h = hover === i ? 1.06 : 1; o.grow = mix(o.grow || 1, h, .15 * dt); o.body.scale.set(o.s * o.grow * (1 + q), o.s * o.grow * (1 - q), o.s * o.grow * (1 + q));
    });
    dark = mix(dark, want, calm ? 1 : .05 * dt);
    sc.environmentIntensity = mix(.55, .1, dark); k.intensity = mix(2.1, .22, dark); f.intensity = mix(.8, .45, dark); lamp.intensity = dark * 26;
    k.color.set("#fff3df").lerp(new T.Color("#8fa6ff"), dark);
    if (moonMat) { moonMat.emissive.set("#ffa526"); moonMat.emissiveIntensity = dark * (.62 + (calm ? 0 : Math.sin(t * 1.4) * .06)); }
    base.getWorldPosition(lamp.position); glow.position.copy(lamp.position); glow.position.z -= 1.1; lamp.position.z += 1.5; glow.material.opacity = dark * .9;
    r.render(sc, cam);
  }
  const ro = new ResizeObserver(size), vo = new IntersectionObserver(([e]) => vis = e.isIntersecting); ro.observe(host); vo.observe(host); size(); requestAnimationFrame(frame);
  return { destroy: () => { dead = true; ro.disconnect(); vo.disconnect(); r.dispose(); r.forceContextLoss(); }, night: (on) => { want = on ? 1 : 0; dirty = true; }, bounce: (i, p = 1) => { const o = items[i]; o.sq = p; o.v += (i % 2 ? 1 : -1) * .035 * p; dirty = true; } };
};
