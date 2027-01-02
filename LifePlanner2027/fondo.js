// Fondo de las pantallas de configuración: flores de sakura que giran y pétalos que caen.
const fondo=(()=>{const c=document.createElement('div');c.id='flores';c.setAttribute('aria-hidden','true');c.hidden=true;
 const petalo='M0 0C-9-6-13-18-5-23L0-19L5-23C13-18 9-6 0 0Z';
 const flor=`<svg viewBox="-26 -26 52 52">${[0,72,144,216,288].map(a=>`<path d="${petalo}" transform="rotate(${a})" fill="#f5b8cb"/>`).join('')}<circle r="4" fill="#d65c88"/>${[0,60,120,180,240,300].map(a=>`<circle cx="0" cy="-7" r="1.1" fill="#f2c14e" transform="rotate(${a})"/>`).join('')}</svg>`;
 // posiciones fijas: [izquierda %, arriba %, tamaño px, segundos]
 const F=[[-3,6,130,60],[84,2,170,80],[90,58,100,50],[2,72,150,70],[70,86,80,45],[14,30,54,40],[78,30,46,35]];
 c.innerHTML=F.map(([x,y,t,s],i)=>`<span class="flor-f" style="left:${x}%;top:${y}%;width:${t}px;animation-duration:${s}s;animation-direction:${i%2?'reverse':'normal'}">${flor}</span>`).join('')
  +Array.from({length:26},(_,i)=>`<span class="petalo" style="left:${(i*37)%100}%;width:${12+(i*7)%12}px;animation-duration:${9+(i*5)%11}s;animation-delay:-${(i*13)%19}s"><svg viewBox="-13 -24 26 25"><path d="${petalo}" fill="${i%3?'#f7a1bf':'#ffd3e0'}"/></svg></span>`).join('');
 document.body.prepend(c);return ver=>c.hidden=!ver})();
