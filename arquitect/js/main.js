/* =========================================================
   BOSETTI — Main interactions
   - Theme toggle (dark/light) with persistence
   - Mobile menu
   - Smooth scroll close on nav-link click
   - Reveal on scroll
   ========================================================= */

(() => {
  const root = document.documentElement;
  const STORAGE_KEY = 'bosetti-theme';

  /* ----- THEME ----- */
  const themeToggle = document.getElementById('themeToggle');

  const applyTheme = (theme) => {
    root.setAttribute('data-theme', theme);
  };

  const initTheme = () => {
    let stored = null;
    try { stored = localStorage.getItem(STORAGE_KEY); } catch (_) {}
    if (stored === 'light' || stored === 'dark') {
      applyTheme(stored);
      return;
    }
    const prefersLight = window.matchMedia('(prefers-color-scheme: light)').matches;
    applyTheme(prefersLight ? 'light' : 'dark');
  };

  initTheme();

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      try { localStorage.setItem(STORAGE_KEY, next); } catch (_) {}
    });
  }

  /* ----- MOBILE MENU ----- */
  const menuToggle = document.getElementById('menuToggle');
  const navLinks = document.getElementById('navLinks');

  if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', () => {
      const open = navLinks.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });

    // Close menu when clicking a link
    navLinks.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', () => {
        navLinks.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', 'false');
      });
    });

    // Close on outside click
    document.addEventListener('click', (e) => {
      if (!navLinks.contains(e.target) && !menuToggle.contains(e.target)) {
        navLinks.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && navLinks?.classList.contains('open')) {
      navLinks.classList.remove('open');
      menuToggle.setAttribute('aria-expanded', 'false');
      menuToggle.focus();
    }
  });

  /* ----- SOBRE MÍ: el texto se ilumina al leer y la foto acompaña ----- */
  const historia = document.querySelector('.historia');
  if (historia) {
    const foto = document.querySelector('.about-card img');
    const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
    historia.querySelectorAll('p').forEach((p) => {
      p.innerHTML = p.textContent.trim().split(/\s+/).map((w) => `<span>${w}</span>`).join(' ');
    });
    const leer = (panel) => {
      if (quieto) return;
      panel.querySelectorAll('span').forEach((s, i) => s.animate([{ opacity: 0.18 }, { opacity: 1 }], { duration: 450, delay: i * 55, fill: 'backwards' }));
    };
    historia.addEventListener('pestana', ({ detail }) => {
      if (foto.getAttribute('src') !== detail.dataset.foto) {
        foto.src = detail.dataset.foto;
        if (!quieto) foto.animate([{ clipPath: 'inset(0 0 0 100% round 32px)', transform: 'scale(1.1)' }, { clipPath: 'inset(0 round 32px)', transform: 'none' }], { duration: 800, easing: 'cubic-bezier(.16,1,.3,1)' });
      }
      leer(detail);
    });
    new IntersectionObserver(([e], o) => { if (e.isIntersecting) { leer(historia.querySelector('.panel:not([hidden])')); o.disconnect(); } }, { threshold: 0.5 }).observe(historia);
  }

  /* ----- PESTAÑAS (sin JS quedan todos los textos visibles) ----- */
  document.querySelectorAll('[data-tabs]').forEach((list, n) => {
    const panels = [...list.children];
    const bar = document.createElement('div');
    bar.className = 'tabbar glass';
    bar.setAttribute('role', 'tablist');
    bar.setAttribute('aria-label', list.dataset.tabs);
    const tabs = panels.map((panel, i) => {
      const tab = document.createElement('button');
      tab.type = 'button';
      tab.id = `tab-${n}-${i}`;
      tab.setAttribute('role', 'tab');
      tab.textContent = panel.querySelector('h3').textContent;
      panel.id = `panel-${n}-${i}`;
      panel.setAttribute('role', 'tabpanel');
      panel.setAttribute('aria-labelledby', tab.id);
      tab.setAttribute('aria-controls', panel.id);
      tab.addEventListener('click', () => { fijo = true; show(i); });
      bar.appendChild(tab);
      return tab;
    });
    let actual = 0, fijo = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const show = (i) => {
      actual = i;
      if (bar.scrollWidth > bar.clientWidth) bar.scrollTo({ left: tabs[i].offsetLeft - bar.clientWidth / 2 + tabs[i].offsetWidth / 2, behavior: 'smooth' });
      tabs.forEach((t, k) => { t.setAttribute('aria-selected', String(k === i)); t.tabIndex = k === i ? 0 : -1; });
      panels.forEach((p, k) => { p.hidden = k !== i; });
      list.dispatchEvent(new CustomEvent('pestana', { detail: panels[i] }));
    };
    bar.addEventListener('keydown', (e) => {
      const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!d) return;
      const i = (tabs.indexOf(document.activeElement) + d + tabs.length) % tabs.length;
      fijo = true; show(i); tabs[i].focus();
    });
    list.before(bar);
    show(0);
    /* avanza solo mientras se ve, hasta que alguien elige una pestaña */
    let visible = false;
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0.35 }).observe(list);
    const tiempo = Number(list.dataset.tiempo) || 9000;
    let paso = 0;
    setInterval(() => {
      const corre = !fijo && visible && !list.matches(':hover');
      if (panels[actual].querySelector('.escena')) return; /* con maqueta, manda la animación */
      if (corre) paso += 100;
      if (paso >= tiempo) { paso = 0; show((actual + 1) % panels.length); }
      tabs.forEach((t, k) => t.style.setProperty('--paso', !fijo && k === actual ? paso / tiempo : 0));
    }, 100);
    tabs.forEach((t) => t.addEventListener('click', () => { paso = 0; }));
    list.addEventListener('avance', (e) => {
      if (!visible || !panels[actual].contains(e.target)) return;
      const k = Math.min(1, e.detail);
      tabs.forEach((t, i) => t.style.setProperty('--paso', i === actual ? k : 0));
      if (k === 1) show((actual + 1) % panels.length);
    });
    /* deslizar con el dedo cambia de pestaña */
    let x0 = null;
    list.addEventListener('touchstart', (e) => { x0 = e.target.closest('canvas') ? null : e.touches[0].clientX; }, { passive: true });
    list.addEventListener('touchend', (e) => {
      const d = x0 === null ? 0 : e.changedTouches[0].clientX - x0;
      if (Math.abs(d) > 60) { fijo = true; show((actual + (d < 0 ? 1 : panels.length - 1)) % panels.length); }
    }, { passive: true });
  });

  /* ----- BRILLO DEL VIDRIO SIGUE AL PUNTERO ----- */
  document.addEventListener('pointermove', (e) => {
    const g = e.target.closest?.('.glass');
    if (!g) return;
    const r = g.getBoundingClientRect();
    g.style.setProperty('--mx', `${e.clientX - r.left}px`);
    g.style.setProperty('--my', `${e.clientY - r.top}px`);
  }, { passive: true });

  /* ----- VISOR DE IMÁGENES ----- */
  const viewer = document.getElementById('viewer');
  document.querySelectorAll('[data-zoom]').forEach((el) => {
    el.addEventListener('click', () => {
      const img = viewer.querySelector('img');
      img.src = el.dataset.zoom;
      img.alt = el.dataset.caption;
      viewer.querySelector('p').textContent = el.dataset.caption;
      viewer.showModal();
    });
  });
  viewer?.addEventListener('click', (e) => { if (e.target === viewer) viewer.close(); });

  /* ----- ACCORDION: only one open at a time (optional) ----- */
  const faqs = document.querySelectorAll('.faq');
  faqs.forEach((faq) => {
    faq.addEventListener('toggle', () => {
      if (faq.open) {
        faqs.forEach((other) => { if (other !== faq) other.open = false; });
      }
    });
  });

  /* ----- CAROUSEL ----- */
  const carousels = document.querySelectorAll('[data-carousel]');
  carousels.forEach((carousel) => {
    const track = carousel.querySelector('[data-track]');
    const prev = carousel.querySelector('[data-prev]');
    const next = carousel.querySelector('[data-next]');
    const counter = carousel.querySelector('[data-counter]');
    if (!track) return;

    const slides = [...track.querySelectorAll('.carousel-slide')];
    const total = slides.length;
    const bar = carousel.querySelector('.carousel-bar');
    const play = carousel.querySelector('[data-play]');
    const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let actual = 0;

    const go = (i) => {
      const s = slides[(i + total) % total];
      track.scrollTo({ left: s.offsetLeft - track.offsetLeft - (track.clientWidth - s.offsetWidth) / 2, behavior: quieto ? 'auto' : 'smooth' });
    };
    const scrollBy = (dir) => go(actual + dir);

    prev?.addEventListener('click', () => scrollBy(-1));
    next?.addEventListener('click', () => scrollBy(1));

    track.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') { e.preventDefault(); scrollBy(-1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); scrollBy(1); }
    });

    /* inclina y achica cada tarjeta según su distancia al centro */
    const pintar = () => {
      const r = track.getBoundingClientRect();
      const centro = r.left + r.width / 2;
      let menor = Infinity;
      slides.forEach((s, i) => {
        const b = s.getBoundingClientRect();
        const d = (b.left + b.width / 2 - centro) / b.width;
        const c = Math.max(-1, Math.min(1, d));
        s.firstElementChild.style.setProperty('--d', quieto ? 0 : c.toFixed(3));
        s.firstElementChild.style.setProperty('--a', Math.abs(c).toFixed(3));
        if (Math.abs(d) < menor) { menor = Math.abs(d); actual = i; }
      });
      if (counter) counter.textContent = `${actual + 1} / ${total}`;
      bar?.style.setProperty('--p', (actual + 1) / total);
    };
    let pendiente = false;
    const pedir = () => {
      if (pendiente) return;
      pendiente = true;
      requestAnimationFrame(() => { pendiente = false; pintar(); });
    };
    track.addEventListener('scroll', pedir, { passive: true });
    window.addEventListener('resize', pedir);
    pintar();

    /* avance automático, se frena al interactuar */
    let pausado = quieto, encima = false, visible = false;
    const rotular = () => { if (play) { play.textContent = pausado ? 'Reproducir' : 'Pausar'; play.setAttribute('aria-pressed', String(pausado)); } };
    rotular();
    play?.addEventListener('click', () => { pausado = !pausado; rotular(); });
    ['pointerenter', 'focusin', 'touchstart'].forEach((n) => track.addEventListener(n, () => { encima = true; }, { passive: true }));
    ['pointerleave', 'focusout', 'touchend'].forEach((n) => track.addEventListener(n, () => { encima = false; }, { passive: true }));
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0.4 }).observe(carousel);
    setInterval(() => { if (!pausado && !encima && visible && !document.querySelector('dialog[open]')) go(actual + 1); }, 3500);
  });
})();
