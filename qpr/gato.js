// Collares: abre el personalizador en perro o gato y arma el aviso por WhatsApp.
(()=>{for(const a of document.querySelectorAll('[data-disenar]'))a.addEventListener('click',()=>{for(const s of['[name=con][value='+('sola' in a.dataset?'sola':'collar')+']','[name=para][value='+a.dataset.disenar+']',...(a.dataset.disenar=='perro'?['[name=airtag][value='+(a.dataset.airtag||'no')+']']:[])])document.querySelector(s).click()});
// el AirTag mide 3,2 cm: no entra bien en el talle S
for(const r of document.querySelectorAll('[name=airtag]'))r.addEventListener('change',()=>{const si=r.value=='si',s=document.querySelector('[name=talle][value=S]');document.querySelector('#at-nota').hidden=!si;if(si&&s.checked)document.querySelector('[name=talle][value=M]').click();s.disabled=si});
const L={bordo:'bordó',clasica:'clásica',hueso:'huesito',corazon:'corazón',nada:'sin dibujo'},n=v=>L[v]||v;
document.querySelector('#avisame').onclick=()=>{const c=window.CHAPITA?CHAPITA():{para:'gato',collar:'negro',forma:'hueso',dibujo:'patita',letra:'clasica'};window.open('https://wa.me/5493517892061?text='+encodeURIComponent(`¡Hola! Avisame cuando esté el collar para ${c.para=='perro'?'perros':'gatos'}.\nNombre: ${c.nombre||'(a definir)'}\nCollar: ${n(c.collar)}${c.para=='perro'?', talle '+c.talle+(c.airtag=='si'?', con porta AirTag':''):''}\nBroche: ${c.para=='perro'?(c.material=='plastico'?'plástico':'metal'):'plástico de seguridad'}, ${c.broche||'dorado'}\n${c.para=='perro'?`Chapita: ${n(c.forma)}, ${n(c.dibujo)}`:'Placa integrada al collar'}, letra ${n(c.letra)}`),'_blank','noopener')};
// comprar solo la chapita estando en "con collar"
document.querySelector('#solo-ch').onclick=()=>{document.querySelector('[name=con][value=sola]').click();document.querySelector('#sumar').click()};
})();
