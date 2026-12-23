// Botón de arrepentimiento: se registra en la base y el código sale en el momento.
const $ = s => document.querySelector(s);
$('#farr').onsubmit = async e => {
  e.preventDefault(); const f = Object.fromEntries([...new FormData(e.target)].map(([k, v]) => [k, v.trim()])), wa = f.whatsapp.replace(/\D/g, ''), b = $('#aman');
  if (f.cliente.length < 2 || wa.length < 8 || wa.length > 15) { $('#mal').textContent = 'Revisá tu nombre y tu WhatsApp, con código de área.'; return; }
  b.disabled = true; $('#mal').textContent = ''; let cod = '';
  if (SB) try { const r = await fetch(`${SB}/rest/v1/rpc/pedir_arrepentimiento`, { method: 'POST', headers: { apikey: SBKEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ p: { ...f, whatsapp: wa } }), signal: AbortSignal.timeout(12000) }); if (r.ok) cod = await r.json(); } catch {}
  b.disabled = false;
  $('#acod').textContent = cod ? `Tu código es ${cod}` : 'Falta un paso'; $('#aque').textContent = cod ? 'Tu pedido quedó registrado. Guardá el código. Te escribimos por WhatsApp para coordinar la devolución.' : 'No pudimos registrarlo. Mandanos el mensaje por WhatsApp y te damos el código por ahí.';
  $('#awa').href = `https://wa.me/${TEL.cordoba}?text=${encodeURIComponent(`Hola, soy ${f.cliente}. Me arrepiento de mi compra en MI APERO${f.pedido ? `, pedido ${f.pedido}` : ''}.${cod ? ` Código ${cod}.` : ''}${f.detalle ? `\n${f.detalle}` : ''}`)}`;
  $('#farr').hidden = true; $('#ahecho').hidden = false; $('#acod').focus();
};
