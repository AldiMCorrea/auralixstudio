// Cuentas: usuario y clave, código de compra para registrarse, y los datos sincronizados.
let SES=leer('alp-sesion',null),VER=leer('alp-version',0),creando=false,espera=0;
const rpc=async(f,a,jwt)=>{const r=await fetch(`${SB}/rest/v1/rpc/lp_${f}`,{method:'POST',headers:{apikey:SBKEY,'content-type':'application/json',...(jwt?{authorization:'Bearer '+jwt}:{})},body:JSON.stringify(a)});if(!r.ok)throw new Error(r.status);const t=await r.text();return t?JSON.parse(t):null};
const ERR={no:['El usuario o la clave no son correctos.','Wrong user or password.'],espera:['Demasiados intentos. Probá en 15 minutos.','Too many attempts. Try again in 15 minutes.'],
 existe:['Ese usuario ya existe.','That user already exists.'],usuario:['El usuario necesita entre 2 y 40 caracteres.','User must be 2 to 40 characters.'],clave:['La clave necesita 10 caracteres o más.','Password needs 10 characters or more.'],
 codigo:['Ese código de compra no sirve o ya se usó.','That purchase code is invalid or already used.']};
const campo=(n,t,es,en,extra='')=>`<p><label>${L(es,en)}<br><input name="${n}" type="${t}" required ${extra}></label></p>`;
// Google vuelve a esta misma página con el token después del #
let G=null;try{G=sessionStorage.getItem('alp-google')}catch{}
if(location.hash.includes('access_token=')){G=new URLSearchParams(location.hash.slice(1)).get('access_token');try{sessionStorage.setItem('alp-google',G)}catch{}history.replaceState(null,'',location.pathname)}
async function entrarGoogle(k){const m=()=>$('#aviso');
 try{const r=await rpc('google',{k},G);
  if(r.e=='falta')return;
  if(r.e!='ok')return m().textContent=ERR[r.e]?L(...ERR[r.e]):L('No se pudo. Volvé a entrar con Google.','It didn’t work. Sign in with Google again.');
  SES=r.t;guardarLS('alp-sesion',SES);G=null;sessionStorage.removeItem('alp-google');
  VER=-1;await bajar(true);pinta()}catch{G=null;try{sessionStorage.removeItem('alp-google')}catch{}pinta()}}
const acceso=()=>G?`<section class="card acceso"><h1>${L('Tu código','Your code')}</h1><p class="m">${L('Es la primera vez: poné el código de compra.','First time here: enter your purchase code.')}</p><form id="acceso">${campo('k','text','Código de compra','Purchase code','autocomplete="off"')}<p class="fila"><button class="p">${L('Entrar','Sign in')}</button></p><p class="m" id="aviso" role="status"></p></form></section>`:`<section class="card acceso"><h1>${creando?L('Creá tu cuenta','Create your account'):L('Entrar','Sign in')}</h1><p><button type="button" data-acc="google" class="google">${L('Continuar con Google','Continue with Google')}</button></p><form id="acceso">
${campo('u','text','Usuario','User','autocomplete="username" autocapitalize="none" minlength="2" maxlength="40"')}
${campo('c','password','Clave','Password',creando?'autocomplete="new-password" minlength="10"':'autocomplete="current-password"')}
${creando?campo('c2','password','Repetí la clave','Repeat password','autocomplete="new-password"')+campo('k','text','Código de compra','Purchase code','autocomplete="off"'):''}
<p class="fila"><button class="p">${creando?L('Crear cuenta','Create account'):L('Entrar','Sign in')}</button><button type="button" data-acc="cambiar">${creando?L('Ya tengo cuenta','I have an account'):L('Crear cuenta','Create account')}</button></p><p class="m" id="aviso" role="status"></p></form></section>`;
function cerrar(){['alp-sesion','alp-version',K].forEach(k=>{try{localStorage.removeItem(k)}catch{}});location.reload()}
async function acceder(f){const d=new FormData(f),m=$('#aviso');
 if(G)return entrarGoogle(d.get('k'));
 if(creando&&d.get('c')!=d.get('c2'))return m.textContent=L('Las claves no coinciden.','Passwords don’t match.');
 m.textContent=L('Un momento…','One moment…');
 try{const a={u:d.get('u'),c:d.get('c')};const r=await rpc(creando?'crear_cuenta':'entrar',creando?{...a,k:d.get('k')}:a);
  if(r.e!='ok')return m.textContent=ERR[r.e]?L(...ERR[r.e]):L('No se pudo.','It didn’t work.');
  SES=r.t;guardarLS('alp-sesion',SES);
  if(creando){VER=0;guardarLS('alp-version',0);await subir()}else{D=vacio();await bajar(true)}
  pinta()}catch{m.textContent=L('No se pudo conectar. Probá de nuevo.','Couldn’t connect. Try again.')}}
async function bajar(primera){const r=await rpc('leer',{t:SES,v:primera?-1:VER});if(r.e=='sesion')return cerrar();VER=r.v;guardarLS('alp-version',VER);if(r.d&&Array.isArray(r.d.hab)){D={...vacio(),...limpia(r.d)};guardarLS(K,D)}else if(primera&&!r.v)await subir()}
let cola=Promise.resolve();
const subir=()=>cola=cola.then(async()=>{const r=await rpc('guardar',{t:SES,d:D,v:VER});
 if(r.e=='ok'){VER=r.v;guardarLS('alp-version',VER)}else if(r.e=='sesion')cerrar();else if(r.e=='viejo'){await bajar();pinta();alert(L('Había cambios de otro aparato. Los cargué; repetí lo último.','There were changes from another device. I loaded them; redo your last change.'))}}).catch(()=>{});
const sincronizar=()=>{if(!SB||!SES)return;clearTimeout(espera);espera=setTimeout(subir,800)};
