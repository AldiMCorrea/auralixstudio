/* Fondo de la portada: cielo y sierras de Córdoba, dibujados en SVG. */
(() => {
  const hero = document.getElementById('home');
  if (!hero) return;
  let s = 5;
  const azar = () => (s = (s * 16807) % 2147483647) / 2147483647;
  /* lomadas redondeadas, como las Sierras Chicas */
  const loma = (base, alto, paso) => {
    const p = [];
    for (let x = -paso; x <= 1440 + paso; x += paso) p.push([x, base - alto * (0.25 + 0.75 * azar())]);
    let d = `M${p[0][0]} 700L${p[0][0]} ${p[0][1]}`;
    for (let i = 1; i < p.length - 1; i++) d += `Q${p[i][0]} ${p[i][1]} ${(p[i][0] + p[i + 1][0]) / 2} ${(p[i][1] + p[i + 1][1]) / 2}`;
    return `${d}L1600 700z`;
  };
  const monte = Array.from({ length: 150 }, () => {
    const x = azar() * 1440, r = 5 + azar() * 13;
    return `<ellipse cx="${x.toFixed(0)}" cy="${(560 + azar() * 70).toFixed(0)}" rx="${r.toFixed(0)}" ry="${(r * 0.7).toFixed(0)}"/>`;
  }).join('');
  const nube = (x, y, e, n) => `<g class="nube" style="--n:${n}"><g transform="translate(${x} ${y}) scale(${e})"><ellipse cx="0" cy="0" rx="70" ry="24"/><ellipse cx="-28" cy="-16" rx="34" ry="24"/><ellipse cx="22" cy="-22" rx="40" ry="30"/></g></g>`;
  hero.insertAdjacentHTML('afterbegin', `<div class="paisaje" aria-hidden="true">
    <svg viewBox="0 0 1440 700" preserveAspectRatio="xMidYMax slice">
      <defs><radialGradient id="halo"><stop offset="0" stop-color="#ffe9a8" stop-opacity=".9"/><stop offset=".25" stop-color="#ffc862" stop-opacity=".55"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient></defs>
      <g class="astro"><circle cx="1080" cy="170" r="170" fill="url(#halo)"/><circle class="disco" cx="1080" cy="170" r="42"/></g>
      <g class="nubes">${nube(200, 130, 1.1, 0)}${nube(640, 90, 0.8, 1)}${nube(1020, 150, 1.3, 2)}${nube(1330, 100, 0.9, 3)}</g>
      <path class="sierra s1" d="${loma(400, 190, 190)}"/>
      <path class="sierra s2" d="${loma(470, 140, 150)}"/>
      <path class="sierra s3" d="${loma(550, 100, 130)}"/>
      <g class="monte">${monte}</g>
    </svg>
  </div>`);
})();
