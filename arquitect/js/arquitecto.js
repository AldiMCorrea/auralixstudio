/* Marcos, el arquitecto de las maquetas: rasgos tomados de su foto en obra (obra-6). */
window.crearArquitecto = (THREE) => {
  const RASGOS = { piel: '#bd8663', pelo: '#2e1f16', remera: '#1f6391', short: '#667789', gorro: '#dcd8cf', banda: '#8f99a3', guante: '#e8e2d2', bota: '#4a2f20', media: '#22201f' };
  const liso = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.65 });
  const R = Object.fromEntries(Object.entries(RASGOS).map(([k, v]) => [k, liso(v)]));
  const lente = new THREE.MeshStandardMaterial({ color: '#10151a', roughness: 0.12, metalness: 0.7 });
  const negro = liso('#241a14'), blanco = liso('#ffffff');
  const parte = (padre, geo, material, pos = [0, 0, 0], esc = [1, 1, 1]) => {
    const m = new THREE.Mesh(geo, material); m.position.set(...pos); m.scale.set(...esc); m.castShadow = true; padre.add(m); return m;
  };
  const nodo = (padre, pos) => { const g = new THREE.Group(); g.position.set(...pos); padre.add(g); return g; };
  const capsula = (r, l) => new THREE.CapsuleGeometry(r, l, 8, 18), esfera = new THREE.SphereGeometry(1, 32, 24);
  const gajo = (desde, cuanto) => new THREE.SphereGeometry(1, 32, 16, 0, Math.PI * 2, desde, cuanto);

  const g = new THREE.Group(), cuerpo = nodo(g, [0, 0, 0]);
  cuerpo.scale.setScalar(0.72);
  const piernas = [-0.13, 0.13].map((x) => {
    const cadera = nodo(cuerpo, [x, 0.8, 0]);
    parte(cadera, capsula(0.12, 0.2), R.short, [0, -0.17, 0]);
    parte(cadera, capsula(0.08, 0.24), R.piel, [0, -0.46, 0]);
    parte(cadera, capsula(0.088, 0.04), R.media, [0, -0.62, 0]);
    parte(cadera, esfera, R.bota, [0, -0.71, 0.06], [0.125, 0.1, 0.2]);
    return cadera;
  });
  const torso = nodo(cuerpo, [0, 0.8, 0]);
  parte(torso, capsula(0.25, 0.34), R.remera, [0, 0.28, 0], [1, 1, 0.78]);
  parte(torso, new THREE.CylinderGeometry(0.248, 0.255, 0.14, 24), R.short, [0, 0.06, 0], [1, 1, 0.8]);
  parte(torso, esfera, R.short, [0, 0, 0], [0.262, 0.18, 0.212]); /* cadera */
  parte(torso, new THREE.TorusGeometry(0.11, 0.008, 8, 32), negro, [0, 0.6, 0.11]).rotation.x = 1.15; /* cordón al cuello */
  const cabeza = nodo(torso, [0, 0.9, 0]);
  parte(cabeza, esfera, R.piel, [0, 0, 0], [0.27, 0.29, 0.26]);
  parte(cabeza, gajo(0, Math.PI * 0.62), R.pelo, [0, 0.03, -0.035], [0.285, 0.29, 0.27]);
  parte(cabeza, gajo(Math.PI * 0.62, Math.PI * 0.38), R.pelo, [0, -0.005, 0.012], [0.275, 0.295, 0.268]);
  const ojos = [-0.095, 0.095].map((x) => {
    const o = nodo(cabeza, [x, 0.02, 0.243]);
    const fondo = parte(o, esfera, blanco, [0, 0, 0], [0.045, 0.05, 0.02]);
    parte(o, esfera, negro, [0, 0, 0.018], [0.022, 0.028, 0.01]);
    fondo.onBeforeRender = () => { o.scale.y = performance.now() % 3700 < 130 ? 0.12 : 1; };
    parte(cabeza, capsula(0.012, 0.07), R.pelo, [x, 0.105, 0.262]).rotation.z = Math.PI / 2 + x * 0.8;
    parte(cabeza, esfera, lente, [x, 0.025, 0.268], [0.085, 0.055, 0.022]); /* anteojos de sol */
    parte(cabeza, capsula(0.008, 0.22), negro, [x * 2.55, 0.04, 0.13]).rotation.x = Math.PI / 2;
    return o;
  });
  parte(cabeza, capsula(0.01, 0.06), negro, [0, 0.035, 0.29]).rotation.z = Math.PI / 2; /* puente */
  parte(cabeza, esfera, R.piel, [0, -0.045, 0.262], [0.035, 0.045, 0.035]);
  parte(cabeza, new THREE.TorusGeometry(0.07, 0.011, 8, 24, Math.PI * 0.8), negro, [0, -0.085, 0.262]).rotation.z = Math.PI * 1.1;
  /* gorro piluso con su banda */
  parte(cabeza, new THREE.CylinderGeometry(0.23, 0.3, 0.22, 32), R.gorro, [0, 0.265, -0.01]);
  parte(cabeza, new THREE.CylinderGeometry(0.29, 0.305, 0.06, 32), R.banda, [0, 0.19, -0.01]);
  parte(cabeza, new THREE.CylinderGeometry(0.3, 0.42, 0.09, 32, 1, true), liso(RASGOS.gorro), [0, 0.13, -0.01]).material.side = THREE.DoubleSide;
  const brazos = [-1, 1].map((lado) => {
    const hombro = nodo(torso, [lado * 0.3, 0.5, 0]);
    parte(hombro, capsula(0.085, 0.13), R.remera, [0, -0.11, 0]);
    parte(hombro, capsula(0.066, 0.1), R.piel, [0, -0.25, 0]);
    const codo = nodo(hombro, [0, -0.32, 0]);
    parte(codo, capsula(0.062, 0.2), R.piel, [0, -0.13, 0]);
    parte(codo, esfera, lado < 0 ? R.guante : R.piel, [0, -0.3, 0], [0.085, 0.095, 0.07]);
    hombro.rotation.z = lado * 0.14;
    return hombro;
  });
  return { g, piernas, brazos, cabeza, ojos };
};
