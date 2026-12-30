/* Animaciones de entrada y movimiento. Sin JS (o con movimiento reducido) todo queda visible y quieto. */
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  const salida = 'cubic-bezier(.16,1,.3,1)';
  const $$ = (s) => [...document.querySelectorAll(s)];

  /* titular: palabra por palabra */
  const h1 = document.querySelector('.display');
  if (h1) {
    let n = 0;
    const partir = (nodo) => [...nodo.childNodes].forEach((c) => {
      if (c.nodeType === 1) return partir(c);
      const f = document.createDocumentFragment();
      c.textContent.split(/(\s+)/).forEach((p) => {
        if (!p.trim()) return f.append(p);
        const s = document.createElement('span');
        s.className = 'palabra'; s.textContent = p; f.append(s);
        s.animate([{ opacity: 0, transform: 'translateY(.6em) rotate(4deg)', filter: 'blur(8px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }],
          { duration: 800, delay: (document.querySelector('.intro') ? 5300 : 150) + n++ * 90, easing: salida, fill: 'backwards' });
      });
      c.replaceWith(f);
    });
    partir(h1);
  }

  /* entradas al hacer scroll, cada tipo con su gesto */
  const gestos = [
    ['.section-head > *, .about-text > *', [{ opacity: 0, transform: 'translateY(34px)', filter: 'blur(6px)' }, {}]],
    ['.about-card, .sustain-visual', [{ clipPath: 'inset(18% 18% 18% 18% round 40px)', transform: 'scale(1.08)' }, { clipPath: 'inset(0 0 0 0 round 32px)' }]],
    ['.tabbar, .faq', [{ opacity: 0, transform: 'translateX(-40px)' }, {}]],
    ['.sustain-text, .sustain-list li', [{ opacity: 0, transform: 'translateY(40px) scale(.96)' }, {}]],
    ['.project, .contact-link', [{ opacity: 0, transform: 'perspective(900px) rotateX(-35deg) translateY(50px)' }, {}]],
    ['.carousel, .footer-grid > *', [{ opacity: 0, transform: 'translateY(50px)' }, {}]],
  ];
  const io = new IntersectionObserver((entradas) => {
    let n = 0;
    entradas.filter((e) => e.isIntersecting).forEach((e) => {
      io.unobserve(e.target);
      const a = e.target.anim;
      a.effect.updateTiming({ delay: n++ * 90 });
      a.play();
      if (e.target.classList.contains('contact-link')) e.target.classList.add('dibuja');
    });
  }, { rootMargin: '0px 0px -8% 0px' });
  gestos.forEach(([sel, cuadros]) => $$(sel).forEach((el) => {
    if (el.anim) return; /* un elemento, una sola entrada */
    el.anim = el.animate(cuadros, { duration: 900, easing: salida, fill: 'backwards' });
    el.anim.pause();
    io.observe(el);
  }));

  /* barra de avance y parallax de las fotos */
  const barra = document.createElement('div');
  barra.className = 'progreso';
  barra.setAttribute('aria-hidden', 'true');
  document.body.append(barra);
  const fotos = $$('.about-card img, .sustain-visual img');
  const mover = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    barra.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    fotos.forEach((f) => {
      const r = f.parentElement.getBoundingClientRect();
      const d = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
      f.style.objectPosition = `50% ${Math.max(0, Math.min(100, 50 + d * 60))}%`;
    });
  };
  addEventListener('scroll', mover, { passive: true });
  mover();

  /* las tarjetas se inclinan hacia el puntero */
  if (matchMedia('(hover: hover)').matches) {
    $$('.project button, .contact-link, .panel, .about-card').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        const g = el.matches('.panel') ? 3 : 9;
        el.style.transform = `perspective(900px) rotateX(${-y * g}deg) rotateY(${x * g}deg) translateY(-4px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }
})();
