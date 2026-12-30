// Collar para gatos: lleva el nombre al personalizador y arma el aviso por WhatsApp.
(()=>{const i=document.querySelector('[name=gato]');if(!i)return;
document.querySelector('#disenar').addEventListener('click',()=>{document.querySelector('[name=para][value=gato]').click();if(i.value.trim()){const x=document.querySelector('[name=nombre]');x.value=i.value;x.dispatchEvent(new Event('input',{bubbles:true}))}});
const L={bordo:'bordó',clasica:'clásica',hueso:'huesito',corazon:'corazón',nada:'sin dibujo'},n=v=>L[v]||v;
document.querySelector('#avisame').onclick=()=>{const c=window.CHAPITA?CHAPITA():{para:'gato',collar:'negro',forma:'hueso',dibujo:'patita',letra:'clasica'};window.open('https://wa.me/5493517892061?text='+encodeURIComponent(`¡Hola! Avisame cuando esté el collar para ${c.para=='perro'?'perros':'gatos'}.\nNombre: ${c.nombre||'(a definir)'}\nCollar: ${n(c.collar)}${c.para=='perro'?', talle '+c.talle:''}\nChapita: ${n(c.forma)}, ${n(c.dibujo)}, letra ${n(c.letra)}`),'_blank','noopener')};
})();
