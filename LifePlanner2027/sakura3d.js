/* Sakura en 3D dibujado en canvas, sin librerías. Crece con cada hábito cumplido (nunca se achica) y florece más
   si la última semana fue buena. La forma sale de una semilla fija: el mismo árbol, cada vez más grande. */
let SAK=null;
const hizo=(v,f)=>(v.h||[]).includes(f)||v.d==f;
function sakura(){
 const cv=$('#sak');if(!cv)return;const hab=D.vida.filter(v=>v.k=='rutinas');
 const total=hab.reduce((s,v)=>s+new Set([...(v.h||[]),...(v.d?[v.d]:[])]).size,0);
 const ult=Array.from({length:7},(_,n)=>diaN(n)),ok=hab.reduce((s,v)=>s+ult.filter(f=>hizo(v,f)).length,0),sem=hab.length?Math.min(1,ok/((hab.filter(v=>!v.per).length||1)*7)):0;
 const en=IDI=='en',ET=[[0,'Brote','Sprout'],[50,'Plantín','Seedling'],[250,'Árbol joven','Young tree'],[800,'Primeras flores','First blossoms'],[2000,'Sakura en flor','Full bloom']],k=ET.filter(e=>total>=e[0]).length-1,sig=ET[k+1],av=sig?(total-ET[k][0])/(sig[0]-ET[k][0]):1;
 const g=Math.min(1,.1+(k+av)/4*.9),deHoy=hab.filter(v=>hizo(v,hoy())).length;
 $('#sakpie').innerHTML=`${ET[k][en?2:1]} · ${total} ${en?'habits done':'hábitos cumplidos'}<progress max="1" value="${av.toFixed(3)}"></progress><small>${sig?(en?`${sig[0]-total} to ${sig[2]}`:`Faltan ${sig[0]-total} para ${sig[1]}`):(en?'Your sakura is in full bloom ♡':'Tu sakura está a pleno ♡')}</small>`;
 cv.setAttribute('aria-label',$('#sakpie').textContent);
 const clave=g.toFixed(3)+sem.toFixed(2)+deHoy;if(SAK&&SAK.clave==clave)return SAK.arranca();
 SAK?.para();
 let s=7;const az=()=>(s=(s*16807)%2147483647)/2147483647;
 const ramas=[],flores=[],niveles=3+Math.round(g*3),alto=.45+.55*g,frac=.02+.7*g*g+.22*sem+.06*Math.min(1,deHoy/8);
 const suma=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],norm=v=>{const m=Math.hypot(...v)||1;return v.map(x=>x/m)};
 function rama(o,dir,largo,grueso,n){
  const medio=suma(suma(o,dir,largo*.5),[az()-.5,az()-.5,az()-.5],largo*.22),fin=suma(suma(o,dir,largo),[az()-.5,az()*.3-.1,az()-.5],largo*.25);
  ramas.push({a:o,b:medio,w:grueso,w2:grueso*.82},{a:medio,b:fin,w:grueso*.82,w2:grueso*.66});
  if(n<=2){const c=Math.round((n==0?46:n==1?22:8)*frac);for(let i=0;i<c;i++){const p=az()<.5?medio:fin,r=.035+.055*az();flores.push({p:suma(p,[az()-.5,(az()-.5)*.7,az()-.5],.19*alto+.04),r:r*(.55+.45*g),t:Math.floor(az()*4),giro:az()*6.28})}}
  if(!n)return;const hijos=n>=niveles-1?3:2+(az()<.35);
  for(let i=0;i<hijos;i++){const ang=i/hijos*6.283+az()*1.6,abre=.55+az()*.45;
   rama(fin,norm([dir[0]*.55+Math.cos(ang)*abre,dir[1]*.55+.28+az()*.3,dir[2]*.55+Math.sin(ang)*abre]),largo*(.74+az()*.1),grueso*.62,n-1)}
 }
 rama([0,0,0],norm([.06,1,0]),.5*alto,.085*alto,niveles);
 const sprite=(c1,c2)=>{const c=document.createElement('canvas');c.width=c.height=48;const x=c.getContext('2d');x.translate(24,24);
  for(let i=0;i<5;i++){x.rotate(Math.PI*2/5);const gr=x.createRadialGradient(0,-3,1,0,-13,15);gr.addColorStop(0,c2);gr.addColorStop(1,c1);x.fillStyle=gr;x.beginPath();x.moveTo(0,0);x.bezierCurveTo(-13,-6,-12,-21,-3,-22);x.lineTo(0,-18);x.lineTo(3,-22);x.bezierCurveTo(12,-21,13,-6,0,0);x.fill()}
  x.fillStyle='#b8325f';x.beginPath();x.arc(0,0,2.6,0,7);x.fill();x.strokeStyle='#d96a8c';x.lineWidth=.8;x.fillStyle='#ffd76a';for(let i=0;i<7;i++){const a=i*.9;x.beginPath();x.moveTo(0,0);x.lineTo(Math.cos(a)*7,Math.sin(a)*7);x.stroke();x.beginPath();x.arc(Math.cos(a)*7.4,Math.sin(a)*7.4,1,0,7);x.fill()}return c};
 const SP=[sprite('#ffd9e6','#f7a1bf'),sprite('#ffc2d6','#ee7ea6'),sprite('#fff0f4','#f9bfd2'),sprite('#f59cbc','#d65c88')];
 const petalos=Array.from({length:Math.round(10+40*g)+deHoy*3},()=>({x:az(),y:az(),v:.03+az()*.05,f:az()*6.28,r:3+az()*4}));
 const suelo=Array.from({length:Math.round(90*g)},()=>({a:az()*6.28,d:Math.sqrt(az())*.75*alto,t:Math.floor(az()*4),r:.015+az()*.02}));
 const x=cv.getContext('2d'),quieto=matchMedia('(prefers-reduced-motion:reduce)').matches;let id=0,antes=0,giro=.4,arrastre=null;
 const arriba=Math.max(.5,...flores.map(f=>f.p[1]),...ramas.map(r=>r.b[1])),ancho=Math.max(.35,...flores.map(f=>Math.hypot(f.p[0],f.p[2])));
 function dibuja(t){
  const W=cv.clientWidth,H=cv.clientHeight;if(!W||!H)return;const dpr=Math.min(2,devicePixelRatio||1);
  if(cv.width!=Math.round(W*dpr)){cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr)}x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,W,H);
  const E=Math.min((H-64)/(arriba*1.24),(W*.4)/ancho)*(.62+.38*g),ang=giro+(quieto?0:Math.sin(t/5200)*.5),co=Math.cos(ang),se=Math.sin(ang);
  const P=(p,viento=0)=>{const X=p[0]*co-p[2]*se+viento*p[1],Z=p[0]*se+p[2]*co,k=3.2/(3.2+Z);return[W/2+X*E*k,H-30-p[1]*E*k+Z*E*.07,k,Z]};
  const v=quieto?0:Math.sin(t/1700)*.012;
  const lago=x.createRadialGradient(W/2,H-30,4,W/2,H-30,ancho*E*1.15);lago.addColorStop(0,'rgba(60,35,30,.34)');lago.addColorStop(1,'rgba(60,35,30,0)');x.save();x.translate(0,H-30);x.scale(1,.22);x.translate(0,-(H-30));x.fillStyle=lago;x.fillRect(0,H-30-W,W,W*2);x.restore();
  for(const q of suelo){const[px,py,k]=P([Math.cos(q.a)*q.d,0,Math.sin(q.a)*q.d]),r=q.r*E*k;x.globalAlpha=.8;x.drawImage(SP[q.t],px-r,py-r*.4,r*2,r*.8)}x.globalAlpha=1;
  const cosas=[];
  for(const r of ramas){const a=P(r.a,v*r.a[1]),b=P(r.b,v*r.b[1]);cosas.push({z:(a[3]+b[3])/2,a,b,r})}
  for(const f of flores){const a=P(f.p,v*f.p[1]+(quieto?0:Math.sin(t/600+f.giro)*.003));cosas.push({z:a[3],a,f})}
  cosas.sort((m,n)=>n.z-m.z);x.lineCap='round';
  for(const c of cosas){
   if(c.f){const[px,py,k]=c.a,r=c.f.r*E*k;x.globalAlpha=Math.max(.55,Math.min(1,.82-c.z*.5));x.save();x.translate(px,py);x.rotate(c.f.giro);x.drawImage(SP[c.f.t],-r,-r,r*2,r*2);x.restore();continue}
   const{a,b,r}=c,w=Math.max(.7,r.w*E*a[2]),w2=Math.max(.6,r.w2*E*b[2]),dx=b[0]-a[0],dy=b[1]-a[1],m=Math.hypot(dx,dy)||1,nx=-dy/m,ny=dx/m;
   x.globalAlpha=1;const gr=x.createLinearGradient(a[0]-nx*w/2,a[1]-ny*w/2,a[0]+nx*w/2,a[1]+ny*w/2);gr.addColorStop(0,'#8a6255');gr.addColorStop(.45,'#5a3b34');gr.addColorStop(1,'#2c1a18');x.fillStyle=w>2.5?gr:'#4a302b';
   x.beginPath();x.moveTo(a[0]+nx*w/2,a[1]+ny*w/2);x.lineTo(b[0]+nx*w2/2,b[1]+ny*w2/2);x.lineTo(b[0]-nx*w2/2,b[1]-ny*w2/2);x.lineTo(a[0]-nx*w/2,a[1]-ny*w/2);x.fill();x.beginPath();x.arc(b[0],b[1],w2/2,0,7);x.fill();
   if(w>6){x.strokeStyle='rgba(25,12,10,.4)';x.lineWidth=1;for(let i=1;i<4;i++){x.beginPath();x.moveTo(a[0]+nx*w*(i/4-.5),a[1]+ny*w*(i/4-.5));x.lineTo(b[0]+nx*w2*(i/4-.5),b[1]+ny*w2*(i/4-.5));x.stroke()}}
  }
  if(!quieto)for(const p of petalos){const px=((p.x+Math.sin(t/1400+p.f)*.04)%1)*W,py=((p.y+t/1000*p.v)%1)*H;x.save();x.translate(px,py);x.rotate(t/700+p.f);x.scale(1,.55+Math.sin(t/300+p.f)*.35);x.globalAlpha=.85;x.fillStyle='#f6adc5';x.beginPath();x.ellipse(0,0,p.r,p.r*.65,0,0,7);x.fill();x.restore()}
  x.globalAlpha=1}
 /* solo se anima mientras se ve */
 function paso(t){id=requestAnimationFrame(paso);if(t-antes<33)return;antes=t;if(!cv.offsetParent){cancelAnimationFrame(id);id=0;return}dibuja(t)}
 cv.onpointerdown=e=>{arrastre=e.clientX;cv.setPointerCapture(e.pointerId)};cv.onpointermove=e=>{if(arrastre==null)return;giro+=(e.clientX-arrastre)*.012;arrastre=e.clientX;if(quieto)dibuja(0)};cv.onpointerup=()=>arrastre=null;
 SAK={clave,para(){cancelAnimationFrame(id);id=0},arranca(){requestAnimationFrame(t=>{dibuja(t);if(!quieto&&!id)id=requestAnimationFrame(paso)})}};
 SAK.arranca()}
addEventListener('hashchange',()=>setTimeout(sakura,60));

