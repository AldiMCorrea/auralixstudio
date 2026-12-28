// Datos y funciones que comparten la carta y el panel. En la demo todo vive en este navegador (localStorage).
const CLAVE='menu-nfc-mesabrava-2';
const CATS=[['entradas','Para empezar','To start'],['principales','Principales','Mains'],['postres','Postres','Desserts'],['bebidas','Bebidas','Drinks']];
// Foto grande o chica (m). Las que sube el restaurante quedan en x.foto.
const foto=(x,m)=>x.foto||(x.f?`../img/${m?'m/':''}${x.f}.jpg`:'');
const G={guar:{n:['Guarnición','Side'],o:[['Papas fritas','Fries'],['Ensalada','Salad'],['Puré','Mashed potatoes']]},coc:{n:['Punto de cocción','How do you want it cooked?'],o:[['Jugoso','Rare'],['A punto','Medium'],['Bien cocido','Well done']]},};
// n: nombre, d: detalle [español, inglés]; v: vegetariano, st: sin TACC; g: opciones
const BASE={dia:'entrana',mesas:8,pedir:true,mozo:true,wifi:['MesaBrava','brava2026'],num:1,pedidos:[],avisos:[],platos:[
{id:'empanadas',c:'entradas',n:['Empanadas de carne','Beef empanadas'],d:['Dos, cortadas a cuchillo','Two, hand-cut beef'],p:5800,f:'empanadas'},
{id:'papas',c:'entradas',n:['Papas con parmesano','Parmesan fries'],d:['Con perejil, para compartir','With parsley, to share'],p:7400,v:1,f:'papas'},
{id:'bruschettas',c:'entradas',n:['Bruschettas','Bruschetta'],d:['Tomate, aceitunas y perejil','Tomato, olives and parsley'],p:7900,v:1,f:'bruschettas'},
{id:'ensalada',c:'entradas',n:['Ensalada de la huerta','Garden salad'],d:['Palta, garbanzos y batata','Avocado, chickpeas, sweet potato'],p:9800,v:1,st:1,f:'ensalada'},
{id:'entrana',c:'principales',n:['Entraña a las brasas','Grilled skirt steak'],d:['Con la guarnición que elijas','With your choice of side'],p:21500,f:'entrana',g:['coc','guar']},
{id:'milanesa',c:'principales',n:['Milanesa napolitana','Milanesa napolitana'],d:['Salsa de tomate, jamón, muzzarella y orégano','Breaded beef, tomato sauce, ham, mozzarella, oregano'],p:14900,f:'milanesa',g:['guar']},
{id:'brochettes',c:'principales',n:['Parrillada de brochettes','Mixed grill skewers'],d:['Carne y pollo con papas, para dos','Beef and chicken with potatoes, for two'],p:32800,f:'brochettes'},
{id:'salmon',c:'principales',n:['Salmón grillado','Grilled salmon'],d:['Sobre espinaca, con verduras frescas','On spinach, with fresh vegetables'],p:23900,f:'salmon'},
{id:'cintas',c:'principales',n:['Cintas con carne y hongos','Tagliatelle with beef and mushrooms'],d:['Tomates secos y espinaca','Sun-dried tomatoes and spinach'],p:16400,f:'cintas'},
{id:'risotto',c:'principales',n:['Risotto de hongos','Mushroom risotto'],d:['Con queso y hierbas frescas','With cheese and fresh herbs'],p:13800,v:1,st:1,f:'risotto'},
{id:'penne',c:'principales',n:['Penne a la boloñesa','Penne bolognese'],d:['Carne, tomate y queso rallado','Beef, tomato and grated cheese'],p:13200,f:'penne'},
{id:'brownie',c:'postres',n:['Brownie con helado','Brownie with ice cream'],d:['Tibio, con salsa de chocolate','Warm, with chocolate sauce'],p:6900,v:1,f:'brownie'},
{id:'cheesecake',c:'postres',n:['Cheesecake','Cheesecake'],d:['Con arándanos','With blueberries'],p:7200,v:1,f:'cheesecake'},
{id:'helado',c:'postres',n:['Copa helada','Ice cream sundae'],d:['Crema, caramelo y barquillos','Cream, caramel and wafers'],p:6400,v:1,f:'helado'},
{id:'limonada',c:'bebidas',n:['Limonada con menta','Mint lemonade'],d:['Vaso grande','Large glass'],p:4200,v:1,st:1,f:'limonada'},
{id:'malbec',c:'bebidas',n:['Copa de malbec','Glass of malbec'],d:['Vino de la casa','House wine'],p:5900,f:'malbec'},
{id:'chopp',c:'bebidas',n:['Chopp rubio','Draft lager'],d:['Medio litro','Half litre'],p:5200,f:'chopp'},
{id:'negroni',c:'bebidas',n:['Negroni','Negroni'],d:['Gin, vermut rojo y bitter','Gin, red vermouth and bitter'],p:7600,f:'negroni'},
{id:'agua',c:'bebidas',n:['Agua','Water'],d:['Con o sin gas, 500 ml','Still or sparkling, 500 ml'],p:2600,v:1,st:1,f:'agua'},
{id:'cafe',c:'bebidas',n:['Café espresso','Espresso'],d:['Recién molido','Freshly ground'],p:2900,v:1,st:1,f:'cafe'}]};
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const plata=n=>'$'+Math.round(n).toString().replace(/\B(?=(\d{3})+$)/g,'.');
let crudo=null;
function leer(){try{crudo=localStorage.getItem(CLAVE);const x=JSON.parse(crudo);if(x&&x.platos)return x}catch(e){}return structuredClone(BASE)}
function guardar(x){crudo=JSON.stringify(x);try{localStorage.setItem(CLAVE,crudo);return true}catch(e){return false}}
// Siempre relee antes de escribir, así la carta y el panel no se pisan.
function cambiar(f){E=leer();f(E);if(guardar(E))return true;E=leer();return false}
let E=leer();
function alCambiar(f){const m=()=>{let a;try{a=localStorage.getItem(CLAVE)}catch(e){return}if(a!==crudo){E=leer();f()}};addEventListener('storage',m);setInterval(m,1000)}
// Redibuja sin perder el foco del teclado
function pinta(el,h){if(el._h===h)return;const k=el.contains(document.activeElement)&&document.activeElement.dataset.k;el._h=h;el.innerHTML=h;if(k)el.querySelector(`[data-k="${CSS.escape(k)}"]`)?.focus({preventScroll:true})}
const total=l=>l.reduce((a,x)=>a+x.p*x.q,0);
const ico=(d)=>`<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I={mozo:ico('<path d="M4 17a8 8 0 0 1 16 0zM3 20h18M12 9V6M10 6h4"/>'),cuenta:ico('<path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6"/>'),wifi:ico('<path d="M3 9.500a13 13 0 0 1 18 0M6.200 13a8.500 8.500 0 0 1 11.600 0M9.300 16.400a4 4 0 0 1 5.400 0M12 19.500h.01"/>'),x:ico('<path d="M6 6l12 12M18 6L6 18"/>'),ok:ico('<path d="M5 12.500l4.500 4.500L19 7.500"/>')};
const FUEGO='<svg viewBox="0 0 24 24" fill="#e39a55" aria-hidden="true"><path d="M12.600 1.500c.6 3.300-1 4.900-2.700 6.800C8.200 10.200 6 12.300 6 15.700A6.200 6.200 0 0 0 12 22a6.200 6.200 0 0 0 6-6.300c0-2.600-1.200-4.700-2.600-6.100-.2 1.500-.8 2.500-1.900 3.100.7-4-.1-8.600-.9-11.200z"/></svg>';
