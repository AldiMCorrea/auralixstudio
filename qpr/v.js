// Ficha que ve quien encuentra a la mascota.
const ID=location.hash.slice(1).toUpperCase(),dg=$('dialog');let D={};addEventListener('hashchange',()=>location.reload());
const sin=(t,p,b)=>{$('#sin').innerHTML=`<h1>${t}</h1><p>${p}</p>${b}`};
const men=l=>`¡Hola! Encontré a ${D.nombre} y está conmigo.${l?`\nEstoy acá: https://www.google.com/maps?q=${l}`:''}`;
(async()=>{if(!/^[A-Z2-9]{8}$/.test(ID))return sin('No encontramos esta chapita','Escaneá de nuevo el QR, o acercá otra vez el celular.','<a class="b" href="./">Ver Quick Pets Response</a>');
 try{D=await rpc('qpr_ver',{p_id:ID})}catch{sin('No pudimos abrir su ficha','Revisá tu internet y probá de nuevo. Si la chapita tiene un número grabado, llamá ahí.','<button class="b uno" onclick="location.reload()">Probar de nuevo</button>');return}
 if(D.estado=='nueva')return sin('Esta chapita es nueva','Todavía no tiene los datos de su mascota. Si es tuya, activala con el código que viene en el manual.','<a class="b uno" href="activar">Activarla</a>');
 if(D.estado!='lista'&&PRUEBA)return sin('Esto es una prueba','La ficha solo se ve en el dispositivo donde la cargaste.','<a class="b uno" href="activar">Probar la app</a>');
 if(D.estado!='lista')return sin('No encontramos esta chapita','Escaneá de nuevo el QR. Si la chapita tiene un número grabado, llamá ahí.','<a class="b" href="./">Ver Quick Pets Response</a>');
 $('h1',$('#con')).textContent=D.nombre;const F=foto(D.foto),i=$('.perro');if(F){i.src=F;i.alt='Foto de '+D.nombre;i.hidden=false}
 document.body.classList.toggle('perdido',!!D.perdida);$('.perd').hidden=!D.perdida;$('.perd').textContent=(D.sexo=='Hembra'?'Estoy perdida':'Estoy perdido')+' y mi familia me busca';$('#por').textContent=`Tocá el botón para escribirle a ${D.quien}.`;
 const tel=(s,n)=>{if(n){$(s).href=llamar(n);$(s).hidden=false}};tel('#ll1',D.cel);tel('#ll2',D.cel2);tel('#ll3',D.vete_tel);
 const b=(t,v,w)=>v?`<div${w?' class="w"':''}><dt>${t}</dt><dd>${esc(v)}</dd></div>`:'',s=(t,h)=>h?`<section><h2>${t}</h2>${h}</section>`:'';
 const im=[D.alergia,D.remedio].filter(Boolean).map(x=>`<p><b>${esc(x)}</b></p>`).join('');
 $('main').innerHTML=s('Mis cuidados',(im?`<div class="importante">${im}</div>`:'')+(D.caracter?`<p>${esc(D.caracter)}</p>`:''))+s('Mis datos',`<dl>${b('Soy',D.tipo)}${b('Raza',D.raza)}${b('Sexo',D.sexo)}${b('Edad',edad(D.nac))}${b('Mi familia',D.quien,1)}${b('Vivo en',D.barrio,1)}</dl>`)+s('Mi veterinaria',D.vete||D.vete_tel?`<dl>${b('Nombre',D.vete,1)}${b('Teléfono',D.vete_tel,1)}</dl>`:'');
 $('#sin').hidden=true;$('#con').hidden=false;document.title=D.nombre+' | Quick Pets Response';rpc('qpr_registrar',{p_id:ID,p_tipo:'escaneo'}).catch(()=>{})})();
$('#avisar').onclick=()=>{$('#m').textContent=men('');$('#u').checked=false;$('#n').textContent='';dg.showModal()};
$('#u').onchange=x=>$('#m').textContent=men('')+(x.target.checked?'\nEstoy acá: (link al mapa)':'');$('#no').onclick=()=>dg.close();dg.onclick=x=>{if(x.target==dg)dg.close()};
$('#ok').onclick=async()=>{const b=$('#ok');b.disabled=true;let l=null;if($('#u').checked){$('#n').textContent='Buscando tu ubicación...';l=await new Promise(r=>navigator.geolocation?navigator.geolocation.getCurrentPosition(p=>r([p.coords.latitude.toFixed(5),p.coords.longitude.toFixed(5)]),()=>r(null),{enableHighAccuracy:true,timeout:9000}):r(null));if(!l){$('#n').textContent='No pudimos ver tu ubicación. El mensaje sale sin ella: contale vos dónde estás.';$('#u').checked=false;$('#m').textContent=men('');b.disabled=false;return}}
 const u=wa(D.cel,men(l&&l.join(',')));await Promise.race([rpc('qpr_registrar',{p_id:ID,p_tipo:'aviso',p_lat:l?+l[0]:null,p_lng:l?+l[1]:null}).catch(()=>{}),new Promise(r=>setTimeout(r,1500))]);b.disabled=false;$('#n').textContent='';irA(u)};
function irA(u){location.href=u}
