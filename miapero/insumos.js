// Materia prima para conseguir. Cada una: id, nombre, para qué, cómo pedirla, unidades posibles, cantidad para probar
const INSUMOS = [
['Cueros', 'Lo primero. Sin esto el artesano no puede empezar.', [
 ['cuero-con-pelo', 'Cuero vacuno con pelo, entero', 'Fundas, carteras, mochilas, almohadones y alfombras.', 'Curtido, flexible y sin olor. Pasá la mano: el pelo no se tiene que caer. Pedí ver overo, rosillo, colorado y atigrado.', ['cuero entero', 'metro cuadrado', 'kilo'], '2 cueros de distinto pelaje'],
 ['suela', 'Suela', 'Cintos, materas, portafolios y monturas.', 'Curtido vegetal, color natural, de 3 a 4 mm. Firme y sin tajos en el centro.', ['kilo', 'hoja', 'metro cuadrado'], '1 hoja'],
 ['vaqueta', 'Vaqueta o cuero liso', 'Tapas de las fundas, billeteras, tarjeteros y bolsos.', 'De 1,5 a 2 mm, color suela o marrón. Que se doble sin quebrarse.', ['metro cuadrado', 'cuero entero', 'kilo'], '3 metros cuadrados'],
 ['descarne', 'Descarne o gamuzón', 'Delantales de asador, guantes y forros.', 'Parejo, de 1,2 a 1,6 mm.', ['metro cuadrado', 'kilo'], '3 metros cuadrados'],
 ['cuero-crudo', 'Cuero crudo', 'Riendas, lazos, cabezadas y pantallas de lámpara.', 'Seco, limpio y sin manchas de humedad. Preguntá si lo venden ya lonjeado.', ['cuero entero', 'kilo'], '1 cuero'],
 ['cuero-de-oveja', 'Cuero de oveja con lana', 'Cojinillos, cuchas y mantas.', 'Curtido, lavado y con la lana pareja.', ['unidad'], '2 unidades'],
 ['tientos', 'Tientos de cuero', 'Trenzados, pulseras, cintos y terminaciones.', 'De 3 a 5 mm de ancho, largos y parejos.', ['metro', 'rollo', 'kilo'], '50 metros'],
 ['retazos', 'Retazos de cuero', 'Posavasos, llaveros, etiquetas y souvenirs.', 'Con pelo y lisos. Las talabarterías y curtiembres suelen venderlos por kilo.', ['kilo', 'bolsa'], '5 kilos']]],
['Herrajes', 'Mejor todo del mismo tono: bronce o alpaca.', [
 ['tachas', 'Tachas y remaches', 'Costados de las fundas y refuerzos.', 'De bronce, no bañados, de 7 a 9 mm.', ['100 unidades', 'unidad', 'kilo'], '200 unidades'],
 ['broches', 'Broches a presión', 'Estuches, billeteras y fundas de tablet.', 'Color bronce, de 12 a 15 mm, con las cuatro partes.', ['100 unidades', 'unidad'], '100 juegos'],
 ['hebillas', 'Hebillas para cinto', 'Cintos y correas.', 'De alpaca o bronce macizo, para cinto de 35 mm.', ['unidad', '10 unidades'], '10 unidades'],
 ['argollas-mosquetones', 'Argollas y mosquetones', 'Cabestros, correas, bolsos y llaveros.', 'De bronce o acero, de 20 a 30 mm.', ['unidad', '10 unidades', '100 unidades'], '30 argollas y 15 mosquetones'],
 ['alpaca', 'Piezas de alpaca', 'Virolas de mate, chapas y monedas para rastras.', 'Preguntá si son de alpaca o de otro metal bañado.', ['unidad', '10 unidades'], '10 virolas y 1 juego de rastra'],
 ['cierres', 'Cierres de metal', 'Riñoneras, neceseres, mochilas y bolsos.', 'Color bronce, dientes de metal. Por metro con carros sueltos o en largos de 20 a 60 cm.', ['metro', 'unidad'], '10 metros con 20 carros']]],
['Costura y terminación', '', [
 ['hilo-encerado', 'Hilo encerado', 'Toda la costura a mano.', 'De 0,8 a 1 mm, en crudo y marrón.', ['rollo', 'unidad'], '4 rollos'],
 ['cemento', 'Cemento de contacto', 'Pegar antes de coser.', 'Para cuero y calzado. Mejor en lata grande.', ['litro', 'lata'], '1 litro'],
 ['cera-grasa', 'Cera, grasa y tinta para cuero', 'Terminación, bordes y mantenimiento.', 'Grasa o cera incolora, y tinta marrón y negra.', ['unidad', 'kilo', 'litro'], '1 de cada una'],
 ['forro', 'Tela para forro', 'Interior de bolsos, neceseres y estuches.', 'Gabardina, lona fina o gamuza sintética, color beige o marrón.', ['metro'], '5 metros']]],
['Mate, madera y metal', '', [
 ['calabazas', 'Calabazas para mate', 'Mates forrados.', 'Secas, sin rajaduras y de base pareja.', ['unidad', '10 unidades', '100 unidades'], '20 unidades'],
 ['algarrobo', 'Madera de algarrobo', 'Tablas, bandejas, mates y banquetas.', 'Seca y cepillada, de 2 a 3 cm de espesor.', ['pie', 'metro cuadrado', 'unidad'], '2 metros cuadrados'],
 ['hojas-cuchillo', 'Hojas de cuchillo', 'Cuchillos con vaina de cuero.', 'De acero, de unos 16 cm, para encabar. Preguntá qué acero es.', ['unidad', '10 unidades'], '5 unidades'],
 ['termos', 'Termos de acero', 'Termos forrados con nombre.', 'De un litro, lisos y sin dibujo, con pico cebador.', ['unidad', '10 unidades'], '6 unidades']]]
].map(([g, nota, l]) => ({ g, nota, l: l.map(([id, n, para, pedir, por, cant]) => ({ id, n, para, pedir, por, cant })) }));

// El mensaje de WhatsApp y su lectura en el panel usan el mismo formato: "• Nombre: $ 90.000 por kilo | lugar | nota"
const armarPrecios = l => l.map(x => `• ${INSUMOS.flatMap(g => g.l).find(m => m.id === x.insumo).n}: $ ${x.precio.toLocaleString('es-AR')} por ${x.por}${x.lugar || x.nota ? ` | ${x.lugar.replace(/[|\n]/g, ' ')}` : ''}${x.nota ? ` | ${x.nota.replace(/[|\n]/g, ' ')}` : ''}`).join('\n');
const leerPrecios = t => t.split('\n').map(r => { const m = r.match(/^\s*[•*-]?\s*(.+?): \$ ?([\d.]+) por ([^|]+?)\s*(?:\|([^|]*))?(?:\|(.*))?$/), i = m && INSUMOS.flatMap(g => g.l).find(x => x.n === m[1].trim()), precio = m && +m[2].replace(/\./g, ''); return i && precio > 0 && precio <= 1e8 ? { insumo: i.id, precio, por: m[3].slice(0, 40), lugar: (m[4] || '').trim().slice(0, 120), nota: (m[5] || '').trim().slice(0, 300) } : null; }).filter(Boolean);
const credInsumos = () => INSUMOS.flatMap(g => g.l).filter(m => FINS[m.id][1]).map(m => `<li>${m.n}: <a href="${FINS[m.id][3]}" target="_blank" rel="noopener">${FINS[m.id][1]}</a>, ${FINS[m.id][2]}</li>`).join('');
