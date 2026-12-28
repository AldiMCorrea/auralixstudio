// Datos y funciones que comparten la carta y el panel. En la demo todo vive en este navegador (localStorage).
const CLAVE='menu-nfc-mesabrava-3';
// Textos en [español, inglés, portugués]
const CATS=[['entradas',['Para empezar','To start','Para começar']],['principales',['Principales','Mains','Principais']],['postres',['Postres','Desserts','Sobremesas']],['bebidas',['Bebidas','Drinks','Bebidas']]];
const G={guar:{n:['Guarnición','Side','Acompanhamento'],o:[['Papas fritas','Fries','Batata frita'],['Ensalada','Salad','Salada'],['Puré','Mashed potatoes','Purê']]},coc:{n:['Punto de cocción','How would you like it cooked?','Ponto da carne'],o:[['Jugoso','Rare','Malpassado'],['A punto','Medium','Ao ponto'],['Bien cocido','Well done','Bem passado']]}};
const HUEVO=['Huevo frito','Fried egg','Ovo frito',1800],QUESO=['Queso extra','Extra cheese','Queijo extra',1500],CHIMI=['Chimichurri','Chimichurri','Chimichurri',900];
// n nombre, d detalle, p precio, f foto, v vegetariano, st sin TACC, g opciones, ex agregados, va va bien con, t minutos
const PLATOS=[
{id:'empanadas',c:'entradas',n:['Empanadas de carne','Beef empanadas','Empanadas de carne'],d:['Dos, cortadas a cuchillo','Two, hand-cut beef','Duas, carne cortada na faca'],p:5800,f:'empanadas',t:10,va:['chopp']},
{id:'papas',c:'entradas',n:['Papas con parmesano','Parmesan fries','Batatas com parmesão'],d:['Con perejil, para compartir','With parsley, to share','Com salsinha, para compartilhar'],p:7400,v:1,f:'papas',t:10,va:['chopp']},
{id:'bruschettas',c:'entradas',n:['Bruschettas','Bruschetta','Bruschettas'],d:['Tomate, aceitunas y perejil','Tomato, olives and parsley','Tomate, azeitonas e salsinha'],p:7900,v:1,f:'bruschettas',t:8,va:['negroni']},
{id:'ensalada',c:'entradas',n:['Ensalada de la huerta','Garden salad','Salada da horta'],d:['Palta, garbanzos y batata','Avocado, chickpeas, sweet potato','Abacate, grão-de-bico e batata-doce'],p:9800,v:1,st:1,f:'ensalada',t:8,va:['limonada']},
{id:'entrana',c:'principales',n:['Entraña a las brasas','Grilled skirt steak','Fraldinha na brasa'],d:['Con la guarnición que elijas','With your choice of side','Com o acompanhamento que preferir'],p:21500,f:'entrana',g:['coc','guar'],ex:[CHIMI,HUEVO],t:22,va:['malbec','papas']},
{id:'milanesa',c:'principales',n:['Milanesa napolitana','Milanesa napolitana','Milanesa à napolitana'],d:['Salsa de tomate, jamón, muzzarella y orégano','Breaded beef, tomato sauce, ham, mozzarella, oregano','Molho de tomate, presunto, muçarela e orégano'],p:14900,f:'milanesa',g:['guar'],ex:[HUEVO,QUESO],t:18,va:['chopp','limonada']},
{id:'brochettes',c:'principales',n:['Parrillada de brochettes','Mixed grill skewers','Espetinhos na brasa'],d:['Carne y pollo con papas, para dos','Beef and chicken with potatoes, for two','Carne e frango com batatas, para dois'],p:32800,f:'brochettes',ex:[CHIMI],t:25,va:['malbec','ensalada']},
{id:'salmon',c:'principales',n:['Salmón grillado','Grilled salmon','Salmão grelhado'],d:['Sobre espinaca, con verduras frescas','On spinach, with fresh vegetables','Sobre espinafre, com legumes frescos'],p:23900,f:'salmon',t:18,va:['limonada','agua']},
{id:'cintas',c:'principales',n:['Cintas con carne y hongos','Tagliatelle with beef and mushrooms','Tagliatelle com carne e cogumelos'],d:['Tomates secos y espinaca','Sun-dried tomatoes and spinach','Tomate seco e espinafre'],p:16400,f:'cintas',ex:[QUESO],t:16,va:['malbec']},
{id:'risotto',c:'principales',n:['Risotto de hongos','Mushroom risotto','Risoto de cogumelos'],d:['Con queso y hierbas frescas','With cheese and fresh herbs','Com queijo e ervas frescas'],p:13800,v:1,st:1,f:'risotto',ex:[QUESO],t:20,va:['malbec','agua']},
{id:'penne',c:'principales',n:['Penne a la boloñesa','Penne bolognese','Penne à bolonhesa'],d:['Carne, tomate y queso rallado','Beef, tomato and grated cheese','Carne, tomate e queijo ralado'],p:13200,f:'penne',ex:[QUESO],t:14,va:['malbec']},
{id:'brownie',c:'postres',n:['Brownie con helado','Brownie with ice cream','Brownie com sorvete'],d:['Tibio, con salsa de chocolate','Warm, with chocolate sauce','Morno, com calda de chocolate'],p:6900,v:1,f:'brownie',t:7,va:['cafe']},
{id:'cheesecake',c:'postres',n:['Cheesecake','Cheesecake','Cheesecake'],d:['Con arándanos','With blueberries','Com mirtilos'],p:7200,v:1,f:'cheesecake',t:4,va:['cafe']},
{id:'helado',c:'postres',n:['Copa helada','Ice cream sundae','Taça de sorvete'],d:['Crema, caramelo y barquillos','Cream, caramel and wafers','Creme, caramelo e canudinhos'],p:6400,v:1,f:'helado',t:5,va:['cafe']},
{id:'limonada',c:'bebidas',n:['Limonada con menta','Mint lemonade','Limonada com hortelã'],d:['Vaso grande','Large glass','Copo grande'],p:4200,v:1,st:1,f:'limonada',t:4},
{id:'malbec',c:'bebidas',n:['Copa de malbec','Glass of malbec','Taça de malbec'],d:['Vino de la casa','House wine','Vinho da casa'],p:5900,f:'malbec',t:3},
{id:'chopp',c:'bebidas',n:['Chopp rubio','Draft lager','Chope claro'],d:['Medio litro','Half litre','Meio litro'],p:5200,f:'chopp',t:3},
{id:'negroni',c:'bebidas',n:['Negroni','Negroni','Negroni'],d:['Gin, vermut rojo y bitter','Gin, red vermouth and bitter','Gim, vermute tinto e bitter'],p:7600,f:'negroni',t:5},
{id:'agua',c:'bebidas',n:['Agua','Water','Água'],d:['Con o sin gas, 500 ml','Still or sparkling, 500 ml','Com ou sem gás, 500 ml'],p:2600,v:1,st:1,f:'agua',t:2},
{id:'cafe',c:'bebidas',n:['Café espresso','Espresso','Café expresso'],d:['Recién molido','Freshly ground','Moído na hora'],p:2900,v:1,st:1,f:'cafe',t:3}];
// Un día de ventas de ejemplo para que el resumen no arranque vacío (el panel lo dice y se puede ocultar)
const EJEMPLO=[[12,'empanadas milanesa chopp'],[13,'penne penne agua agua'],[13,'milanesa milanesa limonada chopp helado'],[13,'ensalada salmon agua cafe'],[13,'entrana malbec cafe'],[14,'cintas risotto malbec malbec'],[14,'milanesa agua brownie'],[15,'cheesecake cafe cafe'],[17,'cafe cafe brownie'],[20,'papas chopp chopp'],[20,'empanadas empanadas entrana milanesa malbec chopp'],[21,'brochettes ensalada malbec malbec cheesecake'],[21,'entrana entrana papas malbec malbec brownie'],[21,'milanesa penne limonada chopp'],[21,'salmon risotto malbec agua'],[21,'bruschettas negroni negroni'],[22,'brochettes papas chopp chopp helado helado'],[22,'entrana cintas malbec malbec cafe cafe'],[22,'milanesa milanesa chopp chopp'],[23,'negroni negroni papas'],[23,'cheesecake cafe']].map(([h,s],i)=>{const l=[];s.split(' ').forEach(id=>{const y=l.find(z=>z.id==id),x=PLATOS.find(x=>x.id==id);y?y.q++:l.push({id,n:x.n[0],p:x.p,q:1})});return{h,m:i%8+1,l,ej:1}});
const BASE={dia:'entrana',mesas:8,pedir:true,mozo:true,wifi:['MesaBrava','brava2026'],num:1,pedidos:[],avisos:[],ventas:EJEMPLO,platos:PLATOS};
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const plata=n=>'$'+Math.round(n).toString().replace(/\B(?=(\d{3})+$)/g,'.');
const copia=x=>JSON.parse(JSON.stringify(x));
let crudo=null;
function leer(){try{crudo=localStorage.getItem(CLAVE);const x=JSON.parse(crudo);if(x&&x.platos)return x}catch(e){}return copia(BASE)}
function guardar(x){const s=JSON.stringify(x);try{localStorage.setItem(CLAVE,s);crudo=s;return true}catch(e){return false}}
// Siempre relee antes de escribir, así la carta y el panel no se pisan.
function cambiar(f){E=leer();f(E);if(guardar(E))return true;E=leer();return false}
let E=leer();
function alCambiar(f){const m=()=>{let a;try{a=localStorage.getItem(CLAVE)}catch(e){return}if(a!==crudo){E=leer();f()}};addEventListener('storage',m);setInterval(m,1000)}
// Redibuja sin perder el foco del teclado
function pinta(el,h){if(el._h===h)return;const k=el.contains(document.activeElement)&&document.activeElement.dataset.k;el._h=h;el.innerHTML=h;if(k)el.querySelector(`[data-k="${CSS.escape(k)}"]`)?.focus({preventScroll:true})}
const total=l=>l.reduce((a,x)=>a+x.p*x.q,0),minutos=t=>Math.max(0,Math.floor((Date.now()-t)/6e4));
// Foto grande o chica (m). Las que sube el restaurante quedan en x.foto.
const foto=(x,m)=>x.foto||(x.f?`../img/${m?'m/':''}${x.f}.jpg`:'');
const ico=d=>`<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I={mozo:ico('<path d="M4 17a8 8 0 0 1 16 0zM3 20h18M12 9V6M10 6h4"/>'),cuenta:ico('<path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6"/>'),wifi:ico('<path d="M3 9.500a13 13 0 0 1 18 0M6.200 13a8.500 8.500 0 0 1 11.600 0M9.300 16.400a4 4 0 0 1 5.400 0M12 19.500h.01"/>'),x:ico('<path d="M6 6l12 12M18 6L6 18"/>'),mas:ico('<path d="M12 5v14M5 12h14"/>'),lupa:ico('<circle cx="11" cy="11" r="6.500"/><path d="M16 16l4.500 4.500"/>'),foto:ico('<path d="M4 8h3l2-3h6l2 3h3v11H4zM12 16.500a3.300 3.300 0 1 0 0-6.600 3.300 3.300 0 0 0 0 6.600z"/>')};
const FUEGO='<svg viewBox="0 0 24 24" fill="#e39a55" aria-hidden="true"><path d="M12.600 1.500c.6 3.300-1 4.900-2.700 6.800C8.200 10.200 6 12.300 6 15.700A6.200 6.200 0 0 0 12 22a6.200 6.200 0 0 0 6-6.300c0-2.600-1.200-4.700-2.600-6.100-.2 1.500-.8 2.500-1.900 3.100.7-4-.1-8.600-.9-11.200z"/></svg>';
