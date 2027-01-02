// Idioma y tema compartidos por la página de venta y la demo.
const leer=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
const guardarLS=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
let IDI=leer('alp-idioma',navigator.language?.startsWith('en')?'en':'es');
const L=(es,en)=>IDI=='en'?en:es;
const marca=()=>`<div><b>AURALIX Life Planner 2027</b><div class="m legal">${L('Creado por Auralix · © 2027 Auralix. Todos los derechos reservados. Prohibido copiar, reproducir, revender o distribuir sin permiso escrito.','Created by Auralix · © 2027 Auralix. All rights reserved. Copying, reproducing, reselling or distributing without written permission is prohibited.')} · <a href="${window.ALP?'../':''}privacidad.html">${L('Privacidad y términos','Privacy and terms')}</a></div></div>`;
