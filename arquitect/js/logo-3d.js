/* Logo de wasi en 3D, dibujado con las coordenadas del original (800×800).
   wasiLogo3D(canvas) lo arma; en el sitio se usa como intro, una vez por visita. */
window.wasiLogo3D = async (canvas, { icono = false, marca = false } = {}) => {
  const THREE = await import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 10, 8000);
  const logo = new THREE.Group();
  scene.add(logo, new THREE.HemisphereLight(0xffffff, 0x8a6a50, 2.1));
  const luz = new THREE.DirectionalLight(0xfff0da, 1.6);
  luz.position.set(-300, 400, 600);
  scene.add(luz);

  const mat = (color) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.45, clearcoat: 0.6, clearcoatRoughness: 0.3 });
  const verde = mat(0x486739), tierra = mat(0x8f6752), blanco = mat(0xfffdf8);
  const X = (x) => x - 400, Y = (y) => 400 - y;
  const V = (x, y, z = 0) => new THREE.Vector3(X(x), Y(y), z);
  const bola = new THREE.SphereGeometry(1, 24, 16);
  const piezas = [];
  const anima = (inicio, dura, fn) => piezas.push({ inicio, dura, fn });
  const salida = (k) => 1 - Math.pow(1 - k, 4);
  const rebote = (k) => 1 + 2.7 * Math.pow(k - 1, 3) + 1.7 * Math.pow(k - 1, 2);

  /* trazo redondeado que se dibuja solo */
  function trazo(puntos, radio, material, inicio, dura, z = 0, cerrado = false) {
    const curva = new THREE.CatmullRomCurve3(puntos.map(([x, y]) => V(x, y, z)), cerrado, 'centripetal');
    const geo = new THREE.TubeGeometry(curva, 120, radio, 20, cerrado);
    const tubo = new THREE.Mesh(geo, material);
    const punta = [0, 1].map(() => { const m = new THREE.Mesh(bola, material); m.scale.setScalar(radio); logo.add(m); return m; });
    logo.add(tubo);
    punta[0].position.copy(curva.getPointAt(0));
    const total = geo.index.count, paso = 20 * 6;
    anima(inicio, dura, (k) => {
      tubo.visible = punta[0].visible = punta[1].visible = k > 0;
      geo.setDrawRange(0, Math.floor(total * k / paso) * paso);
      punta[1].position.copy(curva.getPointAt(k));
    });
  }
  function forma(dibujar, hondo, material, z) {
    const s = new THREE.Shape();
    dibujar({
      ir: (x, y) => s.moveTo(X(x), Y(y)),
      linea: (x, y) => s.lineTo(X(x), Y(y)),
      curva: (a, b, c, d, x, y) => s.bezierCurveTo(X(a), Y(b), X(c), Y(d), X(x), Y(y)),
      arco: (cx, cy, r, a0, a1) => s.absarc(X(cx), Y(cy), r, a0, a1, true),
    });
    const geo = new THREE.ExtrudeGeometry(s, { depth: hondo, bevelEnabled: true, bevelSize: 2.5, bevelThickness: 5, curveSegments: 48 });
    const m = new THREE.Mesh(geo, material);
    m.position.z = z;
    logo.add(m);
    return m;
  }

  if (marca) { /* fondo crema, como el original, para que se lea sobre oscuro */
    const disco = new THREE.Mesh(new THREE.CircleGeometry(192, 64), mat(0xf7f1e6));
    disco.position.set(X(400), Y(273), -20); logo.add(disco);
  }
  /* anillo */
  const anillo = [];
  for (let i = 0; i < 24; i++) { const a = Math.PI / 2 + i / 24 * Math.PI * 2; anillo.push([400 + 195 * Math.cos(a), 273 - 195 * Math.sin(a)]); }
  trazo(anillo, 13.5, verde, 0, 1.3, 14, true);

  /* casa */
  const casa = forma((p) => {
    p.ir(236, 352); p.linea(236, 252);
    p.curva(238, 228, 262, 212, 292, 188);
    p.curva(330, 160, 372, 133, 399, 133);
    p.curva(422, 133, 462, 164, 502, 196);
    p.curva(540, 226, 556, 244, 558, 290);
    p.linea(558, 363);
    p.arco(400, 273, 183, -Math.atan2(90, 158), -Math.PI + Math.atan2(79, 164));
  }, 26, tierra, -12);
  anima(0.55, 0.9, (k) => { const e = salida(k); casa.visible = k > 0; casa.scale.set(1, 1, Math.max(0.01, e)); casa.position.y = (1 - e) * -130; casa.scale.y = Math.max(0.01, rebote(k)); });

  /* hoja: entra girando */
  const hoja = new THREE.Group();
  const lamina = forma((p) => {
    p.ir(418, 243);
    p.curva(424, 318, 396, 372, 334, 398);
    p.curva(322, 403, 308, 408, 296, 414);
    p.curva(276, 345, 310, 262, 418, 243);
  }, 12, blanco, 18);
  logo.remove(lamina); hoja.add(lamina); logo.add(hoja);
  anima(1.2, 1, (k) => {
    const e = salida(k);
    hoja.visible = k > 0;
    hoja.position.set((1 - e) * -260, (1 - e) * 210, (1 - e) * 340);
    hoja.rotation.set(0, (1 - e) * Math.PI * 2, (1 - e) * 1.4);
  });
  trazo([[294, 405], [318, 355], [350, 317], [380, 292]], 8.5, tierra, 2, 0.5, 36);

  if (!icono) {
  /* wasi */
  trazo([[168, 537], [183, 580], [198, 620], [211, 586], [225, 552], [239, 586], [253, 620], [268, 580], [283, 537]], 20, verde, 1.7, 0.7);
  trazo([[334, 549], [371, 533], [402, 545], [411, 575], [412, 620]], 20, verde, 2.25, 0.4);
  trazo([[408, 581], [372, 576], [338, 588], [332, 606], [350, 624], [384, 622], [408, 601]], 18, verde, 2.5, 0.4);
  trazo([[541, 541], [508, 532], [480, 542], [479, 561], [500, 574], [532, 582], [548, 597], [541, 616], [511, 625], [475, 615]], 19, verde, 2.8, 0.6);
  trazo([[625, 544], [625, 582], [625, 620]], 21, verde, 3.25, 0.3);
  const punto = new THREE.Mesh(bola, verde);
  logo.add(punto);
  anima(3.5, 0.6, (k) => { punto.visible = k > 0; punto.position.copy(V(625, 499 - (1 - rebote(k)) * 190)); punto.scale.setScalar(23); });

  /* BIOARQUITECTURA: cada letra gira hasta su lugar */
  const texto = 'BIOARQUITECTURA', fuente = '700 80px Manrope, "Arial Rounded MT Bold", Arial, sans-serif';
  await document.fonts?.load(fuente).catch(() => {});
  const medida = document.createElement('canvas').getContext('2d');
  medida.font = fuente;
  const anchos = [...texto].map((l) => medida.measureText(l).width);
  const escala = 0.56, aire = (484 - anchos.reduce((a, b) => a + b, 0) * escala) / (texto.length - 1);
  let x = 158;
  [...texto].forEach((letra, i) => {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const g = c.getContext('2d');
    g.font = fuente; g.fillStyle = '#744b36'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(letra, 64, 68);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(128 * escala, 128 * escala), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
    const ancho = anchos[i] * escala;
    m.position.copy(V(x + ancho / 2, 694));
    x += ancho + aire;
    logo.add(m);
    anima(3 + i * 0.055, 0.6, (k) => { const e = salida(k); m.visible = k > 0; m.rotation.x = (1 - e) * -Math.PI * 0.9; m.position.y = Y(694) - (1 - e) * 60; m.material.opacity = e; });
  });

  }
  /* encuadre: solo el isotipo se centra en el anillo */
  const centro = new THREE.Group();
  [...logo.children].forEach((o) => centro.add(o));
  logo.add(centro);
  centro.position.y = icono ? -Y(273) : 0;

  const medir = () => {
    const { width: w, height: h } = canvas.getBoundingClientRect();
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.position.set(0, 0, (icono ? 850 : 1500) / Math.min(1, camera.aspect));
    camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(medir);
  ro.observe(canvas);
  medir();

  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let inicio = null, px = 0, py = 0;
  const mirar = (e) => { px = e.clientX / innerWidth - 0.5; py = e.clientY / innerHeight - 0.5; };
  addEventListener('pointermove', mirar, { passive: true });
  let visible = true;
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (!visible && marca) inicio = null; });
  io.observe(canvas);
  renderer.setAnimationLoop((ms) => {
    if (!visible) return;
    inicio ??= ms;
    const t = quieto ? 99 : (ms - inicio) / 1000;
    piezas.forEach((p) => p.fn(Math.min(1, Math.max(0, (t - p.inicio) / p.dura))));
    const llegada = salida(Math.min(1, t / 2.6));
    logo.rotation.y = (1 - llegada) * -1.1 + (quieto ? 0 : Math.sin(t * 0.8) * 0.16 * llegada + px * 0.5) + (marca ? Math.sin(t * 0.7) * 0.3 * llegada : 0);
    logo.rotation.x = (1 - llegada) * 0.35 + py * 0.25;
    renderer.render(scene, camera);
  });
  return {
    repetir() { inicio = null; },
    parar() { renderer.setAnimationLoop(null); ro.disconnect(); io.disconnect(); removeEventListener('pointermove', mirar); renderer.dispose(); },
  };
};

/* marca viva en encabezado y pie; si el 3D falla queda el logo plano */
(() => {
  document.querySelectorAll('[data-logo3d]').forEach((hueco) => {
    const c = document.createElement('canvas');
    c.setAttribute('aria-hidden', 'true');
    hueco.append(c);
    window.wasiLogo3D(c, { icono: hueco.dataset.logo3d === 'icono', marca: true })
      .then((logo) => { hueco.classList.add('vivo'); hueco.addEventListener('pointerenter', () => logo.repetir()); })
      .catch(() => c.remove());
  });
})();

/* intro del sitio */
(() => {
  if (!document.getElementById('home') || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  try { if (sessionStorage.getItem('wasi-intro')) return; sessionStorage.setItem('wasi-intro', '1'); } catch (_) {}
  const intro = document.createElement('div');
  intro.className = 'intro';
  intro.innerHTML = '<canvas role="img" aria-label="wasi BIOARQUITECTURA"></canvas><button type="button">Saltar</button>';
  document.body.append(intro);
  let logo, cerrado = false;
  const cerrar = () => {
    if (cerrado) return;
    cerrado = true;
    intro.classList.add('fuera');
    setTimeout(() => { logo?.parar(); intro.remove(); }, 700);
  };
  intro.addEventListener('click', cerrar);
  addEventListener('keydown', (e) => { if (e.key === 'Escape') cerrar(); });
  const limite = setTimeout(cerrar, 4000); /* si el 3D no carga, no traba el sitio */
  window.wasiLogo3D(intro.querySelector('canvas')).then((l) => {
    logo = l; clearTimeout(limite);
    if (cerrado) l.parar(); else setTimeout(cerrar, 5200);
  }).catch(cerrar);
})();
