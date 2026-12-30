// Carrito y pedido. No hay servidor: el pedido viaja por WhatsApp o mail.
(()=>{const WPP='5493517892061',MAIL='auralixusa@gmail.com',PR=window.PRECIOS; // los precios están en precios.js
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],dg=$('#carro'),f=$('#fpedido');
const leer=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},guardar=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
let carro=leer('qpr-carro',[]),codigo='';
const N={hueso:'Huesito',placa:'Placa',patita:'patita',corazon:'corazón',estrella:'estrella',luna:'luna',nada:'sin dibujo',clasica:'clásica',moderna:'moderna',divertida:'divertida'};
const plata=PR.plata,total=()=>carro.reduce((a,x)=>a+x.c,0),esc=t=>t.replace(/[&<>"]/g,c=>`&#${c.charCodeAt()};`);
const detalle=x=>`${N[x.forma]}, ${N[x.dibujo]}, letra ${N[x.letra]}${x.marca?'':', sin marca'}`;
function pintar(){const n=total();$$('.cuenta').forEach(e=>{e.textContent=n;e.hidden=!n});$('.carro-f').setAttribute('aria-label',n?`Abrir el carrito, ${n} ${n==1?'chapita':'chapitas'}`:'Abrir el carrito');dg.dataset.v=n?'lleno':'vacio';
 $('#items').innerHTML=carro.map((x,i)=>`<li><img src="${x.foto}" alt="" width="104" height="104"><div><b>${esc(x.nombre)}</b><span>${detalle(x)}</span><span>${x.tel?'Atrás: '+esc(x.tel):'Sin celular atrás'}</span><div class="cant"><button type="button" data-m="${i}" aria-label="Quitar una de ${esc(x.nombre)}">−</button><output>${x.c}</output><button type="button" data-s="${i}" aria-label="Sumar una de ${esc(x.nombre)}">+</button><button type="button" class="sacar" data-x="${i}">Sacar</button></div></div></li>`).join('');
 $('#ct').textContent='Tu carrito';$('#dona-c').hidden=!PR.ver;$('#dona-c').textContent=`${n>1?`Cada chapita extra a ${plata(PR.otra)}. `:''}De esta compra, ${plata(PR.chapitas(n)*PR.dona)} van para mascotas rescatadas.`;$('#total').textContent=PR.ver?`${n} ${n==1?'chapita':'chapitas'}: ${plata(PR.chapitas(n))}, más el envío`:`${n} ${n==1?'chapita':'chapitas'}. Te confirmamos el total con el envío antes de que transfieras.`;
 const u=leer('qpr-ultimo','');$$('.ultimo').forEach(e=>{e.hidden=!u;if(u){e.querySelector('b').textContent=u;e.querySelector('a').href=estado(u)}});guardar('qpr-carro',carro)}
const wa=t=>`https://wa.me/${WPP}?text=${encodeURIComponent(t)}`,estado=c=>wa(`¡Hola! Quería saber cómo va mi pedido ${c}.`);
$('#items').onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(d.s)carro[d.s].c++;if(d.m&&!--carro[d.m].c)carro.splice(d.m,1);if(d.x)carro.splice(d.x,1);codigo='';pintar()};
const abrir=()=>{pintar();if(!dg.open)dg.showModal();dg.scrollTop=0};
$$('[data-carro]').forEach(b=>b.onclick=abrir);
// el botón flotante aparece cuando la barra de arriba ya no se ve
const fl=$('.carro-f');new IntersectionObserver(x=>{const v=!x[0].isIntersecting;fl.classList.toggle('ve',v);fl.inert=!v}).observe($('nav'));
dg.addEventListener('close',()=>{if(total()){fl.classList.remove('salta');void fl.offsetWidth;fl.classList.add('salta')}});
$$('[data-cerrar]').forEach(b=>b.onclick=()=>dg.close());
dg.addEventListener('click',e=>{if(e.target==dg)dg.close()});dg.addEventListener('close',()=>{if(dg.dataset.v=='listo')pintar()});
$('#sumar').onclick=()=>{const i=$('[name=nombre]'),er=$('#sinnombre');if(!i.value.trim()){er.hidden=false;i.setAttribute('aria-invalid','true');i.focus();i.scrollIntoView({block:'center'});return}
 const x=window.CHAPITA?CHAPITA():{};x.foto=window.FOTO?FOTO():'';const k=o=>[o.nombre,o.forma,o.dibujo,o.letra,o.marca,o.tel].join('|'),y=carro.find(o=>k(o)==k(x));y?y.c++:carro.push({...x,c:1});codigo='';abrir()};
$('[name=nombre]').addEventListener('input',e=>{$('#sinnombre').hidden=true;e.target.removeAttribute('aria-invalid')});
const via=()=>f.elements.envio.value;
function campos(){const v=via();$('#donde').hidden=!v||v=='retiro';$('#lejos').hidden=v!='andreani';$('#local').hidden=v!='retiro';$('#dir span').textContent=v=='uber'?'Dirección y barrio, en Córdoba Capital':'Dirección'}
f.addEventListener('change',campos);f.addEventListener('input',e=>{e.target.closest('label')?.classList.remove('mal');$('#error').hidden=true});
const nuevo=()=>{const A='ABCDEFGHJKMNPQRSTUVWXYZ23456789',r=crypto.getRandomValues(new Uint8Array(5));return'QPR-'+[...r].map(n=>A[n%A.length]).join('')};
function falta(){const e=f.elements,v=via(),p=(c,t)=>[e[c],t];
 if(e.quien.value.trim().length<3)return p('quien','Escribí tu nombre y apellido.');if(e.cel.value.replace(/\D/g,'').length<8)return p('cel','Escribí tu WhatsApp con código de área.');
 if(!v)return[f.querySelector('[name=envio]'),'Elegí cómo la querés recibir.'];
 if(v!='retiro'&&e.dir.value.trim().length<5)return p('dir','Escribí la dirección de entrega.');if(v=='andreani'&&e.loc.value.trim().length<3)return p('loc','Escribí tu localidad y provincia.');if(v=='andreani'&&e.cp.value.trim().length<4)return p('cp','Escribí tu código postal.')}
function texto(){const e=f.elements,v=via();return[`¡Hola! Quiero hacer este pedido: ${codigo}`,'',...carro.map(x=>`• ${x.c} x ${x.nombre}: ${detalle(x)}. ${x.tel?'Celular atrás: '+x.tel:'Sin celular atrás'}.`),'',`Nombre: ${e.quien.value.trim()}`,`WhatsApp: ${e.cel.value.trim()}`,'Entrega: '+(v=='uber'?`Uber Moto, ${e.dir.value.trim()}, Córdoba Capital`:v=='andreani'?`Andreani, ${e.dir.value.trim()}, ${e.loc.value.trim()}, CP ${e.cp.value.trim()}`:'retiro en el local'),...(e.vete.value.trim()?[`Código de veterinaria o pet shop: ${e.vete.value.trim().toUpperCase()}`]:[]),...(e.nota.value.trim()?[`Aclaración: ${e.nota.value.trim()}`]:[]),'',PR.ver?`Total: ${plata(PR.chapitas(total()))}, más el envío.`:'¿Me pasan el total y los datos para transferir?'].join('\n')}
const link=m=>m=='mail'?`mailto:${MAIL}?subject=${encodeURIComponent('Pedido '+codigo)}&body=${encodeURIComponent(texto().replace(/\n/g,'\r\n'))}`:wa(texto());
f.onsubmit=ev=>{ev.preventDefault();const m=ev.submitter?.value||'wpp',x=falta();if(x){const er=$('#error');er.textContent=x[1];er.hidden=false;x[0].closest('label')?.classList.add('mal');x[0].focus();return}
 codigo||=nuevo();const u=link(m);$('#codigo').textContent=codigo;$('#otra').href=u;$('#otra').textContent=m=='mail'?'Abrir el mail de nuevo':'Abrir WhatsApp de nuevo';$('#estado').href=estado(codigo);$('#copiar').textContent='Copiar código';
 m=='mail'?location.href=u:window.open(u,'_blank','noopener');guardar('qpr-ultimo',codigo);carro=[];pintar();dg.dataset.v='listo';$('#ct').textContent='Falta un paso';dg.scrollTop=0;$('#hecho').focus()};
$('#copiar').onclick=async e=>{const t=$('#codigo').textContent;try{await navigator.clipboard.writeText(t);e.target.textContent='Copiado'}catch{getSelection().selectAllChildren($('#codigo'))}};
campos();pintar();
// la línea del proceso se va llenando al bajar
const pr=$('.pasos');if(pr){const li=[...pr.children],m=()=>{const r=pr.getBoundingClientRect(),y=innerHeight*.62;pr.style.setProperty('--av',Math.min(1,Math.max(0,(y-r.top)/r.height)));li.forEach(l=>l.classList.toggle('ya',l.getBoundingClientRect().top<y-20))};addEventListener('scroll',m,{passive:true});addEventListener('resize',m);m()}
})();
