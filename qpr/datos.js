// ===== CONFIGURACIÓN: cuando estén la base nueva y el dominio, se cambia solo acá =====
const DB={url:'',clave:''};                       // url: https://XXXX.supabase.co   clave: la publicable, nunca la secreta
const SITIO='https://auralixstudio.com/qpr/';     // a esta dirección apuntan los QR y los NFC. No imprimir ninguno hasta tener el dominio final
const LOCAL=location.hostname=='127.0.0.1',PRUEBA=!LOCAL&&!DB.url,BASE=LOCAL?'/rpc/':DB.url+'/rest/v1/rpc/',PUB=DB.clave,AYUDA='5493517892061';
async function rpc(f,a={}){if(PRUEBA)return demo(f,a);const c=new AbortController,t=setTimeout(()=>c.abort(),15000);try{const r=await fetch(BASE+f,{method:'POST',headers:{'content-type':'application/json',apikey:PUB},body:JSON.stringify(a),signal:c.signal,referrerPolicy:'no-referrer'});if(!r.ok)throw Error(r.status);const x=await r.text();return x?JSON.parse(x):null}finally{clearTimeout(t)}}
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)],esc=t=>String(t??'').trim().replace(/[&<>"']/g,c=>`&#${c.charCodeAt()};`);
const guardado=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);v===null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch{return null}};
// número para wa.me: un celular argentino de 10 dígitos pasa a 549...
function celu(t){t=String(t||'').trim();let d=t.replace(/\D/g,'');if(t.startsWith('+')&&!d.startsWith('54'))return d;d=d.replace(/^0+/,'');if(d.startsWith('54')&&d.length>=12)d=d.slice(2).replace(/^9/,'');d=d.replace(/^0/,'');if(d.length==12)d=d.replace(/^(\d{2,4})15(\d{6,8})$/,(m,a,b)=>a.length+b.length==10?a+b:m);return d.length==10?'549'+d:d}
// para llamar: +54 y 10 dígitos, sirve para celulares y fijos
const llamar=n=>'tel:+'+celu(n).replace(/^549(\d{10})$/,'54$1');
const wa=(n,t)=>`https://wa.me/${celu(n)}?text=${encodeURIComponent(t)}`,foto=f=>/^data:image\/jpeg;base64,[A-Za-z0-9+\/]+=*$/.test(f||'')?f:'';
function edad(n){n=+n;const a=new Date().getFullYear()-n;return!n||a<0||a>60?'':a<1?'menos de 1 año':a==1?'1 año':a+' años'}
const ficha=id=>`${SITIO}v#${id}`;

// ===== MODO PRUEBA: sin base, todo queda en este navegador =====
async function demo(f,a){const K='qpr-prueba',C='QPR-7K4MD',g=()=>{try{return JSON.parse(guardado(K))}catch{return null}},h=async t=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('qpr'+t)))].map(x=>x.toString(16).padStart(2,'0')).join('');
 const b=g()||{clave:null,placas:[{id:'PRUEBA22',etiqueta:'',producto:'chapita',datos:{},ver:{},foto:null,perdida:false,activa:false,avisos:[]}]},s=()=>{try{localStorage.setItem(K,JSON.stringify(b));return true}catch{return false}},E=estado=>({estado}),p=b.placas.find(x=>x.id==(a.p_id||'').toUpperCase()),dentro=a.p_token=='prueba'&&b.clave;
 await new Promise(r=>setTimeout(r,250));
 if(f=='qpr_entrar'){if(a.p_codigo!=C)return E('no');if(!b.clave)return E('crear');if(!a.p_clave)return E('clave');return await h(a.p_clave)==b.clave?{estado:'ok',token:'prueba'}:E('mal')}
 if(f=='qpr_crear_clave'){if(a.p_codigo!=C||b.clave)return E('no');b.clave=await h(a.p_clave);s();return{estado:'ok',token:'prueba'}}
 if(f=='qpr_ver'){if(!p)return E('no');if(!p.activa)return E('nueva');const d={...p.datos};if(!p.ver.cuidados)delete d.alergia,delete d.remedio,delete d.caracter;if(!p.ver.vete)delete d.vete,delete d.vete_tel;if(!p.ver.barrio)delete d.barrio;return{...d,estado:'lista',perdida:p.perdida,foto:p.foto}}
 if(f=='qpr_registrar'){if(!p||!p.activa)return false;p.avisos=[{cuando:new Date().toISOString(),tipo:a.p_tipo,lat:a.p_lat,lng:a.p_lng},...p.avisos].slice(0,8);return s()}
 if(f=='qpr_salir')return null;
 if(!dentro)return E('salir');
 if(f=='qpr_mis')return{estado:'ok',pedido:C,placas:b.placas};
 if(!p)return E('no');
 if(f=='qpr_guardar'){p.datos=Object.fromEntries(Object.entries(a.p_datos).map(([k,v])=>[k,String(v||'').trim()]).filter(x=>x[1]));p.ver=a.p_ver;if(a.p_foto)p.foto=a.p_foto;p.activa=true;return E(s()?'ok':'no')}
 if(f=='qpr_perdida'){p.perdida=a.p_si;s();return E('ok')}
 if(f=='qpr_borrar'){Object.assign(p,{datos:{},ver:{},foto:null,perdida:false,activa:false,avisos:[]});s();return E('ok')}
 return E('no')}
if(PRUEBA)document.body.insertAdjacentHTML('afterbegin','<p style="background:#3f666b;color:#fff;text-align:center;font:600 16px/1.4 Raleway,sans-serif;padding:12px 20px;margin:0">Versión de prueba. Lo que cargues queda solo en este dispositivo.</p>');
