// Catálogo de Elecé. Precios en pesos; null = a consultar. Con el panel conectado, precios y stock salen de la base.
const TELEFONO = '5493513537473';
const PRECIO = { semana: 28000, dia: 34000, cuaderno: null, pediatrico: null, remera: 19000, tote: null, enmarcado: null, ramo: null, eventos: null, tarjetas: null, stickers: null, fotos: null };
const MINREM = 10; // la remera vale $19.000 desde 10 unidades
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
