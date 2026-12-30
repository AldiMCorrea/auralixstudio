// ÚNICA lista de precios, en pesos. PUBLICAR=true los muestra a todos; en false solo se ven agregando ?precios a la dirección.
(()=>{const PUBLICAR=false,P={chapita:18900,otra:15900,perro:32900,metal:15000,airtag:14900,gato:24900,dona:.1};
const ver=PUBLICAR||/[?&]precios/.test(location.search),plata=n=>'$'+Math.round(n).toLocaleString('es-AR'),$=s=>document.querySelector(s),v=n=>$(`[name=${n}]:checked`)?.value;
const chapitas=n=>n?P.chapita+(n-1)*P.otra:0;
window.PRECIOS={...P,ver,plata,chapitas};
// perro y gato: precio final, con la chapita o placa incluida
const T={chapita:['',P.chapita],perro:['Desde ',P.perro],airtag:['Desde ',P.perro+P.airtag],gato:['',P.gato],otra:['',P.otra]};
for(const e of document.querySelectorAll('[data-precio]')){const[a,n]=T[e.dataset.precio];e.innerHTML=ver?`${a&&`<small>${a}</small>`}${plata(n)}`:'<small>Precio a confirmar</small>'}
for(const e of document.querySelectorAll('[data-con-precio]'))e.hidden=!ver;
function cuenta(){const c=$('#px');if(!c)return;const gato=v('para')=='gato',sola=!gato&&v('con')=='sola',l=[];
 if(gato)l.push(['Collar de terciopelo',P.gato-P.chapita],['Placa grabada, con QR y NFC',P.chapita]);else if(sola)l.push(['Chapita grabada, con QR y NFC',P.chapita]);
 else{l.push(['Collar de terciopelo',P.perro-P.chapita],['Chapita grabada, con QR y NFC',P.chapita]);if(v('material')=='metal')l.push(['Broche de metal',P.metal]);if(v('airtag')=='si')l.push(['Extra: porta AirTag',P.airtag])}
 const t=l.reduce((a,x)=>a+x[1],0);
 c.innerHTML=ver?`${l.length>1?`<ul>${l.map((x,i)=>`<li><span>${x[0]}</span><span>${i?'+ ':''}${plata(x[1])}</span></li>`).join('')}</ul>`:''}<p class="px-t"><span>${l.length>1?'Total':l[0][0]}</span><b>${plata(t)}</b></p><p class="px-d">${plata(t*P.dona)} van para mascotas rescatadas. El envío se suma aparte.${sola?` Cada chapita extra sale ${plata(P.otra)}.`:''}</p>`:'<p class="px-d">Te confirmamos el precio antes de que pagues.</p>';
 const b=$('#solo-ch');if(b)b.textContent=ver?`Comprar solo la chapita, ${plata(P.chapita)}`:'Comprar solo la chapita'}
document.addEventListener('change',cuenta);cuenta();
// carrusel de productos
const w=$('.pr-v');if(w){const paso=()=>w.children[1].offsetLeft-w.children[0].offsetLeft,[a,b]=document.querySelectorAll('.pr-f button'),m=()=>{a.disabled=w.scrollLeft<8;b.disabled=w.scrollLeft>w.scrollWidth-w.clientWidth-8};a.onclick=()=>w.scrollBy({left:-paso(),behavior:'smooth'});b.onclick=()=>w.scrollBy({left:paso(),behavior:'smooth'});w.addEventListener('scroll',m,{passive:true});addEventListener('resize',m);m()}
})();
