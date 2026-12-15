/* Hero — 3D mirror ball (procedural, no model files).
   Hundreds of mirror tiles as an InstancedMesh reflecting a studio environment,
   coloured moving lights so the tiles flash pink / lilac / silver, a chain
   and floating glitter. Loaded as a classic script; Three.js
   comes from the CDN through the import map. */
(async () => {
  const mount = document.querySelector(".disco");
  const webgl = () => { try { const c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); } catch (_) { return false; } };
  if (!mount || !webgl()) return;

  let THREE, RoomEnvironment;
  try {
    const addon = (p) => import(`three/addons/${p}.js`);
    THREE = await import("three");
    ({ RoomEnvironment } = await addon("environments/RoomEnvironment"));
  } catch (err) { console.warn("Disco ball unavailable:", err); return; }

  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const small = matchMedia("(pointer: coarse)").matches || innerWidth < 700;

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.6 : 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.95;
  renderer.setClearColor(0x000000, 0);
  mount.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  camera.position.set(0, 0.15, 7.2);

  // environment: studio room, tinted so reflections read pink/lilac
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = new RoomEnvironment();
  env.traverse((o) => {
    if (o.isMesh && o.material?.emissive) {
      const tints = [0xffc2dc, 0xd8c4ff, 0xffffff, 0xffe0ec];
      o.material = o.material.clone();
      o.material.emissive.setHex(tints[(Math.random() * tints.length) | 0]);
    }
  });
  scene.environment = pmrem.fromScene(env, 0.03).texture;

  // ---- ball ----
  const R = 1.55, tile = small ? 0.12 : 0.1;
  const rows = Math.round((Math.PI * R) / tile);
  const mats = [];
  let count = 0;
  for (let i = 1; i < rows; i++) {
    const phi = (i / rows) * Math.PI;
    const ring = Math.max(1, Math.round((2 * Math.PI * R * Math.sin(phi)) / tile));
    mats.push([phi, ring]); count += ring;
  }
  const geo = new THREE.BoxGeometry(tile * 0.9, tile * 0.9, 0.025);
  const mat = new THREE.MeshStandardMaterial({ metalness: 1, roughness: 0.16, envMapIntensity: 0.85 });
  const tiles = new THREE.InstancedMesh(geo, mat, count);
  const dummy = new THREE.Object3D(), col = new THREE.Color();
  const palette = [0xd9dbe3, 0xb9bcc8, 0xf0b8d0, 0xc9b6f0, 0x8d90a0, 0xffffff];
  let k = 0;
  for (const [phi, ring] of mats) {
    const off = Math.random() * Math.PI;
    for (let j = 0; j < ring; j++) {
      const th = (j / ring) * Math.PI * 2 + off;
      dummy.position.setFromSphericalCoords(R, phi, th);
      dummy.lookAt(0, 0, 0);
      dummy.rotateZ((Math.random() - 0.5) * 0.08);          // tiny misalignment = more sparkle
      dummy.updateMatrix();
      tiles.setMatrixAt(k, dummy.matrix);
      tiles.setColorAt(k, col.setHex(palette[(Math.random() * palette.length) | 0]));
      k++;
    }
  }
  const core = new THREE.Mesh(new THREE.SphereGeometry(R - 0.03, 48, 32), new THREE.MeshStandardMaterial({ color: 0x2a2230, roughness: 0.9 }));
  const ball = new THREE.Group();
  ball.add(core, tiles);
  ball.rotation.z = 0.18;
  scene.add(ball);

  // chain + cap
  const metal = new THREE.MeshStandardMaterial({ color: 0xd9dbe3, metalness: 1, roughness: 0.25 });
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.18, 24), metal);
  cap.position.y = R + 0.05;
  const hang = new THREE.Group();
  hang.add(cap);
  for (let i = 0; i < 14; i++) {
    const link = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.022, 8, 16), metal);
    link.position.y = R + 0.22 + i * 0.12;
    link.rotation.y = i % 2 ? Math.PI / 2 : 0;
    hang.add(link);
  }
  scene.add(hang);

  // ---- lights ----
  scene.add(new THREE.AmbientLight(0xffffff, 0.25));
  const key = new THREE.DirectionalLight(0xffffff, 1.1); key.position.set(3, 4, 5); scene.add(key);
  const movers = [0xff4f9a, 0xb48cff, 0x9fe8ff, 0xffffff].map((c, i) => {
    const l = new THREE.PointLight(c, 9, 12, 1.8); l.userData.p = i * 1.7; scene.add(l); return l;
  });

  // ---- glitter ----
  const gN = small ? 90 : 160;
  const gPos = new Float32Array(gN * 3), gSeed = new Float32Array(gN);
  for (let i = 0; i < gN; i++) {
    const r = 2.1 + Math.random() * 1.6, a = Math.random() * Math.PI * 2, y = (Math.random() - 0.5) * 3.6;
    gPos.set([Math.cos(a) * r, y, Math.sin(a) * r * 0.6 - 0.4], i * 3); gSeed[i] = Math.random() * 10;
  }
  const gGeo = new THREE.BufferGeometry();
  gGeo.setAttribute("position", new THREE.BufferAttribute(gPos, 3));
  gGeo.setAttribute("seed", new THREE.BufferAttribute(gSeed, 1));
  const gMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uPx: { value: renderer.getPixelRatio() } },
    vertexShader: `attribute float seed; uniform float uTime; uniform float uPx; varying float vA; varying float vS;
      void main(){ vec3 p = position; p.y += sin(uTime*.6 + seed)*.12;
        vec4 mv = modelViewMatrix * vec4(p,1.); gl_Position = projectionMatrix * mv;
        vA = .35 + .65 * pow(.5 + .5*sin(uTime*2.2 + seed*3.), 3.); vS = seed;
        gl_PointSize = (10. + 14.*fract(seed)) * uPx * (5. / -mv.z); }`,
    fragmentShader: `varying float vA; varying float vS;
      void main(){ vec2 c = gl_PointCoord - .5; float d = length(c);
        float star = max(0., 1. - abs(c.x)*14.) * max(0., 1. - abs(c.y)*2.2) + max(0., 1. - abs(c.y)*14.) * max(0., 1. - abs(c.x)*2.2);
        float a = (smoothstep(.5, .0, d) * .35 + star) * vA; if (a < .01) discard;
        vec3 col = mix(vec3(1., .72, .86), vec3(.86, .8, 1.), step(.5, fract(vS*7.)));
        gl_FragColor = vec4(mix(col, vec3(1.), .5), a); }`,
  });
  scene.add(new THREE.Points(gGeo, gMat));

  function resize() {
    const w = renderer.domElement.clientWidth || mount.clientWidth, h = renderer.domElement.clientHeight || mount.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(mount);
  resize();

  // pointer parallax
  const target = { x: 0, y: 0 }, cur = { x: 0, y: 0 };
  addEventListener("pointermove", (e) => { target.x = e.clientX / innerWidth - 0.5; target.y = e.clientY / innerHeight - 0.5; }, { passive: true });

  let visible = true;
  new IntersectionObserver(([en]) => (visible = en.isIntersecting)).observe(mount);

  const clock = new THREE.Clock();
  let intro = 0;
  function frame() {
    requestAnimationFrame(frame);
    if (!visible || document.hidden) return;
    const dt = Math.min(clock.getDelta(), 0.05), time = clock.elapsedTime;
    intro = Math.min(1, intro + dt * 0.7);
    const e = 1 - Math.pow(1 - intro, 3);

    ball.rotation.y += dt * (reduce ? 0.08 : 0.32) * (window.discoBoost || 1);
    ball.position.y = Math.sin(time * 0.8) * 0.06;
    hang.position.y = ball.position.y;
    ball.scale.setScalar(0.6 + 0.4 * e);

    movers.forEach((l, i) => {
      const a = time * (0.5 + i * 0.13) + l.userData.p;
      l.position.set(Math.cos(a) * 4, Math.sin(a * 1.3) * 2.2, 3 + Math.sin(a) * 1.5);
    });

    cur.x += (target.x - cur.x) * 0.05; cur.y += (target.y - cur.y) * 0.05;
    camera.position.x = cur.x * 0.9; camera.position.y = 0.15 - cur.y * 0.6;
    camera.position.z = 8.6 - 1.4 * e;
    camera.lookAt(0, 0.1, 0);

    gMat.uniforms.uTime.value = time;
    renderer.render(scene, camera);
  }
  mount.classList.add("ready");
  frame();
})();
