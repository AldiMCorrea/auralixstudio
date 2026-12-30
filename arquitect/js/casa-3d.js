/* Casa de bioconstrucción que se arma por etapas (Three.js, sin modelos externos) */
(async () => {
  const hero = document.getElementById('home');
  const canvas = document.getElementById('casa3d');
  if (!hero || !canvas) return;
  let THREE, renderer;
  try {
    THREE = await import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js');
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  } catch (_) { hero.classList.add('sin-3d'); return; }

  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  const casa = new THREE.Group();
  scene.add(casa);
  scene.add(new THREE.HemisphereLight(0xcfe0f0, 0x5a3c22, 1.35));
  const sol = new THREE.DirectionalLight(0xffdcae, 3.1);
  sol.castShadow = true;
  sol.shadow.mapSize.set(2048, 2048);
  sol.shadow.radius = 4;
  sol.shadow.normalBias = 0.03;
  Object.assign(sol.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7 });
  scene.add(sol);

  let semilla = 7;
  const azar = (a = -1, b = 1) => a + ((semilla = (semilla * 16807) % 2147483647) / 2147483647) * (b - a);
  /* texturas dibujadas en canvas: veta, grano, fibras */
  function textura(base, dibujar, rx = 1, ry = 1) {
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const g = c.getContext('2d'); g.fillStyle = base; g.fillRect(0, 0, 256, 256);
    dibujar(g);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 4;
    return t;
  }
  const manchas = (g, colores, n, min, max) => {
    for (let i = 0; i < n; i++) { g.fillStyle = colores[i % colores.length]; g.globalAlpha = azar(0.15, 0.55); g.beginPath(); g.arc(azar(0, 256), azar(0, 256), azar(min, max), 0, 7); g.fill(); }
    g.globalAlpha = 1;
  };
  const fibras = (g, colores, n, largo, ancho, angulo = null) => {
    for (let i = 0; i < n; i++) {
      const x = azar(0, 256), y = azar(0, 256), a = angulo === null ? azar(0, 3.14) : angulo + azar(-0.06, 0.06), l = largo * azar(0.4, 1);
      g.strokeStyle = colores[i % colores.length]; g.globalAlpha = azar(0.25, 0.8); g.lineWidth = azar(0.4, ancho);
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
    }
    g.globalAlpha = 1;
  };
  const mat = (map, extra) => new THREE.MeshStandardMaterial({ map, bumpMap: map, bumpScale: 1.5, roughness: 0.92, ...extra });
  const piedra = ['#8b8378', '#776d62', '#9a8e7d'].map((c) => mat(textura(c, (g) => { manchas(g, ['#4f473f', '#c3b8a6', '#6d6254'], 900, 1, 9); }), { bumpScale: 3 }));
  const veta = (c, ry) => textura(c, (g) => { fibras(g, ['#4a2a12', '#c08a52', '#5e3818'], 700, 120, 2.4, Math.PI / 2); manchas(g, ['#3b210e'], 14, 2, 6); }, 1, ry);
  const madera = ['#8f5c30', '#9c6a3a', '#7d4f2a'].map((c) => mat(veta(c, 1)));
  const cana = mat(textura('#c59a55', (g) => { fibras(g, ['#8a6430', '#ecd08f'], 500, 90, 3, Math.PI / 2); }));
  const paja = ['#c9a250', '#b98f40', '#d6b566'].map((c) => mat(textura(c, (g) => { fibras(g, ['#f3dc9a', '#8d6a28', '#e0bf6c'], 1100, 46, 2); }), { bumpScale: 4 }));
  const barro = mat(textura('#b07a52', (g) => { manchas(g, ['#96603c', '#c99670', '#a26c47'], 1400, 0.6, 7); fibras(g, ['#e3c48a'], 220, 14, 1.2); }));
  const teja = ['#6e442a', '#5c3721', '#7b4f31'].map((c) => mat(veta(c, 1)));
  const verde = ['#55702f', '#6b873a', '#425a26'].map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, side: THREE.DoubleSide }));
  const vidrio = new THREE.MeshStandardMaterial({ color: '#9fc0c8', roughness: 0.08, metalness: 0.6, transparent: true, opacity: 0.55 });
  const tierraSuelo = textura('#6d7038', (g) => { manchas(g, ['#4f5a26', '#8a8a45', '#7a5a34'], 2200, 0.6, 8); fibras(g, ['#a3a455', '#3f4a1e'], 900, 9, 1.2); }, 3, 3);
  const de = (lista) => lista[Math.floor(azar(0, lista.length))];

  const caja = new THREE.BoxGeometry(1, 1, 1);
  const tronco = new THREE.CylinderGeometry(0.46, 0.54, 1, 14);
  /* racimo de hojas sueltas, en lugar de una bola facetada */
  const racimo = (() => {
    const pos = [];
    for (let i = 0; i < 260; i++) {
      const c = new THREE.Vector3(azar(), azar(), azar());
      if (c.lengthSq() > 1) { i--; continue; }
      c.multiplyScalar(0.5);
      const u = new THREE.Vector3(azar(), azar(), azar()).normalize().multiplyScalar(0.09);
      const v = new THREE.Vector3(azar(), azar(), azar()).cross(u).normalize().multiplyScalar(0.045);
      [c.clone().add(u), c.clone().add(v), c.clone().sub(u), c.clone().add(u), c.clone().sub(u), c.clone().sub(v)].forEach((p) => pos.push(p.x, p.y, p.z));
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.computeVertexNormals();
    return g;
  })();
  const piezas = [];
  /* etapa: 0 cimientos … 5 revoque; orden: 0–1 dentro de la etapa */
  function pieza(etapa, orden, geo, material, pos, escala, modo = 'cae') {
    const m = new THREE.Mesh(geo, material);
    m.position.set(...pos); m.scale.set(...escala);
    m.castShadow = m.receiveShadow = true;
    casa.add(m);
    piezas.push({ m, etapa, orden, modo, p: m.position.clone(), s: m.scale.clone() });
    return m;
  }
  const arriba = new THREE.Vector3(0, 1, 0);
  function palo(etapa, orden, a, b, grosor, material) {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A);
    const m = pieza(etapa, orden, tronco, material || de(madera), A.add(B).multiplyScalar(0.5).toArray(), [grosor, d.length(), grosor]);
    m.quaternion.setFromUnitVectors(arriba, d.normalize());
  }

  const X = 3, Z = 2, BASE = 0.35, H = 2.5, TOPE = BASE + H, CUMBRE = TOPE + 1.35;
  const suelo = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 5.3, 0.55, 72), [mat(textura('#5a3b24', (g) => { manchas(g, ['#3f2818', '#7a5434'], 900, 1, 9); }, 8, 1)), mat(tierraSuelo), mat(tierraSuelo)]);
  suelo.position.y = -0.29; suelo.receiveShadow = true; casa.add(suelo);

  /* muros: [desde, hasta, huecos en 0–1: {a,b,y0,y1}] */
  const muros = [
    { de: [-X, Z], a: [X, Z], huecos: [{ a: 0.16, b: 0.34, y0: 0, y1: 0.82 }, { a: 0.55, b: 0.85, y0: 0.36, y1: 0.76 }] },
    { de: [X, Z], a: [X, -Z], huecos: [{ a: 0.3, b: 0.7, y0: 0.36, y1: 0.76 }] },
    { de: [X, -Z], a: [-X, -Z], huecos: [] },
    { de: [-X, -Z], a: [-X, Z], huecos: [{ a: 0.3, b: 0.7, y0: 0.36, y1: 0.76 }] },
  ];
  /* parte el ancho de un muro en los tramos libres a la altura relativa y */
  const tramos = (huecos, y) => {
    let libres = [[0, 1]];
    huecos.filter((h) => y > h.y0 && y < h.y1).forEach((h) => {
      libres = libres.flatMap(([a, b]) => (h.b <= a || h.a >= b) ? [[a, b]] : [[a, h.a], [h.b, b]].filter(([i, f]) => f - i > 0.02));
    });
    return libres;
  };
  muros.forEach((w, i) => {
    const dx = w.a[0] - w.de[0], dz = w.a[1] - w.de[1], largo = Math.hypot(dx, dz), giro = Math.atan2(-dz, dx);
    const en = (u, y, afuera = 0) => [w.de[0] + dx * u - (dz / largo) * afuera, y, w.de[1] + dz * u + (dx / largo) * afuera];
    const bloque = (etapa, orden, material, u0, u1, y0, y1, prof, afuera, modo) => {
      const m = pieza(etapa, orden, caja, material, en((u0 + u1) / 2, (y0 + y1) / 2, afuera), [(u1 - u0) * largo, y1 - y0, prof], modo);
      m.rotation.y = giro; return m;
    };
    const n = Math.round(largo / 0.45);
    for (let k = 0; k < n; k++) {
      pieza(0, azar(0, 1), caja, de(piedra), en((k + 0.5) / n, BASE / 2), [0.46, BASE * azar(0.85, 1.1), 0.46]).rotation.y = giro + azar(-0.1, 0.1);
    }
    const nPostes = Math.round(largo / 1.5);
    for (let k = 0; k < nPostes; k++) palo(1, (i + k / nPostes) / 4 * 0.7, en(k / nPostes, BASE), en(k / nPostes, TOPE), 0.17);
    palo(1, 0.8 + i * 0.04, en(0, TOPE), en(1, TOPE), 0.19);
    w.huecos.forEach((h) => {
      [h.a, h.b].forEach((u) => palo(1, 0.75, en(u, BASE), en(u, TOPE), 0.11));
      palo(1, 0.85, en(h.a, BASE + h.y1 * H), en(h.b, BASE + h.y1 * H), 0.12);
      if (h.y0) palo(1, 0.85, en(h.a, BASE + h.y0 * H), en(h.b, BASE + h.y0 * H), 0.12);
    });
    for (let f = 0; f < 11; f++) {
      const y = (f + 0.5) / 11;
      tramos(w.huecos, y).forEach(([a, b]) => palo(3, f / 11 * 0.8 + i * 0.03, en(a, BASE + y * H, 0.09), en(b, BASE + y * H, 0.09), 0.055, cana));
    }
    for (let f = 0; f < 8; f++) {
      const y0 = f / 8, y1 = (f + 1) / 8;
      tramos(w.huecos, (y0 + y1) / 2).forEach(([a, b]) => {
        const partes = Math.max(1, Math.round((b - a) * largo / 0.55));
        for (let k = 0; k < partes; k++) {
          const u0 = a + (b - a) * k / partes, u1 = a + (b - a) * (k + 1) / partes;
          bloque(4, y0 * 0.85 + azar(0, 0.12), de(paja), u0, u1, BASE + y0 * H, BASE + y1 * H, azar(0.11, 0.16), 0, 'crece');
          bloque(5, y0 * 0.7 + i * 0.05, barro, u0, u1, BASE + y0 * H, BASE + y1 * H + 0.005, 0.05, 0.12, 'crece');
        }
      });
    }
    w.huecos.forEach((h) => {
      const y0 = BASE + h.y0 * H, y1 = BASE + h.y1 * H, m = 0.05 / largo;
      const marco = de(madera);
      bloque(5, 0.75, marco, h.a, h.a + m, y0, y1, 0.2, 0.07, 'crece');
      bloque(5, 0.75, marco, h.b - m, h.b, y0, y1, 0.2, 0.07, 'crece');
      bloque(5, 0.82, marco, h.a, h.b, y1 - 0.07, y1, 0.22, 0.08, 'crece');
      if (h.y0) {
        bloque(5, 0.82, marco, h.a - m, h.b + m, y0 - 0.02, y0 + 0.07, 0.3, 0.1, 'crece');
        bloque(5, 0.86, marco, (h.a + h.b) / 2 - m / 3, (h.a + h.b) / 2 + m / 3, y0, y1, 0.07, 0.07, 'crece');
        bloque(5, 0.9, vidrio, h.a + m, h.b - m, y0 + 0.07, y1 - 0.07, 0.02, 0.05, 'crece').castShadow = false;
      } else {
        const tablas = 5, paso = (h.b - h.a - 2 * m) / tablas;
        for (let k = 0; k < tablas; k++) bloque(5, 0.86 + k * 0.01, de(madera), h.a + m + k * paso + 0.002, h.a + m + (k + 1) * paso - 0.002, y0, y1 - 0.07, 0.07, 0.07, 'crece');
        pieza(5, 0.95, new THREE.SphereGeometry(0.5, 12, 8), piedra[1], en(h.b - m - paso * 0.5, y0 + 1, 0.15), [0.08, 0.08, 0.08], 'brota');
      }
    });
  });

  /* techo a dos aguas */
  const VUELO = 0.45, PEND = (CUMBRE - TOPE) / Z;
  palo(2, 0.1, [-X - VUELO, CUMBRE, 0], [X + VUELO, CUMBRE, 0], 0.2);
  [-X, 0, X].forEach((x) => palo(2, 0, [x, TOPE, 0], [x, CUMBRE, 0], 0.15));
  [1, -1].forEach((lado) => {
    for (let k = 0; k <= 9; k++) {
      const x = -X + k * (2 * X / 9);
      palo(2, 0.2 + k * 0.04, [x, CUMBRE, 0], [x, TOPE - VUELO * PEND, lado * (Z + VUELO)], 0.1);
    }
    const largo = Math.hypot(Z + VUELO, CUMBRE - TOPE + VUELO * PEND);
    const FILAS = 11, POR = 18, ancho = (2 * X + 2 * VUELO) / POR;
    for (let f = 0; f < FILAS; f++) {
      const u = (f + 0.5) / FILAS;
      for (let k = 0; k <= POR; k++) {
        const x0 = Math.max(-X - VUELO, -X - VUELO + (k - (f % 2) * 0.5) * ancho), x1 = Math.min(X + VUELO, -X - VUELO + (k + 1 - (f % 2) * 0.5) * ancho);
        if (x1 - x0 < 0.03) continue;
        const t = pieza(5, 0.4 + (1 - u) * 0.4 + k * 0.004, caja, de(teja), [(x0 + x1) / 2, CUMBRE + 0.11 - u * (CUMBRE - TOPE + VUELO * PEND) + azar(0, 0.008), lado * u * (Z + VUELO)], [x1 - x0 - 0.015, 0.045, largo / FILAS + 0.1]);
        t.rotation.x = lado * (Math.atan(PEND) - 0.07);
      }
    }
    palo(5, 0.9, [-X - VUELO, CUMBRE + 0.14, 0], [X + VUELO, CUMBRE + 0.14, 0], 0.16);
    /* hastiales de barro */
    [-X, X].forEach((x) => {
      for (let f = 0; f < 5; f++) {
        const ancho = 2 * Z * (1 - (f + 0.5) / 5);
        pieza(5, 0.3 + f * 0.05, caja, barro, [x, TOPE + (f + 0.5) * (CUMBRE - TOPE) / 5, 0], [0.12, (CUMBRE - TOPE) / 5, ancho], 'crece');
      }
    });
  });

  /* monte alrededor */
  [[-4.4, 1.6, 1], [4.5, -0.9, 1.25], [3.9, 2.9, 0.75], [-3.6, -3.2, 1.1]].forEach(([x, z, t], i) => {
    const copa = 1.5 * t;
    palo(5, 0.4 + i * 0.08, [x, 0, z], [x + azar(-0.1, 0.1), copa, z], 0.18 * t, madera[2]);
    for (let k = 0; k < 4; k++) palo(5, 0.5 + i * 0.08, [x, copa * azar(0.6, 0.9), z], [x + azar(-0.6, 0.6) * t, copa + azar(0, 0.6) * t, z + azar(-0.6, 0.6) * t], 0.06 * t, madera[2]);
    for (let k = 0; k < 11; k++) {
      const r = azar(0.6, 1.05) * t;
      pieza(5, 0.62 + i * 0.07, racimo, de(verde), [x + azar(-0.65, 0.65) * t, copa + azar(0, 0.85) * t, z + azar(-0.65, 0.65) * t], [r, r * 0.85, r], 'brota').rotation.set(azar(0, 6), azar(0, 6), 0);
    }
  });
  for (let i = 0; i < 60; i++) {
    const a = azar(0, Math.PI * 2), r = azar(3.9, 5.3), s = azar(0.18, 0.42);
    pieza(0, azar(0, 1), racimo, de(verde), [Math.cos(a) * r, s * 0.25, Math.sin(a) * r], [s, s * 0.7, s], 'brota');
  }
  /* pasto: miles de briznas en una sola malla */
  const brizna = new THREE.ConeGeometry(0.018, 0.2, 3); brizna.translate(0, 0.1, 0);
  const pasto = new THREE.InstancedMesh(brizna, new THREE.MeshStandardMaterial({ roughness: 1 }), 2600);
  const molde = new THREE.Object3D(), tono = new THREE.Color();
  for (let i = 0; i < 2600; i++) {
    let x, z;
    do { const a = azar(0, Math.PI * 2), r = Math.sqrt(azar(0, 1)) * 5.45; x = Math.cos(a) * r; z = Math.sin(a) * r; } while (Math.abs(x) < X + 0.3 && Math.abs(z) < Z + 0.3);
    molde.position.set(x, -0.02, z); molde.rotation.set(azar(-0.3, 0.3), azar(0, 6), azar(-0.3, 0.3)); molde.scale.setScalar(azar(0.5, 1.4)); molde.updateMatrix();
    pasto.setMatrixAt(i, molde.matrix);
    pasto.setColorAt(i, tono.setHSL(azar(0.17, 0.25), azar(0.35, 0.55), azar(0.22, 0.4)));
  }
  pasto.receiveShadow = true; casa.add(pasto);

  /* ----- etapa 7: instalaciones y energía ----- */
  const metal = mat(null, { color: '#b9b4aa', metalness: 0.7, roughness: 0.35, map: null, bumpMap: null });
  const liso = (color, extra) => new THREE.MeshStandardMaterial({ color, roughness: 0.55, ...extra });
  const celda = liso('#1d3a5c', { metalness: 0.65, roughness: 0.18 });
  const PY = CUMBRE - TOPE + VUELO * PEND, ang = Math.atan(PEND);
  /* paneles solares sobre el agua del frente */
  [0, 1, 2].forEach((i) => [0, 1].forEach((j) => {
    const u = 0.3 + j * 0.3, x = -0.15 + i * 1.02;
    const base = [x, CUMBRE + 0.11 - u * PY + 0.13, u * (Z + VUELO) + 0.07];
    const marco = pieza(6, 0.05 + (i + j * 3) * 0.05, caja, metal, base, [0.96, 0.05, 0.86]);
    const vidrio = pieza(6, 0.06 + (i + j * 3) * 0.05, caja, celda, [base[0], base[1] + 0.025, base[2] + 0.02], [0.9, 0.03, 0.8]);
    marco.rotation.x = vidrio.rotation.x = ang;
  }));
  /* canaleta, bajada y tanque de agua de lluvia */
  const alero = TOPE - VUELO * PEND + 0.02, frente = Z + VUELO + 0.08, TX = X + 1.15, TZ = 1.35;
  const cano = liso('#c9c4bb', { metalness: 0.6 });
  palo(6, 0.35, [-X - VUELO, alero + 0.06, frente], [X + VUELO, alero - 0.04, frente], 0.13, cano);
  palo(6, 0.42, [X + VUELO, alero - 0.04, frente], [TX, alero - 0.3, TZ], 0.09, cano);
  palo(6, 0.46, [TX, alero - 0.3, TZ], [TX, 1.72, TZ], 0.09, cano);
  [[-0.4, -0.4], [0.4, -0.4], [-0.4, 0.4], [0.4, 0.4]].forEach(([dx, dz]) => palo(6, 0.3, [TX + dx, 0, TZ + dz], [TX + dx, 0.45, TZ + dz], 0.1));
  const cuba = pieza(6, 0.38, new THREE.CylinderGeometry(0.5, 0.5, 1, 32), liso('#dfeaf0', { transparent: true, opacity: 0.4, roughness: 0.1 }), [TX, 1.08, TZ], [1.15, 1.25, 1.15]);
  cuba.castShadow = false;
  const agua = new THREE.Mesh(new THREE.CylinderGeometry(0.53, 0.53, 1, 32), liso('#3f93bd', { roughness: 0.15 }));
  casa.add(agua);
  pieza(6, 0.44, new THREE.CylinderGeometry(0.5, 0.5, 1, 32), liso('#4d5a62'), [TX, 1.73, TZ], [1.2, 0.08, 1.2]);
  /* redes: caños que se colocan y pulsos que las recorren */
  const redes = (puntos, color, orden, cuantos) => {
    const curva = new THREE.CurvePath();
    puntos.slice(1).forEach((b, i) => {
      palo(6, orden + i * 0.03, puntos[i], b, 0.075, liso(color));
      curva.add(new THREE.LineCurve3(new THREE.Vector3(...puntos[i]), new THREE.Vector3(...b)));
    });
    const luces = Array.from({ length: cuantos }, () => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).offsetHSL(0, 0, 0.22) }));
      casa.add(m); return m;
    });
    return { curva, luces };
  };
  const zf = Z + 0.22;
  const tablero = pieza(6, 0.55, caja, liso('#e9e4da'), [X - 0.35, 1.25, zf], [0.42, 0.55, 0.2]);
  const electrica = redes([[2.35, CUMBRE - 0.6 * PY + 0.2, 0.6 * (Z + VUELO) + 0.3], [2.65, alero + 0.1, frente + 0.1], [2.65, 1.53, zf]], '#e8a920', 0.5, 6);
  const interior = redes([[2.65, 0.97, zf], [2.65, 0.62, zf], [-0.05, 0.62, zf], [-0.05, 1.5, zf]], '#e8a920', 0.66, 5);
  const riego = redes([[TX, 0.5, TZ + 0.55], [TX, 0.2, 2.75], [1.6, 0.2, 2.75], [1.6, 0.2, Z + 0.1]], '#2f8fc4', 0.6, 6);
  const luzVentana = new THREE.PointLight(0xffc46b, 0, 5); luzVentana.position.set(0.9, 1.7, 1.2); casa.add(luzVentana);
  const foco = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), new THREE.MeshBasicMaterial({ color: '#ffe2a0' }));
  foco.position.set(1.2, 2.1, 1.3); casa.add(foco);
  /* molinete para el viento */
  palo(6, 0.62, [-4.5, 0, -0.9], [-4.5, 5, -0.9], 0.14, cano);
  const rotor = new THREE.Group(); rotor.position.set(-4.5, 5, -0.72); casa.add(rotor);
  [0, 1, 2].forEach((i) => {
    const pala = new THREE.Group(); pala.rotation.z = i * Math.PI * 2 / 3;
    const hoja = new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 10), liso('#f1ece2'));
    hoja.scale.set(0.2, 1.3, 0.05); hoja.position.y = 0.66; hoja.castShadow = true;
    pala.add(hoja); rotor.add(pala);
  });
  rotor.add(new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 12), metal));

  /* ----- clima: sol, viento y lluvia ----- */
  const copas = piezas.filter((p) => p.m.geometry === racimo).map((p) => ({ m: p.m, z: p.m.rotation.z, f: azar(0, 6) }));
  const particulas = (n, geo, color, opacidad) => {
    const m = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: opacidad, depthWrite: false }), n);
    m.frustumCulled = false; scene.add(m);
    return { m, datos: Array.from({ length: n }, () => [azar(0, 1), azar(0, 1), azar(0, 1)]) };
  };
  const lluvia = particulas(650, new THREE.BoxGeometry(0.014, 0.34, 0.014), '#b9def5', 0.75);
  const viento = particulas(90, new THREE.BoxGeometry(0.75, 0.014, 0.014), '#f3f6f2', 0.5);
  const hojas = particulas(45, new THREE.PlaneGeometry(0.17, 0.09), '#9fb552', 0.95);
  hojas.m.material.side = THREE.DoubleSide;
  const gota = new THREE.Object3D();
  const mover = (grupo, fn) => {
    grupo.datos.forEach((d, i) => { fn(d, i); gota.updateMatrix(); grupo.m.setMatrixAt(i, gota.matrix); });
    grupo.m.instanceMatrix.needsUpdate = true;
  };
  const CLIMAS = ['sol', 'viento', 'lluvia'];
  const climas = [...hero.querySelectorAll('[data-clima]')];
  let clima = 'sol', fijado = false, reloj = 0, nivel = 0.45, giroRotor = 0;
  const poner = (c) => {
    clima = c; hero.dataset.tiempo = c;
    climas.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.clima === c)));
  };
  poner('sol');
  climas.forEach((b) => b.addEventListener('click', () => { fijado = true; poner(b.dataset.clima); }));

  const ambiente = (dt, seg) => {
    if (!fijado && !quieto) { reloj += dt; poner(CLIMAS[Math.floor(reloj / 6) % 3]); }
    const listo = Math.min(1, Math.max(0, (t - 6.7) / 0.3));
    const llueve = clima === 'lluvia', sopla = clima === 'viento';
    lluvia.m.visible = llueve; viento.m.visible = hojas.m.visible = sopla;
    if (llueve) mover(lluvia, ([a, b, c]) => {
      gota.position.set(a * 18 - 9, 8 - ((b + seg * 1.25) % 1) * 9, c * 12 - 6); gota.rotation.set(0, 0, 0.12);
    });
    if (sopla) {
      mover(viento, ([a, b, c]) => {
        const k = (a + seg * (0.22 + c * 0.18)) % 1;
        gota.position.set(k * 20 - 10, 0.6 + b * 4.6 + Math.sin(k * 9 + c * 6) * 0.3, c * 10 - 4); gota.rotation.set(0, 0, Math.cos(k * 9 + c * 6) * 0.14);
      });
      mover(hojas, ([a, b, c]) => {
        const k = (a + seg * 0.2) % 1;
        gota.position.set(k * 18 - 9, 0.5 + b * 3 + Math.sin(k * 14 + c * 9) * 0.5, c * 9 - 3); gota.rotation.set(seg * 4 + c * 9, seg * 3, k * 12);
      });
    }
    const fuerza = sopla ? 0.16 : llueve ? 0.05 : 0.015;
    copas.forEach((c) => { c.m.rotation.z = c.z + Math.sin(seg * (sopla ? 6 : 1.6) + c.f) * fuerza; });
    giroRotor += dt * (sopla ? 9 : llueve ? 3 : 1); rotor.rotation.z = -giroRotor;
    rotor.visible = listo > 0;
    nivel += ((llueve ? 0.95 : 0.45) - nivel) * dt * 0.35;
    agua.visible = listo > 0; agua.scale.set(1, 1.18 * nivel, 1); agua.position.set(TX, 0.47 + 0.59 * nivel, TZ);
    [[electrica, sopla || clima === 'sol' ? 0.55 : 0.2], [interior, 0.3], [riego, 0.28]].forEach(([red, v]) => {
      red.luces.forEach((l, i) => { l.visible = listo > 0; l.position.copy(red.curva.getPointAt((seg * v + i / red.luces.length) % 1)); });
    });
    const enciende = listo * (llueve ? 1 : 0.35);
    luzVentana.intensity = enciende * 14; foco.visible = listo > 0; foco.scale.setScalar(llueve ? 1.2 : 0.8);
    sol.intensity += ((llueve ? 1.1 : sopla ? 2.4 : 3.4) - sol.intensity) * dt * 2;
  };

  const ETAPAS = 7, DUR = 1.9;
  const botones = [...hero.querySelectorAll('[data-etapa]')];
  const nombre = hero.querySelector('[data-nombre]');
  let t = quieto ? ETAPAS : 0, meta = null, espera = 0, giro = -0.62, arrastre = null, visible = true, antes = 0, actual = -1;

  function armar() {
    piezas.forEach(({ m, etapa, orden, modo, p, s }) => {
      const k = Math.min(1, Math.max(0, (t - etapa - orden * 0.68) / 0.3));
      m.visible = k > 0;
      const e = 1 - Math.pow(1 - k, 4);
      if (modo === 'cae') m.position.y = p.y + (1 - e) * 1.6;
      else if (modo === 'crece') { m.scale.y = Math.max(0.001, s.y * e); m.position.y = p.y - s.y * (1 - e) / 2; }
      else m.scale.copy(s).multiplyScalar(Math.max(0.001, e));
    });
    const i = Math.min(ETAPAS - 1, Math.max(0, Math.ceil(t) - 1));
    if (i !== actual) {
      actual = i;
      botones.forEach((b, j) => b.setAttribute('aria-pressed', String(j === i)));
      if (nombre) nombre.textContent = botones[i]?.dataset.titulo || '';
    }
  }

  function medir() {
    const { width: w, height: h } = canvas.getBoundingClientRect();
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const ancho = w > 760;
    const dist = ancho ? Math.max(22, 33 / camera.aspect) : Math.max(19, 23 / camera.aspect);
    camera.position.set(0, dist * 0.34, dist * 0.94);
    camera.lookAt(0, 1.5, 0);
    if (ancho) camera.setViewOffset(w, h, -w * 0.2, 0, w, h); else camera.clearViewOffset();
    camera.updateProjectionMatrix();
  }

  function cuadro(ms) {
    const dt = Math.min(0.05, (ms - antes) / 1000 || 0); antes = ms;
    if (!visible) return;
    if (document.querySelector('.intro:not(.fuera)')) return;
    if (meta !== null) t += Math.sign(meta - t) * Math.min(Math.abs(meta - t), dt * 1.4);
    else if (!quieto) {
      if (t < ETAPAS) t = Math.min(ETAPAS, t + dt / DUR);
      else if ((espera += dt) > 20) { t = 0; espera = 0; }
    }
    armar();
    ambiente(quieto ? 0 : dt, quieto ? 0 : ms / 1000);
    casa.rotation.y = giro + (quieto || arrastre !== null ? 0 : Math.sin(ms / 6000) * 0.16);
    const a = 0.7 + Math.sin(ms / 9000) * 0.5;
    sol.position.set(Math.cos(a) * 8, 9, Math.sin(a) * 8);
    renderer.render(scene, camera);
  }

  botones.forEach((b, i) => b.addEventListener('click', () => {
    meta = i + 1;
    if (quieto) t = meta; else if (t > meta) t = i;
  }));
  canvas.addEventListener('pointerdown', (e) => { arrastre = e.clientX; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', (e) => { if (arrastre !== null) { giro += (e.clientX - arrastre) * 0.008; arrastre = e.clientX; } });
  ['pointerup', 'pointercancel'].forEach((n) => canvas.addEventListener(n, () => { arrastre = null; }));

  new ResizeObserver(medir).observe(canvas);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(canvas);
  medir();
  hero.classList.add('con-3d');
  renderer.setAnimationLoop(cuadro);
})();
