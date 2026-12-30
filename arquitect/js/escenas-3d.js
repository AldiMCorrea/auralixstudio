/* Maquetas 3D animadas: 6 fases, 4 áreas y el corte de sostenibilidad.
   Un solo renderer pinta todas en lienzos 2D, y solo las que se ven. */
(async () => {
  const fases = [...document.querySelectorAll('.phases .panel')];
  const areas = [...document.querySelectorAll('.areas .panel')];
  const caja = document.querySelector('.sustain-visual');
  const items = [...document.querySelectorAll('.sustain-list li')];
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* lista de sostenibilidad: botones que eligen qué se ve (funciona aunque no haya 3D) */
  let modo = 0, fijo = quieto, desdeModo = null;
  const ver = (i) => {
    modo = i; desdeModo = null;
    items.forEach((li, k) => li.firstElementChild.setAttribute('aria-pressed', String(k === i)));
  };
  items.forEach((li, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.append(...li.childNodes); li.append(b);
    b.addEventListener('click', () => { fijo = true; ver(i); });
  });
  if (items.length) { ver(0); setInterval(() => { if (!fijo) ver((modo + 1) % items.length); }, 6000); }

  let THREE, renderer;
  try {
    THREE = await import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js');
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  } catch (_) { return; }
  const AN = 1100, AL = 850;
  renderer.setSize(AN, AL, false);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.setScissorTest(true);

  /* ---------- materiales ---------- */
  let semilla = 11;
  const azar = (a = -1, b = 1) => a + ((semilla = (semilla * 16807) % 2147483647) / 2147483647) * (b - a);
  function textura(base, dibujar, rx = 1, ry = 1) {
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const g = c.getContext('2d'); g.fillStyle = base; g.fillRect(0, 0, 256, 256);
    dibujar(g);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry);
    return t;
  }
  const granos = (colores, n, max) => (g) => {
    for (let i = 0; i < n; i++) { g.fillStyle = colores[i % colores.length]; g.globalAlpha = azar(0.15, 0.55); g.beginPath(); g.arc(azar(0, 256), azar(0, 256), azar(0.6, max), 0, 7); g.fill(); }
  };
  const vetas = (colores, n, largo, angulo) => (g) => {
    for (let i = 0; i < n; i++) {
      const x = azar(0, 256), y = azar(0, 256), a = angulo ?? azar(0, 3.14), l = largo * azar(0.4, 1);
      g.strokeStyle = colores[i % colores.length]; g.globalAlpha = azar(0.3, 0.8); g.lineWidth = azar(0.5, 2.4);
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
    }
  };
  const mate = (color, extra) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...extra });
  const con = (map, extra) => new THREE.MeshStandardMaterial({ map, bumpMap: map, bumpScale: 2, roughness: 0.9, ...extra });
  const M = {
    madera: con(textura('#96622f', vetas(['#4a2a12', '#c58f55'], 600, 130, Math.PI / 2))),
    barro: con(textura('#b57d54', granos(['#8f5a38', '#d0a076'], 1400, 6))),
    piedra: con(textura('#8b8276', granos(['#4f473f', '#c3b8a6'], 900, 9))),
    paja: con(textura('#c9a250', vetas(['#f3dc9a', '#8d6a28'], 1000, 46))),
    pasto: con(textura('#66753a', granos(['#4c5a26', '#93924e', '#7a5a34'], 2000, 7), 3, 3)),
    tierra: con(textura('#5f3f27', granos(['#3f2818', '#855c3a'], 900, 8), 6, 1)),
    teja: con(textura('#70432a', (g) => { g.strokeStyle = '#2f190d'; g.lineWidth = 3; for (let y = 0; y < 256; y += 32) { g.strokeRect(-2, y, 260, 32); for (let x = (y / 32 % 2) * 16; x < 256; x += 32) g.strokeRect(x, y, 32, 32); } }, 3, 2)),
    blanco: mate('#f3ecdf'), oscuro: mate('#33261c'), metal: mate('#c9c4bb', { metalness: 0.7, roughness: 0.35 }),
    amarillo: mate('#e5a936'), rojo: mate('#b9482f'), verde: mate('#5d7a32'), verde2: mate('#789440'), piel: mate('#c99372'),
    azul: mate('#4d7f98'), ropa: mate('#7c5f45'), tela: mate('#d8c7a3'), panel: mate('#243f55', { metalness: 0.6, roughness: 0.2 }),
    vidrio: mate('#a9cbd3', { metalness: 0.5, roughness: 0.05, transparent: true, opacity: 0.5 }),
  };
  const brillo = (color) => new THREE.MeshBasicMaterial({ color });

  /* ---------- piezas ---------- */
  const G = {
    caja: new THREE.BoxGeometry(1, 1, 1), cil: new THREE.CylinderGeometry(0.5, 0.5, 1, 20), bola: new THREE.SphereGeometry(0.5, 20, 14),
    hoja: new THREE.IcosahedronGeometry(0.5, 1), aro: new THREE.TorusGeometry(0.5, 0.06, 10, 32), cono: new THREE.ConeGeometry(0.5, 1, 14),
  };
  const arriba = new THREE.Vector3(0, 1, 0);
  const pon = (padre, geo, material, pos = [0, 0, 0], esc = [1, 1, 1]) => {
    const m = new THREE.Mesh(geo, material);
    m.position.set(...pos); m.scale.set(...esc); m.castShadow = m.receiveShadow = true; padre.add(m); return m;
  };
  const caja3 = (p, mat, pos, esc) => pon(p, G.caja, mat, pos, esc);
  const grupo = (p, pos = [0, 0, 0]) => { const g = new THREE.Group(); g.position.set(...pos); p.add(g); return g; };
  const palo = (p, a, b, r, mat = M.madera) => {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A);
    const m = pon(p, G.cil, mat, A.add(B).multiplyScalar(0.5).toArray(), [r, d.length(), r]);
    m.quaternion.setFromUnitVectors(arriba, d.normalize()); return m;
  };
  const suelo = (p, mat = M.pasto, r = 3) => {
    const m = pon(p, new THREE.CylinderGeometry(r, r * 0.94, 0.4, 64), [M.tierra, mat, M.tierra], [0, -0.2, 0]);
    m.castShadow = false;
  };
  const arbol = (p, x, z, t = 1) => {
    const g = grupo(p, [x, 0, z]);
    palo(g, [0, 0, 0], [0, t, 0], 0.13 * t);
    for (let i = 0; i < 7; i++) pon(g, G.hoja, i % 2 ? M.verde : M.verde2, [azar(-0.3, 0.3) * t, t + azar(0, 0.55) * t, azar(-0.3, 0.3) * t], Array(3).fill(azar(0.45, 0.7) * t));
    return g;
  };
  const persona = (p, x, z, ropa = M.azul, casco) => {
    const g = grupo(p, [x, 0, z]);
    const piernas = [-0.07, 0.07].map((dx) => { const h = grupo(g, [dx, 0.42, 0]); pon(h, new THREE.CapsuleGeometry(0.055, 0.32, 4, 10), M.oscuro, [0, -0.21, 0]); return h; });
    pon(g, new THREE.CapsuleGeometry(0.14, 0.26, 6, 14), ropa, [0, 0.66, 0]);
    const brazos = [-0.2, 0.2].map((dx) => { const h = grupo(g, [dx, 0.82, 0]); pon(h, new THREE.CapsuleGeometry(0.042, 0.3, 4, 8), ropa, [0, -0.17, 0]); h.rotation.z = dx * 0.6; return h; });
    pon(g, G.bola, M.piel, [0, 1.04, 0], [0.24, 0.24, 0.24]);
    if (casco) pon(g, new THREE.SphereGeometry(0.14, 16, 10, 0, 7, 0, 1.6), casco, [0, 1.08, 0]);
    return { g, piernas, brazos };
  };
  const techo = (p, ancho, fondo, alto, y, mat = M.teja) => [1, -1].map((l) => {
    const largo = Math.hypot(fondo / 2, alto);
    const m = caja3(p, mat, [0, y + alto / 2, l * fondo / 4], [ancho, 0.08, largo + 0.12]);
    m.rotation.x = l * Math.atan2(alto, fondo / 2); return m;
  });
  const casita = (p, x, z, e = 1) => {
    const g = grupo(p, [x, 0, z]); g.scale.setScalar(e);
    caja3(g, M.piedra, [0, 0.08, 0], [1.5, 0.16, 1.1]);
    caja3(g, M.barro, [0, 0.55, 0], [1.4, 0.8, 1]);
    techo(g, 1.7, 1.35, 0.45, 0.95);
    caja3(g, M.madera, [-0.3, 0.45, 0.51], [0.26, 0.6, 0.04]);
    caja3(g, M.vidrio, [0.3, 0.62, 0.51], [0.4, 0.3, 0.03]);
    return g;
  };

  const marcos = (p, x, z, giro = 0) => {
    const q = window.crearArquitecto(THREE);
    q.g.position.set(x, 0, z); q.g.rotation.y = giro; p.add(q.g); return q;
  };

  /* ---------- tiempos ---------- */
  const tope = (k) => Math.min(1, Math.max(0, k));
  const suave = (k) => { k = tope(k); return k * k * k * (k * (k * 6 - 15) + 10); };
  const tramo = (t, a, b) => suave((t - a) / (b - a));
  /* aparece en el segundo a: baja y se asienta */
  const caer = (o, t, a, alto = 1.2) => {
    o.userData.y ??= o.position.y;
    const k = tramo(t, a, a + 0.7);
    o.visible = k > 0.001; o.position.y = o.userData.y + (1 - k) * alto;
  };
  const brotar = (o, t, a, d = 0.6) => {
    o.userData.s ??= o.scale.clone();
    const k = tramo(t, a, a + d);
    o.visible = k > 0.001; o.scale.copy(o.userData.s).multiplyScalar(Math.max(0.001, k));
  };

  /* ---------- las escenas: cada una devuelve cuadro(t) y su duración ---------- */
  const FASES = [
    /* 1 programación y verificación: relevamiento del terreno */
    (s) => {
      suelo(s);
      const P = [[-1.5, -1], [1.5, -1], [1.5, 1.1], [-1.5, 1.1]];
      const estacas = P.map(([x, z]) => { const g = grupo(s); palo(g, [x, 0, z], [x, 0.5, z], 0.09); pon(g, G.bola, M.rojo, [x, 0.53, z], [0.13, 0.13, 0.13]); return g; });
      const hilos = P.map(([x, z], i) => { const [a, b] = P[(i + 1) % 4]; const h = grupo(s, [x, 0.42, z]); const m = caja3(h, M.blanco, [0, 0, 0.5], [0.025, 0.025, 1]); h.rotation.y = Math.atan2(a - x, b - z); m.castShadow = false; return { h, l: Math.hypot(a - x, b - z) }; });
      const est = grupo(s, [0.2, 0, 1.9]);
      [0, 2.1, 4.2].forEach((a) => palo(est, [Math.cos(a) * 0.35, 0, Math.sin(a) * 0.35], [0, 0.85, 0], 0.05, M.madera));
      const cabeza = grupo(est, [0, 0.98, 0]); caja3(cabeza, M.amarillo, [0, 0, 0], [0.24, 0.24, 0.22]); palo(cabeza, [0, 0.02, 0], [0, 0.02, -0.36], 0.13, M.oscuro);
      const rel = marcos(s, -0.45, 1.95, 1.9); rel.brazos[1].rotation.x = -1.1;
      const jalon = persona(s, 1, 0.1, M.ropa, M.blanco);
      for (let i = 0; i < 8; i++) caja3(jalon.g, i % 2 ? M.blanco : M.rojo, [0.3, 0.1 + i * 0.2, 0.1], [0.05, 0.2, 0.05]);
      arbol(s, -2.3, -0.9, 1.1); arbol(s, 2.2, -1.5, 0.9); arbol(s, 2.45, 0.6, 0.6);
      return [9, (t) => {
        estacas.forEach((e, i) => caer(e, t, 0.3 + i * 0.5));
        hilos.forEach(({ h, l }, i) => { h.scale.z = Math.max(0.001, l * tramo(t, 2.4 + i * 0.6, 3 + i * 0.6)); });
        cabeza.rotation.y = Math.sin(t * 0.9) * 0.7;
        rel.cabeza.rotation.y = Math.sin(t * 0.9) * 0.35;
        const k = tramo(t, 4.5, 7.5); jalon.g.position.set(1.3 - k * 2.4, 0, -0.5);
        jalon.piernas.forEach((p, i) => { p.rotation.x = k > 0 && k < 1 ? Math.sin(t * 9 + i * Math.PI) * 0.5 : 0; });
      }];
    },
    /* 2 diseño esquemático: tablero, lápiz y maqueta */
    (s) => {
      suelo(s, M.barro);
      caja3(s, M.madera, [0, 0.8, 0], [4, 0.14, 2.6]);
      [[-1.85, -1.15], [1.85, -1.15], [-1.85, 1.15], [1.85, 1.15]].forEach(([x, z]) => palo(s, [x, 0, z], [x, 0.75, z], 0.12));
      caja3(s, M.blanco, [-0.8, 0.885, 0.1], [2, 0.02, 1.8]);
      const trazos = [[-1.6, 0.7, -0.1, 0.7], [-0.1, 0.7, -0.1, -0.4], [-0.1, -0.4, -1.6, -0.4], [-1.6, -0.4, -1.6, 0.7], [-0.9, 0.7, -0.9, -0.4], [-1.6, 0.15, -0.9, 0.15]].map(([x, z, a, b]) => {
        const h = grupo(s, [x, 0.905, z]); caja3(h, M.oscuro, [0, 0, 0.5], [0.028, 0.012, 1]); h.rotation.y = Math.atan2(a - x, b - z);
        return { h, l: Math.hypot(a - x, b - z), x, z, a, b };
      });
      const lapiz = grupo(s); const cuerpo = grupo(lapiz); cuerpo.rotation.z = -0.55;
      palo(cuerpo, [0, 0.14, 0], [0, 1.15, 0], 0.09, M.amarillo); pon(cuerpo, G.cono, M.tela, [0, 0.07, 0], [0.09, 0.14, 0.09]).rotation.x = Math.PI;
      const maqueta = grupo(s, [1.1, 0.87, 0]);
      caja3(maqueta, M.tela, [0, 0.03, 0], [1.3, 0.06, 1.4]);
      const bloques = [[-0.2, 0.28, 0, 0.7, 0.44, 0.9], [0.34, 0.22, 0.2, 0.38, 0.32, 0.5]].map(([x, y, z, w, h, d]) => caja3(maqueta, M.blanco, [x, y, z], [w, h, d]));
      const cubierta = grupo(maqueta, [-0.2, 0, 0]); techo(cubierta, 0.8, 1, 0.28, 0.5, M.tela);
      const verdes = [[0.45, -0.45], [-0.55, 0.55]].map(([x, z]) => pon(maqueta, G.hoja, M.verde2, [x, 0.22, z], [0.25, 0.3, 0.25]));
      const dib = marcos(s, -2.45, 0.35, 1.45);
      return [8.5, (t) => {
        dib.brazos[1].rotation.x = t < 4.4 ? -1.25 + Math.sin(t * 8) * 0.12 : -0.3;
        dib.cabeza.rotation.x = 0.28;
        let punta = [trazos[0].x, trazos[0].z], escribiendo = false;
        trazos.forEach((r, i) => {
          const a = 0.4 + i * 0.65, k = tramo(t, a, a + 0.6);
          r.h.visible = k > 0.001; r.h.scale.z = Math.max(0.001, r.l * k);
          if (t >= a) { punta = [r.x + (r.a - r.x) * k, r.z + (r.b - r.z) * k]; escribiendo = k < 1; }
        });
        const fuera = tramo(t, 4.4, 5.2);
        lapiz.position.set(punta[0] + fuera * 0.6, 0.91 + (escribiendo ? 0 : 0.08) + fuera * 0.25, punta[1] + fuera * 0.8);
        bloques.forEach((b, i) => caer(b, t, 4.6 + i * 0.5, 0.8));
        caer(cubierta, t, 5.8, 0.9); verdes.forEach((v, i) => brotar(v, t, 6.6 + i * 0.3));
      }];
    },
    /* 3 desarrollo: estructura, electricidad y agua */
    (s) => {
      suelo(s);
      caja3(s, M.piedra, [0, 0.12, 0], [3.4, 0.24, 2.4]);
      const fondo = caja3(s, M.barro, [0, 1.04, -1.05], [3.2, 1.6, 0.14]), lado = caja3(s, M.barro, [-1.55, 1.04, 0], [0.14, 1.6, 2.1]);
      const postes = [[-1.55, 1.05], [0, 1.05], [1.55, 1.05], [1.55, -1.05]].map(([x, z]) => { const g = grupo(s); palo(g, [x, 0.2, z], [x, 1.85, z], 0.14); return g; });
      const vigas = grupo(s);
      [[[-1.55, 1.9, 1.05], [1.55, 1.9, 1.05]], [[1.55, 1.9, 1.05], [1.55, 1.9, -1.05]], [[-1.55, 1.9, -1.05], [1.55, 1.9, -1.05]]].forEach(([a, b]) => palo(vigas, a, b, 0.14));
      [-1.55, 0, 1.55].forEach((x) => { palo(vigas, [x, 1.9, 1.2], [x, 2.6, 0], 0.09); palo(vigas, [x, 1.9, -1.2], [x, 2.6, 0], 0.09); });
      palo(vigas, [-1.7, 2.6, 0], [1.7, 2.6, 0], 0.12);
      const red = (puntos, color) => {
        const curva = new THREE.CurvePath();
        for (let i = 1; i < puntos.length; i++) curva.add(new THREE.LineCurve3(new THREE.Vector3(...puntos[i - 1]), new THREE.Vector3(...puntos[i])));
        const geo = new THREE.TubeGeometry(curva, 200, 0.03, 8);
        const tubo = pon(s, geo, mate(color));
        const luces = [0, 1, 2].map(() => pon(s, G.bola, brillo(color), [0, 0, 0], [0.13, 0.13, 0.13]));
        return (t, a) => {
          const k = tramo(t, a, a + 1.6);
          tubo.visible = k > 0; geo.setDrawRange(0, Math.floor(geo.index.count * k / 48) * 48);
          luces.forEach((l, i) => { const u = (t * 0.28 + i / 3) % 1; l.visible = u < k; l.position.copy(curva.getPointAt(u)); });
        };
      };
      const luz = red([[-1.46, 0.3, 0.6], [-1.46, 1.5, 0.6], [-1.46, 1.5, -0.96], [0.3, 1.5, -0.96], [0.3, 0.8, -0.96]], '#f2b53a');
      const agua = red([[1.2, 0.3, -0.96], [1.2, 1.2, -0.96], [-0.5, 1.2, -0.96], [-0.5, 0.55, -0.96], [-0.5, 0.55, -0.6]], '#56a8d0');
      const lampara = pon(s, G.bola, brillo('#ffe6a0'), [0.3, 0.75, -0.9], [0.22, 0.22, 0.22]);
      const bacha = caja3(s, M.blanco, [-0.5, 0.5, -0.65], [0.6, 0.14, 0.45]);
      arbol(s, 2.3, -0.9, 0.9);
      return [10, (t) => {
        caer(fondo, t, 0.2); caer(lado, t, 0.5);
        postes.forEach((p, i) => caer(p, t, 1 + i * 0.25));
        caer(vigas, t, 2.2); brotar(bacha, t, 3);
        luz(t, 3.4); agua(t, 4.6); brotar(lampara, t, 5.2);
      }];
    },
    /* 4 documentos de construcción: las láminas se ordenan */
    (s) => {
      suelo(s, M.barro);
      caja3(s, M.madera, [0, 0.5, 0], [4.2, 0.14, 2.9]);
      const plano = (titulo) => con(textura('#2f5b78', (g) => {
        g.strokeStyle = '#e8f3fa'; g.lineWidth = 2;
        g.strokeRect(12, 12, 232, 232); g.strokeRect(44, 56, 168, 120);
        g.beginPath(); g.moveTo(120, 56); g.lineTo(120, 176); g.moveTo(120, 112); g.lineTo(212, 112); g.moveTo(44, 130); g.lineTo(120, 130); g.stroke();
        g.lineWidth = 1; g.beginPath(); g.moveTo(44, 198); g.lineTo(212, 198); g.moveTo(44, 190); g.lineTo(44, 206); g.moveTo(212, 190); g.lineTo(212, 206); g.stroke();
        g.fillStyle = '#e8f3fa'; g.font = '700 16px sans-serif'; g.fillText(titulo, 44, 232);
      }), { bumpScale: 0 });
      const laminas = ['PLANTA', 'CORTE', 'VISTA', 'DETALLE'].map((n, i) => { const m = caja3(s, plano(n), [-0.6 + i * 0.1, 0.59 + i * 0.025, 0.1 - i * 0.05], [2.1, 0.015, 1.7]); m.userData.base = m.position.clone(); return m; });
      const rollos = [0, 1, 2].map((i) => palo(s, [1.15 + i * 0.27, 0.69, -1.1], [1.15 + i * 0.27, 0.69, 0.5], 0.22, i === 1 ? M.tela : M.blanco));
      const regla = caja3(s, M.amarillo, [-0.6, 0.7, 1.15], [2.2, 0.03, 0.16]);
      const taza = grupo(s, [-1.75, 0.57, -1]); pon(taza, G.cil, M.rojo, [0, 0.17, 0], [0.34, 0.34, 0.34]); pon(taza, G.cil, M.oscuro, [0, 0.345, 0], [0.28, 0.02, 0.28]);
      return [8, (t) => {
        laminas.forEach((m, i) => {
          const k = tramo(t, 0.3 + i * 1, 1.5 + i * 1), b = m.userData.base;
          m.visible = k > 0.001;
          m.position.set(b.x - (1 - k) * 2.2, b.y + Math.sin(k * Math.PI) * 0.9 + (1 - k) * 0.8, b.z);
          m.rotation.set((1 - k) * 0.7, (1 - k) * 1.4 + (i - 1.5) * 0.09, (1 - k) * 0.5);
        });
        rollos.forEach((r, i) => caer(r, t, 4.5 + i * 0.25));
        regla.position.z = 1.15 - tramo(t, 5.4, 6.4) * 0.45 + tramo(t, 6.6, 7.4) * 0.45;
      }];
    },
    /* 5 licitación y adjudicación: tres propuestas, una elegida */
    (s) => {
      suelo(s);
      const gente = [[-1.6, M.rojo], [0, M.azul], [1.6, M.ropa]].map(([x, ropa]) => {
        const q = persona(s, x, 0, ropa, M.amarillo);
        const tabla = grupo(q.g, [0, 0.68, 0.27]); caja3(tabla, M.blanco, [0, 0, 0], [0.42, 0.52, 0.03]);
        [0.12, 0, -0.12].forEach((y) => caja3(tabla, M.oscuro, [0, y, 0.02], [0.28, 0.025, 0.01]));
        q.brazos.forEach((b, i) => { b.rotation.x = -0.85; b.rotation.z = (i ? -1 : 1) * 0.15; });
        q.g.scale.setScalar(1.35); return q;
      });
      const anillo = pon(s, G.aro, mate('#86a83e', { emissive: '#3d5212' }), [0, 0.05, 0.9], [1.3, 1.3, 1.3]); anillo.rotation.x = -Math.PI / 2;
      const sello = grupo(s, [0, 2.15, 0.9]);
      pon(sello, G.cil, mate('#6f9331'), [0, 0, 0], [0.72, 0.1, 0.72]).rotation.x = Math.PI / 2;
      palo(sello, [-0.2, 0, 0.09], [-0.05, -0.15, 0.09], 0.09, M.blanco); palo(sello, [-0.05, -0.15, 0.09], [0.22, 0.16, 0.09], 0.09, M.blanco);
      casita(s, -1.6, -1.8, 0.8); arbol(s, 1.9, -1.5, 1);
      return [8, (t) => {
        gente.forEach((q, i) => {
          const llega = tramo(t, 0.2 + i * 0.4, 1.8 + i * 0.4);
          const pasa = i === 1 ? tramo(t, 4, 5) : 0;
          q.g.position.z = -1.6 * (1 - llega) + pasa * 0.9; q.g.visible = llega > 0.001;
          const camina = (llega > 0 && llega < 1) || (pasa > 0 && pasa < 1);
          q.piernas.forEach((p, k) => { p.rotation.x = camina ? Math.sin(t * 9 + k * Math.PI) * 0.45 : 0; });
        });
        brotar(anillo, t, 4.9); brotar(sello, t, 5.4);
        sello.rotation.y = (1 - tramo(t, 5.4, 6.4)) * Math.PI * 2;
      }];
    },
    /* 6 administración de obra: la grúa monta las vigas */
    (s) => {
      suelo(s, M.barro);
      const X = -0.5;
      caja3(s, M.piedra, [X, 0.1, 0], [2.2, 0.2, 1.7]);
      [[-1, -0.75], [1, -0.75], [-1, 0.75], [1, 0.75]].forEach(([x, z]) => palo(s, [X + x, 0.15, z], [X + x, 1.3, z], 0.12));
      [-0.75, 0.75].forEach((z) => palo(s, [X - 1, 1.3, z], [X + 1, 1.3, z], 0.12));
      const TX = 1.9, TZ = -0.7;
      for (let y = 0; y < 3.2; y += 0.4) { [-0.15, 0.15].forEach((d) => { palo(s, [TX + d, y, TZ - 0.15], [TX + d, y + 0.4, TZ - 0.15], 0.05, M.amarillo); palo(s, [TX + d, y, TZ + 0.15], [TX + d, y + 0.4, TZ + 0.15], 0.05, M.amarillo); }); palo(s, [TX - 0.15, y, TZ + 0.15], [TX + 0.15, y + 0.4, TZ + 0.15], 0.03, M.amarillo); }
      const pluma = grupo(s, [TX, 3.2, TZ]);
      palo(pluma, [-3, 0, 0], [0.9, 0, 0], 0.11, M.amarillo); palo(pluma, [-3, 0, 0], [0, 0.55, 0], 0.03, M.metal); palo(pluma, [0.9, 0, 0], [0, 0.55, 0], 0.03, M.metal);
      palo(pluma, [0, 0, 0], [0, 0.55, 0], 0.1, M.amarillo); caja3(pluma, M.piedra, [0.8, -0.2, 0], [0.45, 0.35, 0.35]);
      const cable = caja3(pluma, M.oscuro, [-2.4, -0.5, 0], [0.02, 1, 0.02]);
      const viga = grupo(pluma, [-2.4, -1, 0]); palo(viga, [0, 0, -0.95], [0, 0, 0.95], 0.14);
      const puestas = [-1, -0.33, 0.34, 1].map((x) => { const g = grupo(s); palo(g, [X + x, 1.4, -0.95], [X + x, 1.4, 0.95], 0.12); return g; });
      const jefe = marcos(s, 1.35, 1.75, -0.5);
      const uno = persona(s, -2.1, 0.9, M.azul, M.amarillo), dos = persona(s, 0.6, 1.6, M.rojo, M.blanco);
      uno.g.rotation.y = 1.3; dos.g.rotation.y = 3.4;
      return [12.5, (t) => {
        let colgando = false, giro = 0.9, largo = 0.6;
        puestas.forEach((v, i) => {
          const a = i * 2.8 + 0.3, x = [-1, -0.33, 0.34, 1][i];
          /* la pluma apunta a la viga de destino y baja */
          const dx = X + x - TX, dz = -TZ, ang = Math.atan2(dz, -dx), radio = Math.hypot(dx, dz);
          v.visible = t >= a + 2;
          if (t >= a && t < a + 2.8) {
            const g = tramo(t, a, a + 1.2), baja = tramo(t, a + 1, a + 2), sube = tramo(t, a + 2, a + 2.6);
            giro = 0.9 + (ang - 0.9) * g * (1 - sube); largo = 0.6 + (1.8 - 0.6) * baja * (1 - sube);
            colgando = t < a + 2;
            cable.position.x = viga.position.x = -radio;
          }
        });
        pluma.rotation.y = giro; cable.scale.y = largo; cable.position.y = -largo / 2; viga.position.y = -largo; viga.visible = colgando;
        uno.brazos.forEach((b, i) => { b.rotation.x = -2 + Math.sin(t * 2.4 + i) * 0.35; });
        dos.brazos[1].rotation.x = -1.2 + Math.sin(t * 5) * 0.5;
        jefe.brazos[0].rotation.z = -2.1 - Math.sin(t * 4) * 0.35; jefe.cabeza.rotation.x = -0.2;
      }];
    },
  ];

  const AREAS = [
    /* diseño: el conjunto se arma, de la casa al paisaje */
    (s) => {
      suelo(s);
      const casaA = casita(s, -0.7, -0.6, 1.15), casaB = casita(s, 1.4, -1.1, 0.75); casaB.rotation.y = -0.5;
      const camino = Array.from({ length: 11 }, (_, i) => pon(s, G.cil, M.piedra, [-0.9 + i * 0.23, 0.03, 0.45 + Math.sin(i * 0.5) * 0.35 + i * 0.06], [0.3, 0.06, 0.3]));
      const pergola = grupo(s, [-1.7, 0, 1]);
      [[-0.4, -0.3], [0.4, -0.3], [-0.4, 0.4], [0.4, 0.4]].forEach(([x, z]) => palo(pergola, [x, 0, z], [x, 0.8, z], 0.07));
      for (let z = -0.35; z <= 0.45; z += 0.16) palo(pergola, [-0.55, 0.83, z], [0.55, 0.83, z], 0.05);
      const huerta = Array.from({ length: 12 }, (_, i) => { const g = grupo(s, [0.8 + (i % 4) * 0.34, 0, 1.2 + Math.floor(i / 4) * 0.34]); caja3(g, M.tierra, [0, 0.04, 0], [0.28, 0.08, 0.28]); pon(g, G.hoja, i % 2 ? M.verde : M.verde2, [0, 0.15, 0], [0.2, 0.18, 0.2]); return g; });
      const arboles = [[-2.4, -0.4, 1], [0.4, -2.1, 1.15], [2.45, 0.1, 0.85], [-1.6, -1.8, 0.8]].map(([x, z, e]) => arbol(s, x, z, e));
      return [9, (t) => {
        caer(casaA, t, 0.3); caer(casaB, t, 1.1);
        camino.forEach((c, i) => brotar(c, t, 1.9 + i * 0.12));
        caer(pergola, t, 3.4);
        huerta.forEach((h, i) => brotar(h, t, 4.2 + i * 0.13));
        arboles.forEach((a, i) => brotar(a, t, 5.6 + i * 0.3, 1));
      }];
    },
    /* sostenibilidad: hacer adobe con lo que da el sitio */
    (s) => {
      suelo(s, M.barro);
      pon(s, G.aro, M.piedra, [-1.6, 0.08, 0.6], [1.7, 1.7, 3]).rotation.x = Math.PI / 2;
      const barro = pon(s, G.cil, mate('#6d4426', { roughness: 0.3 }), [-1.6, 0.05, 0.6], [1.6, 0.1, 1.6]);
      const q = marcos(s, -1.6, 0.6);
      q.brazos[0].rotation.z = -0.7; q.brazos[1].rotation.z = 0.7;
      const adobes = Array.from({ length: 16 }, (_, i) => caja3(s, M.barro, [0.1 + (i % 4) * 0.55, 0.09, -0.3 + Math.floor(i / 4) * 0.42], [0.45, 0.17, 0.3]));
      const molde = grupo(s, [0.4, 0, 1.6]);
      [[0, -0.19, 0.6, 0.05], [0, 0.19, 0.6, 0.05], [-0.29, 0, 0.05, 0.38], [0.29, 0, 0.05, 0.38]].forEach(([x, z, w, d]) => caja3(molde, M.madera, [x, 0.12, z], [w, 0.22, d]));
      const fardos = [[-1.2, -1.5, 0.22], [-0.4, -1.6, 0.22], [-0.8, -1.55, 0.66]].map(([x, z, y]) => caja3(s, M.paja, [x, y, z], [0.75, 0.42, 0.5]));
      const sol = pon(s, G.bola, brillo('#ffc65c'), [0, 2.4, -1.8], [0.55, 0.55, 0.55]);
      arbol(s, 2.3, -1.2, 0.95);
      return [10, (t) => {
        q.g.position.y = 0.02 + Math.abs(Math.sin(t * 3.4)) * 0.07;
        q.piernas.forEach((p, i) => { p.rotation.x = Math.max(0, Math.sin(t * 3.4 + i * Math.PI)) * -0.7; });
        q.g.rotation.y = t * 0.5; barro.scale.x = barro.scale.z = 1.6 + Math.sin(t * 6.8) * 0.02;
        fardos.forEach((f, i) => caer(f, t, 0.3 + i * 0.35));
        adobes.forEach((a, i) => { brotar(a, t, 1.6 + i * 0.35, 0.3); });
        const k = t / 10; sol.position.set(-2.6 + k * 5.2, 1.7 + Math.sin(k * Math.PI) * 1, -1.9);
        molde.position.x = 0.4 + Math.sin(t * 1.8) * 0.5; molde.position.y = Math.abs(Math.sin(t * 3.6)) * 0.12;
      }];
    },
    /* inclusión: la rampa es la entrada de todas las personas */
    (s) => {
      suelo(s);
      caja3(s, M.piedra, [1.5, 0.3, -0.5], [1.8, 0.6, 1.9]);
      caja3(s, M.barro, [1.6, 1.35, -1.25], [1.7, 1.5, 0.2]); caja3(s, M.madera, [1.45, 1.15, -1.13], [0.6, 1.1, 0.05]);
      const toldo = grupo(s, [1.6, 0, -0.8]); techo(toldo, 1.9, 1.2, 0.35, 2.15);
      const largo = Math.hypot(2.6, 0.6), pend = Math.atan2(0.6, 2.6);
      caja3(s, M.madera, [-0.7, 0.27, 0], [largo, 0.08, 0.9]).rotation.z = pend;
      [-0.46, 0.46].forEach((z) => { for (let i = 0; i <= 3; i++) { const x = -1.9 + i * 0.83, y = tope((x + 2) / 2.6) * 0.6; palo(s, [x, y, z], [x, y + 0.55, z], 0.05, M.metal); } palo(s, [-1.9, 0.57, z], [0.59, 1.14, z], 0.06, M.madera); });
      const silla = grupo(s);
      const ruedas = [-0.27, 0.27].map((z) => { const r = grupo(silla, [0, 0.27, z]); pon(r, G.aro, M.oscuro, [0, 0, 0], [0.54, 0.54, 0.7]); for (let a = 0; a < 3; a++) { const rayo = caja3(r, M.metal, [0, 0, 0], [0.48, 0.018, 0.018]); rayo.rotation.z = a * Math.PI / 3; } return r; });
      [-0.18, 0.18].forEach((z) => pon(silla, G.aro, M.oscuro, [0.34, 0.09, z], [0.16, 0.16, 0.8]));
      caja3(silla, M.rojo, [0.04, 0.42, 0], [0.42, 0.07, 0.42]); caja3(silla, M.rojo, [-0.18, 0.66, 0], [0.07, 0.46, 0.42]);
      pon(silla, new THREE.CapsuleGeometry(0.14, 0.26, 6, 14), M.azul, [-0.03, 0.72, 0]);
      pon(silla, G.bola, M.piel, [-0.02, 1.1, 0], [0.24, 0.24, 0.24]);
      [-0.1, 0.1].forEach((z) => { palo(silla, [0, 0.52, z], [0.32, 0.52, z], 0.11, M.oscuro); palo(silla, [0.32, 0.52, z], [0.38, 0.16, z], 0.1, M.oscuro); });
      const acompa = persona(s, -2, 0.95, M.ropa); acompa.g.rotation.y = Math.PI / 2;
      arbol(s, -1.6, -1.6, 1.1); arbol(s, 0, -2, 0.8);
      return [9, (t) => {
        const k = tramo(t, 0.6, 7), x = -2.45 + k * 3.75;
        const y = tope((x + 2) / 2.6) * 0.6;
        silla.position.set(x, y + (x > -2 && x < 0.6 ? 0.04 : 0), 0); silla.rotation.z = x > -1.9 && x < 0.5 ? pend : 0;
        ruedas.forEach((r) => { r.rotation.z = -x / 0.27; });
        acompa.g.position.x = -2.2 + k * 3;
        acompa.piernas.forEach((p, i) => { p.rotation.x = k > 0 && k < 1 ? Math.sin(t * 7 + i * Math.PI) * 0.45 : 0; });
      }];
    },
    /* docencia: taller en obra */
    (s) => {
      suelo(s);
      const muro = grupo(s, [0.2, 0, -1.3]);
      [-1.1, 0, 1.1].forEach((x) => palo(muro, [x, 0, 0], [x, 1.7, 0], 0.11)); palo(muro, [-1.2, 1.7, 0], [1.2, 1.7, 0], 0.11);
      const canas = Array.from({ length: 9 }, (_, i) => palo(muro, [-1.1, 0.2 + i * 0.17, 0.08], [1.1, 0.2 + i * 0.17, 0.08], 0.035, M.paja));
      const relleno = Array.from({ length: 8 }, (_, i) => caja3(muro, M.barro, [-0.82 + (i % 4) * 0.55, 0.4 + Math.floor(i / 4) * 0.6, 0.02], [0.53, 0.58, 0.1]));
      const profe = marcos(s, -1.7, -0.6, 0.55); profe.g.scale.setScalar(1.2);
      const alumnos = [[-1.3, 0.8], [-0.4, 1.2], [0.6, 1.2], [1.5, 0.8]].map(([x, z], i) => {
        pon(s, G.cil, M.madera, [x, 0.15, z], [0.42, 0.3, 0.42]);
        const q = persona(s, x, z, [M.azul, M.ropa, M.tela, M.azul][i]); q.g.position.y = -0.05; q.g.rotation.y = Math.PI + x * 0.3;
        q.piernas.forEach((p) => { p.rotation.x = -1.35; }); return q;
      });
      arbol(s, 2.3, -0.8, 1.1); arbol(s, -2.4, 0.2, 0.75);
      return [10, (t) => {
        canas.forEach((c, i) => caer(c, t, 0.3 + i * 0.22, 0.5));
        relleno.forEach((r, i) => brotar(r, t, 2.8 + i * 0.5));
        profe.brazos[1].rotation.x = -0.5; profe.brazos[1].rotation.z = 1.9 + Math.sin(t * 2.2) * 0.35;
        profe.cabeza.rotation.y = Math.sin(t * 0.9) * 0.45;
        alumnos.forEach((q, i) => { q.g.rotation.z = Math.sin(t * 1.6 + i * 1.7) * 0.05; });
        const mano = alumnos[2].brazos[0]; mano.rotation.z = -0.12 - tramo(t, 5, 5.6) * 2.7 + tramo(t, 7.6, 8.2) * 2.7;
      }];
    },
  ];

  /* sostenibilidad: casa en corte, una demostración por punto */
  const CORTE = (s) => {
    suelo(s, M.pasto, 3.5);
    const piedras = Array.from({ length: 9 }, (_, i) => caja3(s, M.piedra, [-1.6 + i * 0.4, 0.12, 0], [0.38, 0.24, 1.7]));
    const adobes = [];
    for (let f = 0; f < 8; f++) for (let c = 0; c < 9; c++) {
      const x = -1.6 + c * 0.4;
      if (f > 1 && f < 6 && (c === 1 || c === 2 || c === 6 || c === 7)) continue;
      const m = caja3(s, M.barro, [x, 0.34 + f * 0.2, -0.75], [0.38, 0.18, 0.22]); m.userData.orden = f * 0.22 + c * 0.03; adobes.push(m);
    }
    [-1.75, 1.75].forEach((x) => { [[0.55, 0.62], [1.7, 0.2]].forEach(([y, h]) => caja3(s, M.barro, [x, y, 0], [0.2, h, 1.7])); palo(s, [x, 0.2, 0.8], [x, 1.9, 0.8], 0.14); });
    const cubierta = grupo(s); techo(cubierta, 4.1, 2.3, 0.85, 1.95);
    cubierta.children[0].visible = false; /* se quita el agua del frente para ver adentro */
    [-1.75, 0, 1.75].forEach((x) => palo(s, [x, 1.95, 1.1], [x, 2.8, 0], 0.09));
    palo(s, [-2, 2.8, 0], [2, 2.8, 0], 0.12);
    const panel = grupo(s, [-0.6, 2.47, -0.64]); panel.rotation.x = -0.64;
    caja3(panel, M.panel, [0, 0.06, 0], [1.5, 0.05, 0.85]); for (let i = -2; i <= 2; i++) caja3(panel, M.metal, [i * 0.3, 0.09, 0], [0.015, 0.012, 0.85]);
    const sol = pon(s, G.bola, brillo('#ffcb62'), [-2.6, 3, -1], [0.6, 0.6, 0.6]);
    const lampara = pon(s, G.bola, brillo('#ffe9a8'), [0, 1.55, -0.3], [0.24, 0.24, 0.24]);
    palo(s, [0, 1.65, -0.3], [0, 2.4, -0.3], 0.02, M.oscuro);
    const foco = new THREE.PointLight(0xffd27a, 0, 4); foco.position.set(0, 1.4, 0); s.add(foco);
    const bolitas = (n, color, t) => Array.from({ length: n }, () => pon(s, G.bola, brillo(color), [0, 0, 0], t));
    const aire = bolitas(60, '#cdeee2', [0.14, 0.035, 0.035]), energia = bolitas(8, '#ffd45a', [0.1, 0.1, 0.1]), lluvia = bolitas(70, '#8fd0ee', [0.025, 0.17, 0.025]);
    const tanque = grupo(s, [2.55, 0, -0.4]);
    pon(tanque, G.cil, M.vidrio, [0, 0.6, 0], [0.9, 1.2, 0.9]).castShadow = false;
    const agua = pon(tanque, G.cil, mate('#3f8fb8', { roughness: 0.2 }), [0, 0.5, 0], [0.82, 1, 0.82]);
    palo(s, [2.05, 1.95, -0.4], [2.55, 1.95, -0.4], 0.07, M.metal); palo(s, [2.55, 1.95, -0.4], [2.55, 1.25, -0.4], 0.07, M.metal);
    const compost = grupo(s, [-2.6, 0, 0.6]);
    [0, 0.16, 0.32].forEach((y) => [-0.32, 0.32].forEach((z) => caja3(compost, M.madera, [0, 0.1 + y, z], [0.75, 0.09, 0.06])));
    pon(compost, G.bola, M.tierra, [0, 0.14, 0], [0.62, 0.5, 0.55]);
    const huerta = Array.from({ length: 10 }, (_, i) => pon(s, G.hoja, i % 2 ? M.verde : M.verde2, [-1.3 + i * 0.3, 0.14, 1.45], [0.24, 0.26, 0.24]));
    arbol(s, 2.3, -2, 1.1); arbol(s, -2.3, -1.7, 1);
    const sobre = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);
    return [6, (t, m) => {
      const u = tope(t / 6);
      /* 0: sol pasivo y ventilación cruzada */
      sol.position.set(...(m === 0 ? sobre([-3, 2.4, -1], [1.5, 3.7, -1], suave(u)) : [-2.4, 3.3, -1.2]));
      aire.forEach((a, i) => {
        const k = (t * 0.22 + i / 60) % 1; a.visible = m === 0;
        a.position.set(-3.2 + k * 6.4, 1.15 + (i % 5 - 2) * 0.13 + Math.sin(k * 6.3 + i) * 0.12 + Math.sin(k * Math.PI) * 0.15, -0.55 + (i % 7) * 0.17);
      });
      /* 1: materiales del lugar, se vuelven a levantar */
      piedras.forEach((p, i) => { m === 1 ? caer(p, t, 0.1 + i * 0.07, 0.9) : ((p.visible = true), p.userData.y !== undefined && (p.position.y = p.userData.y)); });
      adobes.forEach((a) => { m === 1 ? caer(a, t, 0.8 + a.userData.orden * 2, 1) : ((a.visible = true), a.userData.y !== undefined && (a.position.y = a.userData.y)); });
      /* 2: el panel junta sol y enciende la luz */
      const camino = [[sol.position.x, sol.position.y, sol.position.z], [-0.6, 2.55, -0.55], [0, 2.4, -0.3], [0, 1.6, -0.3]];
      energia.forEach((e, i) => {
        const k = ((t * 0.55 + i / 8) % 1) * 3, j = Math.min(2, Math.floor(k));
        e.visible = m === 2; e.position.set(...sobre(camino[j], camino[j + 1], k - j));
      });
      const encendida = m === 2 ? tramo(t, 1, 2) : 0;
      lampara.scale.setScalar(0.18 + encendida * 0.16); foco.intensity = encendida * 9;
      /* 3: lluvia, tanque, compost y huerta */
      lluvia.forEach((g, i) => {
        const k = (t * 0.9 + (i * 0.37) % 1) % 1; g.visible = m === 3;
        g.position.set(-2.4 + (i * 0.71) % 5.4, 4.2 - k * (Math.abs(-2.4 + (i * 0.71) % 5.4) < 2 ? 1.6 : 4), -1 + (i * 0.43) % 2);
      });
      const nivel = m === 3 ? 0.15 + tramo(t, 0.5, 5.5) * 0.85 : 0.45;
      agua.scale.y = nivel; agua.position.y = 0.05 + nivel / 2;
      huerta.forEach((h, i) => { h.userData.s ??= h.scale.clone(); h.scale.copy(h.userData.s).multiplyScalar(m === 3 ? 0.35 + tramo(t, 1 + i * 0.25, 2.5 + i * 0.25) : 1); });
    }];
  };

  /* ---------- montaje ---------- */
  const vistas = [];
  const crear = (contenedor, armar, { radio = 3.6, mira = 0.9, esCorte = false } = {}) => {
    const lienzo = document.createElement('canvas');
    lienzo.className = 'escena';
    lienzo.setAttribute('aria-hidden', 'true');
    contenedor.append(lienzo);
    const scene = new THREE.Scene(), mundo = new THREE.Group(), camera = new THREE.PerspectiveCamera(28, 1.3, 0.1, 100);
    scene.add(mundo, new THREE.HemisphereLight(0xd4e4f4, 0x6a482c, 1.5));
    const luz = new THREE.DirectionalLight(0xffdfb4, 2.8);
    luz.position.set(4, 7, 5); luz.castShadow = true; luz.shadow.mapSize.set(1024, 1024); luz.shadow.normalBias = 0.03;
    Object.assign(luz.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5 });
    scene.add(luz);
    const [dura, cuadro] = armar(mundo);
    const v = { lienzo, ctx: lienzo.getContext('2d'), scene, mundo, camera, dura, cuadro, radio, mira, esCorte, inicio: null, visible: false, giro: 0, arrastre: null };
    new IntersectionObserver(([e]) => { v.visible = e.isIntersecting; if (!v.visible) v.inicio = null; }).observe(lienzo);
    lienzo.addEventListener('pointerdown', (e) => { v.arrastre = e.clientX; lienzo.setPointerCapture(e.pointerId); });
    lienzo.addEventListener('pointermove', (e) => { if (v.arrastre !== null) { v.giro += (e.clientX - v.arrastre) * 0.01; v.arrastre = e.clientX; } });
    ['pointerup', 'pointercancel'].forEach((n) => lienzo.addEventListener(n, () => { v.arrastre = null; }));
    vistas.push(v);
  };
  fases.forEach((p, i) => { p.classList.add('con-dibujo'); envolver(p); crear(p, FASES[i]); });
  areas.forEach((p, i) => { p.classList.add('con-dibujo'); envolver(p); crear(p, AREAS[i]); });
  if (caja && items.length === 4) {
    const marco = document.createElement('div');
    marco.className = 'corte glass';
    caja.append(marco);
    crear(marco, CORTE, { radio: 4, mira: 1.3, esCorte: true });
  }
  function envolver(panel) {
    const texto = document.createElement('div');
    texto.className = 'panel-texto'; texto.append(...panel.childNodes); panel.append(texto);
  }

  let ultimo = 0;
  renderer.setAnimationLoop((ms) => {
    if (ms - ultimo < 30) return;
    ultimo = ms;
    vistas.forEach((v) => {
      if (!v.visible || !v.lienzo.clientWidth) { v.inicio = null; return; }
      const escala = Math.min(devicePixelRatio, 2, AN / v.lienzo.clientWidth, AL / v.lienzo.clientHeight);
      const w = Math.round(v.lienzo.clientWidth * escala), h = Math.round(v.lienzo.clientHeight * escala);
      if (v.lienzo.width !== w || v.lienzo.height !== h) { v.lienzo.width = w; v.lienzo.height = h; }
      v.inicio ??= ms;
      let t = quieto ? v.dura - 0.01 : ((ms - v.inicio) / 1000) % (v.dura + (v.esCorte ? 0 : 2.5));
      if (v.esCorte) { desdeModo ??= ms; t = quieto ? v.dura - 0.01 : (ms - desdeModo) / 1000; }
      v.cuadro(Math.min(t, v.esCorte ? 1e4 : v.dura + 2.5), modo);
      /* avisa cuánto lleva la maqueta, para pasar a la siguiente al terminar */
      if (!v.esCorte && !quieto && v.arrastre === null) v.lienzo.dispatchEvent(new CustomEvent('avance', { bubbles: true, detail: t / (v.dura + 1.2) }));
      v.mundo.rotation.y = v.giro + (v.esCorte ? Math.sin(ms / 5000) * 0.14 : -0.45 + Math.sin(ms / 4500) * 0.22);
      v.camera.aspect = w / h;
      const d = v.radio / Math.tan(14 * Math.PI / 180) / Math.min(1.25, w / h) * 1.04;
      v.camera.position.set(0, v.mira + d * 0.42, d * 0.9);
      v.camera.lookAt(0, v.mira - 0.15, 0);
      v.camera.updateProjectionMatrix();
      renderer.setViewport(0, 0, w, h); renderer.setScissor(0, 0, w, h);
      renderer.render(v.scene, v.camera);
      v.ctx.clearRect(0, 0, w, h);
      v.ctx.drawImage(renderer.domElement, 0, AL - h, w, h, 0, 0, w, h);
    });
  });
})();
