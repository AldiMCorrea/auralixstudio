// Collares: abre el personalizador en perro o gato y arma el aviso por WhatsApp.
(()=>{// Gato arranca con placa y perro con huesito, salvo que ya hayan elegido la forma.
let elegida=false;for(const f of document.querySelectorAll('[name=forma]'))f.addEventListener('click',e=>{if(e.isTrusted)elegida=true});
for(const p of document.querySelectorAll('[name=para]'))p.addEventListener('change',()=>{if(!elegida)document.querySelector('[name=forma][value='+(p.value=='gato'?'placa':'hueso')+']').click()});
for(const a of document.querySelectorAll('[data-disenar]'))a.addEventListener('click',()=>{for(const s of['[name=con][value=collar]','[name=para][value='+a.dataset.disenar+']'])document.querySelector(s).click()});
const L={bordo:'bordó',clasica:'clásica',hueso:'huesito',corazon:'corazón',nada:'sin dibujo'},n=v=>L[v]||v;
document.querySelector('#avisame').onclick=()=>{const c=window.CHAPITA?CHAPITA():{para:'gato',collar:'negro',forma:'hueso',dibujo:'patita',letra:'clasica'};window.open('https://wa.me/5493517892061?text='+encodeURIComponent(`¡Hola! Avisame cuando esté el collar para ${c.para=='perro'?'perros':'gatos'}.\nNombre: ${c.nombre||'(a definir)'}\nCollar: ${n(c.collar)}${c.para=='perro'?', talle '+c.talle:''}\nBroche: ${c.para=='perro'?(c.material=='plastico'?'plástico':'metal'):'plástico de seguridad'}, ${c.broche||'dorado'}\nChapita: ${n(c.forma)}, ${n(c.dibujo)}, letra ${n(c.letra)}`),'_blank','noopener')};
})();
