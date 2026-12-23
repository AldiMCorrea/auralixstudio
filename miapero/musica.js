// Música de fondo: apagada al entrar, el tema se descarga recién al tocar "Escuchar".
(() => {
  const a = new Audio(); a.preload = 'none'; a.loop = true; a.volume = .5;
  const b = document.getElementById('suena'), f = document.getElementById('calla'), t = b.querySelector('span');
  let lejos = false; // el flotante aparece solo si el botón de la portada no se ve
  const ver = () => { const on = !a.paused; b.classList.toggle('on', on); t.textContent = on ? 'Pausar la chacarera' : 'Escuchar una chacarera'; f.hidden = !on || !lejos; };
  new IntersectionObserver(e => { lejos = !e.at(-1).isIntersecting; f.hidden = a.paused || !lejos; }, { rootMargin: '0px 0px -70px' }).observe(b);
  const tocar = () => { if (!a.src) a.src = 'musica/chacarera-y-flores.mp3'; a.play().catch(e => { if (e.name === 'AbortError') return; ver(); t.textContent = 'No se pudo cargar. Probar otra vez'; a.removeAttribute('src'); }); };
  a.addEventListener('play', ver); a.addEventListener('pause', ver);
  b.onclick = () => a.paused ? tocar() : a.pause();
  f.onclick = () => { a.pause(); b.focus({ preventScroll: true }); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) a.pause(); }); // al salir a WhatsApp, se calla
})();
