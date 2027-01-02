// window.ALP: copia hecha para una persona (nombre, edición y datos aparte)
const ALP=window.ALP||{},K=ALP.clave||'alp-datos',$=s=>document.querySelector(s),app=$('#app');
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const iso=d=>new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10),hoy=()=>iso(new Date()),hace=n=>{const d=new Date();d.setDate(d.getDate()-n);return iso(d)};
const HAB=[['Hacer la cama','Make the bed'],['Tomar 2 litros de agua','Drink 2 liters of water'],['Moverme 20 minutos','Move for 20 minutes'],['Leer 5 páginas','Read 5 pages'],['Dormir 7 horas','Sleep 7 hours'],['Anotar mis gastos','Log my expenses'],['3 cosas buenas del día','3 good things today'],['Estirar 10 minutos','Stretch 10 minutes'],['Aprender un idioma','Practice a language'],['Ordenar 10 minutos','Tidy for 10 minutes']];
const MOD={habitos:['🌸','Hábitos','Habits'],metas:['🎯','Metas y planes','Goals & plans'],salud:['🌿','Salud y bienestar','Health & wellness'],aprender:['📚','Siempre aprendiendo','Always learning'],finanzas:['💸','Finanzas','Finances'],bingo:['🎲','Bingo','Bingo']};
// subpáginas: [clave, emoji, es, en, tipo, ayuda es, ayuda en]
const SUB={metas:[['anio','🎯','Metas del año','Yearly goals','meta'],['mes','🗓️','Metas del mes','Monthly goals','meta'],['contenido','🎬','Creación de contenido','Content creation','lista','Idea o publicación','Idea or post'],['regalos','🎁','Regalos','Gifts','lista','Para quién y qué','Who and what'],['notas','📝','Notas','Notes','texto','Anotá lo que quieras…','Write anything…']],
salud:[['diario','📖','Diario','Journal','diario'],['comidas','🥗','Plan de comidas','Meal planning','comidas'],['fitness','🏃','Fitness','Fitness hub','lista','Entrenamiento','Workout'],['limpieza','🧺','Limpieza y orden','Cleaning & decluttering','lista','Qué ordenar o limpiar','What to tidy or clean'],['rutinas','☀️','Rutinas','Routines','lista','Paso de tu rutina','A step in your routine'],['varios','✨','Varios','Misc','texto','Lo que no entra en otro lado…','Whatever does not fit elsewhere…']],
aprender:[['libros','📚','Libros','Books','libros'],['idiomas','🗣️','Idiomas','Languages','lista','Qué querés practicar','What to practise'],['universidad','🎓','Universidad','University','lista','Materia, parcial o entrega','Subject, exam or assignment'],['terapia','🛋️','Terapia','Therapy','texto','Temas para hablar, lo que te quedó…','Things to bring up, what stayed with you…'],['descarga','🧠','Descarga mental','Thought dump','texto','Sacalo de la cabeza…','Get it out of your head…'],['postulaciones','💼','Postulaciones','Job applications','lista','Puesto y empresa','Role and company']],
finanzas:[['gastos','💸','Registro de gastos','Expense tracker','gastos']]};
// window.BANNERS: carpeta de fotos de portada (una por subpágina)
const SUBV={},ARTE=window.BANNERS,arte=k=>ARTE?` style="background-image:url(${ARTE}${k}.jpg)"`:'',de=t=>t[IDI=='en'?3:2];
const PALETAS=[['beige','Beige','Beige','#c9a57a'],['sakura','Sakura','Sakura','#e58aa8'],['salvia','Salvia','Sage','#8fae85'],['lavanda','Lavanda','Lavender','#9d8ad0']];
const idiomas=()=>['es','en'].map(i=>`<button data-idioma="${i}" aria-pressed="${IDI==i}">${i.toUpperCase()}</button>`).join('');
const vacio=()=>({paleta:'beige',foto:'',nombre:ALP.nombre||'',moneda:'ARS',ciudad:'',tema:'claro',mod:Object.keys(MOD),hab:[],todo:[],metas:[],notas:{},diario:{},agua:{},gastos:[],libros:[],bingo:Array.from({length:25},()=>({x:'',ok:false})),listo:false});
let D={...vacio(),...leer(K,{})},VISTA='inicio';
const id=()=>Math.random().toString(36).slice(2,9),save=()=>{guardarLS(K,D);sincronizar()},nombreHab=h=>h.p!=null?HAB[h.p][IDI=='en'?1:0]:h.x;
const nom=m=>MOD[m][IDI=='en'?2:1],dia=()=>D.diario[hoy()]||={};
const borrar=(l,i)=>`<button class="x" data-del="${l}" data-id="${i}" aria-label="${L('Borrar','Delete')}">✕</button>`;
const lista=(l,items)=>items.length?`<ul>${items.map(v=>`<li><input type="checkbox" data-ck="${l}" data-id="${v.id}"${v.ok?' checked':''} aria-label="${esc(v.x)}"><span>${esc(v.x)}</span>${borrar(l,v.id)}</li>`).join('')}</ul>`:`<p class="m">${L('Todavía no hay nada acá.','Nothing here yet.')}</p>`;
const alta=(l,ph,extra='')=>`<form class="fila" data-add="${l}"><input name="x" required placeholder="${ph}" aria-label="${ph}">${extra}<button class="p">${L('Agregar','Add')}</button></form>`;

function bienvenida(){return`<section class="card"><h1>${L('Armemos tu planner','Let’s set up your planner')}</h1>
<form id="inicio"><div class="fila"><input name="nombre" required placeholder="${L('Tu nombre','Your name')}" aria-label="${L('Tu nombre','Your name')}" value="${esc(D.nombre)}"><input name="ciudad" placeholder="${L('Tu ciudad','Your city')}" aria-label="${L('Tu ciudad','Your city')}">
<select name="moneda" aria-label="${L('Moneda','Currency')}">${['ARS','USD','EUR','MXN','CLP'].map(m=>`<option>${m}</option>`).join('')}</select></div>
<h2 style="margin-top:18px">${L('Elegí de 5 a 8 hábitos','Pick 5 to 8 habits')}</h2><div class="fila">${HAB.map((h,i)=>`<label class="btn"><input type="checkbox" name="h" value="${i}"${i<5?' checked':''}> ${h[IDI=='en'?1:0]}</label>`).join('')}</div>
<h2 style="margin-top:18px">${L('¿Qué querés usar?','What do you want to use?')}</h2><div class="fila">${Object.keys(MOD).map(m=>`<label class="btn"><input type="checkbox" name="m" value="${m}" checked> ${MOD[m][0]} ${nom(m)}</label>`).join('')}</div>
<p class="m" id="aviso" role="alert"></p><button class="p">${L('Empezar','Start')}</button></form></section>`}

const nota=(k,ph,filas=10)=>`<textarea rows="${filas}" data-nota="${k}" aria-label="${ph}" placeholder="${ph}">${esc(D.notas[k])}</textarea>`;
const PAG={
meta:k=>`${alta('metas',L('Meta nueva','New goal'),`<input type="hidden" name="p" value="${k}">`)}${lista('metas',D.metas.filter(m=>m.p==k))}`,
lista:(k,t)=>`${alta('pag_'+k,L(t[5],t[6]))}${lista('pag_'+k,D['pag_'+k]||[])}`,
texto:(k,t)=>`${nota(k,L(t[5],t[6]))}<p class="m">${L('Se guarda solo.','Saves automatically.')}</p>`,
comidas:()=>[['Lunes','Monday'],['Martes','Tuesday'],['Miércoles','Wednesday'],['Jueves','Thursday'],['Viernes','Friday'],['Sábado','Saturday'],['Domingo','Sunday']].map(([es,en],i)=>`<p><b>${L(es,en)}</b>${nota('comida'+i,L('Desayuno, almuerzo, cena…','Breakfast, lunch, dinner…'),2)}</p>`).join(''),
diario:()=>{const ant=Object.entries(D.diario).filter(([f,v])=>v.texto&&f!=hoy()).sort().reverse();return`<textarea rows="8" data-texto aria-label="${L('Diario de hoy','Today’s journal')}" placeholder="${L('Querido diario…','Dear diary…')}">${esc(dia().texto)}</textarea><p class="m">${L('Se guarda solo.','Saves automatically.')}</p><ul>${ant.map(([f,v])=>`<li><b>${f}</b><span>${esc(v.texto)}</span></li>`).join('')}</ul>`},
libros:()=>`<p class="m">${L('Tildá los que ya leíste.','Tick the ones you have read.')}</p>${alta('libros',L('Título y autor','Title and author'))}${lista('libros',D.libros)}`,
gastos:()=>{const mes=hoy().slice(0,7),l=D.gastos.filter(g=>g.f.startsWith(mes)),$$=n=>new Intl.NumberFormat(IDI,{style:'currency',currency:D.moneda}).format(n);return`<h3>${L('Gastos del mes','Expenses this month')}: ${$$(l.reduce((s,g)=>s+g.m,0))}</h3>${alta('gastos',L('En qué','What on'),`<input type="number" name="m" required min="0" step="0.01" placeholder="${L('Monto','Amount')}" aria-label="${L('Monto','Amount')}">`)}<ul>${l.map(g=>`<li><span>${esc(g.x)}</span><b>${$$(g.m)}</b>${borrar('gastos',g.id)}</li>`).join('')}</ul>`}};
function categoria(c){const t=SUB[c].find(x=>x[0]==SUBV[c])||SUB[c][0],[k,e,,,tipo]=t;
 return`${SUB[c].length>1?`<div class="fila subs">${SUB[c].map(x=>`<button data-sub="${x[0]}" aria-pressed="${x[0]==k}">${x[1]} ${de(x)}</button>`).join('')}</div>`:''}<div class="banner sub${ARTE?' arte':''}" data-cat="${c}"${arte(k)}><i></i><i></i><i></i><span class="emo" aria-hidden="true">${e}</span><h1>${de(t)}</h1><p class="m">${nom(c)}</p></div><section class="card">${PAG[tipo](k,t)}</section>`}

// saludo de las copias personales, en el ingreso y al armar el planner
const saludo=()=>ALP.nombre?`<section class="card saludo"><h1>🌸✨ ${L('Bienvenida','Welcome')}, ${ALP.nombre}, ${L('a tu','to your')} Life Planner 2027 ✨🌸</h1><p>🌷 ${L('Que este año florezcas a tu ritmo, un pétalo a la vez.','May you bloom this year at your own pace, one petal at a time.')} 💖</p></section>`:'';
const VISTAS={
inicio(){const h=new Date().getHours(),n=D.hab.filter(x=>x.d.includes(hoy())).length,ag=D.agua[hoy()]||0,flores=D.hab.reduce((s,x)=>s+x.d.length,0),d=dia();
 return`<div class="banner${D.foto?' con-foto':ARTE?' arte':''}"${D.foto?'':arte('inicio')}><i></i><i></i><i></i>${D.foto?'<img alt="" id="fondo">':''}<h1>${h<12?L('Buen día','Good morning'):h<20?L('Buenas tardes','Good afternoon'):L('Buenas noches','Good evening')}, ${esc(D.nombre)}</h1>
<p class="m">${new Date().toLocaleDateString(IDI,{weekday:'long',day:'numeric',month:'long',year:'numeric'})}${D.ciudad?' · '+esc(D.ciudad):''}</p></div><div class="grilla">
<article class="card"><h2>${L('Para hoy','For today')}</h2>${alta('todo',L('Algo para hacer','Something to do'))}${lista('todo',D.todo)}</article>
<article class="card"><h2>🌸 ${L('Mi sakura','My sakura')}</h2><p class="flor" aria-hidden="true">${'🌸'.repeat(Math.min(flores,60))||'🌱'}</p><p class="m">${L(`${n} de ${D.hab.length} hábitos hoy · ${flores} flores en total`,`${n} of ${D.hab.length} habits today · ${flores} blossoms in total`)}</p></article>
<article class="card"><h2>💧 ${L('Agua','Water')}</h2><p>${L(`${ag} de 2000 ml`,`${ag} of 2000 ml`)}</p><progress max="2000" value="${ag}" aria-label="${L('Agua','Water')}"></progress><div class="fila"><button data-agua="250">+250 ml</button><button data-agua="-250">−250 ml</button></div></article>
<article class="card"><h2>${L('¿Cómo estás?','How are you?')}</h2><div class="fila">${['😞','😕','😐','🙂','😄'].map((e,i)=>`<button data-animo="${i}" aria-pressed="${d.animo===i}">${e}</button>`).join('')}</div><p><label>${L('Horas de sueño','Hours of sleep')} <input type="number" min="0" max="24" step="0.5" data-sueno value="${esc(d.sueno??'')}"></label></p></article></div>`},
habitos(){const s=[6,5,4,3,2,1,0].map(hace);return`<section class="card"><h2>${L('Hábitos','Habits')}</h2>${alta('hab',L('Hábito nuevo','New habit'))}<div class="sem"><table><tr><th></th>${s.map(f=>`<th>${new Date(f+'T12:00').toLocaleDateString(IDI,{weekday:'narrow'})}</th>`).join('')}<th></th></tr>
${D.hab.map(h=>`<tr><td>${esc(nombreHab(h))}</td>${s.map(f=>`<td><button class="d" data-hab="${h.id}" data-f="${f}" aria-pressed="${h.d.includes(f)}" aria-label="${esc(nombreHab(h))} ${f}">${h.d.includes(f)?'✓':''}</button></td>`).join('')}<td>${borrar('hab',h.id)}</td></tr>`).join('')}</table></div></section>`},
metas(){return categoria('metas')},salud(){return categoria('salud')},aprender(){return categoria('aprender')},finanzas(){return categoria('finanzas')},
bingo(){return`<section class="card"><h2>Bingo ${new Date().getFullYear()}</h2><p class="m">${L('Tocá un cuadro vacío para escribir tu reto. Tocalo otra vez al cumplirlo.','Tap an empty square to write your challenge. Tap again when you do it.')}</p><div class="bingo">${D.bingo.map((c,i)=>`<button data-bingo="${i}" aria-pressed="${c.ok}">${esc(c.x)||'+'}</button>`).join('')}</div></section>`},
ajustes(){return`<section class="card"><h2>${L('Ajustes','Settings')}</h2><div class="fila">${idiomas()}<button data-acc="tema">${D.tema=='claro'?L('Modo oscuro','Dark mode'):L('Modo claro','Light mode')}</button></div>
<h2 style="margin-top:18px">${L('Tu estilo','Your style')}</h2><div class="fila">${PALETAS.map(([k,es,en,c])=>`<button class="paleta" data-paleta="${k}" aria-pressed="${D.paleta==k}"><b style="background:${c}"></b>${L(es,en)}</button>`).join('')}</div>
<h2 style="margin-top:18px">${L('Tu banner','Your banner')}</h2><div class="fila"><label class="btn">${L('Subir una foto','Upload a photo')} <input type="file" accept="image/*" data-foto hidden></label>${D.foto?`<button data-acc="sinfoto">${L('Usar el aura','Use the aura')}</button>`:''}</div><p class="m">${L('Se ve en Inicio y queda solo en este navegador.','Shown on Home and kept only in this browser.')}</p>
<h2 style="margin-top:18px">${L('Módulos','Modules')}</h2><div class="fila">${Object.keys(MOD).map(m=>`<button data-mod="${m}" aria-pressed="${D.mod.includes(m)}">${MOD[m][0]} ${nom(m)}</button>`).join('')}</div>
<h2 style="margin-top:18px">${L('Tus datos','Your data')}</h2><div class="fila"><button data-acc="bajar">${L('Bajar copia','Download copy')}</button><label class="btn">${L('Cargar copia','Load copy')} <input type="file" accept=".json" data-cargar hidden></label><button data-acc="borrar">${L('Borrar todo','Delete everything')}</button></div>${SB?`<h2 style="margin-top:18px">${L('Tu cuenta','Your account')}</h2><div class="fila"><button data-acc="salir">${L('Cerrar sesión','Sign out')}</button><button data-acc="baja">${L('Borrar mi cuenta','Delete my account')}</button></div>`:''}</section>`}};

function pinta(){D.mod=[...new Set(D.mod.map(m=>({diario:'salud',libros:'aprender',gastos:'finanzas'})[m]||m))];
 document.documentElement.lang=IDI;document.documentElement.dataset.tema=D.tema;document.documentElement.dataset.paleta=D.paleta;
 $('#marca').innerHTML=marca()+(ALP.edicion?`<div class="m"><b>${L('Edición','Edition')} #${ALP.edicion}</b> · ${L('hecho para','made for')} ${ALP.nombre}</div>`:'');
 $('#demo')?.remove();let pie=$('#pie');if(!pie){pie=document.createElement('div');pie.id='pie';$('footer').append(pie)}
 pie.innerHTML=legal()+(SB?'':`<div class="m legal">${L('Demo: se guarda solo en este navegador','Demo: saved only in this browser')}</div>`);
 if(SB&&!SES){$('#nav').innerHTML=idiomas();fondo(true);app.innerHTML=saludo()+acceso();return}
 if(!D.listo){$('#nav').innerHTML=idiomas();fondo(true);app.innerHTML=saludo()+bienvenida();return}
 const v=['inicio',...Object.keys(MOD).filter(m=>D.mod.includes(m)),'ajustes'];if(!v.includes(VISTA))VISTA='inicio';
 $('#nav').innerHTML=v.map(k=>`<button data-vista="${k}" aria-pressed="${k==VISTA}">${MOD[k]?MOD[k][0]+' '+nom(k):k=='inicio'?'🏠 '+L('Inicio','Home'):'⚙️ '+L('Ajustes','Settings')}</button>`).join('');
 app.innerHTML=VISTAS[VISTA]();fondo(VISTA=='ajustes');
 const im=$('#fondo');if(im&&String(D.foto).startsWith('data:image/'))im.src=D.foto}
const listo=()=>{save();pinta()};
const limpia=n=>JSON.parse(JSON.stringify(n,(k,v)=>k=='id'&&!/^\w+$/.test(v)?id():v));

document.addEventListener('submit',e=>{e.preventDefault();const f=e.target,d=new FormData(f);
 if(f.id=='acceso')return acceder(f);
 if(f.id=='inicio'){const h=d.getAll('h');if(h.length<5||h.length>8){$('#aviso').textContent=L('Elegí entre 5 y 8 hábitos.','Pick between 5 and 8 habits.');return}
  Object.assign(D,{nombre:d.get('nombre').trim(),ciudad:d.get('ciudad').trim(),moneda:d.get('moneda'),mod:d.getAll('m'),hab:h.map(p=>({id:id(),p:+p,d:[]})),listo:true});return listo()}
 const l=f.dataset.add,x=d.get('x').trim();if(!x)return;
 const v={id:id(),x,ok:false};if(l=='hab')v.d=[];if(l=='metas')v.p=d.get('p');if(l=='gastos'){v.m=+d.get('m');v.f=hoy()}(D[l]||=[]).push(v);listo()});
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.vista){VISTA=d.vista;return pinta()}
 if(d.sub){SUBV[VISTA]=d.sub;return pinta()}
 if(d.del){if(!confirm(L('¿Borrar?','Delete?')))return;D[d.del]=D[d.del].filter(v=>v.id!=d.id)}
 else if(d.agua)D.agua[hoy()]=Math.max(0,(D.agua[hoy()]||0)+ +d.agua);
 else if(d.animo)dia().animo=+d.animo;
 else if(d.hab){const h=D.hab.find(v=>v.id==d.hab);h.d=h.d.includes(d.f)?h.d.filter(f=>f!=d.f):[...h.d,d.f]}
 else if(d.bingo){const c=D.bingo[d.bingo];if(c.x)c.ok=!c.ok;else{c.x=(prompt(L('Tu reto','Your challenge'))||'').slice(0,40)}}
 else if(d.paleta)D.paleta=d.paleta;
 else if(d.acc=='google'){location.href=`${SB}/auth/v1/authorize?provider=google&redirect_to=${encodeURIComponent(location.origin+location.pathname)}`;return}
 else if(d.acc=='cambiar'){creando=!creando;return pinta()}
 else if(d.acc=='salir'){subir().then(()=>rpc('salir',{t:SES})).catch(()=>{}).finally(cerrar);return}
 else if(d.acc=='baja'){if(confirm(L('¿Borrar tu cuenta y todos tus datos? No se puede deshacer.','Delete your account and all your data? This cannot be undone.')))rpc('borrar_cuenta',{t:SES}).then(cerrar);return}
 else if(d.acc=='sinfoto')D.foto='';
 else if(d.mod)D.mod=D.mod.includes(d.mod)?D.mod.filter(m=>m!=d.mod):[...D.mod,d.mod];
 else if(d.idioma){IDI=d.idioma;guardarLS('alp-idioma',IDI)}
 else if(d.acc=='tema')D.tema=D.tema=='claro'?'oscuro':'claro';
 else if(d.acc=='borrar'){if(!confirm(L('¿Borrar todos tus datos?','Delete all your data?')))return;D=vacio()}
 else if(d.acc=='bajar'){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(D)],{type:'application/json'}));a.download='life-planner.json';a.click();return}
 else return;
 listo()});
document.addEventListener('input',e=>{const d=e.target.dataset;if('texto'in d){dia().texto=e.target.value;save()}if('sueno'in d){dia().sueno=e.target.value;save()}if('nota'in d){D.notas[d.nota]=e.target.value;save()}});
document.addEventListener('change',async e=>{const d=e.target.dataset;
 if(d.ck){D[d.ck].find(v=>v.id==d.id).ok=e.target.checked;listo()}
 if('foto'in d&&e.target.files[0]){try{const b=await createImageBitmap(e.target.files[0]),k=Math.min(1,1400/b.width),c=document.createElement('canvas');c.width=b.width*k;c.height=b.height*k;c.getContext('2d').drawImage(b,0,0,c.width,c.height);const antes=D.foto;D.foto=c.toDataURL('image/jpeg',.8);
  try{localStorage.setItem(K,JSON.stringify(D))}catch{D.foto=antes;alert(L('La foto es muy pesada.','That photo is too large.'))}pinta()}catch{alert(L('No pude abrir esa foto.','I couldn’t open that photo.'))}}
 if('cargar'in d){try{const n=JSON.parse(await e.target.files[0].text());if(!Array.isArray(n.hab)||!Array.isArray(n.todo))throw 0;
  D={...vacio(),...limpia(n)};listo()}catch{alert(L('No pude leer esa copia.','I couldn’t read that copy.'))}}});
pinta();
if(SB&&SES)bajar().then(pinta).catch(()=>{});
else if(SB&&G)entrarGoogle('');
