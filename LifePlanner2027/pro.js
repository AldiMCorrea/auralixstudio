// Life Planner con el diseño completo. Todo arranca vacío y se guarda en este navegador.
const ALP=window.ALP||{},$=s=>document.querySelector(s),K=ALP.clave||'alp-pro',B='../img/banners/';
const guardarLS=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const iso=d=>new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10),hoy=()=>iso(new Date()),diaN=n=>{const d=new Date();d.setDate(d.getDate()-n);return iso(d)};
const id=()=>Math.random().toString(36).slice(2,9);
// [es, en, emoji, momento 0-2, pilar]
const HAB=[['Hacer la cama','Make the bed','🛏️',0,'casa'],['Agua al despertar','Water when you wake up','🍵',0,'cuerpo'],['2 litros de agua','2 litres of water','💧',0,'cuerpo'],['Desayunar algo','Eat breakfast','🥐',0,'cuerpo'],['Estirar 10 minutos','Stretch 10 minutes','🤸',0,'cuerpo'],['Moverme 20 minutos','Move for 20 minutes','🏃',1,'cuerpo'],['Aprender un idioma','Practise a language','🗣️',1,'mente'],['Anotar mis gastos','Log my expenses','💸',1,'plata'],['Ordenar 10 minutos','Tidy for 10 minutes','🧺',1,'casa'],['Leer 5 páginas','Read 5 pages','📚',2,'mente'],['3 cosas buenas del día','3 good things today','🌅',2,'alma'],['Dormir 7 horas','Sleep 7 hours','🌙',2,'alma']];
const PILARES=[['cuerpo','🤸','Cuerpo','Body'],['mente','📚','Mente','Mind'],['alma','🌅','Alma','Soul'],['casa','🏡','Casa','Home'],['plata','💸','Plata','Money']];
const PLAN=[['Metas y planes','Goals & plans','anio',[['anio','🐚','Metas del año','Yearly goals','c'],['mes','🖥️','Metas del mes','Monthly goals','c'],['contenido','📷','Creación de contenido','Content creation','c'],['regalos','🎁','Regalos','Gifts','c'],['notas','📝','Notas','Notes','n']]],
['¡Salud y bienestar!','Health & wellness!','diario',[['diario','📖','Diario','Journal','t'],['comidas','🍳','Plan de comidas','Meal planning','s'],['fitness','👟','Fitness','Fitness hub','d'],['limpieza','🤍','Limpieza y orden','Cleaning & decluttering','d'],['rutinas','🔃','Rutinas','Routines','d'],['varios','💫','Varios','Misc','c']]],
['Siempre aprendiendo…','Always learning…','libros',[['postulaciones','💼','Postulaciones','Job applications','p'],['idiomas','🗣️','Idiomas','Language learning','c'],['libros','📚','Libros','Books & media','l'],['universidad','🎓','Universidad','University','c'],['terapia','🗒️','Terapia','Therapy','t'],['descarga','❕','Descarga mental','Thought dumps','t']]],
['Finanzas','Finance tracker','gastos',[['gastos','💸','Registro de gastos','Finance tracker','m']]]];
const PAGS=PLAN.flatMap(b=>b[3]);
const FRASES=[['Una golondrina no hace verano.','One swallow does not make a summer.','Aristóteles','Aristotle'],['Un viaje de mil millas comienza con un solo paso.','A journey of a thousand miles begins with a single step.','Lao-Tsé','Laozi'],['No hay viento favorable para quien no sabe adónde va.','No wind is favourable to one who does not know where to go.','Séneca','Seneca'],['Lo que hacemos a diario importa más que lo que hacemos de vez en cuando.','What we do daily matters more than what we do once in a while.','Dicho popular','Saying']];
const vacio=()=>({ahorro:0,ciudad:'',nombre:ALP.nombre||'Sofi',tema:'light',hab:HAB.map((h,i)=>({id:'h'+i,p:i,d:[]})),todo:[],wins:[],metas:[],diario:{},agua:{},sueno:{},animo:{},gastos:[],libros:[],notas:{},fechas:[],bloques:['Trabajo','Estudio','Pendientes'],hechos:{},foco:null,bingo:Array.from({length:25},()=>({x:'',ok:false})),momento:0});
function leer(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}}
let D={...vacio(),...leer(K,{})},IDI=leer('alp-idioma','es'),PG=leer('alp-pg','anio');
const L=(es,en)=>IDI=='en'?en:es,save=()=>{guardarLS(K,D);if(typeof sincronizar=='function')sincronizar()};
const limpia=n=>JSON.parse(JSON.stringify(n,(k,v)=>k=='id'&&!/^\w+$/.test(v)?id():v));
// datos de la versión anterior (tenía "mod") al formato nuevo
function migra(){if(D.tema=='claro')D.tema='light';if(D.tema=='oscuro')D.tema='dark';
 for(const[f,v]of Object.entries(D.diario))if(v&&typeof v=='object'){if(v.sueno!=null&&v.sueno!=='')D.sueno[f]=v.sueno;if(v.animo!=null)D.animo[f]=v.animo;D.diario[f]=v.texto||''}
 if(D.mod){const M=[0,2,5,9,11,7,10,4,6,8];D.hab=D.hab.length||D.listo?D.hab.map(h=>h.p!=null?{...h,p:M[h.p]}:h):vacio().hab;if(D.foto)try{guardarLS(K+'-foto-inicio',D.foto)}catch{}delete D.mod;delete D.foto;delete D.paleta;guardarLS(K,D)}
 if(D.dia!=hoy()){['fitness','limpieza','rutinas'].forEach(k=>(D['pag_'+k]||[]).forEach(v=>v.ok=false));D.dia=hoy()}
 if(!Object.getOwnPropertyDescriptor(D,'vida'))Object.defineProperty(D,'vida',{configurable:true,get:()=>D.hab.map(h=>({k:'rutinas',h:h.d}))})}
const nh=h=>h.p!=null?L(HAB[h.p][0],HAB[h.p][1]):h.x,eh=h=>h.p!=null?HAB[h.p][2]:'🌸',mo=h=>h.p!=null?HAB[h.p][3]:h.m,pil=h=>h.p!=null?HAB[h.p][4]:'alma';
const pct=f=>D.hab.length?Math.round(D.hab.filter(h=>h.d.includes(f)).length/D.hab.length*100):0;
const plata=n=>new Intl.NumberFormat(IDI,{style:'currency',currency:L('ARS','USD'),maximumFractionDigits:0}).format(n);
const agregar=L('Agregar','Add');
const x=(l,i)=>`<button type="button" class="x" data-del="${l}" data-id="${i}" aria-label="${L('Borrar','Delete')}">✕</button>`;
const lista=(l,it=D[l]||[])=>it.length?`<ul class="pl">${it.map(v=>`<li><input type="checkbox" data-ck="${l}" data-id="${v.id}"${v.ok?' checked':''} aria-label="${esc(v.x)}"><span>${esc(v.x)}</span>${x(l,v.id)}</li>`).join('')}</ul>`:`<p class="m">${L('Todavía no hay nada acá.','Nothing here yet.')}</p>`;
const alta=(l,ph,extra='')=>`<form class="fila" data-add="${l}"><input name="x" required placeholder="${ph}" aria-label="${ph}">${extra}<button class="p">${agregar}</button></form>`;
const arte=(k,c)=>`<div class="fw"><img class="${c}" src="${B}${k}.jpg" alt=""></div>`;
const barras=n=>`<div class="barras">${Array.from({length:n},(_,i)=>diaN(n-1-i)).map(f=>`<div><span style="height:${Math.max(3,pct(f))}%" title="${pct(f)}%"></span><small>${new Date(f+'T12:00').toLocaleDateString(IDI,{weekday:'narrow'}).toUpperCase()}</small></div>`).join('')}</div>`;
const habBtn=h=>`<button type="button" class="habc" data-hab="${h.id}" aria-pressed="${h.d.includes(hoy())}">${h.d.includes(hoy())?'✓':eh(h)} ${esc(nh(h))}</button>`;
const ANIMOS=['😞','😕','😐','🙂','😄'];

const V={
personal(){const h=new Date().getHours(),f=hoy(),dn=Math.floor((Date.parse(f)-Date.parse(f.slice(0,4)+'-01-01'))/864e5)+1,fr=FRASES[dn%FRASES.length],ml=D.agua[f]||0,hechos=D.hab.filter(v=>v.d.includes(f)).length,pend=D.todo.filter(v=>!v.ok).length,gm=suma(delMes(f.slice(0,7)),false),okb=D.hechos[f]||[],total=D.hab.reduce((s,v)=>s+v.d.length,0);
 const T=(k,ic,t,v,s,p)=>`<button type="button" data-tile="${k}" style="--p:${Math.min(100,p)}"><i aria-hidden="true">${ic}</i><small>${t}</small><b>${v}</b><small>${s}</small></button>`;
 const prox=D.fechas.filter(v=>v.f>=f).sort((a,b)=>a.f<b.f?-1:1).slice(0,5),reg=(D.pag_regalos||[]).length;
 return`<div id="banner"><i></i><i></i><i></i><img class="bn-mio" src="${F('inicio')||B+'inicio.jpg'}" alt=""><div class="bn-centro"><p class="fecha">${L('Hoy es ','Today is ')}${new Date().toLocaleDateString(IDI,{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</p><h1 id="bn-hola">${h<12?L('buen día','good morning'):h<20?L('buenas tardes','good afternoon'):L('buenas noches','good evening')}, ${esc(D.nombre)}</h1><div class="bn-chips"><span>✨ ${L(`día ${dn} de 365`,`day ${dn} of 365`)}</span><span>🌸 ${total} ${L('flores','blossoms')}</span></div>${cartel()}</div></div>
${edFoto('inicio')}
<div id="frase"><p>“${L(fr[0],fr[1])}”</p><small>${L(fr[2],fr[3])}</small></div>
<div id="portal"><div id="pp-tiles" class="tiles">${T('habitos','🌸',L('Hábitos','Habits'),pct(f)+'%',`${hechos} ${L('de','of')} ${D.hab.length}`,pct(f))}${T('agua','💧',L('Agua','Water'),(ml/1000).toLocaleString(IDI)+' L',L('tocá: +250 ml','tap: +250 ml'),ml/20)}${T('todo','✅',L('Pendientes de hoy','To-do today'),pend,`${D.todo.length-pend} ${L('hechas','done')}`,D.todo.length?(D.todo.length-pend)/D.todo.length*100:0)}${T('finanzas','💸',L('Gastos del mes','Spent this month'),plata(gm),L('tocá para anotar','tap to log'),0)}</div>
<form id="captura" class="card" data-add="todo"><input name="x" required placeholder="${L('Anotá algo antes de que se te escape…','Jot something down before it slips…')}" aria-label="${L('Anotar algo','Jot something')}" autocomplete="off"><button class="p">${L('A mi to-do','To my to-do')}</button></form>
<div class="bento"><div id="hueco"><article class="card" id="ahora"><h2>${L('Ahora','Now')}</h2><div class="seg">${[L('Mañana','Morning'),L('Tarde','Afternoon'),L('Noche','Night')].map((t,i)=>`<button type="button" data-momento="${i}" aria-pressed="${D.momento==i}">${t}</button>`).join('')}</div><div id="ahl">${D.hab.filter(v=>mo(v)==D.momento).map(habBtn).join(' ')||`<p class="m">${L('Nada en este momento.','Nothing here.')}</p>`}</div></article></div>
<article class="card" id="bloques"><h2>${L('Bloques de foco','Focus blocks')}</h2>${D.foco?`<p class="reloj" id="reloj"></p><p class="centro"><b>${esc(D.bloques[D.foco.n])}</b> · ${L('celu lejos','phone away')}</p><p class="centro"><button type="button" class="p" data-listo="${D.foco.n}">${L('Terminé','Done')}</button></p>`:`<ul class="blq">${D.bloques.map((b,i)=>`<li><span>${okb.includes(i)?'✅':'⏱️'} ${esc(b)}</span>${okb.includes(i)?`<small>${L('hecho','done')}</small>`:`<button type="button" data-bloque="${i}">${L('Empezar','Start')} 90’</button>`}</li>`).join('')}</ul><p class="m centro">${okb.length} ${L('de','of')} 3 ${L('hoy','today')}</p>`}</article>
<article class="card" id="pilares"><h2>${L('Mis pilares','My pillars')}</h2><ul class="pil">${PILARES.map(([k,ic,es,en])=>{const l=D.hab.filter(v=>pil(v)==k);if(!l.length)return'';const p=Math.round(l.reduce((s,v)=>s+[0,1,2,3,4,5,6].filter(n=>v.d.includes(diaN(n))).length/7,0)/l.length*100);return`<li><span>${ic} ${L(es,en)}</span><progress max="100" value="${p}" aria-label="${L(es,en)}"></progress><small>${p}%</small></li>`}).join('')}</ul></article>
<article class="card" id="reto"><h2>${L('Mi 2027','My 2027')}</h2><ul class="blq"><li><span>🎁 ${L('Ideas de regalos','Gift ideas')}</span><small>${reg}</small></li><li><span>📚 ${L('Libros leídos','Books read')}</span><small>${leidos().length} ${L('de','of')} 12</small></li><li><span>🎲 Bingo</span><small>${D.bingo.filter(c=>c.ok).length} ${L('de','of')} 25</small></li></ul><p class="atajos"><a href="#plan" data-pg="notas">📝 ${L('Notas','Notes')}</a> · <a href="#habitos">🌸 ${L('Hábitos','Habits')}</a> · <a href="#plan" data-pg="universidad">🎓 ${L('Universidad','University')}</a></p></article>
<article class="card" id="pp-semana"><h2>${L('Tu semana','Your week')}</h2>${barras(7)}</article>
<article class="card" id="viene"><h2>${L('Lo que viene','Coming up')}</h2>${alta('fechas',L('Qué es','What is it'),`<input type="date" name="f" required value="${f}" aria-label="${L('Día','Date')}">`)}<ul class="blq">${prox.map(v=>{const n=Math.round((Date.parse(v.f)-Date.parse(f))/864e5);return`<li><span>📅 ${esc(v.x)}</span><small>${n==0?L('hoy','today'):n==1?L('mañana','tomorrow'):L(`en ${n} días`,`in ${n} days`)}</small>${x('fechas',v.id)}</li>`}).join('')}</ul></article></div></div>
<div class="tarjetas"><div class="card"><h2>${L('To-do de hoy','Today’s to-do')}</h2>${lista('todo')}</div>
<div class="card sakura"><h2>${L('Mi sakura','My sakura')}</h2><canvas id="sak" role="img" style="width:100%;height:340px;touch-action:pan-y"></canvas><p id="sakpie" class="m centro"></p></div>
<div class="card"><h2>${L('¿Cómo estás?','How are you?')}</h2><div class="fila">${ANIMOS.map((e,i)=>`<button type="button" data-animo="${i}" aria-pressed="${D.animo[f]===i}">${e}</button>`).join('')}</div><p><label>${L('Horas de sueño','Hours of sleep')} <input type="number" min="0" max="24" step="0.5" data-sueno value="${esc(D.sueno[f]??'')}"></label></p></div>
<div class="card"><h2>Wins 2027</h2>${lista('wins')}${alta('wins',L('Un logro nuevo','A new win'))}</div></div>
<p><a href="#bingo">Bingo 2027</a></p><h2 class="sub">Life Planner 2027 &lt;3</h2><div class="blos" id="plg">${PLAN.map(([es,en,img,p])=>`<div class="blo">${arte(img,'fb')}<h3>${L(es,en)}</h3>${p.map(q=>`<a href="#plan" data-pg="${q[0]}">${q[1]} <span>${L(q[2],q[3])}</span></a>`).join('')}</div>`).join('')}</div>
<div id="vision">${arte('anio','vb')}</div>`},
plan(){const p=PAGS.find(q=>q[0]==PG)||PAGS[0],[k,e,es,en,t]=p,bl=PLAN.find(b=>b[3].includes(p)),n=L(es,en),mias=D['pag_'+k]||[];
 const nota=(c,ph,r=12)=>`<textarea rows="${r}" data-nota="${c}" aria-label="${ph}" placeholder="${ph}">${esc(D.notas[c])}</textarea>`;
 let c='';
 if(k=='anio'||k=='mes')c=alta('metas',L('Meta nueva','New goal'),`<input type="hidden" name="p" value="${k}">`)+lista('metas',D.metas.filter(m=>m.p==k));
 else if(t=='l')return`<p><a href="#libros">${L('Abrir mis libros','Open my books')} →</a></p>`;
 else if(t=='m')return`<p><a href="#finanzas">${L('Abrir mis finanzas','Open my finances')} →</a></p>`;
 else if(t=='n')c=`<div class="card">${nota(k,L('Anotá lo que quieras…','Write anything…'))}</div>`;
 else if(k=='diario')c=`<div class="card papel">${`<textarea data-diario aria-label="${n}" placeholder="${L('Querido diario…','Dear diary…')}">${esc(D.diario[hoy()])}</textarea>`}</div><ul class="pl">${Object.entries(D.diario).filter(([f,v])=>v&&f!=hoy()).sort().reverse().map(([f,v])=>`<li class="ent"><small>${f}</small><p>${esc(v)}</p></li>`).join('')}</ul>`;
 else if(t=='t')c=`<div class="card papel">${nota(k,L('Escribí acá…','Write here…'))}</div>`;
 else if(t=='s')c=`<div class="tarjetas">${[['Lunes','Monday'],['Martes','Tuesday'],['Miércoles','Wednesday'],['Jueves','Thursday'],['Viernes','Friday'],['Sábado','Saturday'],['Domingo','Sunday']].map((d,i)=>`<div class="card"><h3>${L(...d)}</h3>${nota('comida'+i,L('Desayuno, almuerzo, cena…','Breakfast, lunch, dinner…'),3)}</div>`).join('')}</div>`;
 else if(t=='p'){const E=[L('Postulada','Applied'),L('Entrevista','Interview'),L('Rechazada','Rejected'),L('Aceptada','Accepted')];c=alta('pag_'+k,L('Empresa y puesto','Company and role'))+`<ul class="pl">${mias.map(v=>`<li><span>${esc(v.x)}</span><select data-estado="${v.id}" aria-label="${L('Estado','Status')}">${E.map((s,i)=>`<option value="${i}"${(v.s||0)==i?' selected':''}>${s}</option>`).join('')}</select>${x('pag_'+k,v.id)}</li>`).join('')}</ul>`}
 else c=alta('pag_'+k,agregar)+lista('pag_'+k,mias)+(t=='d'&&mias.length?`<p class="m">${L('Las casillas se vacían cada día.','Boxes reset every day.')}</p>`:'');
 return`<p><a href="#personal">${L('Volver a Life Planner','Back to Life Planner')}</a></p><h1 id="pgt">${e} ${n}</h1>${edFoto(k)}<div id="tabs">${bl[3].map(q=>`<a href="#plan" data-pg="${q[0]}"${q[0]==k?' aria-current="page"':''}>${q[1]} ${L(q[2],q[3])}</a>`).join('')}</div>${c}`},
habitos(){const s=[6,5,4,3,2,1,0].map(diaN);return`<h1>${L('Hábitos','Habits')}</h1>${edFoto('habitos')}${alta('hab',L('Nuevo hábito','New habit'),`<select name="m" aria-label="${L('Momento','Time of day')}"><option value="0">${L('Mañana','Morning')}</option><option value="1">${L('Tarde','Afternoon')}</option><option value="2">${L('Noche','Night')}</option></select>`)}<div class="card"><h2>${L('Esta semana','This week')}</h2><div style="overflow-x:auto"><table><tr><th></th>${s.map(f=>`<th>${new Date(f+'T12:00').toLocaleDateString(IDI,{weekday:'narrow'})}</th>`).join('')}<th></th></tr>${D.hab.map(h=>`<tr><td>${eh(h)} ${esc(nh(h))}</td>${s.map(f=>`<td><button type="button" class="punto" data-hab="${h.id}" data-f="${f}" aria-pressed="${h.d.includes(f)}" aria-label="${esc(nh(h))} ${f}">${h.d.includes(f)?'✓':''}</button></td>`).join('')}<td>${x('hab',h.id)}</td></tr>`).join('')}</table></div></div><div class="card" style="margin-top:18px"><h2>${L('Cumplimiento de los últimos 14 días','Last 14 days')}</h2>${barras(14)}</div>`},
bingo:()=>vistaBingo(),
libros:()=>vistaLibros(),
finanzas:()=>vistaFinanzas(),
ajustes(){return`<h1>${L('Ajustes','Settings')}</h1>${edFoto('ajustes')}<div class="card">${SB?`<p><button type="button" data-acc="salir">${L('Cerrar sesión','Sign out')}</button> <button type="button" data-acc="baja">${L('Borrar mi cuenta','Delete my account')}</button></p>`:''}<p><label>${L('Tu nombre','Your name')} <input data-nombre value="${esc(D.nombre)}"></label></p><h2>${L('Tus bloques de foco','Your focus blocks')}</h2>${D.bloques.map((b,i)=>`<p><input data-blq="${i}" value="${esc(b)}" aria-label="${L('Bloque','Block')} ${i+1}"></p>`).join('')}<p><button type="button" data-borrar>${L('Borrar todo','Delete everything')}</button></p></div>`}};

const NAV=()=>[['personal','Life Planner'],...PLAN.map((b,i)=>['plan',L(b[0],b[1]),i]),['habitos',L('Hábitos','Habits')],['bingo','Bingo 2027'],['libros',L('Mis libros','My books')],['finanzas',L('Mis finanzas','My finances')],['ajustes',L('Ajustes','Settings')]];
let VISTA='';
const sinFotos=()=>Object.keys(localStorage).filter(k=>k.startsWith(K+'-foto-')).forEach(k=>localStorage.removeItem(k));
const saludo=()=>ALP.nombre?`<div class="card"><h2>🌸✨ ${L('Bienvenida','Welcome')}, ${ALP.nombre}, ${L('a tu','to your')} Life Planner 2027 ✨🌸</h2><p>🌷 ${L('Que este año florezcas a tu ritmo, un pétalo a la vez.','May you bloom this year at your own pace, one petal at a time.')} 💖</p></div>`:'';
function pinta(){migra();
 if(SB&&!SES){document.documentElement.lang=IDI;$('#nav').innerHTML='';document.querySelectorAll('[data-idi]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.idi==IDI));document.querySelectorAll('main>section').forEach(s=>{s.classList.toggle('on',s.id=='personal');s.innerHTML=s.id=='personal'?saludo()+acceso():''});$('#aura')?.remove();return}
 const v=V[location.hash.slice(1)]?location.hash.slice(1):'personal',cambio=v!=VISTA;VISTA=v;
 document.documentElement.lang=IDI;document.documentElement.dataset.t=D.tema;
 document.querySelectorAll('[data-idi]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.idi==IDI));
 document.querySelectorAll('[data-modo]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.modo==D.tema));
 const bl=PLAN.findIndex(b=>b[3].some(q=>q[0]==PG));
 $('#nav').innerHTML=NAV().map(([h,t,i])=>`<a class="pe" href="#${h}"${i!=null?` data-pg="${PLAN[i][3][0][0]}"`:''}${h==v&&(i==null||i==bl)?' aria-current="page"':''}>${t}</a>`).join('');
 document.querySelectorAll('main>section').forEach(s=>{const on=s.id==v;s.classList.toggle('on',on);s.innerHTML=on?V[v]():''});
 const s=$('#'+v),img={plan:PG,habitos:'rutinas',bingo:'varios',libros:'libros',finanzas:'gastos',ajustes:'notas'}[v];
 if(img){const clave=v=='plan'?PG:v;s.classList.add('bnfoto');s.style.setProperty('--bnimg',`url("${F(clave)||new URL(B+img+'.jpg',location.href)}")`)}
 burbuja();
 if(v=='personal'){sakura();clima()}tictac();if(cambio)scrollTo(0,0)}
const listo=()=>{save();pinta()};
function tictac(){const r=$('#reloj');if(!D.foco)return;const s=Math.round((D.foco.fin-Date.now())/1000);if(s<=0){cerrarBloque();return}if(r)r.textContent=`${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`}
function cerrarBloque(){const n=D.foco.n;D.hechos[hoy()]=[...new Set([...(D.hechos[hoy()]||[]),n])];D.foco=null;listo()}
setInterval(tictac,1000);
document.addEventListener('submit',e=>{e.preventDefault();const f=e.target,d=new FormData(f),l=f.dataset.add,t=(d.get('x')||'').trim();if(f.id=='acceso')return acceder(f);if(!t)return;
 if('libro'in f.dataset){D.libros.push({id:id(),x:t,a:d.get('a').trim(),st:d.get('st'),f:d.get('f')||(d.get('st')=='leido'?hoy():''),p:d.get('p'),ok:d.get('st')=='leido'});return listo()}const v={id:id(),x:t,ok:false};
 if(l=='hab'){v.d=[];v.m=+d.get('m')}if(l=='metas')v.p=d.get('p');if(l=='gastos'){v.m=+d.get('m');v.tipo=d.get('tipo')||'g';v.cat=d.get('cat')||'otros';const h=hoy();v.f=!MES||MES==h.slice(0,7)?h:MES+'-01'}if(l=='fechas')v.f=d.get('f');(D[l]||=[]).push(v);listo()});
document.addEventListener('click',e=>{const a=e.target.closest('a[data-pg]');if(a){PG=a.dataset.pg;localStorage.setItem('alp-pg',JSON.stringify(PG));if(location.hash=='#plan')setTimeout(pinta);return}
 const b=e.target.closest('button');if(!b)return;const d=b.dataset,f=d.f||hoy();
 if(d.idi){IDI=d.idi;localStorage.setItem('alp-idioma',JSON.stringify(IDI))}
 else if(d.modo)D.tema=d.modo;
 else if(d.del){if(!confirm(L('¿Borrar?','Delete?')))return;D[d.del]=D[d.del].filter(v=>v.id!=d.id)}
 else if(d.hab){const h=D.hab.find(v=>v.id==d.hab);h.d=h.d.includes(f)?h.d.filter(z=>z!=f):[...h.d,f]}
 else if(d.tile=='agua')D.agua[f]=(D.agua[f]||0)+250;
 else if(d.tile=='todo'){$('#captura input').focus();return}
 else if(d.tile){location.hash=d.tile;return}
 else if(d.momento)D.momento=+d.momento;
 else if(d.bloque)D.foco={n:+d.bloque,fin:Date.now()+90*6e4};
 else if(d.listo)return cerrarBloque();
 else if(d.animo)D.animo[f]=+d.animo;
 else if(d.bingo){const c=D.bingo[d.bingo];if(c.x||F('b'+d.bingo)||d.bingo==12)c.ok=!c.ok;else{EDB=true;return pinta()}}
 else if('edbingo'in d){EDB=!EDB;return pinta()}
 else if(d.bfoto)return elegir('b'+d.bfoto,500);
 else if(d.foto)return elegir(d.foto,1400);
 else if(d.sinfoto){localStorage.removeItem(K+'-foto-'+d.sinfoto);return pinta()}
 else if(d.tapa)return elegir('lb'+d.tapa,400);
 else if(d.leido){const l=D.libros.find(z=>z.id==d.leido);l.st='leido';l.ok=true;l.f=hoy()}
 else if('ciudad'in d)return ciudad();
 else if(d.acc=='google'){location.href=`${SB}/auth/v1/authorize?provider=google&redirect_to=${encodeURIComponent(location.origin+location.pathname)}`;return}
 else if(d.acc=='cambiar'){creando=!creando;return pinta()}
 else if(d.acc=='salir'){subir().then(()=>rpc('salir',{t:SES})).catch(()=>{}).finally(()=>{sinFotos();cerrar()});return}
 else if(d.acc=='baja'){if(confirm(L('¿Borrar tu cuenta y todos tus datos? No se puede deshacer.','Delete your account and all your data? This cannot be undone.')))rpc('borrar_cuenta',{t:SES}).then(()=>{sinFotos();cerrar()});return}
 else if('borrar'in d){if(!confirm(L('¿Borrar todos tus datos?','Delete all your data?')))return;localStorage.removeItem(K);sinFotos();D=vacio();listo();return}
 else return;
 listo()});
document.addEventListener('input',e=>{const t=e.target,d=t.dataset;if('nota'in d)D.notas[d.nota]=t.value;else if('diario'in d)D.diario[hoy()]=t.value;else if('sueno'in d)D.sueno[hoy()]=t.value;else if('nombre'in d)D.nombre=t.value;else if(d.blq)D.bloques[d.blq]=t.value;else if('ahorro'in d)D.ahorro=+t.value;else if(d.bx)D.bingo[d.bx].x=t.value;else return;save()});
document.addEventListener('change',e=>{const t=e.target,d=t.dataset;
 if(d.ck){const v=D[d.ck].find(z=>z.id==d.id);v.ok=t.checked;if(d.ck=='libros')v.mes=new Date().getMonth();listo()}
 if('mes'in d){MES=t.value;pinta()}
 if(d.estado){D['pag_'+PG].find(z=>z.id==d.estado).s=+t.value;listo()}});
addEventListener('hashchange',pinta);
function arranca(){pinta();if(SB&&SES)bajar().then(pinta).catch(()=>{});else if(SB&&G)entrarGoogle('')}
