// fotos propias (quedan en este aparato), clima, libros, finanzas, bingo y la burbuja de voz
const F=k=>leer(K+'-foto-'+k,'');
function elegir(k,ancho){const i=document.createElement('input');i.type='file';i.accept='image/*';
 i.onchange=async()=>{try{const b=await createImageBitmap(i.files[0]),e=Math.min(1,ancho/b.width),c=document.createElement('canvas');c.width=b.width*e;c.height=b.height*e;c.getContext('2d').drawImage(b,0,0,c.width,c.height);
  localStorage.setItem(K+'-foto-'+k,JSON.stringify(c.toDataURL('image/jpeg',.8)));pinta()}catch{alert(L('No pude guardar esa foto.','I couldn’t save that photo.'))}};i.click()}
const edFoto=(k,def)=>`<div class="bned"><button type="button" data-foto="${k}">✏️ ${L('Cambiar banner','Change banner')}</button>${F(k)?` <button type="button" data-sinfoto="${k}">${L('Volver al original','Restore original')}</button>`:''}</div>`;

// ---- clima: solo si la persona elige una ciudad ----
const CIELO=[[0,'☀️','despejado','clear'],[2,'🌤️','algo nublado','partly cloudy'],[3,'☁️','nublado','cloudy'],[48,'🌫️','niebla','fog'],[67,'🌧️','lluvia','rain'],[77,'❄️','nieve','snow'],[82,'🌧️','chaparrones','showers'],[99,'⛈️','tormenta','thunderstorm']];
let CL={t:0,h:''};
async function clima(){const c=$('#clima');if(!c||!D.clima)return;if(CL.h&&CL.k==D.clima.n+IDI&&Date.now()-CL.t<18e5)return void(c.innerHTML=CL.h);
 try{const r=await(await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${+D.clima.lat}&longitude=${+D.clima.lon}&current=temperature_2m,weather_code&daily=temperature_2m_max,temperature_2m_min&forecast_days=1&timezone=auto`,{signal:AbortSignal.timeout(10000)})).json(),k=CIELO.find(z=>r.current.weather_code<=z[0])||CIELO[0];
  CL={t:Date.now(),k:D.clima.n+IDI,h:`<i class="cl-ic" aria-hidden="true">${k[1]}</i><b>${Math.round(r.current.temperature_2m)}°</b><span>${esc(D.clima.n)}, ${L(k[2],k[3])}<small>${Math.round(r.daily.temperature_2m_min[0])}° / ${Math.round(r.daily.temperature_2m_max[0])}°</small></span>`};
  if($('#clima'))$('#clima').innerHTML=CL.h}catch{c.textContent=D.clima.n+L(': sin datos',': no data')}}
const cartel=()=>`<div id="cartel">${D.clima?`<button type="button" class="cl-t" id="clima" data-ciudad>${esc(D.clima.n)}…</button>`:`<button type="button" data-ciudad>📍 ${L('Elegí tu ciudad para ver el clima','Pick your city for the weather')}</button>`}</div>`;
async function ciudad(){const n=(prompt(L('Tu ciudad','Your city'),D.clima?.n||D.ciudad||'')||'').trim();if(!n)return;
 try{const r=await(await fetch('https://geocoding-api.open-meteo.com/v1/search?count=1&language='+IDI+'&name='+encodeURIComponent(n),{signal:AbortSignal.timeout(10000)})).json(),z=r.results?.[0];if(!z)return alert(L('No encontré esa ciudad.','City not found.'));D.clima={n:z.name,lat:z.latitude,lon:z.longitude};CL.t=0;listo()}catch{alert(L('Sin conexión.','No connection.'))}}

// ---- libros ----
const EST=[['quiero','Quiero leer','Want to read'],['leyendo','Leyendo','Reading'],['leido','Leído','Read']];
const stDe=b=>b.st||(b.ok?'leido':'quiero'),mesDe=b=>b.f?+b.f.slice(5,7)-1:b.mes;
const leidos=()=>D.libros.filter(b=>stDe(b)=='leido');
function vistaLibros(){const y=hoy().slice(0,4),mes=new Date().getMonth(),ley=leidos();
 return`<h1>${L('Mis libros','My books')}</h1>${edFoto('libros')}<p>${L('Meta: un libro por mes.','Goal: one book a month.')} <b>${ley.length} ${L('de','of')} 12</b></p><progress max="12" value="${ley.length}" style="width:100%" aria-label="${L('Libros leídos','Books read')}"></progress>
<div id="lbmes">${Array.from({length:12},(_,i)=>{const l=ley.filter(b=>mesDe(b)==i),t=l.map(b=>F('lb'+b.id)).find(Boolean);return`<div class="mes${l.length?' ok':''}">${t?`<img class="aura-tapa" src="${t}" alt="">`:''}<b>${new Date(y,i,1).toLocaleDateString(IDI,{month:'long'})}</b><div class="pila">${l.map(b=>`<button type="button" data-tapa="${b.id}" title="${esc(b.x)}">${F('lb'+b.id)?`<img src="${F('lb'+b.id)}" alt="${esc(b.x)}">`:'<i>📕<br>'+esc(b.x)+'</i>'}</button>`).join('')||`<i>${i<=mes?'📖':'✨'}</i>`}</div></div>`}).join('')}</div>
<form class="card fila" data-libro><input name="x" required placeholder="${L('Título','Title')}" aria-label="${L('Título','Title')}"><input name="a" placeholder="${L('Autor','Author')}" aria-label="${L('Autor','Author')}"><select name="st" aria-label="${L('Estado','Status')}">${EST.map(e=>`<option value="${e[0]}">${L(e[1],e[2])}</option>`).join('')}</select><input type="date" name="f" aria-label="${L('Fecha en que lo terminé','Date finished')}"><select name="p" aria-label="${L('Puntaje','Rating')}"><option value="">${L('Puntaje','Rating')}</option>${[1,2,3,4,5].map(n=>`<option value="${n}">${'★'.repeat(n)}</option>`).join('')}</select><button class="p">${agregar}</button></form>
${EST.map(([k,es,en])=>{const l=D.libros.filter(b=>stDe(b)==k);return l.length?`<h2 class="sub">${L(es,en)} (${l.length})</h2><ul class="pl">${l.map(b=>`<li><span>${esc(b.x)}${b.a?' · '+esc(b.a):''} ${'★'.repeat(+b.p||0)}</span>${k!='leido'?`<button type="button" data-leido="${b.id}">${L('Ya lo leí','I read it')}</button>`:''}<button type="button" data-tapa="${b.id}">${L('Tapa','Cover')}</button>${x('libros',b.id)}</li>`).join('')}</ul>`:''}).join('')||`<p class="m">${L('Todavía no hay nada acá.','Nothing here yet.')}</p>`}`}

// ---- finanzas ----
const CATS=[['casa','🏡','Casa','Home'],['comida','🥑','Comida','Food'],['transporte','🚌','Transporte','Transport'],['salud','💊','Salud','Health'],['gustos','🎀','Gustos','Treats'],['estudio','📚','Estudio','Study'],['otros','✨','Otros','Other']];
let MES='';
const delMes=m=>D.gastos.filter(g=>g.f.startsWith(m)),suma=(l,ing)=>l.filter(g=>(g.tipo=='i')==ing).reduce((s,g)=>s+g.m,0);
function vistaFinanzas(){const m=MES||hoy().slice(0,7),l=delMes(m).sort((a,b)=>a.f<b.f?1:-1),ing=suma(l,true),gas=suma(l,false),meta=+D.ahorro||0;
 const C=(t,v)=>`<div class="card"><small>${t}</small><h2>${v}</h2></div>`;
 return`<h1>${L('Mis finanzas','My finances')}</h1>${edFoto('finanzas')}<p class="fila"><label>${L('Mes','Month')} <input type="month" data-mes value="${m}"></label></p>
<div class="tarjetas">${C(L('Ingresos','Income'),plata(ing))}${C(L('Gastos','Expenses'),plata(gas))}${C(L('Queda','Left'),plata(ing-gas))}<div class="card"><small>${L('Meta de ahorro','Savings goal')}</small><p><input type="number" min="0" data-ahorro value="${meta||''}" aria-label="${L('Meta de ahorro','Savings goal')}"></p>${meta?`<progress max="${meta}" value="${Math.max(0,ing-gas)}"></progress><small>${Math.max(0,Math.round((ing-gas)/meta*100))}%</small>`:''}</div></div>
<form class="card fila" data-add="gastos"><input name="x" required placeholder="${L('Concepto','What for')}" aria-label="${L('Concepto','What for')}"><input type="number" name="m" required min="0" step="0.01" placeholder="${L('Monto','Amount')}" aria-label="${L('Monto','Amount')}"><select name="tipo" aria-label="${L('Tipo','Type')}"><option value="g">${L('Gasto','Expense')}</option><option value="i">${L('Ingreso','Income')}</option></select><select name="cat" aria-label="${L('Categoría','Category')}">${CATS.map(c=>`<option value="${c[0]}">${c[1]} ${L(c[2],c[3])}</option>`).join('')}</select><button class="p">${agregar}</button></form>
${gas?`<div class="card"><h2>${L('En qué se fue','Where it went')}</h2><ul class="pil">${CATS.map(c=>{const s=l.filter(g=>g.tipo!='i'&&(g.cat||'otros')==c[0]).reduce((a,g)=>a+g.m,0);return s?`<li><span>${c[1]} ${L(c[2],c[3])}</span><progress max="${gas}" value="${s}"></progress><small>${plata(s)}</small></li>`:''}).join('')}</ul></div>`:''}
<ul class="pl">${l.map(g=>`<li><small>${g.f.slice(8)}/${g.f.slice(5,7)}</small><span>${(CATS.find(c=>c[0]==g.cat)||CATS[6])[1]} ${esc(g.x)}</span><b>${g.tipo=='i'?'+':'−'} ${plata(g.m)}</b>${x('gastos',g.id)}</li>`).join('')}</ul>`}

// ---- bingo con fotos ----
let EDB=false;
function vistaBingo(){return`<h1>Goal bingo 2027</h1>${edFoto('bingo')}<p class="m">${D.bingo.filter(c=>c.ok).length} ${L('de','of')} 25</p><p><button type="button" data-edbingo>${EDB?L('Listo','Done'):L('Editar mi bingo','Edit my bingo')}</button></p><div id="bgg" class="${EDB?'ed':''}">${D.bingo.map((c,i)=>{const f=F('b'+i),st=f?` style="background-image:linear-gradient(rgba(0,0,0,.3),rgba(0,0,0,.3)),url(${f});background-size:cover;background-position:center;color:#fff"`:'';
 if(EDB)return`<div class="bc"${st}><textarea data-bx="${i}" maxlength="40" aria-label="${L('Reto','Challenge')} ${i+1}">${esc(c.x)}</textarea><span><button type="button" data-bfoto="${i}">📷</button>${f?`<button type="button" data-sinfoto="b${i}">✕</button>`:''}</span></div>`;
 const libre=i==12&&!c.x&&!f;return`<button type="button" class="bc${c.ok?' ok':''}${libre?' libre':''}"${st} data-bingo="${i}" aria-pressed="${c.ok}">${libre?'<b>★</b>'+L('Libre','Free'):(c.ok?'✓ ':'')+(esc(c.x)||(f?'':'+'))}</button>`}).join('')}</div>`}

// ---- burbuja: anota por texto o por voz, sin IA ----
function burbuja(){let c=$('#aura');if(c)return c;c=document.createElement('div');c.id='aura';
 c.innerHTML=`<div class="apan" hidden><p class="adi" role="status"></p><form class="afo"><input autocomplete="off" aria-label="Aura"><button class="p">OK</button><button type="button" class="mic">🎙️</button></form></div><button type="button" class="orbe" aria-label="Aura"><i></i><i></i><i></i></button>`;document.body.append(c);
 const pan=c.querySelector('.apan'),di=c.querySelector('.adi'),inp=c.querySelector('input'),mic=c.querySelector('.mic'),Rec=window.SpeechRecognition||window.webkitSpeechRecognition;
 const dice=(t,voz)=>{di.textContent=t;if(voz&&window.speechSynthesis){speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang=L('es-AR','en-US');speechSynthesis.speak(u)}};
 const ayuda=()=>L('Decime: “agregar comprar flores”, “nota …”, “agua” o “gasté 500 café”.','Say: “add buy flowers”, “note …”, “water” or “spent 5 coffee”.');
 const hacer=(t,voz)=>{t=t.trim();if(!t)return;let m,r;const f=hoy();
  if(m=t.match(/^(?:gast[éeo]|spent)\s+\$?\s*([\d.,]+)\s*(?:en |on )?(.*)/i)){const n=parseFloat(m[1].replace(/\./g,'').replace(',','.'));D.gastos.push({id:id(),x:m[2]||L('Gasto','Expense'),m:n,f,tipo:'g',cat:'otros'});r=L('Anoté el gasto: ','Logged: ')+plata(n)}
  else if(m=t.match(/^(?:nota|note)\s+(.+)/i)){D.notas.notas=(D.notas.notas?D.notas.notas+'\n':'')+m[1];r=L('Guardado en Notas.','Saved to Notes.')}
  else if(m=t.match(/^(?:agreg\S*|anot\S*|add)\s+(.+)/i)){D.todo.push({id:id(),x:m[1],ok:false});r=L('Sumado a tu to-do.','Added to your to-do.')}
  else if(/^(tom[éa]\s+)?(un\s+)?(vaso de\s+)?(agua|water)$/i.test(t)){D.agua[f]=(D.agua[f]||0)+250;r=L('Sumé 250 ml.','Added 250 ml.')}
  else{const h=D.hab.filter(z=>z.d.includes(f)).length;r=L(`Hoy llevás ${h} de ${D.hab.length} hábitos y ${D.todo.filter(z=>!z.ok).length} pendientes. `,`Today: ${h} of ${D.hab.length} habits and ${D.todo.filter(z=>!z.ok).length} to-dos. `)+ayuda()}
  inp.value='';listo();dice(r,voz)};
 c.querySelector('.orbe').onclick=()=>{pan.hidden=!pan.hidden;if(!pan.hidden){inp.placeholder=L('Escribime…','Type here…');dice(ayuda());inp.focus()}};
 c.querySelector('form').onsubmit=e=>{e.preventDefault();e.stopPropagation();hacer(inp.value)};
 mic.hidden=!Rec;mic.setAttribute('aria-label',L('Hablar','Speak'));
 mic.onclick=()=>{const r=new Rec();r.lang=L('es-AR','en-US');r.onresult=e=>hacer(e.results[0][0].transcript,true);r.onerror=()=>dice(L('No te pude escuchar.','I couldn’t hear you.'));c.dataset.e='oye';r.onend=()=>c.dataset.e='';r.start();dice(L('Te escucho…','Listening…'))};
 return c}
