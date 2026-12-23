// Cada producto: nombre | precio de EJEMPLO | descripción | dibujo. * recomendado, ~ selección (no lo hace el artesano)
// Dibujo: material:forma;… P1 cebra, P2 rosillo, P3 overo, P4 colorado, S suela, O cuero oscuro, N negro, M bronce, A alpaca, W madera, L lana, G verde, R rojo, V acero, F fieltro gris
// z tira de cuero, x tira fina, q alambre, y trenzado, t costura, h línea. Formas: r x y ancho alto radio, o x y rx ry, o un path.
const CATALOGO = [
['Oficina', 'oficina', `*Funda para notebook de 13"|89000|Cuero con pelo, tapa tipo sobre y tachas a los costados.|P1:M28 34H172V126H28Z;S:M24 30H176L152 72L100 94L48 72Z;M:o 35 92 3 3;M:o 35 108 3 3;M:o 165 92 3 3;M:o 165 108 3 3
Funda para notebook de 14"|96000|La misma funda, con lugar para una pantalla más grande.|P3:M24 32H176V128H24Z;S:M20 28H180L154 72L100 94L46 72Z;M:o 31 94 3 3;M:o 31 112 3 3;M:o 169 94 3 3;M:o 169 112 3 3
Funda para notebook de 16"|108000|Para equipos grandes. Cierra con solapa larga.|P2:M18 28H182V132H18Z;O:M14 24H186L160 76L100 100L40 76Z;M:o 25 98 3 3;M:o 25 116 3 3;M:o 175 98 3 3;M:o 175 116 3 3
Funda para tablet|62000|Con solapa y un botón de bronce.|P4:r 60 18 80 116 6;S:M56 14H144L136 56H64Z;M:o 100 46 5 5
Funda para celular|28000|Se desliza y queda justa. Costura a mano a la vista.|N:r 78 12 44 24 6;S:r 70 24 60 110 10;t:r 76 30 48 98 7
Funda para Kindle|42000|Liviana, para leer en el viaje sin rayarlo.|N:r 68 14 64 24 5;P3:r 62 26 76 106 6;S:r 62 88 76 44 6;t:M66 92H134
*Estuche para anteojos|34000|Rígido, forrado y con cierre a presión.|P1:r 28 56 144 50 24;S:M36 50H164C182 50 184 74 170 80H30C16 74 18 50 36 50Z;M:o 100 78 6 6
Organizador de cables|24000|Cuatro presillas para que nada se enrede en la mochila.|S:r 26 46 148 58 10;t:r 32 52 136 46 7;O:r 44 38 14 74 4;O:r 76 38 14 74 4;O:r 108 38 14 74 4;O:r 140 38 14 74 4
Mousepad de cuero|29000|Cuero firme que no se levanta en las puntas.|S:r 24 32 152 94 12;t:r 31 39 138 80 8;L:r 116 54 32 50 16;h:M132 54V74
Apoya notebook|58000|Levanta la pantalla y deja pasar el aire. Se pliega.|S:M26 110L62 44H176L148 110Z;t:M38 104L68 50H166L142 104Z;O:M26 110H148V120H26Z
*Tapa de cuaderno recargable|39000|Se termina el cuaderno, no la tapa. Para tamaño A5.|S:r 50 16 104 120 6;O:M50 16H66V136H50Z;N:M136 16H142V136H136Z;P2:r 80 56 44 34 3
Portafolio|185000|Dos divisiones, manija reforzada y cierre de bronce.|O:M72 52V28H128V52H119V37H81V52Z;S:r 26 50 148 82 8;O:M26 58C26 52 30 50 34 50H166C170 50 174 52 174 58V84L100 98L26 84Z;M:r 91 88 18 16 2
Carpeta para documentos|72000|Tamaño A4, para llegar prolijo a cualquier reunión.|L:M46 18H150V40H46Z;S:M32 28H168V130H32Z;O:M32 28L100 78L168 28Z;M:o 100 74 4 4`],
['Para llevar encima', 'encima', `*Billetera|45000|Seis tarjetas, billetes y nada de más.|S:r 34 38 132 80 6;t:r 40 44 120 68 4;O:M34 76H166V81H34Z;P1:r 48 87 44 22 3
*Tarjetero|22000|Entra en el bolsillo de adelante. Hasta seis tarjetas.|L:M66 32H134V60H66Z;S:r 54 44 92 74 6;O:M54 66H146V112C146 116 144 118 140 118H60C56 118 54 116 54 112Z;t:M60 72H140
Monedero|26000|Con boquilla de bronce, como los de antes.|P2:M54 58H146C158 100 142 130 100 130S42 100 54 58Z;M:M52 48H148V60H52Z;M:o 93 42 7 7;M:o 107 42 7 7
*Llavero con iniciales|12000|Tus letras marcadas a fuego. El regalo que siempre sale bien.|q:o 100 30 17 17;S:M84 50H116L124 126C124 138 76 138 76 126Z;h:M86 108L93 84L100 108L107 84L114 108
Llavero con marca de ganado|15000|Con la marca de tu familia o tu campo.|q:o 100 30 17 17;P3:M84 50H116L124 126C124 138 76 138 76 126Z;O:o 100 100 17 17;h:M100 90V110M91 96C91 88 109 88 109 96
*Cinto liso|48000|Suela entera de 35 mm. Con los años mejora.|z:o 94 74 56 40;z:M94 114H172;q:r 158 100 26 28 4
Cinto trenzado|68000|Trenzado a mano. Cierra en cualquier punto.|z:o 94 74 56 40;y:o 94 74 56 40;z:M94 114H172;y:M94 114H160;q:r 158 100 26 28 4
Cinto con hebilla de alpaca|82000|Suela oscura y hebilla para lucir.|z:o 94 74 56 40;z:M94 114H150;A:r 128 94 52 40 8;h:r 135 101 38 26 5
Rastra|240000|Cinto ancho con chapa central y monedas de alpaca.|O:M14 62H186V98H14Z;A:o 100 80 27 24;h:o 100 80 18 15;A:o 54 80 11 11;A:o 28 80 11 11;A:o 146 80 11 11;A:o 172 80 11 11
Portapasaporte|33000|Lugar para el pasaporte, dos tarjetas y el pasaje.|S:r 58 18 84 116 6;t:r 64 24 72 104 4;h:o 100 64 19 19;h:M81 64H119M100 45V83M80 104H120
*Etiqueta para valija|14000|Para reconocer la tuya de lejos.|x:M100 42C86 4 130 0 122 40;P1:M72 32H128L146 54V130H54V54Z;M:o 100 46 6 6;L:r 68 72 64 42 3;h:M76 86H124M76 98H110
Pulsera de tiento trenzado|9500|Tiento fino con cierre de alpaca.|z:o 100 74 56 34;y:o 100 74 56 34;A:r 86 98 28 18 4`],
['Bolsos', 'bolsos', `Cartera con pelo|165000|Cuero con pelo al frente y manijas de suela.|x:M66 62C66 6 134 6 134 62;P1:M40 60H160L172 134H28Z;S:M40 60H160L156 80H44Z;M:o 66 70 4 4;M:o 134 70 4 4
Bandolera|138000|Tira regulable, para usar cruzada todo el día.|x:M48 70C34 -6 166 -6 152 70;P2:r 42 62 116 72 10;S:M42 72C42 64 46 62 52 62H148C154 62 158 64 158 72V90C132 112 68 112 42 90Z;M:o 100 102 6 6
Sobre de fiesta|94000|Chico, con pelo overo y broche escondido.|P3:r 32 46 136 84 4;S:M32 46H168L100 104Z;M:o 100 98 5 5
Riñonera|88000|Para la feria, el asado o el viaje.|z:M44 70L10 54M156 70L190 54;S:M52 56H148C168 56 168 120 140 120H60C32 120 32 56 52 56Z;q:M62 72H138;P4:M54 88H146C144 108 138 114 132 114H68C62 114 56 108 54 88Z
Mochila|210000|Entra una notebook de 15". Tapa con pelo.|x:M82 32C82 8 118 8 118 32;S:r 50 30 100 106 20;P1:M50 54C50 28 150 28 150 54V78H50Z;O:r 64 92 72 34 6;M:o 100 78 5 5
Tote|149000|Abierto y grande: entra todo.|x:M68 54C68 0 132 0 132 54;S:M44 50H156L166 136H34Z;t:M50 56H150L159 130H41Z;h:M90 100L95 82L100 100L105 82L110 100
Bolso de fin de semana|285000|Base reforzada y cierre largo. Va arriba del avión.|x:M68 54C68 6 132 6 132 54;P4:M24 70C24 54 36 48 52 48H148C164 48 176 54 176 70V130H24Z;O:M24 104H176V130H24Z;q:M36 60H164
Neceser|56000|Forrado, para el baño o la cartera.|P3:r 36 50 128 74 14;S:M36 92H164V110C164 120 158 124 150 124H50C42 124 36 120 36 110Z;q:M46 64H154;S:M164 72H182V86H164Z
*Matera|118000|Lugar para el termo, el mate y la yerba. No se da vuelta.|x:M54 62C54 0 146 0 146 62;A:r 108 18 28 50 5;W:o 78 54 21 13;S:r 44 58 112 78 6;O:M44 58H156V74H44Z;t:M50 80H150V130H50Z`],
['Mate', 'mate', `*Mate de calabaza forrado en cuero|32000|Calabaza curada, forro cosido a mano y virola de alpaca.|q:M104 50L134 10M126 6L143 16;S:M64 60H136C148 102 132 136 100 136S52 102 64 60Z;t:M68 74C88 84 112 84 132 74;A:M62 46H138V62H62Z
Mate de algarrobo forrado en cuero|29000|Madera noble por dentro, cuero con pelo por fuera.|q:M104 50L134 10M126 6L143 16;P1:M66 58H134L126 128C124 136 76 136 74 128Z;W:M62 44H138V62H62Z
*Termo forrado, con nombre|74000|Termo de acero de un litro, con tu nombre en el cuero.|A:r 84 10 32 28 5;V:r 74 32 52 106 10;S:r 72 54 56 68 4;t:M77 60H123V116H77Z;h:M86 94L91 80L96 94L101 80L106 94M112 80V94
~Bombilla de alpaca|18000|Pico plano y filtro desmontable.|q:M64 124L136 22M122 16L150 32;A:o 60 130 12 9
~Limpiabombilla|3500|Para que el mate no tenga gusto a ayer.|q:M34 126L166 12;y:M118 53L166 12
Yerbera y azucarera de cuero|46000|El par, con pico vertedor y tapa a presión.|P2:r 34 50 58 86 6;P2:r 108 50 58 86 6;O:r 32 36 62 18 5;O:r 106 36 62 18 5;L:r 46 80 34 22 3;L:r 120 80 34 22 3
*Set matero completo|195000|Matera, mate, termo, bombilla y yerbera, todo combinado.|q:M74 62L98 24;A:r 134 14 30 26 5;P1:r 128 38 42 98 8;S:M34 72H104C114 108 98 136 69 136S24 108 34 72Z;A:M32 60H106V74H32Z;S:M128 80H170V92H128Z`],
['Asado y cocina', 'asado', `*Cuchillo con vaina de cuero|78000|Hoja de acero de 16 cm, mango de madera y vaina cosida.|A:M16 62C48 34 82 30 110 30V56C74 66 44 68 16 62Z;W:M110 26H172C186 26 186 60 172 60H110Z;M:M106 24H114V62H106Z;S:M24 88H128L120 122H52Z;t:M36 94H120L115 116H56Z
Juego de asado en rollo de cuero|172000|Cuchillo, tenedor, chaira y pinza en un rollo que se ata.|W:r 42 22 13 60 5;W:r 72 16 13 66 5;A:r 102 20 11 60 5;W:r 130 22 13 60 5;S:M22 54H178V130H22Z;O:M22 88H178V130H22Z;t:M63 92V126M94 92V126M122 92V126
Delantal de asador|96000|Cuero que aguanta chispas, con bolsillo y tiras cruzadas.|x:M74 24C74 -4 126 -4 126 24;S:M72 20H128V56C142 60 154 66 154 78V140H46V78C46 66 58 60 72 56Z;O:r 70 86 60 34 4;t:M75 91H125
Tabla de algarrobo con manija de cuero|54000|Una pieza de madera, con canaleta para el jugo.|z:M150 66C190 58 190 104 150 96;W:r 22 34 134 94 14;h:r 32 44 114 74 9
*Posavasos|18000|Cuatro unidades, salidas de los retazos de las fundas.|S:o 118 96 46 34;P3:o 108 86 46 34;S:o 98 77 46 34;P1:o 88 68 46 34
Individuales|64000|Cuatro unidades. Se limpian con un trapo húmedo.|S:r 18 30 164 96 8;t:r 25 37 150 82 5;L:o 100 78 35 35;h:o 100 78 24 24;A:r 40 50 5 56 2;A:r 154 50 5 56 2
*Portavinos para una botella|38000|Para no llegar nunca con una bolsa.|G:M88 60V14H112V60Z;x:M76 64C44 6 156 6 124 64;P4:M74 54H126V138H74Z;S:M74 54H126V72H74Z
Portavinos para dos botellas|59000|Con separador, para que no se golpeen.|G:M66 60V16H86V60Z;G:M114 60V16H134V60Z;S:M50 56H150V138H50Z;O:M97 56H103V138H97Z;x:M70 58C76 20 124 20 130 58
Hielera forrada en cuero|128000|Acero por dentro, cuero con pelo por fuera.|q:M56 74C34 74 34 98 60 98M144 74C166 74 166 98 140 98;P3:M52 54H148L136 136H64Z;A:M48 42H152V58H48Z`],
['Caballo', 'caballo', `Riendas|86000|Cuero crudo trabajado, largo completo.|z:M30 26C30 146 170 146 170 26;y:M33 60C46 137 154 137 167 60;q:o 30 20 11 11;q:o 170 20 11 11
Cabezada|112000|Regulable de los dos lados, con argollas de bronce.|z:M56 40C82 10 122 10 148 40M56 40L70 116M148 40L130 116M70 116H130M62 70H140;q:o 70 116 10 10;q:o 130 116 10 10
Bozal|74000|Tejido parejo, para amansar y para todos los días.|z:M58 34C84 8 120 8 144 34M58 34L72 96M144 34L128 96;z:o 100 106 32 20;y:o 100 106 32 20
Cabestro|38000|Tres metros, con mosquetón.|z:M44 42C84 146 116 -10 162 120;q:o 36 32 13 13;A:r 152 112 22 24 6
Cincha|52000|Hilo trenzado que no lastima, argollas firmes.|L:M36 54H164V98H36Z;h:M36 62H164M36 70H164M36 78H164M36 86H164M36 93H164;q:o 24 76 18 20;q:o 176 76 18 20
Estribera|64000|El par, con regulación.|z:M66 8V66M134 8V66;O:M40 72H92L98 124H34Z;O:M108 72H160L166 124H102Z;L:M50 86H82L85 112H47Z;L:M118 86H150L153 112H115Z
Pretal|69000|Reparte la fuerza en el pecho y no roza.|z:M26 32C46 104 154 104 174 32M100 88V142;A:o 100 86 17 17;h:o 100 86 9 9
Rebenque|42000|Cabo forrado y lonja ancha.|z:M28 128L104 52;y:M28 128L104 52;S:M104 36L176 70L160 98L92 62Z;A:o 28 128 9 9
Lazo|98000|Trenzado de cuero, doce metros.|x:o 86 78 60 42;x:o 90 76 52 35;x:o 94 74 44 28;y:o 86 78 60 42;x:M142 94L186 132;q:o 184 134 9 9
Maneas|36000|Con botón y presilla, sin nada que se trabe.|z:o 54 76 32 32;z:o 146 76 32 32;z:M86 76H114;y:M86 76H114;M:o 100 76 7 7
Montura, por encargo|890000|Se hace a medida del caballo y de quien monta.|x:M98 96V120;A:M84 118H112L118 142H78Z;S:M28 46C50 28 64 46 84 52C114 60 138 48 152 20C164 8 182 20 174 38C164 62 158 76 160 94C122 108 66 106 32 90C38 74 36 58 28 46Z;P4:M54 62C80 78 126 78 152 56L154 78C122 92 78 90 50 80Z
Bastos, por encargo|260000|El par, rellenos y cosidos a mano.|S:M16 108C22 44 88 40 94 108Z;S:M106 108C112 40 178 44 184 108Z;t:M26 100C32 56 80 54 85 100M115 100C120 54 168 56 174 100
Cojinillo|115000|Cuero de oveja con toda la lana.|L:M20 56C34 36 52 46 66 38S96 46 110 36S142 46 156 38S184 52 178 72C186 92 174 104 176 118C158 134 142 122 128 130S98 122 84 130S52 124 38 128S16 112 24 96S12 74 20 56Z;h:M50 62q6 8 12 0M88 60q6 8 12 0M126 62q6 8 12 0M66 86q6 8 12 0M106 88q6 8 12 0M144 88q6 8 12 0M48 108q6 8 12 0M88 110q6 8 12 0M126 110q6 8 12 0
Matra|72000|Lana tejida en telar, para ir debajo del apero.|R:r 24 34 152 84 3;L:M24 48H176V54H24Z;N:M24 60H176V66H24Z;L:M24 98H176V104H24Z;N:M24 86H176V92H24Z;h:M34 76L44 68L54 76L44 84ZM74 76L84 68L94 76L84 84ZM114 76L124 68L134 76L124 84Z;y:M24 124H176
Alforjas|158000|Dos bolsos unidos para llevar todo parejo.|O:M44 34H156V62H44Z;S:r 20 54 66 80 8;S:r 114 54 66 80 8;P3:M20 62C20 56 24 54 28 54H78C82 54 86 56 86 62V88C66 100 40 100 20 88Z;P3:M114 62C114 56 118 54 122 54H172C176 54 180 56 180 62V88C160 100 134 100 114 88Z;M:o 53 94 5 5;M:o 147 94 5 5`],
['Ropa de campo', 'ropa', `~Boina|26000|De lana, abrigada y con caída.|N:M24 88C14 54 58 26 104 28C152 30 190 54 178 82C170 98 150 98 142 98H58C44 98 28 98 24 88Z;O:M56 98H144V114H56Z;h:M104 28L108 16
~Sombrero|85000|Fieltro de ala ancha con cinta de cuero.|F:M12 104C56 84 144 84 188 104C154 130 46 130 12 104Z;F:M60 100C58 34 86 40 100 48S142 34 140 100C116 108 84 108 60 100Z;S:M59 84C84 92 116 92 141 84V98C116 106 84 106 59 98Z
~Pañuelo de cuello|15000|Algodón, para el sol, el viento o el domingo.|R:M22 36H178L100 130Z;L:M40 46H160L154 54H46Z;h:M100 68L108 78L100 88L92 78Z
~Bombacha de campo|58000|Gabardina, con pinzas y puño abotonado.|G:M62 18H138L164 118H112L100 62L88 118H36Z;O:M60 14H140V26H60Z;O:M36 118H88V128H36ZM112 118H164V128H112Z
~Camisa|49000|Algodón grueso, con dos bolsillos.|L:M68 20L38 38L22 80L46 90L56 70V138H144V70L154 90L178 80L162 38L132 20L100 42Z;h:M100 42V138M66 70H90V90H66ZM110 70H134V90H110ZM68 20L84 50L100 42L116 50L132 20
~Alpargatas|24000|Suela de yute y lona resistente.|G:M20 106C18 72 62 62 96 84C134 92 180 86 180 110Z;L:M18 106H182V122H18Z;h:M26 114H174;N:M26 92C38 76 62 74 78 82C62 92 44 96 26 92Z
Botas de cuero vacuno|220000|Caña media, suela cosida.|S:M62 10H118V84C142 90 170 96 170 124H62Z;O:M58 122H174V136H58Z;O:M62 10H118V24H62Z;t:M70 40C84 54 96 54 110 40M70 54C84 68 96 68 110 54
~Poncho|175000|Lana tejida en telar, con guarda.|R:M100 12L188 86L100 144L12 86Z;N:M100 12L112 22L100 58L88 22Z;h:M100 126L166 84M100 126L34 84M100 112L150 80M100 112L50 80
~Ruana|148000|Abierta adelante, para sumar abrigo sin pensarlo.|F:M22 24L84 12L100 40L116 12L178 24V126H103V44H97V126H22Z;L:M22 96H97V106H22ZM103 96H178V106H103Z;h:M100 40V126;y:M24 131H96M104 131H176
~Chaleco de lana|82000|Lana gruesa y botones de asta.|L:M60 18H82L100 62L118 18H140L152 58V138H48V58Z;h:M100 62V138M60 98H86V118H60ZM114 98H140V118H114Z;W:o 106 76 4 4;W:o 106 94 4 4;W:o 106 112 4 4;W:o 106 130 4 4
~Faja tejida|28000|Guarda pampa, dos metros y medio.|R:M10 54H190V94H10Z;h:M22 74L36 60L50 74L36 88ZM62 74L76 60L90 74L76 88ZM102 74L116 60L130 74L116 88ZM142 74L156 60L170 74L156 88Z;y:M10 58V92M190 58V92
Guantes de trabajo|34000|Cuero vacuno, palma reforzada.|S:M60 138V86L42 62C36 50 50 44 58 54L66 64V26C66 14 82 14 82 26V58H84V18C84 6 100 6 100 18V58H102V24C102 12 118 12 118 24V64H120V38C120 28 134 28 134 38V92L122 138Z;O:M60 114H128L122 138H60Z`],
['Casa', 'casa', `Alfombra de cuero entero|390000|Un cuero completo, unos cuatro metros cuadrados.|P3:M72 16L128 16L138 38L178 24L174 58L150 68L154 96L184 124L150 134L126 118L100 140L74 118L50 134L16 124L46 96L50 68L26 58L22 24L62 38Z
Alfombra en patchwork|450000|Cuadros de distintos pelajes, cosidos uno por uno.|P1:M24 22H75V64H24Z;P2:M75 22H126V64H75Z;P3:M126 22H177V64H126Z;P4:M24 64H75V106H24Z;P3:M75 64H126V106H75Z;P1:M126 64H177V106H126Z;P3:M24 106H75V136H24Z;P1:M75 106H126V136H75Z;P2:M126 106H177V136H126Z
*Almohadón con pelo|52000|Frente de cuero, dorso de tela. Funda de 45 x 45.|P1:M36 22C80 32 120 32 164 22C154 62 154 94 164 134C120 124 80 124 36 134C46 94 46 62 36 22Z
Puff|198000|Firme, para apoyar los pies o sentar a uno más.|P2:M30 58V112C30 142 170 142 170 112V58Z;S:o 100 58 70 24;t:o 100 58 60 18
Banqueta|165000|Patas de algarrobo y asiento con pelo.|W:M48 70H60L52 140H42ZM140 70H152L158 140H148Z;W:M48 108H152V115H48Z;P4:r 32 40 136 36 14
Silla BKF|420000|El clásico argentino, con funda de suela entera.|h:M44 30L156 140M156 30L44 140;S:M36 12C52 66 72 84 100 84S148 66 164 12L144 100C122 120 78 120 56 100Z;t:M46 32C62 78 80 94 100 94S138 78 154 32
Espejo con tira de cuero|95000|Redondo, de 50 cm. Se cuelga de un solo clavo.|x:M62 70L100 10L138 70;V:o 100 96 45 45;z:o 100 96 45 45;h:M78 104L104 74M92 114L122 82;M:o 100 10 5 5
Bandeja|62000|Base rígida y borde alto, para llevar el mate a la galería.|O:o 100 84 82 46;S:o 100 78 74 38;t:o 100 78 64 31;x:M22 70C2 60 2 100 22 96M178 70C198 60 198 100 178 96
Revistero|110000|De suela, también sirve para mantas chicas.|L:M66 14H112V60H66Z;R:M92 22H138V60H92Z;S:M44 40H156L140 136H60Z;O:M44 40H156L153 56H47Z
Canasto para leña|142000|Lona y cuero, con dos manijas fuertes.|W:o 66 50 17 15;W:o 100 44 17 15;W:o 134 50 17 15;h:o 66 50 8 7;h:o 100 44 8 7;h:o 134 50 8 7;S:M28 58H172L154 136H46Z;x:M76 60C76 30 124 30 124 60;t:M36 66H164
*Manijas para muebles|16000|El par. Cambian un mueble entero en diez minutos.|z:M64 24V120M136 24V120;M:o 64 28 6 6;M:o 64 116 6 6;M:o 136 28 6 6;M:o 136 116 6 6
Lámpara|135000|Pantalla de cuero crudo: la luz sale cálida.|W:M92 84H108V126H92Z;O:o 100 130 38 9;S:M64 16H136L162 86H38Z;t:M67 22H133L155 80H45Z
Portamacetas colgante|31000|Para una maceta de hasta 16 cm. La planta la pone Mi lado plantil.|G:M100 70C60 60 58 34 64 24C90 32 98 50 100 70ZM100 70C140 60 142 34 136 24C110 32 102 50 100 70Z;x:M100 4L56 74M100 4L144 74;W:M58 72H142L130 130H70Z;S:M55 80H145L141 98H59Z`],
['Mascotas', 'mascotas', `*Collar con chapita grabada|27000|Con el nombre y un teléfono, por si se pierde.|z:o 100 62 66 36;A:o 100 118 18 18;q:o 100 100 5 5;h:M90 112H110M92 122H108;M:r 146 40 18 22 4
Correa|32000|Un metro veinte, mosquetón de bronce.|z:M40 40C10 90 60 130 100 90S170 40 166 116;z:o 50 34 18 16;M:r 156 112 20 24 6
Cucha de cuero y lana|175000|Base de suela y colchón de lana lavable.|S:M20 82C20 62 180 62 180 82V116C180 136 20 136 20 116Z;L:o 100 84 72 24;h:M60 84q8 9 16 0M92 88q8 9 16 0M124 84q8 9 16 0;O:M62 108H138V136C110 138 90 138 62 136Z
Manta de cuero y lana|98000|Para el sillón, el auto o la galería.|P3:M26 32H174V122H26Z;L:M174 122L116 122L174 74Z;t:M33 39H167V72M33 39V115H112`],
['Chicos', 'chicos', `Mocasines de cuero blando|36000|Suela flexible, para los primeros pasos.|S:M16 112C14 76 28 46 54 46H88C94 72 122 78 152 84C178 90 186 102 184 118H16Z;L:M50 42H92L88 54H54Z;t:M100 82C110 70 128 70 138 82;O:M14 114H186V124H14Z
~Boina infantil|18000|Talles de uno a ocho años.|R:M38 86C30 58 64 36 104 38C144 40 172 60 162 82C156 94 142 94 134 94H66C54 94 42 94 38 86Z;O:M64 94H136V108H64Z;h:M104 38L107 28
~Bombacha infantil|34000|Con elástico, para que dure más de una temporada.|F:M68 30H132L152 110H110L100 66L90 110H48Z;O:M66 24H134V36H66Z;O:M48 110H90V118H48ZM110 110H152V118H110Z
Portachupete|8500|Con broche que no marca la ropa.|x:M50 40L142 104;M:r 34 22 26 28 6;L:o 150 112 17 17;q:o 160 122 13 13
Caja de recuerdos|67000|Para la pulserita del sanatorio, la primera foto y el diente.|P2:M30 62H170V134H30Z;S:M24 38H176V66H24Z;t:M31 45H169V59H31Z;M:r 90 58 20 20 3`],
['Regalos y empresas', 'regalos', `*Regalos con logo grabado|15000|Llaveros, posavasos o tarjeteros con tu marca. Precio por unidad, desde 20.|S:o 62 84 40 40;h:M46 98L54 70L62 98L70 70L78 98;P1:r 112 30 66 46 5;S:r 112 88 66 46 5;t:r 117 93 56 36 3
Souvenirs para casamiento o 15|7500|Precio por unidad, desde 30. Con nombre y fecha.|S:M34 52L60 34L86 52V122H34Z;S:M114 52L140 34L166 52V122H114Z;M:o 60 52 5 5;M:o 140 52 5 5;h:M60 96C48 84 50 74 60 82C70 74 72 84 60 96ZM140 96C128 84 130 74 140 82C150 74 152 84 140 96Z
Box para papá|125000|Cinto, billetera y llavero en caja de madera.|W:M22 40H178V134H22Z;L:M30 48H170V126H30Z;z:o 68 86 24 22;S:r 110 60 50 32 4;S:r 126 100 18 22 4
Box para asador|168000|Cuchillo con vaina, delantal y posavasos.|W:M22 40H178V134H22Z;L:M30 48H170V126H30Z;A:M40 68C56 58 72 56 88 56V68C70 72 56 72 40 68Z;W:M88 54H124V70H88Z;S:r 42 82 56 36 4;P1:o 136 98 22 20
Box matero|155000|Mate, bombilla y yerbera, listos para regalar.|W:M22 40H178V134H22Z;L:M30 48H170V126H30Z;S:M44 70H86C92 96 84 116 65 116S38 96 44 70Z;A:M42 62H88V72H42Z;q:M100 116L122 58;P2:r 130 62 30 54 4
Box para jinete|210000|Cabestro, maneas y llavero con su marca.|W:M22 40H178V134H22Z;L:M30 48H170V126H30Z;x:o 68 86 27 24;x:o 68 86 19 16;x:o 130 72 16 14;x:o 130 104 16 14
Trofeos para jineteadas, polo y pato|92000|Base de algarrobo y figura en cuero.|W:M52 114H148V138H52Z;M:r 78 120 44 12 2;S:M70 18H130C132 66 118 86 100 90S68 66 70 18Z;q:M70 30C40 28 48 66 78 64M130 30C160 28 152 66 122 64;O:M94 88H106V114H94Z
Tarjeta de regalo|50000|Elegís el monto. Viene en un sobre de cuero.|L:M46 18H170V84H46Z;h:M62 40H130M62 54H108;S:M26 52H150V132H26Z;O:M26 52H150L88 98Z`],
['Servicios', 'servicios', `*Grabado de iniciales|6000|Hasta tres letras, a fuego, en cualquier producto.|P4:r 30 26 140 98 8;S:r 52 46 96 58 5;h:M72 92L84 58L96 92L108 58L120 92M132 58V92
Grabado de marca de ganado familiar|18000|Hacemos el sello con tu marca y queda para la próxima.|N:r 56 68 66 8 2;W:r 10 62 54 20 7;N:o 148 72 40 40;L:o 148 72 31 31;h:M128 88L138 54L148 88L158 54L168 88M153 74H163
Reparación de monturas|85000|Costuras, relleno y piezas gastadas. Precio desde.|S:M28 46C50 28 64 46 84 52C114 60 138 48 152 20C164 8 182 20 174 38C164 62 158 76 160 94C122 108 66 106 32 90C38 74 36 58 28 46Z;L:M80 66H116V92H80Z;h:M80 66H116V92H80ZM76 74H84M76 84H84M112 74H120M112 84H120;q:M130 140L172 104
Restauración de cuero|40000|Limpieza, nutrición y color. Precio desde.|O:M30 26H100V126H30Z;S:M100 26H170V126H100Z;W:r 82 60 58 22 6;L:M84 82H138V98H84Z
Forrado de tu termo o mate|38000|Traé el tuyo y vuelve vestido.|V:r 72 28 56 110 10;A:r 84 8 32 26 5;P1:M70 82H130V126H70Z;h:M100 40V68M90 58L100 70L110 58
Taller: hacé tu llavero|25000|Dos horas, materiales incluidos. Te llevás lo que hiciste.|W:M14 112H186V126H14Z;S:M84 56H116L122 106H78Z;q:o 100 44 13 13;W:M34 34H44V84H34Z;A:M24 20H54V38H24Z;A:M156 34H162V86H156Z;W:M152 60H166V106H152Z`]
].map(([n, id, t]) => ({ n, id, l: t.split('\n').map(x => { const [a, p, d, g] = x.split('|'), s = a[0]; return { n: a.replace(/^[*~]/, ''), p: +p, d, g, rec: s === '*', sel: s === '~' }; }) }));
