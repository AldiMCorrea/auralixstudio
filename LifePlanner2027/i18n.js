// Idioma y tema compartidos por la página de venta y la demo.
const leer=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
const guardarLS=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
let IDI=leer('alp-idioma',navigator.language?.startsWith('en')?'en':'es');
const L=(es,en)=>IDI=='en'?en:es;
const LOGO='<span class="logo" role="img" aria-label="Auralix Life Planner 2027"><svg viewBox="-2 -4 680 110" fill="none" stroke-width="12" stroke-miterlimit="10" aria-hidden="true"><path stroke="currentColor" d="M6 98L44 14L82 98M118 0V58Q118 94 153 94Q188 94 188 58V0M224 100V6H264Q292 6 292 33Q292 60 264 60H224M260 60L294 100M328 98L366 14L404 98M440 0V94H496M528 0V100M570 4L609.58 50L570 96"/><path stroke="var(--ac)" d="M670 4L630.42 50L670 96"/></svg><span>LIFE PLANNER 2027</span></span>';
const legal=()=>`<div class="m legal">${L('Creado por Auralix · © 2027 Auralix. Todos los derechos reservados. Prohibido copiar, reproducir, revender o distribuir sin permiso escrito.','Created by Auralix · © 2027 Auralix. All rights reserved. Copying, reproducing, reselling or distributing without written permission is prohibited.')} · <a href="${window.ALP?'../':''}privacidad.html">${L('Privacidad y términos','Privacy and terms')}</a></div>`;
const marca=()=>`<div>${LOGO}</div>`;
