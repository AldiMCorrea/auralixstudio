// Vidrio líquido: dobla la foto en el borde de cada .vidrio (Chrome). En Safari y Firefox queda el vidrio esmerilado del CSS.
(()=>{if(!window.chrome||!CSS.supports('backdrop-filter','url(#a)'))return;
const NS='http://www.w3.org/2000/svg',s=document.createElementNS(NS,'svg');s.setAttribute('width',0);s.setAttribute('height',0);s.style.position='absolute';document.body.append(s);
document.querySelectorAll('.vidrio').forEach((e,k)=>{let u='';const hacer=()=>{const w=Math.round(e.offsetWidth),h=Math.round(e.offsetHeight);if(!w||u==w+'x'+h)return;u=w+'x'+h;
const R=Math.min(parseFloat(getComputedStyle(e).borderTopLeftRadius)||0,w/2,h/2),B=Math.min(26,h/2.4),c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d'),I=g.createImageData(w,h);
for(let y=0;y<h;y++)for(let x=0;x<w;x++){const px=x-w/2,py=y-h/2,qx=Math.abs(px)-w/2+R,qy=Math.abs(py)-h/2+R;let d,nx=0,ny=0;if(qx>0&&qy>0){const l=Math.hypot(qx,qy)||1;d=R-l;nx=qx/l;ny=qy/l}else if(qx>qy){d=R-qx;nx=1}else{d=R-qy;ny=1}
const f=d<0?0:Math.pow(Math.max(0,1-d/B),2.2),i=(y*w+x)*4;I.data[i]=128-Math.sign(px)*nx*f*127;I.data[i+1]=128-Math.sign(py)*ny*f*127;I.data[i+2]=128;I.data[i+3]=255}
g.putImageData(I,0,0);let F=document.getElementById('vl'+k);if(!F){F=document.createElementNS(NS,'filter');F.id='vl'+k;s.append(F)}
for(const[a,v]of Object.entries({x:0,y:0,width:w,height:h,filterUnits:'userSpaceOnUse','color-interpolation-filters':'sRGB'}))F.setAttribute(a,v);
F.innerHTML=`<feImage href="${c.toDataURL()}" x="0" y="0" width="${w}" height="${h}" result="m"/><feGaussianBlur in="SourceGraphic" stdDeviation="${e.dataset.b||7}" result="b"/><feDisplacementMap in="b" in2="m" scale="70" xChannelSelector="R" yChannelSelector="G" result="d"/><feColorMatrix in="d" type="saturate" values="1.5"/>`;
e.style.backdropFilter=`url(#vl${k})`};new ResizeObserver(hacer).observe(e)})})();
