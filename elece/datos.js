// Catálogo de Elecé. Precios en pesos; null = a consultar. Con el panel conectado, precios y stock salen de la base.
const TELEFONO = '5493513537473';
const PRECIO = { semana: 28000, dia: 34000, turnos: null, docente: null, estudiante: null, emprendedora: null, manicura: null, lashista: null, abogado: null, cuaderno50: null, cuaderno100: null, cuaderno150: null, bullet: null, gratitud: null, pediatrico: null, remera: 21000, tote: null, taza: null, enmarcado: null, ramo: null, eventos: null, tarjetas: null, papel: 6000, film: 8500, vinilo: 12000, dtf: 22000, fotos: null, limpieza: null, empresa: null, libreria: null };
// Qué va adentro de la agenda. [nombre corto, nombre en el carrito]
const INTERIOR = { semana: ['Semana a la vista', 'Agenda semana a la vista'], dia: ['Diaria', 'Agenda diaria'], turnos: ['De turnos, semana a la vista', 'Agenda de turnos, semana a la vista'],
  docente: ['Docente', 'Agenda docente'], estudiante: ['Estudiantil y universitaria', 'Agenda estudiantil y universitaria'], emprendedora: ['Emprendedora', 'Agenda emprendedora'], manicura: ['Manicura', 'Agenda para manicura'], lashista: ['Lashista', 'Agenda para lashista'], abogado: ['Abogado', 'Agenda para abogado'] };
const LIBRO = { cuaderno: ['Cuaderno anillado', 'Cuaderno anillado'], bullet: ['Bullet journal 2027', 'Bullet journal 2027'], gratitud: ['Diario de gratitud', 'Diario de gratitud'] };
const CANTHOJAS = ['50', '100', '150'];
// Stickers: precio por plancha A4 (propuesta de diciembre de 2026)
const STICKER = { papel: ['Papel adhesivo', 'Línea económica, mate o brillante. Para agendas, cuadernos, etiquetas y packaging. No resiste el agua.'], film: ['Film símil vinilo', 'Línea intermedia, transparente o blanco. Mejor terminación y más resistencia al uso. La resistencia al agua depende del film y de la protección.'], vinilo: ['Vinilo adhesivo', 'Línea premium, blanco o transparente. El que más dura: para notebooks, botellas, packaging y stickers de marca.'], dtf: ['DTF UV', 'Línea especial, brillante y con relieve. Se pega sin calor en termos, vasos, frascos, acrílicos y superficies rígidas lisas.'] };
// Título de cada material en la sección Stickers, en el orden en que se muestran
const STITULO = { dtf: 'Stickers DTF UV', vinilo: 'Stickers de vinilo', film: 'Stickers símil vinilo', papel: 'Stickers comunes, de papel' };
const COMBO = { limpieza: ['Box 2027 Limpieza energética', 'bullet journal de tapa dura, palo santo, vela aromática, taza y sales de baño'], empresa: ['Box empresarial con tu logo', 'remera, gorra, tarjetas de presentación y taza'] };
const MINREM = 10; // la remera vale $21.000 desde 10 unidades
const TALLES = ['S', 'M', 'L', 'XL', 'XXL'];
const COLEC = { magna: 'Magna', pulso: 'Pulso', nova: 'Nova', floral: 'Florales y más', ped: 'Pediátricos' };
const TAPAS = [
  ['oceano', 'Magna Océano', 'magna', 'Tinta azul con vetas doradas.'],
  ['purpura', 'Magna Púrpura', 'magna', 'Violetas y rosas con vetas doradas.'],
  ['perla', 'Magna Perla', 'magna', 'Blanco con vetas doradas.'],
  ['rosa', 'Magna Rosa', 'magna', 'Acuarela rosa con una franja dorada.'],
  ['noir', 'Magna Noir', 'magna', 'Negro con vetas doradas.'],
  ['marmol', 'Magna Mármol', 'magna', 'Mármol blanco y negro, bien marcado.'],
  ['carrara', 'Mármol blanco', 'magna', 'Mármol blanco con vetas grises.'],
  ['negro', 'Mármol negro', 'magna', 'Negro con vetas finas y claras.'],
  ['iris', 'Pulso Iris', 'pulso', 'Ondas violetas y naranjas sobre azul noche.'],
  ['terra', 'Pulso Terra', 'pulso', 'Ondas en tonos tierra.'],
  ['viva', 'Pulso Viva', 'pulso', 'Fucsia, verde y rosa.'],
  ['marea', 'Pulso Marea', 'pulso', 'Ondas azules con líneas doradas.'],
  ['nova-black', 'Nova Black', 'nova', 'Negro con una franja arena.'],
  ['nova-white', 'Nova White', 'nova', 'Marfil con una franja azul.'],
  ['nova-sand', 'Nova Sand', 'nova', 'Arena con un detalle azul.'],
  ['nova-stone', 'Nova Stone', 'nova', 'Gris y negro con un detalle violeta.'],
  ['margaritas', 'Margaritas rosa', 'floral', 'Margaritas sobre rosa claro.'],
  ['margaritas-celeste', 'Margaritas celeste', 'floral', 'Margaritas sobre celeste.'],
  ['petalos', 'Pétalos lila', 'floral', 'Flores grandes en lila y verde agua.'],
  ['rayas', 'Rayas y confeti', 'floral', 'Rayas rosas con puntos dorados.'],
  ['ped-osito', 'Osito otoñal', 'ped', 'Para anotar controles, vacunas y crecimiento.'],
  ['ped-zorro', 'Zorrito del bosque', 'ped', 'Para anotar controles, vacunas y crecimiento.'],
  ['ped-zorrita', 'Zorrita con flores', 'ped', 'Para anotar controles, vacunas y crecimiento.'],
  ['ped-osita', 'Osita con flores', 'ped', 'Para anotar controles, vacunas y crecimiento.'],
  ['propia', 'Tu propia tapa', 'propia', 'Con una foto tuya o el diseño que quieras.']
].map(([id, n, c, d]) => ({ id, n, c, d, img: `img/${id === 'propia' ? 'perla' : id}.webp`, foto: `img/r/${id === 'propia' ? 'perla' : id}.webp?v=4` }));
// Lo que Elecé ya vende: [nombre, foto o tapa, pestaña, descripción, medidas]. Todo menos el nombre se cambia desde el panel, sección Elecé
const CASA = Object.fromEntries([
  ...Object.entries(INTERIOR).map(([k, n], i) => [k, [n[1], ['purpura', 'oceano', 'perla', 'margaritas', 'petalos', 'margaritas-celeste', 'nova-black', 'rayas', 'nova-black'][i], 'tapas', '', 'A5']]),
  ...CANTHOJAS.map((n, i) => ['cuaderno' + n, [`Cuaderno anillado de ${n} hojas`, ['petalos', 'oceano', 'margaritas'][i], 'tapas', '', 'A5']]),
  ['bullet', ['Bullet journal 2027', 'perla', 'tapas', '', 'A5']], ['gratitud', ['Diario de gratitud', 'margaritas', 'tapas', '', 'A5']], ['pediatrico', ['Cuaderno pediátrico', 'ped-osito', 'tapas', '', '']],
  ['remera', ['Remera', 'img/remera-negra.webp', 'remeras', '', 'Talles S a XXL']], ['tote', ['Totebag', 'img/tote-cruda.webp', 'tote', '', '']], ['taza', ['Taza', 'img/taza-blanca.webp?v=3', 'tazas', '', '']], ['enmarcado', ['Enmarcado', 'img/enmarcado.webp', 'enmarcados', '', '']], ['ramo', ['Ramo enmarcado con fotos', 'img/enmarcado-fotos.webp', 'ramo', '', '']], ['eventos', ['Tarjetas para eventos', 'img/tarjeta-lirios.webp', 'eventos', '', '']], ['tarjetas', ['Tarjetas de presentación', '', 'marca', 'Una faz o doble faz, con el diseño incluido.', '9 x 5 cm u 8,5 x 5,5 cm']],
  ...Object.entries(STICKER).map(([k, n]) => [k, [STITULO[k], `img/sticker-${k}.webp`, 'stickers', n[1], 'Plancha A4']]),
  ['fotos', ['Impresión de fotos', 'img/foto1.webp', 'fotos', '', '']], ...Object.entries(COMBO).map(([k, n]) => [k, [n[0], `img/combo-${k}.webp?v=2`, 'combos', n[1][0].toUpperCase() + n[1].slice(1) + '.', '']]), ['libreria', ['Librería', 'img/cosidos.webp', 'libreria', '', '']]
].map(([k, [nombre, foto, ir, descripcion, medidas]]) => [k, { nombre, foto: /^img|^$/.test(foto) ? foto : TAPAS.find(t => t.id === foto)?.foto || '', ir, descripcion, medidas, material: '' }]));
