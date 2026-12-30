// Collares: abre el personalizador en perro o gato y arma el aviso por WhatsApp.
(()=>{for(const a of document.querySelectorAll('[data-disenar]'))a.addEventListener('click',()=>{for(const s of['[name=con][value=collar]','[name=para][value='+a.dataset.disenar+']'])document.querySelector(s).click()});
const L={bordo:'bordó',clasica:'clásica',hueso:'huesito',corazon:'corazón',nada:'sin dibujo'},n=v=>L[v]||v;
document.querySelector('#avisame').onclick=()=>{const c=window.CHAPITA?CHAPITA():{para:'gato',collar:'negro',forma:'hueso',dibujo:'patita',letra:'clasica'};window.open('https://wa.me/5493517892061?text='+encodeURIComponent(`¡Hola! Avisame cuando esté el collar para ${c.para=='perro'?'perros':'gatos'}.\nNombre: ${c.nombre||'(a definir)'}\nCollar: ${n(c.collar)}${c.para=='perro'?', talle '+c.talle:''}\nChapita: ${n(c.forma)}, ${n(c.dibujo)}, letra ${n(c.letra)}`),'_blank','noopener')};
})();
