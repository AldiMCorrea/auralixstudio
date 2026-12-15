/* Aldi 27 · Wishlist
   Reservas compartidas a través de una planilla de Google (Apps Script).
   Pegá la URL de la implementación en API_URL. Si queda vacía, la página
   funciona en "modo prueba" guardando las reservas solo en este navegador. */
const API_URL = "";

const ML = "https://www.mercadolibre.com.ar";
const PIN = (q) => "https://ar.pinterest.com/search/pins/?q=" + encodeURIComponent(q);

// tier: mini (hasta ~$30k) · mid · dream. multi: lo pueden regalar varias personas.
const ITEMS = [
  { id: "carta", tier: "mini", emoji: "💌", priceText: { es: "gratis y vale oro", en: "free & priceless" }, multi: true,
    es: "Una carta escrita a mano", en: "A handwritten letter",
    noteEs: "Lo más lindo que me podés regalar 🥹 ¡Sin límite, que escriban todos! Aviso: soy sagitario, si es muy linda lloro en público", noteEn: "The sweetest gift ever 🥹 No limit, everyone can write one! Warning: I'm a Sagittarius, if it's too sweet I'll cry in public",
    url: "#cartita", linkEs: "Escribila acá ✍️", linkEn: "Write it here ✍️" },
  { id: "salida", tier: "mini", emoji: "🌸", priceText: { es: "a elección", en: "your choice" }, multi: true,
    es: "Una salida a pasear", en: "A day out together",
    noteEs: "Un café, una caminata, un paseo… ¡vos elegís!", noteEn: "Coffee, a walk, a stroll… you pick!" },
  { id: "exp-pintar", tier: "mini", emoji: "🎨", priceText: { es: "gratis o casi", en: "free-ish" }, multi: true,
    es: "Ayudarme a pintar el balcón", en: "Help me paint my balcony",
    noteEs: "Traé ganas y un rodillo, yo pongo el mate y la música 🎶", noteEn: "Bring a roller, I'll bring mate and music 🎶" },
  { id: "exp-pelis", tier: "mini", emoji: "🍿", priceText: { es: "gratis o casi", en: "free-ish" }, multi: true,
    es: "Una noche de pelis con pochoclos", en: "A movie night with popcorn",
    noteEs: "Vos elegís la peli, yo pongo la manta", noteEn: "You pick the movie, I bring the blanket" },
  { id: "exp-playlist", tier: "mini", emoji: "🎧", priceText: { es: "gratis o casi", en: "free-ish" }, multi: true,
    es: "Una playlist hecha por vos", en: "A playlist made by you",
    noteEs: "Para entrenar, para el auto o para llorar, ¡vos sabés!", noteEn: "For training, driving or crying, you decide!" },
  { id: "exp-picnic", tier: "mini", emoji: "🧺", priceText: { es: "gratis o casi", en: "free-ish" }, multi: true,
    es: "Un picnic en el parque", en: "A picnic in the park",
    noteEs: "Mantita, frutitas y charla, y si salen los astros mejor ✨", noteEn: "Blanket, fruit and good chats, bonus points if the stars come out ✨" },
  { id: "exp-cocinar", tier: "mini", emoji: "🍝", priceText: { es: "gratis o casi", en: "free-ish" }, multi: true,
    es: "Cocinarme algo rico", en: "Cook me something yummy",
    noteEs: "Tu especialidad, en tu casa o en la mía", noteEn: "Your specialty, at your place or mine" },
  { id: "exp-entrenar", tier: "mini", emoji: "🏃‍♀️", priceText: { es: "gratis o casi", en: "free-ish" }, multi: true,
    es: "Acompañarme a entrenar al aire libre", en: "Join me for an outdoor workout",
    noteEs: "Una mañana de entreno juntas y después licuado", noteEn: "A morning workout together, then a smoothie" },
  { id: "exp-juegos", tier: "mini", emoji: "🎲", priceText: { es: "gratis o casi", en: "free-ish" }, multi: true,
    es: "Una tarde de juegos de mesa", en: "A board games afternoon",
    noteEs: "Uno, Jenga, truco… ¡lo que haya!", noteEn: "Uno, Jenga, cards… whatever we've got!" },
  { id: "exp-brunch", tier: "mini", emoji: "🥐", priceText: { es: "gratis o casi", en: "free-ish" }, multi: true,
    es: "Un desayuno o brunch juntas", en: "Breakfast or brunch together",
    noteEs: "En un café lindo o casero, ¡invita la casa!", noteEn: "At a cute café or homemade!" },
  { id: "pintura", tier: "mini", img: "pintura.jpg", price: 26900,
    es: "Pintura gris para el balcón", en: "Grey paint for my balcony",
    noteEs: "Látex lavable, ~5 L (acá de 4 L, ¡con eso arrancamos!) 😂", noteEn: "Washable latex, ~5 L (this one's 4 L, good start!) 😂",
    url: ML + "/pintura-latex-tecza-colores-intensos-gris-oscuro-mate-4-l-lavable/p/MLA47806216" },
  { id: "cafe", tier: "mini", img: "cafe.jpg", price: 14000, multi: true,
    es: "Café molido para espresso ☕", en: "Ground espresso coffee ☕",
    noteEs: "¡Que diga TOSTADO NATURAL, nada de torrado! (está re caro, cualquier paquete suma)", noteEn: "Must say natural roast, no sugar-roasted 'torrado'! (any bag helps)",
    url: ML + "/cafe-ruiz-crema-tostado-natural-molido-espresso-250gr/up/MLAU371798611" },
  { id: "te", tier: "mini", img: "te.jpg", price: 13800, multi: true,
    es: "Té en hebras 🍵", en: "Loose-leaf tea 🍵",
    noteEs: "Un blend rico en lata", noteEn: "A nice blend in a tin",
    url: ML + "/happy-berry-te-en-hebras-lata-premium-50g-cura-te-alma/up/MLAU5661009324" },
  { id: "yerba", tier: "mini", img: "yerba.jpg", price: 10300,
    es: "Yerba orgánica 🧉", en: "Organic yerba mate 🧉",
    noteEs: "Anna Park 500 g. Una sagitario sin mate es un centauro sin galope", noteEn: "Anna Park 500 g. A Sagittarius without mate is a centaur without a gallop",
    url: ML + "/yerba-mate-organica-anna-park-500-gr/p/MLA2052834640" },
  { id: "stickers", tier: "mini", img: "stickers.jpg", price: 11100,
    es: "Stickers aesthetic para la notebook", en: "Aesthetic laptop stickers",
    noteEs: "Pack x48 neón. Mi notebook necesita personalidad (yo ya tengo de sobra)", noteEn: "Pack of 48 neon. My laptop needs personality (I have plenty)",
    url: ML + "/pack-48-stickers-pvc-neon-letreros-kawaii-aesthetic-vinilo-autoadhesivos-troquelados-impermeables-para-notebook-y-celular/p/MLA74780559" },
  { id: "garras", tier: "mini", img: "garras.jpg", price: 11400,
    es: "Pinzas garra para el pelo", en: "Claw hair clips",
    noteEs: "Set x3. Pierdo una por semana, así que es una inversión", noteEn: "Set of 3. I lose one a week, so it's an investment",
    url: ML + "/set-broches-garra-para-pelo-teu-bany-x-3-colores/up/MLAU5657172475" },
  { id: "bandas", tier: "mini", img: "bandas.jpg", price: 11900,
    es: "Bandas de resistencia de tela", en: "Fabric resistance bands",
    noteEs: "Set x3 para glúteos. Que el parlantito suene y las bandas aprieten 🍑", noteEn: "Set of 3 for glutes. Let the speaker play and the bands burn 🍑",
    url: ML + "/set-x3-bandas-tela-resistencia-gluteos-piernas-bolsa/up/MLAU5899951513" },
  { id: "agenda", tier: "mini", img: "agenda.jpg", price: 13000,
    es: "Agenda 2027", en: "2027 planner",
    noteEs: "Semanal A5. Para anotar todos los planes que me vas a invitar 📅", noteEn: "Weekly A5. To write down all the plans you'll invite me to 📅",
    url: ML + "/agenda-2027-y-lo-que-resta-del-2026-semanal-a5-tapa-dura/up/MLAU4033549809" },
  { id: "taza", tier: "mini", img: "taza.jpg", price: 13100,
    es: "Taza aesthetic beige", en: "Aesthetic beige mug",
    noteEs: "Cerámica texturada 400 ml, para el espresso tostado natural ☕", noteEn: "Textured ceramic 400 ml, for my natural-roast espresso ☕",
    url: ML + "/taza-ceramica-ambiente-urbano-texturada-400ml-beige-microondas/p/MLA46282997" },
  { id: "parches", tier: "mini", img: "parches.jpg", price: 15300,
    es: "Parches para ojeras", en: "Under-eye patches",
    noteEs: "30 pares de hidrogel. Para el lunes 15, después de la fiesta 🙈", noteEn: "30 pairs of hydrogel. For Monday the 15th, after the party 🙈",
    url: ML + "/parches-para-ojeras-hidrogel-colageno-30-pares/p/MLA2079475919" },
  { id: "gloss", tier: "mini", img: "gloss.jpg", price: 18500,
    es: "Brillo labial Maybelline Lifter Gloss", en: "Maybelline Lifter Gloss",
    noteEs: "Tono Moon, rosadito natural 💋", noteEn: "Shade Moon, soft natural pink 💋",
    url: ML + "/brillo-labial-maybelline-lifter-gloss-con-acido-hialuronico-tono-003-moon/p/MLA28930225" },
  { id: "mascarillas", tier: "mini", img: "mascarillas.jpg", price: 20800,
    es: "Mascarillas faciales coreanas", en: "Korean sheet masks",
    noteEs: "Pack x10. Noche de spa en casa, y si venís hacemos dos 🧖‍♀️", noteEn: "Pack of 10. Spa night at home, and if you come we'll do two 🧖‍♀️",
    url: ML + "/jmsolution-be-nature-pack-x10-mascarillas-faciales-coreanas/up/MLAU6002104933" },
  { id: "alfajores", tier: "mini", img: "alfajores.jpg", price: 24000,
    es: "Caja de alfajores Havanna", en: "Box of Havanna alfajores",
    noteEs: "x6 de chocolate. Prometo convidar uno (quizás)", noteEn: "6 chocolate ones. I promise to share one (maybe)",
    url: ML + "/alfajores-havanna-chocolate-6-unidades-clasico-argentino/p/MLA20014196" },
  { id: "ziploc", tier: "mini", img: "ziploc.jpg", price: 9500,
    es: "Bolsas Ziploc para la cocina", en: "Ziploc bags for the kitchen",
    noteEs: "Sí, en serio, las amo 😂", noteEn: "Yes, really, I love them 😂",
    url: ML + "/bolsa-ziploc-organizar-grande-resistente-expandible-15u/p/MLA19935649" },
  { id: "toalla", tier: "mini", img: "toalla.jpg", price: 8500,
    es: "Toallita para el gym", en: "Gym towel",
    noteEs: "Microfibra de secado rápido", noteEn: "Quick-dry microfibre",
    url: ML + "/toalla-secado-rapido-microfibra-entrenamiento-gim-34x80cm/up/MLAU5663602872" },
  { id: "syrup", tier: "mini", img: "syrup.jpg", price: 31000,
    es: "Saborizante de café · Chocolate blanco", en: "White chocolate coffee syrup",
    noteEs: "Pehuenia 1 L con dosificador", noteEn: "Pehuenia 1 L with pump",
    url: ML + "/jarabe-syrup-chocolate-blanco-dosificador-cafe-pehuenia-1l/up/MLAU4086127715" },
  { id: "minisyrup", tier: "mini", img: "minisyrup.jpg", price: 9000, each: true, multi: true,
    es: "Minis de sabores para el café", en: "Mini coffee syrups (different flavours)",
    noteEs: "250 ml: pistacho, avellana… ¡varios sabores suman!", noteEn: "250 ml: pistachio, hazelnut… more flavours = better!",
    url: ML + "/mini-jarabe-syrup-cafe-pehuenia-pistacho-250-ml-sin-gluten/up/MLAU3910375537" },
  { id: "bloques", tier: "mini", img: "bloques.jpg", price: 20000,
    es: "Bloques de yoga", en: "Yoga blocks",
    noteEs: "Par de madera (o negros) · perdí los míos 😭", noteEn: "Wooden pair (or black) · I lost mine 😭",
    url: ML + "/bloque-de-yoga-pilates-de-madera-maciza-natural-par-set-x2/up/MLAU3832324068" },
  { id: "mat", tier: "mini", img: "mat.jpg", price: 30000,
    es: "Mat de yoga blanco", en: "White yoga mat",
    noteEs: "TPE 6 mm con bolso 🤍", noteEn: "6 mm TPE with bag 🤍",
    url: ML + "/hygge-mat-tpe-mat-yoga-colchoneta-bicolor-pilates-fitness-tpe-6mm-color-blanco-y-gris/p/MLA58575171" },
  { id: "neutrogena", tier: "mini", img: "neutrogena.jpg", price: 16900,
    es: "Limpiador facial Neutrogena", en: "Neutrogena face cleanser",
    noteEs: "Hydro Boost gel, 150 ml", noteEn: "Hydro Boost gel, 150 ml",
    url: ML + "/neutrogena-hydro-boost-gel-limpiador-facial-hidratante-150ml/p/MLA62109489" },
  { id: "aros", tier: "mini", img: "aros.jpg", price: 20200,
    es: "Aritos dorados", en: "Gold earrings",
    noteEs: "Set x3 pares, acero con baño de oro 18k ✨", noteEn: "Set of 3 pairs, 18k gold-plated steel ✨",
    url: ML + "/set-x3-pares-aros-mujer-acero-quirurgico-enchapados-oro-18k/up/MLAU4762562053" },
  { id: "funda", tier: "mini", img: "funda.jpg", price: 13000,
    es: "Funda de silicona lila", en: "Lilac silicone case",
    noteEs: "Para iPhone 16 Pro 💜", noteEn: "For iPhone 16 Pro 💜",
    url: ML + "/funda-silicone-case-para-iphone-16-pro-colores-a-elegir/up/MLAU3724915740" },
  { id: "sagitario", tier: "mini", img: "sagitario.jpg", price: 16900,
    es: "Collar dorado con dije de Sagitario ♐", en: "Gold Sagittarius necklace ♐",
    noteEs: "Para que nadie se olvide de que soy fuego 🔥🏹", noteEn: "So nobody forgets I'm a fire sign 🔥🏹",
    url: ML + "/collar-cadena-acero-quirurgico-dije-luna-y-signo-sagitario/up/MLAU5744060637" },
  { id: "vela", tier: "mini", img: "vela.jpg", price: 13800, multi: true,
    es: "Velas aromáticas 🕯️", en: "Scented candles 🕯️",
    noteEs: "¡Amo las velas! Esta u otra que te guste", noteEn: "I love candles! This one or any you like",
    url: ML + "/vela-aromatica-vela-de-soja-220-ml-salir-del-frasco/up/MLAU3937889507" },
  { id: "scrunchies", tier: "mini", img: "scrunchies.jpg", price: 19000,
    es: "Scrunchies de satén", en: "Satin scrunchies",
    noteEs: "Pack x12, antifrizz", noteEn: "Pack of 12, anti-frizz",
    url: ML + "/scrunchies-saten-raso-pack-x12-colitas-antifrizz/up/MLAU4990530226" },
  { id: "pinza", tier: "mini", img: "pinza.jpg", price: 21500,
    es: "Pinza de emplatar estilo chef Michelin", en: "Michelin-style chef plating tweezers",
    noteEs: "Curva de precisión, 24 cm 👩‍🍳", noteEn: "Curved precision, 24 cm 👩‍🍳",
    url: ML + "/pinza-curva-para-emplatar-de-precision-24cm/up/MLAU4974187287" },
  { id: "camus", tier: "mini", img: "camus.jpg", price: 22000,
    es: "Libro: El extranjero, Albert Camus", en: "Book: The Stranger, Albert Camus",
    noteEs: "En español", noteEn: "Spanish edition",
    url: ML + "/libro-el-extranjero-albert-camus-de-camus-albert-editorial-debolsillo-tapa-blanda-en-espanol-2021/p/MLA21243426" },
  { id: "ordinary-peeling", tier: "mini", img: "ordinary-peeling.jpg", price: 29000,
    es: "The Ordinary · Peeling AHA 30% + BHA 2%", en: "The Ordinary · AHA 30% + BHA 2% Peeling",
    noteEs: "El famoso peeling rojo, 30 ml (soy re fifi 💅)", noteEn: "The famous red peel, 30 ml (I'm fancy 💅)",
    url: ML + "/the-ordinary-peeling-aha-30-bha-2-30ml-adultos-momento-de-aplicacion-dianoche-tipo-de-piel-todo-tipo-de-piel/p/MLA62061189" },
  { id: "ordinary-cleanser", tier: "mid", img: "ordinary-cleanser.jpg", price: 59800,
    es: "The Ordinary · Squalane Cleanser", en: "The Ordinary · Squalane Cleanser",
    noteEs: "Limpiador facial de escualano. Mi cara te lo va a agradecer más que yo ✨", noteEn: "Squalane face cleanser. My face will thank you more than I will ✨",
    url: ML + "/the-ordinary-squalane-cleanser-hydrating-makeup-remover/p/MLA2089120141" },
  { id: "medias", tier: "mini", img: "medias.jpg", price: 29600,
    es: "Medias de gym de algodón", en: "Cotton gym socks",
    noteEs: "Pack x12 soquetes de algodón", noteEn: "Pack of 12 cotton ankle socks",
    url: ML + "/pack-x12-soquetes-elemento-algodon-unisex-art102/up/MLAU4597170369" },
  { id: "pantuflas", tier: "mini", img: "pantuflas.jpg", price: 29900,
    es: "Pantuflas blancas aesthetic", en: "Aesthetic white slippers",
    noteEs: "Abiertas adelante, peluche suave · talle 36/37", noteEn: "Open toe, soft plush · size 36/37 (AR)",
    url: "https://articulo.mercadolibre.com.ar/MLA-1777711886-pantuflas-piel-soft-peluche-peludas-cruzadas-pantuflon-moda-_JM",
    inspo: PIN("white fluffy open toe slippers aesthetic") },
  { id: "mate", tier: "mini", emoji: "🧉", priceText: { es: "a elección", en: "your choice" }, multi: true,
    es: "Una salida a tomar mate", en: "A mate date",
    noteEs: "Plaza, parque o donde pinte, ¡llevá bizcochitos! 🧉", noteEn: "Park, plaza, anywhere: bring pastries! 🧉" },
  { id: "funda-almohada", tier: "mid", img: "funda-almohada.jpg", price: 31300,
    es: "Fundas de almohada de satén", en: "Satin pillowcases",
    noteEs: "Tipo seda, x2 + scrunchie de regalo (el color que quieras)", noteEn: "Silky, pair + bonus scrunchie (any colour)",
    url: ML + "/fundas-de-saten-rame-70x45-x2-antifrizz-scrunchie-regalo/up/MLAU208810083" },
  { id: "pijama", tier: "mid", img: "pijama.jpg", price: 56900,
    es: "Piyama corto de satén", en: "Short satin pyjamas",
    noteEs: "Camisa + short, ¡nada de largos! · talle S o M. Dormir fea ya no es opción 💅", noteEn: "Shirt + shorts, no long ones! · size S or M. Sleeping ugly is no longer an option 💅",
    url: "https://articulo.mercadolibre.com.ar/MLA-1576828749-pijama-saten-mujer-corto-camisero-short-verano-scrunchie-_JM",
    inspo: PIN("short satin pajama set aesthetic") },
  { id: "tarot", tier: "mid", img: "tarot.jpg", price: 36800,
    es: "Mazo de tarot Rider Waite Gold", en: "Rider Waite Gold tarot deck",
    noteEs: "78 cartas con bordes dorados 🔮 Una sagitario con tarot: que Dios nos ampare", noteEn: "78 cards, gold edges 🔮 A Sagittarius with tarot cards: heaven help us",
    url: ML + "/cartas-de-tarot-rider-waite-mazo-rdr-gold-iluminarte/up/MLAU5186830728" },
  { id: "planta", tier: "mid", img: "planta.jpg", price: 31000,
    es: "Una Monstera (o una palmerita pal balcón) 🌿", en: "A Monstera (or a balcony palm) 🌿",
    noteEs: "Monstera deliciosa en maceta, o una palmera para el balcón", noteEn: "Monstera in a pot, or a palm for the balcony",
    url: ML + "/monstera-deliciosa-en-maceta-milan-plato-plantas-reales/up/MLAU3198846416" },
  { id: "homodeus", tier: "mid", img: "homodeus.jpg", price: 39000,
    es: "Libro: Homo Deus, Yuval Noah Harari", en: "Book: Homo Deus, Yuval Noah Harari",
    noteEs: "En español (Sapiens ya lo tengo)", noteEn: "Spanish edition (I already have Sapiens)",
    url: ML + "/libro-homo-deus-de-harari-yuval-noah-vol-1-editorial-debolsillo-tapa-blanda-2023/p/MLA24696398" },
  { id: "flores", tier: "mid", img: "flores.jpg", priceText: { es: "a elección", en: "your choice" }, multi: true,
    es: "Un ramo de rosas 🌹", en: "A bouquet of roses 🌹",
    noteEs: "De Amapolas Córdoba, ¡me encantan!", noteEn: "From Amapolas Córdoba, I love them!",
    url: "https://www.instagram.com/amapolascordoba/", linkEs: "Ver en Instagram", linkEn: "See on Instagram" },
  { id: "sartre", tier: "mid", img: "sartre.jpg", price: 55000,
    es: "Libro: El ser y la nada, Jean-Paul Sartre", en: "Book: Being and Nothingness, J.-P. Sartre",
    noteEs: "Mi sueño filosófico 🖤 (en español). Si me lo regalás, prometo no ponerme existencialista en la fiesta… mucho", noteEn: "My philosophy dream 🖤 (Spanish edition). Gift it and I promise not to get existential at the party… much",
    url: ML + "/el-ser-y-la-nada-obras-maestras-del-pensamiento-de-sartre-jean-paul-editorial-losada-tapa-blanda-en-espanol-2004/p/MLA21289851" },
  { id: "almohada", tier: "mid", img: "almohada.jpg", price: 58500,
    es: "Almohada de hotel", en: "Hotel-style pillow",
    noteEs: "Pluma/duvet 50x70, como de hotel ☁️ Para dormir como si viviera en un 5 estrellas (spoiler: no)", noteEn: "Feather/duvet 50x70 ☁️ To sleep like I live in a 5-star hotel (spoiler: I don't)",
    url: ML + "/almohada-pluma-hotelera-50x70-linea-premium-duvet/p/MLA74225613" },
  { id: "bata", tier: "mid", img: "bata.jpg", price: 61800,
    es: "Bata de ducha blanca", en: "White bathrobe",
    noteEs: "100% algodón · talle S o M. Para salir de la ducha como señora de novela de las 3 de la tarde 🛁", noteEn: "100% cotton · size S or M. To step out of the shower like a soap-opera diva 🛁",
    url: ML + "/bata-de-toalla-palette-crepe-100-algodon-400-grm2/up/MLAU3571466985" },
  { id: "parlante", tier: "mid", group: true, multi: true, img: "parlante.jpg", price: 87500,
    es: "Parlantito para entrenar al aire libre", en: "Portable speaker for outdoor workouts",
    noteEs: "JBL Go 5 para entrenar con mis amigas 🎶 Pero para, para, para: no me hago la fifi, ¡regalame el que venga mientras no chille! Andá al chino si querés 😂", noteEn: "JBL Go 5 for training with my friends 🎶 But hold on: I'm not fancy, any speaker works as long as it doesn't screech! 😂",
    url: ML + "/parlante-portable-jbl-go-5-bluetooth-48w-pro-sound-auracast-negro/p/MLA67497923" },
  { id: "short", tier: "mini", img: "short.jpg", price: 18500,
    es: "Short biker para el gym", en: "Gym biker shorts",
    noteEs: "Aesthetic, sin marca · blanco, negro, celeste o beige · talle M o L", noteEn: "Aesthetic, any brand · white, black, light blue or beige · size M or L",
    url: ML + "/short-deportivo-biker-mujer-liso-gym-yoga/up/MLAU5158360732",
    inspo: PIN("aesthetic gym outfit women beige white black light blue") },
  { id: "isadora", tier: "mid", group: true, multi: true, img: "isadora.jpg", price: 70200,
    es: "Perfume Isadora Caramel", en: "Isadora Caramel perfume",
    noteEs: "Notas de almendra y coco, 75 ml. Para oler a postre todo el día 🥥", noteEn: "Almond & coconut notes, 75 ml. To smell like dessert all day 🥥",
    url: ML + "/perfume-caramel-isadora-con-notas-de-almendras-y-coco-75ml/p/MLA68459047" },
  { id: "top", tier: "mini", img: "top.jpg", price: 14100,
    es: "Top deportivo aesthetic", en: "Aesthetic sports top",
    noteEs: "Sin marca · blanco, negro, celeste o beige · talle M", noteEn: "Any brand · white, black, light blue or beige · size M",
    url: ML + "/top-deportivo-mujer-tazas-corpino-gym-running-yoga-tc-3412/up/MLAU5500971718",
    inspo: PIN("aesthetic gym top women neutral colors") },
  { id: "conjunto", tier: "mid", img: "conjunto.jpg", price: 32200,
    es: "Conjunto de gym acanalado", en: "Ribbed gym set",
    noteEs: "Top + short seamless · beige, blanco, negro o celeste · talle M", noteEn: "Seamless top + shorts · beige, white, black or light blue · size M",
    url: "https://articulo.mercadolibre.com.ar/MLA-1942724056-short-con-frunce-top-seamless-acanalado-702-boreal-store-_JM",
    inspo: PIN("aesthetic matching gym set women beige") },
  { id: "freidora", tier: "dream", group: true, multi: true, img: "freidora.jpg", price: 112300,
    es: "Freidora de aire", en: "Air fryer",
    noteEs: "Cecotec 6,5 L digital (la famosa airfiasher 😂). Prometo invitarte las primeras papas, palabra de cumpleañera 🍟", noteEn: "Cecotec 6.5 L digital. I promise you get the first fries, birthday-girl's word 🍟",
    url: ML + "/freidora-de-aire-sin-aceite-cecotec-cecofry-fantastik-6500-inox-1700w-65l-12-menus-perfectcook-pantalla-tactil-temperatura-80-200c-acero-inoxidable/p/MLA53924845" },
  { id: "nb530", tier: "dream", group: true, multi: true, img: "nb530.jpg", price: 129900,
    es: "Zapas New Balance 530 blancas", en: "White New Balance 530 sneakers",
    noteEs: "O cualquier NB aesthetic blanca o beige · talle 36,5 👟 Con estas corro hacia mis sueños (bueno, camino, tampoco exageremos)", noteEn: "Or any aesthetic white/beige NB · size 36.5 (AR) / US 6.5 W 👟 To run towards my dreams (ok, walk, let's not exaggerate)",
    url: ML + "/nb-530-adultos-liso-ar/p/MLA29583559" },
  { id: "running", tier: "dream", group: true, multi: true, img: "adidas-run.jpg", price: 110000,
    es: "Zapas deportivas negras básicas", en: "Basic black running shoes",
    noteEs: "Nike o adidas, como estas Duramo · talle 36,5 🏃‍♀️ Porque entrenar con zapas rotas ya es deporte extremo (soy mitad caballo, necesito buenas patas 🐴🏹)", noteEn: "Nike or adidas, like these Duramo · size 36.5 (AR) / US 6.5 W 🏃‍♀️ Because training in broken shoes is an extreme sport (I'm half horse, I need good hooves 🐴🏹)",
    url: ML + "/zapatillas-adidas-running-duramo-rc2-mujer-negro-kk3209/up/MLAU3963290702" },
  { id: "joystick", tier: "dream", group: true, multi: true, img: "joystick.jpg", price: 200000,
    es: "Joystick PS5 DualSense Chroma Pearl", en: "PS5 DualSense controller · Chroma Pearl",
    noteEs: "Blanco perla cromado 🎮 Si me lo regalás, te dejo ganar una partida (una sola, no te agrandes)", noteEn: "Pearl white chrome 🎮 Gift it and I'll let you win one game (just one, don't get cocky)",
    url: ML + "/joystick-control-inalambrico-dualsense-ps5-chroma-pearl/up/MLAU3847672294" },
  { id: "overcooked", tier: "mid", img: "overcooked.jpg", priceText: { es: "US$ 18,99 en Steam", en: "US$18.99 on Steam" },
    es: "Overcooked! All You Can Eat (PC · Steam)", en: "Overcooked! All You Can Eat (PC · Steam)",
    noteEs: "Para PC, en Steam 👩‍🍳 En Steam tocás «Comprar como regalo» (pedime mi usuario para agregarme) y me llega directo. Ideal para jugar juntos y terminar peleados a los gritos por una cebolla (que odio, por cierto) 🧅😂", noteEn: "PC, on Steam 👩‍🍳 Hit «Purchase as a gift» on Steam (ask me for my username) and it lands straight in my library. Perfect for playing together and ending up screaming over an onion (which I hate) 🧅😂",
    url: "https://store.steampowered.com/app/1243830/", linkEs: "Ver en Steam", linkEn: "See on Steam" },
  { id: "dave", tier: "mid", img: "dave.jpg", priceText: { es: "US$ 12,99 en Steam", en: "US$12.99 on Steam" },
    es: "Dave the Diver (PC · Steam)", en: "Dave the Diver (PC · Steam)",
    noteEs: "Para PC, en Steam 🤿 «Comprar como regalo» (pedime mi usuario) y listo. Quiero aprender a bucear y mientras tanto practico con Dave. Además tiene restaurante de sushi: es mi vida en un juego 🍣", noteEn: "PC, on Steam 🤿 «Purchase as a gift» (ask me for my username) and done. I want to learn to dive, meanwhile I'll practise with Dave. It also has a sushi restaurant: my life in a game 🍣",
    url: "https://store.steampowered.com/app/1868140/", linkEs: "Ver en Steam", linkEn: "See on Steam" },
  { id: "papagayo", tier: "dream", group: true, multi: true, emoji: "🦜", priceText: { es: "carito (hagan vaca 🐄)", en: "pricey (team up 🐄)" },
    es: "Una cena en El Papagayo", en: "Dinner at El Papagayo",
    noteEs: "El restaurante del pasillo más angosto de Córdoba, entre los mejores de Latinoamérica 🦜 Soy fan de las estrellas Michelin y nunca fui. Prometo no pedir ostras (soy alérgica, igual las amo) 🦪", noteEn: "Córdoba's famous narrow-alley restaurant, among Latin America's best 🦜 I'm a Michelin-star fan and have never been. I promise not to order oysters (allergic, still love them) 🦪",
    url: "https://www.theworlds50best.com/discovery/Establishments/Argentina/Cordóba/El-Papagayo.html", linkEs: "Ver El Papagayo", linkEn: "See El Papagayo" },
  { id: "dior", tier: "dream", group: true, multi: true, img: "dior.jpg", price: 249000,
    es: "Perfume Miss Dior Blooming Bouquet", en: "Miss Dior Blooming Bouquet perfume",
    noteEs: "EDT 50 ml (ok, me pasé 🙈). Si lo regalás vos solo/a, sos mi persona favorita por un año entero. Si hacen vaca, también 💐", noteEn: "EDT 50 ml (ok, I went big 🙈). Gift it solo and you're my favourite person for a whole year. Group gift works too 💐",
    url: ML + "/dior-miss-dior-blooming-bouquet-eau-de-toilette-50ml-floral-2023/p/MLA28860039" },
  { id: "trapecio", tier: "dream", group: true, multi: true, img: "trapecio.jpg", priceText: { es: "ver en su web", en: "see their site" },
    es: "Trapecio galvanizado de Delta Circus", en: "Galvanised trapeze by Delta Circus",
    noteEs: "Trapecio Profesional, barra galvanizada · hago dance trapeze: ¡es uno de mis sueños! 🤸‍♀️ Invitación de por vida a verme colgada (del trapecio, no de la luz). Los sagitario no le tenemos miedo a nada (salvo a la rutina)", noteEn: "Professional trapeze, galvanised bar · I do dance trapeze: a dream of mine! 🤸‍♀️ Lifetime invite to watch me hang around (literally). Sagittarians fear nothing (except routine)",
    url: "https://delta-circus.com/producto/trapecio-profesional/", linkEs: "Ver en Delta Circus", linkEn: "See at Delta Circus" },
  { id: "sierras", tier: "dream", group: true, multi: true, emoji: "⛰️", priceText: { es: "a elección", en: "your choice" },
    es: "Una escapada a las sierras de Córdoba", en: "A getaway to the Córdoba hills",
    noteEs: "Un finde, un día de río, ¡lo que sea con vista a las sierras! Yo pongo el mate y la buena onda, vos el auto 😇 Una sagitario sin aventura se marchita 🏹", noteEn: "A weekend, a river day, anything with a mountain view! I bring mate and good vibes, you bring the car 😇 A Sagittarius without adventures withers 🏹" },
];

const QUIZ = {"es": [{"q": "¿Dónde nació Aldi?", "o": ["Salta 🏔️", "Córdoba", "Mendoza", "Buenos Aires"], "f": "¡Salteña de pura cepa, pue! 🏔️"}, {"q": "¿Cuál es su comida favorita?", "o": ["Lasagna 🍝", "Sushi", "Asado", "Milanesa con puré"], "f": "Lasagna, siempre 🍝"}, {"q": "¿Qué es lo primero que hace a la mañana?", "o": ["Lavarse los dientes 🪥", "Tomar mate", "Chusmear Instagram", "Apagar 5 alarmas"], "f": "Se lava los dientes: no es cochina 😂🪥"}, {"q": "¿Qué toma en una fiesta?", "o": ["Gin tonic 🍸", "Fernet con coca", "Vino tinto", "Agüita (es fit)"], "f": "Gin tonic, obvio 🍸"}, {"q": "¿Cuál es su película favorita?", "o": ["Interstellar 🪐", "Titanic", "Shrek 2", "Mean Girls"], "f": "Interstellar 🪐 (llora con la escena de los videos, seguro)"}, {"q": "¿Qué no puede faltar en su fiesta?", "o": ["Bad Bunny 🐰", "Luis Miguel", "Taylor Swift", "Cuarteto de La Mona"], "f": "Bad Bunny: ella perrea sola 💃"}, {"q": "¿A qué le tiene miedo?", "o": ["Arañas, ratas y psicópatas 🕷️", "Los aviones", "Los payasos", "Al compromiso"], "f": "Arañas, ratas… y psicópatas 🕷️🐀"}, {"q": "¿Cuál es su mayor talento?", "o": ["La resiliencia 💪", "Cantar ópera", "Hacer malabares", "Dormir 14 horas"], "f": "Resiliencia: se cae y se levanta con glitter 💪✨"}, {"q": "¿Cuáles son sus emojis más usados?", "o": ["🤍🌸✨", "😂💀🔥", "👍🙏🙂", "🤡🫠🙃"], "f": "Corazón blanco, flor rosa y estrellitas 🤍🌸✨"}, {"q": "¿Qué haría con un millón de dólares?", "o": ["Llevar de viaje a sus amigos, su familia y a su mamá a la playa 🏖️", "Comprarse un yate", "Invertir todo en cripto", "Fundar un club de tortugas"], "f": "Llevaría a todos de viaje y a su mamá a la playa 🥹🏖️"}, {"q": "¿Cuántos años lleva programando?", "o": ["6 oficiales (pero desde chica) 💻", "2", "10 exactos", "0, es influencer"], "f": "6 años oficiales, pero programa desde chiquita 💻"}, {"q": "¿Cuál es su animal favorito?", "o": ["Las tortuguitas 🐢", "Los gatos", "Los perros", "Los caballos (es mitad centauro)"], "f": "¡Tortuguitas! 🐢💚"}], "en": [{"q": "Where was Aldi born?", "o": ["Salta 🏔️", "Córdoba", "Mendoza", "Buenos Aires"], "f": "A proud salteña! 🏔️"}, {"q": "What's her favourite food?", "o": ["Lasagna 🍝", "Sushi", "Asado", "Milanesa with mash"], "f": "Lasagna, always 🍝"}, {"q": "What's the first thing she does in the morning?", "o": ["Brush her teeth 🪥", "Drink mate", "Scroll Instagram", "Snooze 5 alarms"], "f": "Brushes her teeth: she's not gross 😂🪥"}, {"q": "What does she drink at a party?", "o": ["Gin & tonic 🍸", "Fernet & coke", "Red wine", "Water (she's fit)"], "f": "Gin & tonic, obviously 🍸"}, {"q": "What's her favourite movie?", "o": ["Interstellar 🪐", "Titanic", "Shrek 2", "Mean Girls"], "f": "Interstellar 🪐"}, {"q": "What can't be missing at her party?", "o": ["Bad Bunny 🐰", "Luis Miguel", "Taylor Swift", "Cuarteto (La Mona)"], "f": "Bad Bunny: she twerks alone 💃"}, {"q": "What is she afraid of?", "o": ["Spiders, rats and psychos 🕷️", "Planes", "Clowns", "Commitment"], "f": "Spiders, rats… and psychos 🕷️🐀"}, {"q": "What's her greatest talent?", "o": ["Resilience 💪", "Opera singing", "Juggling", "Sleeping 14 hours"], "f": "Resilience: falls down, gets up with glitter 💪✨"}, {"q": "Which emojis does she use the most?", "o": ["🤍🌸✨", "😂💀🔥", "👍🙏🙂", "🤡🫠🙃"], "f": "White heart, pink flower and sparkles 🤍🌸✨"}, {"q": "What would she do with a million dollars?", "o": ["Take her friends, family and her mum to the beach 🏖️", "Buy a yacht", "Put it all in crypto", "Start a turtle club"], "f": "She'd take everyone travelling and her mum to the beach 🥹🏖️"}, {"q": "How many years has she been coding?", "o": ["6 official (but since she was little) 💻", "2", "Exactly 10", "0, she's an influencer"], "f": "6 official years, but coding since she was little 💻"}, {"q": "What's her favourite animal?", "o": ["Little turtles 🐢", "Cats", "Dogs", "Horses (she's half centaur)"], "f": "Little turtles! 🐢💚"}]};   // la primera opción de cada pregunta es la correcta

const QUIZ_PRO = {"es": [{"q": "¿Qué signo es Aldi?", "o": ["Sagitario ♐", "Escorpio", "Leo", "Capricornio"], "f": "Sagitario: viajera, intensa y sin filtro 🏹"}, {"q": "¿Qué día es su cumple?", "o": ["14 de diciembre 🎂", "13 de diciembre", "24 de diciembre", "1 de diciembre"], "f": "14/12, anotalo para el año que viene 📅"}, {"q": "¿Dónde nació?", "o": ["Salta 🏔️", "Córdoba", "Jujuy", "Tucumán"], "f": "¡Salteña, pue! 🏔️"}, {"q": "¿Qué es lo más salteño que tiene?", "o": ["Las empanadas y el «pue» 🥟", "El poncho", "Bailar chacarera", "Tomar vino de Cafayate"], "f": "Empanadas y «pue», no se negocia 🥟"}, {"q": "¿Por qué se mudó a Córdoba?", "o": ["Para estudiar… pero la dura vida la obligó a trabajar 😅", "Por amor", "Por el fernet", "La trajo una ola de surf"], "f": "Vino a estudiar y terminó laburando: así es la vida 😅"}, {"q": "¿Qué quería ser de chiquita?", "o": ["Ingeniera 👷‍♀️", "Veterinaria", "Astronauta", "Princesa de Disney"], "f": "Ingeniera: y terminó programando, casi casi 💻"}, {"q": "¿Cuántos hermanos tiene?", "o": ["8: 1 hermano y 7 hermanas 👨‍👩‍👧‍👦", "2", "Ninguno, es hija única", "4"], "f": "¡OCHO! 7 hermanas y 1 hermano valiente 😂"}, {"q": "¿Cómo le dice su familia?", "o": ["Aldi (sorpresa 😂)", "Mel", "La Negra", "Aldanita"], "f": "Aldi. Nadie se complicó con el apodo 😂"}, {"q": "¿Con qué lenguaje empezó a programar?", "o": ["Java ☕", "Python", "JavaScript", "Scratch"], "f": "Java: arrancó por lo difícil 💪"}, {"q": "¿Cuál es su lenguaje favorito hoy?", "o": ["C++ ⚙️", "Python", "PHP", "HTML (es lenguaje, no me discutan)"], "f": "C++: le gusta sufrir con estilo ⚙️"}, {"q": "¿Modo oscuro o claro en el editor?", "o": ["Oscuro 🌚", "Claro", "Depende del día", "Rosa pastel"], "f": "Oscuro, obvio. Somos personas de bien 🌚"}, {"q": "¿Qué fue lo primero que programó?", "o": ["La web de su escuela 🏫", "Un juego de la viborita", "Una calculadora", "Su blog emo"], "f": "La web de su escuela: precoz 🏫"}, {"q": "¿Qué hace su empresa?", "o": ["Vende software profesional, papá 😎", "Vende tortas", "Es una agencia de influencers", "Cría tortugas"], "f": "Software profesional. Futura founder de renombre 🚀"}, {"q": "¿Hace cuánto hace acro aérea?", "o": ["Unos 13 años 🎪", "1 año", "3 años", "Empezó el mes pasado"], "f": "¡13 años colgada! 🎪"}, {"q": "¿Qué disciplinas aéreas hace?", "o": ["Trapecio, lira, aro y telas 🤸‍♀️", "Solo telas", "Paracaidismo", "Salto bungee"], "f": "Todas: trapecio, lira, aro y telas 🤸‍♀️"}, {"q": "¿Cuánto tiempo fue profe de aéreos?", "o": ["Más de 5 años 👩‍🏫", "Nunca fue profe", "1 mes", "20 años"], "f": "Más de 5 años enseñando a volar 👩‍🏫"}, {"q": "¿Cuál es su figura favorita?", "o": ["Las verticales 🙃", "El split", "La caída de ángel", "Quedarse sentada en el trapecio"], "f": "Verticales: ve el mundo al revés 🙃"}, {"q": "¿Cuál es su comida favorita?", "o": ["Lasagna 🍝", "Sushi", "Asado", "Milanesa con puré"], "f": "Lasagna, siempre 🍝"}, {"q": "¿Cuál es su postre favorito?", "o": ["Brownie loco 🍫", "Flan con dulce de leche", "Helado de limón", "Tiramisú"], "f": "Brownie loco ahr 🍫"}, {"q": "¿Qué comida odia?", "o": ["La cebolla 🧅", "El brócoli", "El hígado", "Las aceitunas"], "f": "Cebolla NO. Cocinale sin cebolla 🧅🚫"}, {"q": "¿Cómo toma el mate?", "o": ["Sin sabor y frío 🧊", "Dulce", "Amargo y bien caliente", "Con naranja"], "f": "Ni dulce ni amargo: sin sabor y frío 🧊"}, {"q": "¿Cuál es su trago favorito?", "o": ["Jamming, nacido en la Cova del Drac 🍹", "Fernet con coca", "Daiquiri de frutilla", "Margarita"], "f": "Jamming 🍹 (aunque el gin tonic es su clásico)"}, {"q": "¿Cuál es su placer culposo?", "o": ["Comer rico en restaurantes caros 🍣", "Comida chatarra a las 4 AM", "Reality shows de citas", "Comprar ropa que no usa"], "f": "Restaurantes caros, shows de estrellas Michelin y buen sushi 🍣✨"}, {"q": "¿Qué torta elige para su cumple?", "o": ["Selva negra 🍒", "Rogel", "Chocotorta", "Lemon pie"], "f": "Selva negra 🍒🍫"}, {"q": "¿Cuál es su película favorita?", "o": ["Interstellar 🪐", "Titanic", "Shrek 2", "Mean Girls"], "f": "Interstellar 🪐"}, {"q": "¿Cuáles son sus series favoritas?", "o": ["Better Call Saul y Pluribus 📺", "Friends y Grey's Anatomy", "Bridgerton", "Los Simuladores"], "f": "Better Call Saul y Pluribus: tiene gusto 📺"}, {"q": "¿Quién es su artista favorita?", "o": ["Young Miko 🎤", "Shakira", "Karol G", "Lali"], "f": "Young Miko 🎤🔥"}, {"q": "¿Qué no puede faltar en su fiesta?", "o": ["Bad Bunny 🐰", "Luis Miguel", "Taylor Swift", "Cuarteto de La Mona"], "f": "Bad Bunny: ella perrea sola 💃"}, {"q": "¿Cuál es su karaoke infalible?", "o": ["Canciones de Disney 🏰", "Cumbia villera", "Arjona", "Baladas de los 80"], "f": "Disney songs: suelta la princesa que lleva dentro 🏰🎤"}, {"q": "¿Cuál fue el mejor viaje de su vida?", "o": ["Río de Janeiro 🇧🇷", "Bariloche", "Mar del Plata", "París"], "f": "Río 🇧🇷 (y quiere volver para el Carnaval)"}, {"q": "¿Qué país es el número uno de su lista?", "o": ["China 🇨🇳", "Japón", "Italia", "Estados Unidos"], "f": "China 🇨🇳: la Gran Muralla la espera"}, {"q": "¿Cuál fue su primer viaje en avión?", "o": ["A Brasil, sola ✈️", "A Buenos Aires con la familia", "A Miami", "Nunca subió a un avión"], "f": "Brasil y sola: sagitario total ✈️"}, {"q": "¿Playa o montaña?", "o": ["Playa… y surf 🏄‍♀️", "Montaña", "Ninguna, sillón", "Nieve"], "f": "Playa y surf 🏄‍♀️🌊"}, {"q": "¿Qué es lo más espontáneo que hizo?", "o": ["Planificó un viaje largo en 2 horas, para ese mismo día 🧳", "Se tatuó en una fiesta", "Se casó en Las Vegas", "Se rapó"], "f": "¡Viaje largo armado en 2 horas! 🧳🔥"}, {"q": "¿Qué haría con un millón de dólares?", "o": ["Llevar de viaje a amigos y familia, y a su mamá a la playa 🥹", "Comprarse un yate", "Invertir todo en cripto", "Fundar un club de tortugas"], "f": "Llevaría a todos de viaje 🥹🏖️"}, {"q": "¿Madrugar o trasnochar?", "o": ["Trasnochar 🌙", "Madrugar a las 5", "Duerme la siesta y listo", "Ninguna, no duerme"], "f": "Trasnochadora oficial 🌙"}, {"q": "¿Qué la pone de mal humor al toque?", "o": ["La gente sin modales ni empatía 😤", "Que no haya wifi", "El calor", "Perder en el truco"], "f": "Sin modales ni empatía: afuera 😤"}, {"q": "¿Cuál es su frase más repetida?", "o": ["«Así es la vida, triste y jodida»", "«Todo pasa por algo»", "«Ni idea, preguntale a ChatGPT»", "«Mañana arranco la dieta»"], "f": "«Así es la vida, triste y jodida» 😂"}, {"q": "¿A qué le tiene miedo?", "o": ["Arañas, ratas y psicópatas 🕷️", "A los aviones", "A los payasos", "Al compromiso"], "f": "Arañas, ratas… y psicópatas 🕷️🐀"}, {"q": "¿Qué la hace llorar sí o sí?", "o": ["Ver injusticias 🥹", "Las películas de perritos", "Cortar cebolla (por eso la odia)", "El final de Titanic"], "f": "Las injusticias. Corazón enorme 🤍"}, {"q": "¿Cuál es su mayor talento?", "o": ["La resiliencia 💪", "Cantar ópera", "Hacer malabares", "Dormir 14 horas"], "f": "Resiliencia: se cae y se levanta con glitter 💪✨"}, {"q": "¿Qué superpoder elegiría?", "o": ["Volar 🦸‍♀️", "Ser invisible", "Leer mentes", "Teletransportarse"], "f": "Volar (en el trapecio ya practica) 🦸‍♀️"}, {"q": "¿Cuáles son sus emojis favoritos?", "o": ["🤍🌸✨", "😂💀🔥", "👍🙏🙂", "🤡🫠🙃"], "f": "Corazón blanco, flor rosa y estrellitas 🤍🌸✨"}, {"q": "¿Cuál es su animal favorito?", "o": ["Las tortuguitas 🐢", "Los gatos", "Los perros", "Los caballos"], "f": "¡Tortuguitas! 🐢💚"}, {"q": "¿Cuál es su color favorito?", "o": ["Celeste 🩵", "Rosa", "Negro", "Lila"], "f": "Celeste 🩵 (aunque la web sea rosa, sorry)"}, {"q": "¿Qué libro de Harari ya tiene?", "o": ["Sapiens 📗", "Homo Deus", "21 lecciones", "Nexus"], "f": "Sapiens 📗"}, {"q": "¿Qué libro de Harari quiere leer?", "o": ["Homo Deus 📘", "Sapiens", "21 lecciones", "Nexus"], "f": "Homo Deus 📘"}, {"q": "¿Qué filósofo quiere leer?", "o": ["Sartre (El ser y la nada) 🖤", "Nietzsche", "Platón", "Coelho"], "f": "Sartre 🖤 (existencialista pero con glitter)"}, {"q": "¿Cuál fue su mejor cumple?", "o": ["El de 2025 🎉", "El de 15", "El de 18", "Ninguno, todos fueron un desastre"], "f": "2025… ¡y este viene a superarlo! 🎉"}, {"q": "¿Qué es lo que más desea para sus 27?", "o": ["No cruzarse con ningún psicópata 🙏", "Ganar la lotería", "Casarse", "Un perro"], "f": "Cero psicópatas en los 27, amén 🙏😂"}], "en": [{"q": "What's Aldi's star sign?", "o": ["Sagittarius ♐", "Scorpio", "Leo", "Capricorn"], "f": "Sagittarius: traveller, intense, no filter 🏹"}, {"q": "When is her birthday?", "o": ["December 14 🎂", "December 13", "December 24", "December 1"], "f": "14/12, write it down for next year 📅"}, {"q": "Where was she born?", "o": ["Salta 🏔️", "Córdoba", "Jujuy", "Tucumán"], "f": "Born in Salta! 🏔️"}, {"q": "What's the most 'Salta' thing about her?", "o": ["Empanadas and saying «pue» 🥟", "The poncho", "Dancing chacarera", "Cafayate wine"], "f": "Empanadas and «pue», non-negotiable 🥟"}, {"q": "Why did she move to Córdoba?", "o": ["To study… but tough life made her work 😅", "For love", "For the fernet", "A surf wave brought her"], "f": "Came to study, ended up working: that's life 😅"}, {"q": "What did she want to be as a kid?", "o": ["An engineer 👷‍♀️", "A vet", "An astronaut", "A Disney princess"], "f": "An engineer: and she ended up coding, close enough 💻"}, {"q": "How many siblings does she have?", "o": ["8: 1 brother and 7 sisters 👨‍👩‍👧‍👦", "2", "None, only child", "4"], "f": "EIGHT! 7 sisters and 1 brave brother 😂"}, {"q": "What does her family call her?", "o": ["Aldi (surprise 😂)", "Mel", "Negrita", "Aldanita"], "f": "Aldi. Nobody got creative 😂"}, {"q": "What was her first programming language?", "o": ["Java ☕", "Python", "JavaScript", "Scratch"], "f": "Java: she started the hard way 💪"}, {"q": "What's her favourite language today?", "o": ["C++ ⚙️", "Python", "PHP", "HTML (it IS a language)"], "f": "C++: she likes suffering in style ⚙️"}, {"q": "Dark or light mode in her editor?", "o": ["Dark 🌚", "Light", "Depends on the day", "Pastel pink"], "f": "Dark, obviously. We're decent people 🌚"}, {"q": "What was the first thing she coded?", "o": ["Her school's website 🏫", "A snake game", "A calculator", "Her emo blog"], "f": "Her school's website: a prodigy 🏫"}, {"q": "What does her company do?", "o": ["Sells professional software, baby 😎", "Sells cakes", "An influencer agency", "Breeds turtles"], "f": "Professional software. Future famous founder 🚀"}, {"q": "How long has she done aerial acro?", "o": ["About 13 years 🎪", "1 year", "3 years", "Started last month"], "f": "13 years hanging around! 🎪"}, {"q": "Which aerial disciplines does she do?", "o": ["Trapeze, lyra, hoop and silks 🤸‍♀️", "Only silks", "Skydiving", "Bungee"], "f": "All of them: trapeze, lyra, hoop and silks 🤸‍♀️"}, {"q": "How long was she an aerial teacher?", "o": ["Over 5 years 👩‍🏫", "Never", "1 month", "20 years"], "f": "Over 5 years teaching people to fly 👩‍🏫"}, {"q": "What's her favourite move?", "o": ["Inversions 🙃", "The split", "Angel drop", "Just sitting on the bar"], "f": "Inversions: she sees the world upside down 🙃"}, {"q": "What's her favourite food?", "o": ["Lasagna 🍝", "Sushi", "Asado", "Milanesa with mash"], "f": "Lasagna, always 🍝"}, {"q": "What's her favourite dessert?", "o": ["Crazy brownie 🍫", "Flan with dulce de leche", "Lemon ice cream", "Tiramisu"], "f": "Crazy brownie 🍫"}, {"q": "What food does she hate?", "o": ["Onion 🧅", "Broccoli", "Liver", "Olives"], "f": "NO onion. Cook without it 🧅🚫"}, {"q": "How does she drink mate?", "o": ["Plain and cold 🧊", "Sweet", "Bitter and very hot", "With orange"], "f": "Neither sweet nor bitter: plain and cold 🧊"}, {"q": "What's her favourite cocktail?", "o": ["Jamming, born at the Cova del Drac 🍹", "Fernet & coke", "Strawberry daiquiri", "Margarita"], "f": "Jamming 🍹 (though gin & tonic is her classic)"}, {"q": "What's her guilty pleasure?", "o": ["Fancy restaurant food 🍣", "4 AM junk food", "Dating reality shows", "Buying clothes she won't wear"], "f": "Fancy restaurants, Michelin-star shows and good sushi 🍣✨"}, {"q": "Which cake does she pick for her birthday?", "o": ["Black Forest 🍒", "Rogel", "Chocotorta", "Lemon pie"], "f": "Black Forest 🍒🍫"}, {"q": "What's her favourite movie?", "o": ["Interstellar 🪐", "Titanic", "Shrek 2", "Mean Girls"], "f": "Interstellar 🪐"}, {"q": "What are her favourite series?", "o": ["Better Call Saul and Pluribus 📺", "Friends and Grey's Anatomy", "Bridgerton", "Los Simuladores"], "f": "Better Call Saul and Pluribus: good taste 📺"}, {"q": "Who's her favourite artist?", "o": ["Young Miko 🎤", "Shakira", "Karol G", "Lali"], "f": "Young Miko 🎤🔥"}, {"q": "What can't be missing at her party?", "o": ["Bad Bunny 🐰", "Luis Miguel", "Taylor Swift", "Cuarteto (La Mona)"], "f": "Bad Bunny: she twerks alone 💃"}, {"q": "What's her go-to karaoke?", "o": ["Disney songs 🏰", "Cumbia", "Arjona", "80s ballads"], "f": "Disney songs: lets out her inner princess 🏰🎤"}, {"q": "What's the best trip of her life?", "o": ["Rio de Janeiro 🇧🇷", "Bariloche", "Mar del Plata", "Paris"], "f": "Rio 🇧🇷 (and wants to go back for Carnival)"}, {"q": "What's number one on her travel list?", "o": ["China 🇨🇳", "Japan", "Italy", "USA"], "f": "China 🇨🇳: the Great Wall awaits"}, {"q": "What was her first flight?", "o": ["To Brazil, alone ✈️", "To Buenos Aires with family", "To Miami", "She's never flown"], "f": "Brazil, solo: total Sagittarius ✈️"}, {"q": "Beach or mountains?", "o": ["Beach… and surf 🏄‍♀️", "Mountains", "Neither, couch", "Snow"], "f": "Beach and surf 🏄‍♀️🌊"}, {"q": "What's the most spontaneous thing she's done?", "o": ["Planned a long trip in 2 hours, leaving that same day 🧳", "Got tattooed at a party", "Married in Vegas", "Shaved her head"], "f": "A long trip planned in 2 hours! 🧳🔥"}, {"q": "What would she do with a million dollars?", "o": ["Take friends and family travelling, and her mum to the beach 🥹", "Buy a yacht", "Put it all in crypto", "Start a turtle club"], "f": "She'd take everyone travelling 🥹🏖️"}, {"q": "Early bird or night owl?", "o": ["Night owl 🌙", "Up at 5 AM", "Naps only", "Neither, she never sleeps"], "f": "Official night owl 🌙"}, {"q": "What puts her in a bad mood instantly?", "o": ["People with no manners or empathy 😤", "No wifi", "The heat", "Losing at cards"], "f": "No manners or empathy: bye 😤"}, {"q": "What's her catchphrase?", "o": ["«That's life, sad and screwed up»", "«Everything happens for a reason»", "«No idea, ask ChatGPT»", "«Diet starts tomorrow»"], "f": "«That's life, sad and screwed up» 😂"}, {"q": "What is she afraid of?", "o": ["Spiders, rats and psychos 🕷️", "Planes", "Clowns", "Commitment"], "f": "Spiders, rats… and psychos 🕷️🐀"}, {"q": "What always makes her cry?", "o": ["Seeing injustice 🥹", "Dog movies", "Chopping onions (that's why she hates them)", "The end of Titanic"], "f": "Injustice. Huge heart 🤍"}, {"q": "What's her greatest talent?", "o": ["Resilience 💪", "Opera singing", "Juggling", "Sleeping 14 hours"], "f": "Resilience: falls down, gets up with glitter 💪✨"}, {"q": "Which superpower would she choose?", "o": ["Flying 🦸‍♀️", "Invisibility", "Mind reading", "Teleportation"], "f": "Flying (she practises on the trapeze) 🦸‍♀️"}, {"q": "What are her favourite emojis?", "o": ["🤍🌸✨", "😂💀🔥", "👍🙏🙂", "🤡🫠🙃"], "f": "White heart, pink flower and sparkles 🤍🌸✨"}, {"q": "What's her favourite animal?", "o": ["Little turtles 🐢", "Cats", "Dogs", "Horses"], "f": "Little turtles! 🐢💚"}, {"q": "What's her favourite colour?", "o": ["Light blue 🩵", "Pink", "Black", "Lilac"], "f": "Light blue 🩵 (even though the site is pink, sorry)"}, {"q": "Which Harari book does she already own?", "o": ["Sapiens 📗", "Homo Deus", "21 Lessons", "Nexus"], "f": "Sapiens 📗"}, {"q": "Which Harari book does she want to read?", "o": ["Homo Deus 📘", "Sapiens", "21 Lessons", "Nexus"], "f": "Homo Deus 📘"}, {"q": "Which philosopher does she want to read?", "o": ["Sartre (Being and Nothingness) 🖤", "Nietzsche", "Plato", "Coelho"], "f": "Sartre 🖤 (existentialist, with glitter)"}, {"q": "What was her best birthday?", "o": ["2025's 🎉", "Her 15th", "Her 18th", "None, all disasters"], "f": "2025… and this one's coming to beat it! 🎉"}, {"q": "What does she wish for most at 27?", "o": ["Not running into any psychos 🙏", "Win the lottery", "Get married", "A dog"], "f": "Zero psychos at 27, amen 🙏😂"}]};

const QUIZ_MORE = {"es": [{"q": "¿Cuál era su dibujito favorito de chica?", "o": ["Coraje, el perro cobarde 🐕", "Las Chicas Superpoderosas", "Bob Esponja", "Dragon Ball Z"], "f": "¡Coraje! Valiente como ella 🐕💜"}, {"q": "¿Cuál fue su travesura de chica?", "o": ["Amenazó a su prima por un Teletubbie 😈", "Se escapó de la escuela", "Le cortó el pelo a su hermana", "Pintó la pared con témpera"], "f": "Por un Teletubbie… mafiosa desde chiquita 😂"}, {"q": "¿Cuál era su materia favorita?", "o": ["Matemáticas ➗", "Educación física", "Arte", "Historia"], "f": "Matemáticas: nerd desde la cuna ➗"}, {"q": "¿Qué materia odiaba?", "o": ["Lengua 📝", "Matemáticas", "Química", "Música"], "f": "Lengua. Pero escribe hermoso igual 📝"}, {"q": "¿Cuál fue su primer celular?", "o": ["Un Sony Xperia 📱", "Un Nokia 1100", "Un Motorola V3", "Un iPhone 4"], "f": "Sony Xperia… ¡y le arregló el pin de carga soldando ella! 🔧"}, {"q": "¿Qué juego amaba de chica?", "o": ["El elástico 🤸‍♀️", "La escondida", "Las muñecas", "La Play 1"], "f": "El elástico: ya entrenaba para los aéreos 🤸‍♀️"}, {"q": "¿Qué número de hermana es?", "o": ["La 7… la bruja 🧙‍♀️", "La mayor", "La del medio", "La menor"], "f": "La séptima: la bruja (dicho por ella) 🧙‍♀️"}, {"q": "¿Qué comida de su mamá extraña?", "o": ["Guiso de lentejas 🍲", "Empanadas", "Locro", "Milanesas"], "f": "El guiso de lentejas de mamá 🥹🍲"}, {"q": "¿Qué heredó de su mamá?", "o": ["La resiliencia y el buen humor 💛", "Los ojos", "La impaciencia", "El gusto por las novelas"], "f": "Resiliencia y buen humor 💛"}, {"q": "¿Cuántos sobrinos tiene?", "o": ["3: Vale, Camilo y Benja 👶", "Ninguno", "12", "1"], "f": "Vale (10), Camilo (16) y Benja (casi 1) 🥰"}, {"q": "¿Qué editor de código usa?", "o": ["VS Code 💙", "Vim", "Bloc de notas", "Eclipse"], "f": "VS Code 💙"}, {"q": "¿Mac o Windows?", "o": ["Mac 🍎", "Windows", "Linux", "Una Commodore 64"], "f": "Mac 🍎"}, {"q": "¿Tabs o espacios?", "o": ["Tabs ⇥", "Espacios", "2 espacios", "Lo que diga el linter"], "f": "Tabs. Que empiece la guerra ⇥😈"}, {"q": "¿Cuál fue su bug más famoso?", "o": ["Hizo una cola circular y rompió todo 🔄", "Borró la base de producción", "Subió la contraseña a GitHub", "Un punto y coma de 3 días"], "f": "Cola circular → todo roto → la retaron 😂 (no murió nadie, tranqui)"}, {"q": "¿Qué es lo que más odia de programar?", "o": ["La arquitectura de software y los commits comentados 🙄", "Los bugs", "Las reuniones", "El café frío"], "f": "Arquitectura y commits comentados 🙄"}, {"q": "¿Qué le gustaría crear algún día?", "o": ["Una app de salud 🩺", "Un videojuego", "Una red social", "Un robot de cocina"], "f": "Una app de salud 🩺💙"}, {"q": "¿Qué videojuego le gusta?", "o": ["Overcooked 👩‍🍳", "FIFA", "Call of Duty", "Candy Crush"], "f": "Overcooked (está en la lista, guiño guiño 🎮)"}, {"q": "¿Cuál es su aparato aéreo favorito?", "o": ["El trapecio 🎪", "Telas", "Aro", "Lira"], "f": "Trapecio, siempre 🎪"}, {"q": "¿Cuál fue su peor golpe?", "o": ["Se dobló la pata bajando de la lira… en el colchón 🙃", "Se cayó del trapecio", "Se quemó con la tela", "Se golpeó con el aro"], "f": "Bajando. En el colchón. Clásico 🙃"}, {"q": "¿Qué logró en Dance Trapeze?", "o": ["Campeona nacional y clasificó al Mundial 2020 en México 🏆", "Nada, es hobby", "Ganó un torneo barrial", "Salió en Talento Argentino"], "f": "¡CAMPEONA NACIONAL! 🏆🇦🇷"}, {"q": "¿Dónde surfeó?", "o": ["Un par de veces en Brasil 🏄‍♀️", "En Hawaii", "En Mar del Plata", "Nunca, solo en la Wii"], "f": "Brasil 🇧🇷🏄‍♀️"}, {"q": "¿Qué deporte quiere probar?", "o": ["Buceo o hípica 🤿🐴", "Boxeo", "Golf", "Ajedrez"], "f": "Buceo o hípica (mitad caballo, obvio 🐴)"}, {"q": "¿Cuál es su pieza de sushi favorita?", "o": ["Las ostras… pero es alérgica 🦪", "Philadelphia roll", "Nigiri de salmón", "Tempura roll"], "f": "Ostras. Alérgica. Vive al límite 🦪😵"}, {"q": "¿Cuál es su restaurante favorito?", "o": ["Despensa de Azur 🍽️", "McDonald's", "La parrilla de la esquina", "El Papagayo"], "f": "Despensa de Azur… y sueña con ir a El Papagayo 🦜"}, {"q": "¿Qué comida de otro país ama?", "o": ["El sushi 🍣", "Tacos", "Pizza", "Curry"], "f": "Sushi 🍣"}, {"q": "¿Dulce o salado?", "o": ["Salado 🧂", "Dulce", "Los dos juntos", "Ninguno"], "f": "Salado 🧂"}, {"q": "¿Cuál es su programa de cocina favorito?", "o": ["Uno de estrellas Michelin en Apple TV ⭐", "MasterChef", "Cocineros Argentinos", "Pesadilla en la cocina"], "f": "Estrellas Michelin en Apple TV ⭐🍽️"}, {"q": "¿Empanada salteña de carne cortada a cuchillo?", "o": ["Sí, obvio 🔪🥟", "No, picada", "Prefiere de jamón y queso", "Las compra congeladas"], "f": "Sí obvio. Es salteña 🔪🥟"}, {"q": "¿Qué libro le cambió la cabeza?", "o": ["Espíritu animal 📖", "El principito", "Cincuenta sombras", "El código Da Vinci"], "f": "Espíritu animal 📖✨"}, {"q": "¿Qué personaje de ficción es?", "o": ["Sheldon Cooper 🤓", "Rachel Green", "Hermione", "Shrek"], "f": "Sheldon Cooper. Bazinga 🤓"}, {"q": "¿Qué recital la marcó?", "o": ["Bad Bunny 🐰", "Coldplay", "Los Palmeras", "Taylor Swift"], "f": "Bad Bunny 🐰🔥"}, {"q": "¿Qué canción la representa?", "o": ["«A quién le importa» de Thalía 💃", "«Despacito»", "«Resistiré»", "«Color esperanza»"], "f": "«A quién le importa» 💃 (y que digan lo que quieran)"}, {"q": "¿Cuál es su princesa de Disney?", "o": ["Rapunzel 👱‍♀️", "Bella", "Cenicienta", "Mulán"], "f": "Rapunzel: colgada de lo alto, como en el trapecio 👱‍♀️"}, {"q": "¿Cuántos países conoce?", "o": ["3 🌎", "15", "Ninguno", "40"], "f": "3… por ahora (ayudala con la vaquita ✈️)"}, {"q": "¿Qué lugares de Argentina ama?", "o": ["Salta, Mendoza y Bariloche 🇦🇷", "Buenos Aires y Rosario", "Ushuaia", "Carlos Paz"], "f": "Salta, Mendoza y Bariloche 🏔️🍷"}, {"q": "¿Qué le pasó viajando?", "o": ["Perdió un vuelo ✈️😱", "La deportaron", "Se casó con un local", "Perdió la valija"], "f": "Perdió un vuelo. Sagitario relajada 😂"}, {"q": "¿Ventanilla o pasillo?", "o": ["Ventanilla 🪟", "Pasillo", "El del medio", "En la cabina con el piloto"], "f": "Ventanilla, siempre 🪟☁️"}, {"q": "¿Qué lleva siempre en la valija?", "o": ["Su bullet journal 📓", "Mate", "Un peluche", "Snacks"], "f": "Bullet journal 📓✨"}, {"q": "¿Cuál es su mayor manía?", "o": ["No entrar con zapatos a la casa 👟🚫", "Ordenar por colores", "Contar escalones", "Morderse las uñas"], "f": "¡Zapatos afuera! 👟🚫"}, {"q": "¿Qué le da vergüenza ajena?", "o": ["La gente hipócrita 😒", "Los que cantan mal", "Los que bailan solos", "Los que hablan fuerte"], "f": "Hipócritas: no, gracias 😒"}, {"q": "¿Cuántos tatuajes tiene?", "o": ["1: «Metanoia» en la clavícula ✍️", "Ninguno", "5", "Una mariposa en el tobillo"], "f": "«Metanoia»: transformación ✍️🦋"}, {"q": "¿Cuál es su lugar favorito de la casa?", "o": ["El sillón 🛋️", "La cocina", "El balcón", "La cama"], "f": "El sillón 🛋️"}, {"q": "¿Qué hace cuando está triste?", "o": ["Llora, escucha música y escribe ✍️", "Come helado", "Va al gym", "Mira memes"], "f": "Llora, música y escribe. Y después, a seguir 💪"}, {"q": "¿Cuál es su mejor consejo?", "o": ["Hacer el bien sin mirar a quién 🤍", "Nunca confíes en nadie", "Comprá bitcoin", "Dormí 8 horas"], "f": "Hacer el bien sin mirar a quién 🤍"}, {"q": "¿Qué aprendió a los 26?", "o": ["Que no todas las personas son lo que demuestran ser 🎭", "A cocinar", "A manejar", "A meditar"], "f": "No todos son lo que parecen 🎭"}, {"q": "¿Qué le gustaría aprender?", "o": ["Ventas y marketing 📈", "Japonés", "Piano", "Cerámica"], "f": "Ventas y marketing: la CEO se está armando 📈"}, {"q": "¿Verano o invierno?", "o": ["Verano ☀️", "Invierno", "Otoño", "Primavera"], "f": "Verano: es sagitario, nació para el sol ☀️"}, {"q": "¿Qué redes usa más?", "o": ["Instagram y LinkedIn 📲", "TikTok", "Facebook", "Twitter/X"], "f": "Instagram y LinkedIn: aesthetic y profesional 📲"}, {"q": "¿Qué pierde siempre?", "o": ["Los auriculares 🎧", "Las llaves", "El celular", "La paciencia"], "f": "Los auris 🎧 (si los encontrás, son de ella)"}, {"q": "¿Cómo se ve en 10 años?", "o": ["CEO de su empresita de software… y una linda persona 🚀🤍", "Viviendo en una isla", "Influencer de trapecio", "Jubilada"], "f": "CEO y linda persona. Las dos cosas 🚀🤍"}], "en": [{"q": "What was her favourite cartoon as a kid?", "o": ["Courage the Cowardly Dog 🐕", "The Powerpuff Girls", "SpongeBob", "Dragon Ball Z"], "f": "Courage! Brave like her 🐕💜"}, {"q": "What was her childhood mischief?", "o": ["Threatened her cousin over a Teletubby 😈", "Skipped school", "Cut her sister's hair", "Painted the wall"], "f": "Over a Teletubby… mafia since day one 😂"}, {"q": "What was her favourite school subject?", "o": ["Maths ➗", "PE", "Art", "History"], "f": "Maths: nerd from birth ➗"}, {"q": "Which subject did she hate?", "o": ["Spanish / Language 📝", "Maths", "Chemistry", "Music"], "f": "Language. She still writes beautifully 📝"}, {"q": "What was her first phone?", "o": ["A Sony Xperia 📱", "A Nokia 1100", "A Motorola V3", "An iPhone 4"], "f": "Sony Xperia… and she fixed its charging port by soldering it herself! 🔧"}, {"q": "What game did she love as a kid?", "o": ["Elastics (Chinese jump rope) 🤸‍♀️", "Hide and seek", "Dolls", "PlayStation 1"], "f": "Elastics: already training for aerials 🤸‍♀️"}, {"q": "Which number sister is she?", "o": ["Number 7… the witch 🧙‍♀️", "The eldest", "The middle one", "The youngest"], "f": "The seventh: the witch (her words) 🧙‍♀️"}, {"q": "Which of her mum's dishes does she miss?", "o": ["Lentil stew 🍲", "Empanadas", "Locro", "Milanesas"], "f": "Mum's lentil stew 🥹🍲"}, {"q": "What did she inherit from her mum?", "o": ["Resilience and good humour 💛", "Her eyes", "Impatience", "Love of soap operas"], "f": "Resilience and good humour 💛"}, {"q": "How many nephews and nieces does she have?", "o": ["3: Vale, Camilo and Benja 👶", "None", "12", "1"], "f": "Vale (10), Camilo (16) and Benja (almost 1) 🥰"}, {"q": "Which code editor does she use?", "o": ["VS Code 💙", "Vim", "Notepad", "Eclipse"], "f": "VS Code 💙"}, {"q": "Mac or Windows?", "o": ["Mac 🍎", "Windows", "Linux", "A Commodore 64"], "f": "Mac 🍎"}, {"q": "Tabs or spaces?", "o": ["Tabs ⇥", "Spaces", "2 spaces", "Whatever the linter says"], "f": "Tabs. Let the war begin ⇥😈"}, {"q": "What was her most famous bug?", "o": ["Built a circular queue and broke everything 🔄", "Deleted the production DB", "Pushed a password to GitHub", "A 3-day semicolon"], "f": "Circular queue → everything broke → she got told off 😂 (nobody died)"}, {"q": "What does she hate most about coding?", "o": ["Software architecture and over-commented commits 🙄", "Bugs", "Meetings", "Cold coffee"], "f": "Architecture and commented commits 🙄"}, {"q": "What would she like to build someday?", "o": ["A health app 🩺", "A video game", "A social network", "A cooking robot"], "f": "A health app 🩺💙"}, {"q": "Which video game does she like?", "o": ["Overcooked 👩‍🍳", "FIFA", "Call of Duty", "Candy Crush"], "f": "Overcooked (it's on the list, wink 🎮)"}, {"q": "What's her favourite aerial apparatus?", "o": ["Trapeze 🎪", "Silks", "Hoop", "Lyra"], "f": "Trapeze, always 🎪"}, {"q": "What was her worst injury?", "o": ["Twisted her ankle getting off the lyra… onto the mat 🙃", "Fell off the trapeze", "Silk burn", "Hit by the hoop"], "f": "Getting down. Onto the mat. Classic 🙃"}, {"q": "What did she achieve in dance trapeze?", "o": ["National champion and qualified for the 2020 Worlds in Mexico 🏆", "Nothing, just a hobby", "Won a local contest", "Was on a TV talent show"], "f": "NATIONAL CHAMPION! 🏆🇦🇷"}, {"q": "Where has she surfed?", "o": ["A couple of times in Brazil 🏄‍♀️", "Hawaii", "Mar del Plata", "Never, only on the Wii"], "f": "Brazil 🇧🇷🏄‍♀️"}, {"q": "Which sport does she want to try?", "o": ["Diving or horse riding 🤿🐴", "Boxing", "Golf", "Chess"], "f": "Diving or riding (half horse, obviously 🐴)"}, {"q": "What's her favourite sushi?", "o": ["Oysters… but she's allergic 🦪", "Philadelphia roll", "Salmon nigiri", "Tempura roll"], "f": "Oysters. Allergic. Living on the edge 🦪😵"}, {"q": "What's her favourite restaurant?", "o": ["Despensa de Azur 🍽️", "McDonald's", "The corner grill", "El Papagayo"], "f": "Despensa de Azur… and dreams of El Papagayo 🦜"}, {"q": "Which foreign food does she love?", "o": ["Sushi 🍣", "Tacos", "Pizza", "Curry"], "f": "Sushi 🍣"}, {"q": "Sweet or savoury?", "o": ["Savoury 🧂", "Sweet", "Both at once", "Neither"], "f": "Savoury 🧂"}, {"q": "What's her favourite cooking show?", "o": ["A Michelin-star show on Apple TV ⭐", "MasterChef", "Argentine cooking TV", "Kitchen Nightmares"], "f": "Michelin stars on Apple TV ⭐🍽️"}, {"q": "Salta empanada with knife-cut beef?", "o": ["Yes, obviously 🔪🥟", "No, minced", "Ham & cheese", "Frozen ones"], "f": "Yes, obviously. She's from Salta 🔪🥟"}, {"q": "Which book changed her mind?", "o": ["Espíritu animal 📖", "The Little Prince", "Fifty Shades", "The Da Vinci Code"], "f": "Espíritu animal 📖✨"}, {"q": "Which fictional character is she?", "o": ["Sheldon Cooper 🤓", "Rachel Green", "Hermione", "Shrek"], "f": "Sheldon Cooper. Bazinga 🤓"}, {"q": "Which concert marked her?", "o": ["Bad Bunny 🐰", "Coldplay", "Los Palmeras", "Taylor Swift"], "f": "Bad Bunny 🐰🔥"}, {"q": "Which song represents her?", "o": ["«A quién le importa» by Thalía 💃", "«Despacito»", "«Resistiré»", "«Color esperanza»"], "f": "«A quién le importa» 💃 (let them talk)"}, {"q": "Which Disney princess is she?", "o": ["Rapunzel 👱‍♀️", "Belle", "Cinderella", "Mulan"], "f": "Rapunzel: hanging from up high, like on the trapeze 👱‍♀️"}, {"q": "How many countries has she visited?", "o": ["3 🌎", "15", "None", "40"], "f": "3… for now (help with the travel fund ✈️)"}, {"q": "Which places in Argentina does she love?", "o": ["Salta, Mendoza and Bariloche 🇦🇷", "Buenos Aires and Rosario", "Ushuaia", "Carlos Paz"], "f": "Salta, Mendoza and Bariloche 🏔️🍷"}, {"q": "What happened to her while travelling?", "o": ["She missed a flight ✈️😱", "Got deported", "Married a local", "Lost her suitcase"], "f": "Missed a flight. Chill Sagittarius 😂"}, {"q": "Window or aisle?", "o": ["Window 🪟", "Aisle", "Middle seat", "In the cockpit"], "f": "Window, always 🪟☁️"}, {"q": "What's always in her suitcase?", "o": ["Her bullet journal 📓", "Mate", "A plushie", "Snacks"], "f": "Bullet journal 📓✨"}, {"q": "What's her biggest quirk?", "o": ["No shoes inside the house 👟🚫", "Colour-sorting things", "Counting stairs", "Biting her nails"], "f": "Shoes off! 👟🚫"}, {"q": "What makes her cringe?", "o": ["Hypocrites 😒", "Bad singers", "People dancing alone", "Loud talkers"], "f": "Hypocrites: no thanks 😒"}, {"q": "How many tattoos does she have?", "o": ["1: «Metanoia» on her collarbone ✍️", "None", "5", "A butterfly on her ankle"], "f": "«Metanoia»: transformation ✍️🦋"}, {"q": "What's her favourite spot at home?", "o": ["The sofa 🛋️", "The kitchen", "The balcony", "The bed"], "f": "The sofa 🛋️"}, {"q": "What does she do when she's sad?", "o": ["Cries, listens to music and writes ✍️", "Eats ice cream", "Hits the gym", "Watches memes"], "f": "Cries, music, writes. Then keeps going 💪"}, {"q": "What's her best advice?", "o": ["Do good without looking at who 🤍", "Never trust anyone", "Buy bitcoin", "Sleep 8 hours"], "f": "Do good without looking at who 🤍"}, {"q": "What did she learn at 26?", "o": ["That not everyone is who they seem 🎭", "To cook", "To drive", "To meditate"], "f": "Not everyone is who they seem 🎭"}, {"q": "What would she like to learn?", "o": ["Sales and marketing 📈", "Japanese", "Piano", "Pottery"], "f": "Sales and marketing: the CEO is gearing up 📈"}, {"q": "Summer or winter?", "o": ["Summer ☀️", "Winter", "Autumn", "Spring"], "f": "Summer: she's a Sagittarius, born for the sun ☀️"}, {"q": "Which social networks does she use most?", "o": ["Instagram and LinkedIn 📲", "TikTok", "Facebook", "Twitter/X"], "f": "Instagram and LinkedIn: aesthetic and professional 📲"}, {"q": "What does she always lose?", "o": ["Her earphones 🎧", "Her keys", "Her phone", "Her patience"], "f": "Her earphones 🎧 (if you find them, they're hers)"}, {"q": "Where does she see herself in 10 years?", "o": ["CEO of her software company… and a lovely person 🚀🤍", "Living on an island", "Trapeze influencer", "Retired"], "f": "CEO and a lovely person. Both 🚀🤍"}]};
const QUIZ_LEGEND = { es: QUIZ_PRO.es.concat(QUIZ_MORE.es), en: QUIZ_PRO.en.concat(QUIZ_MORE.en) };

const T = {
  es: {
    kicker: "Wishlist de cumple", dow: "LUN", month: "DIC",
    intro: "Me pidieron una lista, así que acá va 🎀 Elegí lo que quieras, tocá <b>«¡Yo te lo regalo!»</b> y queda reservado para que nadie lo repita.",
    cKicker: "Para Aldi, con amor", cTitle: "Escribile una cartita 💌", cText: "Solo la lee Aldi (no aparece en la web). Completá lo que quieras:",
    cName: "Tu nombre", cHow: "¿Cómo nos conocimos?", cLike: "¿Qué te gusta de mí?", cWish: "Un deseo para mis 27",
    cHowPh: "Contame la historia, con todos los detalles vergonzosos 😂", cLikePh: "Podés exagerar, soy sagitario y me lo creo todo 🏹", cWishPh: "Que se cumpla todo lo que me desees ✨",
    cSend: "Enviar cartita 💌", cOk: "¡Cartita enviada! Aldi la va a leer con mucho amor 💖", cErr: "Escribí tu nombre y al menos una de las tres cosas 🙏",
    broke: "",
    memeExp: "Expectativa", memeReal: "Realidad", memeExpTxt: "Yo en Río en Carnaval 🎭", memeRealTxt: "Yo tomando mate en el balcón (gris, recién pintado)", memeCap: "Ayudame a que gane la expectativa 🙏",
    cdBefore: "⏳ Faltan <b>{t}</b> para la fiesta 🪩", cdNow: "🪩 <b>¡ES HOY!</b> Estamos de fiesta", cdBday: "🎂 <b>¡Hoy cumplo 27!</b>", cdAfter: "💖 ¡Gracias por todo! Fue hermoso", cdUnits: ["d", "h", "min", "s"],
    agendar: "Agendar la fiesta 📅", gcal: "o agendala en Google Calendar", calTitle: "Cumple de Aldi 🪩 27", calDesc: "¡Let's party! Wishlist:",
    budget: "Tengo $", budgetPh: "tu presupuesto", noFit: "Con ese presupuesto no entra nada… ¡pero una cartita es gratis y vale oro! 💌",
    roulette: "No sé qué regalarle 😩", rouTitle: "Los astros eligieron por vos ♐", rouGo: "¡Este! Lo regalo 🎁", rouAgain: "Girar de nuevo 🎰", rouClose: "Cerrar", rouNone: "¡Ya reservaron todo! Sumate a la vaquita ✈️",
    prog: "Ya reservaron <b>{n}</b> de {t} regalos 🎁", progZero: "Todavía nadie reservó nada… ¡estrenala vos! 🎁",
    rSign: "Tu signo (opcional) ✨",
    signs: ["Aries ♈", "Tauro ♉", "Géminis ♊", "Cáncer ♋", "Leo ♌", "Virgo ♍", "Libra ♎", "Escorpio ♏", "Sagitario ♐", "Capricornio ♑", "Acuario ♒", "Piscis ♓"],
    compat: ["Fuego + fuego = fiesta asegurada 🔥", "Seguro elegiste algo rico y de calidad. Gracias por tu buen gusto 🐂", "Dudaste entre cinco regalos, pero elegiste bien 👯", "Me vas a hacer llorar con la dedicatoria, lo sé 🦀", "Regalo con estilo, como vos 🦁✨", "Seguro elegiste lo más práctico. Te quiero igual 🌾", "Lo pensaste tres días, pero quedó divino ⚖️", "Intenso pero funciona 🦂", "¡Sagitario con sagitario! Nos vamos de viaje YA ✈️", "Regalo responsable y con presupuesto. Respeto 🐐", "Seguro es el regalo más original de la lista 🌊", "Lo elegiste con el corazón, y se nota 🐟"],
    compatTitle: "{s} + Sagitario ♐",
    afterHint: "¡Seguí tocando mis bolas! Ya casi… 👀", ballHint: "🪩 Psst… tocá mis bolas 27 veces (la disco, mal pensado/a) 👀", afterOn: "🪩 MODO AFTER ACTIVADO", afterExit: "Salir del after 🌙",
    tKicker: "Para la fiesta", tTitle: "Pedí un tema 🎶", tText: "Aldi arma la playlist con lo que pidan. Prohibido el reggaetón triste (mentira, vale todo).", tSong: "Tema", tArtist: "Artista o link", tName: "Tu nombre (opcional)", tSend: "Mandar tema 🎧", tOk: "¡Tema anotado! Preparate para bailarlo 💃", tErr: "Escribí el nombre del tema 🙏",
    dev: "Página hecha a mano por una programadora con 6 años de experiencia y futura founder de renombre 💻✨ · Certificada en armar wishlists a las 3 AM · Campeona mundial de mate amargo · Debuggea con tarot 🔮 · Su código no tiene bugs, tiene features sorpresa · Sagitario (eso explica todo) 🏹",
    joinGroup: "Me sumo a la vaca (o lo regalo solo/a) 🐄", groupCount: (n) => n === 1 ? "🐄 1 persona se sumó a la vaca" : "🐄 " + n + " personas se sumaron a la vaca", groupHint: "🐄 Regalo grupal… o individual si te da la nafta ⛽😂", mineGroup: "Te sumaste a la vaca 🐄",
    vqPct: "Ya juntamos el <b>{p}%</b> del viaje ✈️", vqZero: "Vamos 0%… ¡estrená la vaquita! 🐄",
    lettersN: (n) => n === 1 ? "💌 Ya me escribió 1 persona" : "💌 Ya me escribieron " + n + " cartitas", lettersZero: "💌 Todavía nadie me escribió… ¡estrenala vos!",
    sing: "Cantame el feliz cumple 🎂", singing: "🎶 Feliz cumpleaños, Aldi… 🎶",
    bdayBanner: "🎂 ¡HOY CUMPLE ALDI! 🎂",
    qzCertName: "Tu nombre para el certificado", qzCertPh: "Ej: Cami", qzCertDl: "📄 Descargar mi certificado (PDF)", qzCertShare: "📲 Mandárselo a Aldi",
    qzCertWon: "Mandale el PDF a Aldi por WhatsApp para reclamar tu premio 🎁", qzCertLost: "Igual podés descargar tu certificado y mandárselo a Aldi para presumir 😎", qzCertOk: "📄 ¡Certificado descargado! Mandáselo a Aldi 💌",
    qzShareText: "¡Saqué {s} de {n} en el quiz de Aldi! 🪩 Acá está mi certificado 🎁",
    qzLegend: "Modo leyenda: 100 preguntas 👑", qzPrizeNote: "🎁 ¡Los quizzes tienen premio! 12/12 en el normal, 45+ en el experto o 90+ en el leyenda.",
    qzWon: "🎉 ¡GANASTE UN PREMIO!", qzClaim: "📄 Descargá tu certificado acá abajo y mandáselo a Aldi para reclamarlo.", qzNoPrize: "Para el premio necesitás {m} de {n}. ¡Intentalo de nuevo! 💪",
    qzMode: { normal: "Quiz normal", pro: "Modo experto", legend: "Modo leyenda" }, qzHalf: "👑 ¡Mitad del camino! Vas {s} de 50. Seguí, leyenda…",
    qzLegendLevels: [[100, "👑 LEYENDA ABSOLUTA", "100 de 100. Sos Aldi, ¿no? Confesá. 🫵"], [90, "🏆 Leyenda viviente", "Sabés hasta lo del Teletubbie. Respeto total 🙇‍♀️"], [75, "🧬 Doctorado en Aldi", "Nivel experto real. Abrazo de oso garantizado 🐻"], [55, "💖 Mejor amistad certificada", "Me conocés muchísimo 🤍"], [35, "😎 Amistad de la vida", "Bien, pero te falta chusmear más 👀"], [0, "🤨 ¿Llegaste hasta acá sin conocerme?", "Admiro la perseverancia. Te espero en la fiesta 😂"]],
    qzPro: "Modo experto en Aldi: 50 preguntas 🔥",
    qzProLevels: [[100, "🧬 Sabés más de Aldi que Aldi", "50 de 50. ¿Sos su clon? ¿Su diario íntimo? Merecés un gin tonic doble 🍸🍸"], [90, "🏆 Doctorado en Aldi", "Nivel experto real. Te ganaste un abrazo de oso en la fiesta 🐻"], [70, "💖 Mejor amistad certificada", "Me conocés muchísimo, te quiero 🤍"], [50, "😎 Amistad de la vida", "Aprobado, pero te falta chusmear más mis historias 👀"], [25, "😅 Conocidos de la facu", "Vení a la fiesta y nos ponemos al día 🪩"], [0, "🤨 ¿Entraste por error?", "Igual te espero en la fiesta, así nos conocemos 😂"]],
    qzKicker: "Ponete a prueba", qzTitle: "¿Cuánto conocés a Aldi? 🧠", qzText: "Normal (12), experto (50) o leyenda (100). Sin googlear (igual no está en Google 😂)", qzStart: "¡Empezar! 🚀", qzNext: "Siguiente →", qzOf: "Pregunta {i} de {n}", qzRight: "¡Bien! ✅", qzWrong: "¡Nooo! ❌", qzAgain: "Jugar de nuevo 🔁", qzScore: "Sacaste <b>{s}</b> de {n}",
    qzLevels: [[12, "🏆 Alma gemela sagitaria", "¡Sabés TODO! Te ganaste un gin tonic invitado por Aldi 🍸"], [9, "💖 Mejor amistad certificada", "Me conocés de memoria. Te quiero 🤍"], [6, "😎 Amistad de la vida", "Bien, pero te falta chusmear un poquito más 👀"], [3, "😅 Conocidos de la facu", "Venite a la fiesta y nos ponemos al día 🪩"], [0, "🤨 ¿Nos conocemos?", "Igual te espero en la fiesta, así arreglamos esto 😂"]],
    sagi: "♐ Sagitario de pura cepa: viajera, sincericida y con la valija siempre a medio hacer 🏹",
    thxKicker: "Le vas a regalar", skip: "Ver mi cartita 💌", thxClose: "¡De nada, Aldi! 💖", horoTitle: "Tu horóscopo por regalarle a una sagitario",
    letter: "<p>¡Graciaaas! 🤍</p><p>Este año fue de esos que te ponen a prueba: contrato nuevo, empresa nueva, un riñón y medio menos… Así es la vida, triste y jodida 😂 Pero entre tanto quilombo me di cuenta de algo: lo que más vale es la gente que se queda.</p><p>Me pasé 13 años colgada de un trapecio y aprendí que podés animarte a cualquier figura si sabés que hay alguien que te ataja. Gracias por ser parte de mi red 🎪</p><p>No es el regalo (bueno, también 🙈): es que te tomaste el tiempo de pensar en mí. Eso no se olvida.</p><p>Te espero el domingo para bailar hasta que la bola disco diga basta 🪩</p><p class=\"sign\">Con todo mi corazón sagitario,<br>Aldi 🏹🌸✨</p>",
    horo: ["Mercurio entra en tu casa del buen gusto: elegiste muy bien ✨", "Los astros dicen que este año te va bárbaro (karma de buen regalo) 🌟", "Venus aprueba tu regalo. Aldi también 💅", "Se viene un viaje en tu futuro… probablemente con Aldi ✈️", "Tu suerte sube 27 puntos. ¿Coincidencia? No creo 🔮", "Júpiter, regente de Sagitario, te debe una 🪐"],
    secret: "🤫 Tu nombre no aparece en la web: la sorpresa queda a salvo.",
    cta: "Ver la lista ✨", listTitle: "Mi lista ✨",
    listHint: "Hay de todo, desde una cartita. Lo que más me importa es que vengas 💖",
    fAll: "Todo", fMini: "Mimitos 💌", fMid: "Intermedios 🎁", fDream: "Sueños ✨", fNy: "Vaquita viajera ✈️",
    pricesNote: "Precios aproximados de Mercado Libre (diciembre 2026). Podés comprarlo donde quieras 😉",
    tierMini: "Mimito", tierMid: "Intermedio", tierDream: "Sueño ✨",
    buy: "Ver / comprar", give: "¡Yo te lo regalo!", taken: "Ya reservado ✓", mine: "Lo regalás vos 💝",
    release: "Me arrepentí, liberar", each: "c/u", inspo: "Inspo en Pinterest",
    multiCount: (n) => n === 1 ? "1 persona ya regala esto" : n + " personas ya regalan esto",
    multiGive: "¡Yo también!",
    nyKicker: "El sueño grande", d1: "Río en Carnaval", d2: "Cusco y Machu Picchu", d3: "Nueva York", nyTitle: "Vaquita viajera",
    nyText: "Soy sagitario: viajar no es un hobby, es mi signo 🏹 Si preferís sumar plata en vez de un regalo, ¡cualquier monto ayuda a que Aldi se vaya de viaje! Estos son mis destinos soñados (todavía no sé cuál va a ser 🙈):",
    copy: "Copiar alias", intl: "desde el exterior", payWise: "Pagar con Wise", payoneerLabel: "Link de pago", payPayoneer: "Pagar en USD",
    footer: "Hecho con 💖 por Aldi · ¡Gracias por estar!",
    rText: "¡Qué lindo! Dejá tu nombre para reservarlo (no aparece en la web, la sorpresa queda a salvo).",
    rName: "Tu nombre", cancel: "Cancelar", confirm: "¡Lo reservo! 🎁",
    okReserved: "¡Listo! Quedó reservado a tu nombre 🎉", okReleased: "Listo, lo liberaste para otra persona",
    errTaken: "¡Uy! Alguien lo reservó recién. Elegí otro 💖", errNet: "No se pudo conectar. Probá de nuevo en un ratito.",
    copied: "¡Alias copiado! 💸", demo: "Demo: nada de lo que mandes se guarda",
    confirmRelease: "¿Seguro que querés liberar este regalo?",
  },
  en: {
    kicker: "Birthday wishlist", dow: "MON", month: "DEC",
    intro: "People asked for a list, so here it is 🎀 Pick anything, tap <b>“I'll gift this!”</b> and it gets reserved so nobody repeats it.",
    cKicker: "For Aldi, with love", cTitle: "Write her a little letter 💌", cText: "Only Aldi reads it (it never shows on the page). Fill in whatever you like:",
    cName: "Your name", cHow: "How did we meet?", cLike: "What do you like about me?", cWish: "A wish for my 27th",
    cHowPh: "Tell me the story, embarrassing details included 😂", cLikePh: "Feel free to exaggerate, I'm a Sagittarius, I'll believe it all 🏹", cWishPh: "May everything you wish me come true ✨",
    cSend: "Send letter 💌", cOk: "Letter sent! Aldi will read it with lots of love 💖", cErr: "Add your name and at least one of the three 🙏",
    broke: "",
    memeExp: "Expectation", memeReal: "Reality", memeExpTxt: "Me at Rio Carnival 🎭", memeRealTxt: "Me drinking mate on my (freshly grey) balcony", memeCap: "Help expectation win 🙏",
    cdBefore: "⏳ <b>{t}</b> to go until the party 🪩", cdNow: "🪩 <b>IT'S TODAY!</b> We're partying", cdBday: "🎂 <b>I'm 27 today!</b>", cdAfter: "💖 Thank you for everything! It was beautiful", cdUnits: ["d", "h", "min", "s"],
    agendar: "Add the party to your calendar 📅", gcal: "or add it to Google Calendar", calTitle: "Aldi's birthday 🪩 27", calDesc: "Let's party! Wishlist:",
    budget: "I have $", budgetPh: "your budget (ARS)", noFit: "Nothing fits that budget… but a letter is free and priceless! 💌",
    roulette: "No idea what to get her 😩", rouTitle: "The stars picked for you ♐", rouGo: "This one! I'll gift it 🎁", rouAgain: "Spin again 🎰", rouClose: "Close", rouNone: "Everything's taken! Chip in to the travel fund ✈️",
    prog: "<b>{n}</b> of {t} gifts already reserved 🎁", progZero: "Nobody has reserved anything yet… be the first! 🎁",
    rSign: "Your star sign (optional) ✨",
    signs: ["Aries ♈", "Taurus ♉", "Gemini ♊", "Cancer ♋", "Leo ♌", "Virgo ♍", "Libra ♎", "Scorpio ♏", "Sagittarius ♐", "Capricorn ♑", "Aquarius ♒", "Pisces ♓"],
    compat: ["Fire + fire = guaranteed party 🔥", "You surely picked something tasty and high quality. Thanks for your good taste 🐂", "You hesitated between five gifts, but chose well 👯", "Your card will make me cry, I know it 🦀", "A gift with style, just like you 🦁✨", "You surely picked the most practical thing. Love you anyway 🌾", "You thought about it for three days, but it's gorgeous ⚖️", "Intense, but it works 🦂", "Sagittarius + Sagittarius! Let's go travelling NOW ✈️", "A responsible, on-budget gift. Respect 🐐", "Surely the most original gift on the list 🌊", "You picked it with your heart, and it shows 🐟"],
    compatTitle: "{s} + Sagittarius ♐",
    afterHint: "Keep touching my balls! Almost there… 👀", ballHint: "🪩 Psst… touch my balls 27 times (the disco one, dirty mind) 👀", afterOn: "🪩 AFTER-PARTY MODE ON", afterExit: "Leave the after-party 🌙",
    tKicker: "For the party", tTitle: "Request a song 🎶", tText: "Aldi builds the playlist from your requests. Sad reggaeton is banned (just kidding, anything goes).", tSong: "Song", tArtist: "Artist or link", tName: "Your name (optional)", tSend: "Send song 🎧", tOk: "Song added! Get ready to dance 💃", tErr: "Write the song name 🙏",
    dev: "Hand-coded by a developer with 6 years of experience and a future renowned founder 💻✨ · Certified in building wishlists at 3 AM · World mate-drinking champion · Debugs with tarot 🔮 · Her code has no bugs, only surprise features · Sagittarius (that explains everything) 🏹",
    joinGroup: "Chip in (or gift it solo) 🐄", groupCount: (n) => n === 1 ? "🐄 1 person chipped in" : "🐄 " + n + " people chipped in", groupHint: "🐄 Group gift… or solo if your wallet can handle it ⛽😂", mineGroup: "You chipped in 🐄",
    vqPct: "We've raised <b>{p}%</b> of the trip ✈️", vqZero: "We're at 0%… be the first to chip in! 🐄",
    lettersN: (n) => n === 1 ? "💌 1 person already wrote to me" : "💌 " + n + " letters so far", lettersZero: "💌 Nobody has written yet… be the first!",
    sing: "Sing me happy birthday 🎂", singing: "🎶 Happy birthday, Aldi… 🎶",
    bdayBanner: "🎂 IT'S ALDI'S BIRTHDAY TODAY! 🎂",
    qzCertName: "Your name for the certificate", qzCertPh: "e.g. Cami", qzCertDl: "📄 Download my certificate (PDF)", qzCertShare: "📲 Send it to Aldi",
    qzCertWon: "Send the PDF to Aldi on WhatsApp to claim your prize 🎁", qzCertLost: "You can still download your certificate and send it to Aldi to show off 😎", qzCertOk: "📄 Certificate downloaded! Send it to Aldi 💌",
    qzShareText: "I got {s} out of {n} on Aldi's quiz! 🪩 Here's my certificate 🎁",
    qzLegend: "Legend mode: 100 questions 👑", qzPrizeNote: "🎁 The quizzes have prizes! 12/12 in normal, 45+ in expert or 90+ in legend.",
    qzWon: "🎉 YOU WON A PRIZE!", qzClaim: "📄 Download your certificate below and send it to Aldi to claim it.", qzNoPrize: "You need {m} out of {n} for the prize. Try again! 💪",
    qzMode: { normal: "Normal quiz", pro: "Expert mode", legend: "Legend mode" }, qzHalf: "👑 Halfway there! {s} out of 50 so far. Keep going, legend…",
    qzLegendLevels: [[100, "👑 ABSOLUTE LEGEND", "100 out of 100. You're Aldi, aren't you? Confess. 🫵"], [90, "🏆 Living legend", "You even know the Teletubby story. Total respect 🙇‍♀️"], [75, "🧬 PhD in Aldi", "Real expert level. Bear hug guaranteed 🐻"], [55, "💖 Certified best friend", "You know me so well 🤍"], [35, "😎 Friend for life", "Good, but snoop a bit more 👀"], [0, "🤨 You got this far without knowing me?", "I admire the persistence. See you at the party 😂"]],
    qzPro: "Aldi expert mode: 50 questions 🔥",
    qzProLevels: [[100, "🧬 You know more about Aldi than Aldi", "50 out of 50. Are you her clone? Her diary? You deserve a double gin & tonic 🍸🍸"], [90, "🏆 PhD in Aldi", "Real expert level. You've earned a bear hug at the party 🐻"], [70, "💖 Certified best friend", "You know me so well, love you 🤍"], [50, "😎 Friend for life", "Passed, but you need to stalk my stories a bit more 👀"], [25, "😅 Uni acquaintances", "Come to the party and we'll catch up 🪩"], [0, "🤨 Did you get here by mistake?", "See you at the party anyway, we'll get to know each other 😂"]],
    qzKicker: "Test yourself", qzTitle: "How well do you know Aldi? 🧠", qzText: "Normal (12), expert (50) or legend (100). No googling (it's not on Google anyway 😂)", qzStart: "Start! 🚀", qzNext: "Next →", qzOf: "Question {i} of {n}", qzRight: "Nice! ✅", qzWrong: "Nooo! ❌", qzAgain: "Play again 🔁", qzScore: "You got <b>{s}</b> out of {n}",
    qzLevels: [[12, "🏆 Sagittarius soulmate", "You know EVERYTHING! Aldi owes you a gin & tonic 🍸"], [9, "💖 Certified best friend", "You know me by heart. Love you 🤍"], [6, "😎 Friend for life", "Good, but you need to snoop a little more 👀"], [3, "😅 Uni acquaintances", "Come to the party and we'll catch up 🪩"], [0, "🤨 Do we know each other?", "See you at the party anyway, we'll fix this 😂"]],
    sagi: "♐ Sagittarius through and through: wanderer, brutally honest and always half-packed 🏹",
    thxKicker: "You're gifting", skip: "See my letter 💌", thxClose: "You're welcome, Aldi! 💖", horoTitle: "Your horoscope for gifting a Sagittarius",
    letter: "<p>Thank youuu! 🤍</p><p>This year really tested me: a new lease, a new company, a kidney and a half lighter… That's life, sad and screwed up 😂 But in the middle of all the chaos I realised something: what matters most are the people who stay.</p><p>I spent 13 years hanging from a trapeze and learned you can try any trick as long as you know someone will catch you. Thanks for being part of my safety net 🎪</p><p>It's not the gift (ok, that too 🙈): it's that you took the time to think of me. I won't forget it.</p><p>See you on Sunday to dance until the disco ball gives up 🪩</p><p class=\"sign\">With all my Sagittarius heart,<br>Aldi 🏹🌸✨</p>",
    horo: ["Mercury enters your house of good taste: great pick ✨", "The stars say this year goes great for you (good-gift karma) 🌟", "Venus approves your gift. So does Aldi 💅", "A trip is in your future… probably with Aldi ✈️", "Your luck goes up 27 points. Coincidence? I think not 🔮", "Jupiter, ruler of Sagittarius, owes you one 🪐"],
    secret: "🤫 Your name never shows on the page: the surprise is safe.",
    cta: "See the list ✨", listTitle: "My list ✨",
    listHint: "Something for every budget. Honestly, you coming is what matters most 💖",
    fAll: "All", fMini: "Little treats 💌", fMid: "Mid-range 🎁", fDream: "Dreams ✨", fNy: "Travel fund ✈️",
    pricesNote: "Approximate prices in Argentine pesos from Mercado Libre (Dec 2026). Feel free to buy it anywhere 😉",
    tierMini: "Little treat", tierMid: "Mid-range", tierDream: "Dream ✨",
    buy: "View / buy", give: "I'll gift this!", taken: "Already taken ✓", mine: "You're gifting this 💝",
    release: "Changed my mind, release it", each: "each", inspo: "Pinterest inspo",
    multiCount: (n) => n === 1 ? "1 person is already gifting this" : n + " people are already gifting this",
    multiGive: "Me too!",
    nyKicker: "The big dream", d1: "Rio for Carnival", d2: "Cusco & Machu Picchu", d3: "New York", nyTitle: "Travel fund",
    nyText: "I'm a Sagittarius: travelling isn't a hobby, it's my star sign 🏹 If you'd rather chip in instead of a gift, any amount helps Aldi travel! These are my dream destinations (still deciding 🙈):",
    copy: "Copy alias", intl: "from abroad", payWise: "Pay with Wise", payoneerLabel: "Payment link", payPayoneer: "Pay in USD",
    footer: "Made with 💖 by Aldi · Thanks for being here!",
    rText: "Aww, thank you! Leave your name to reserve it (it never shows on the page, the surprise is safe).",
    rName: "Your name", cancel: "Cancel", confirm: "Reserve it! 🎁",
    okReserved: "Done! It's reserved under your name 🎉", okReleased: "Done, it's free for someone else now",
    errTaken: "Oops! Someone just reserved it. Pick another one 💖", errNet: "Couldn't connect. Please try again in a bit.",
    copied: "Alias copied! 💸", demo: "Demo: nothing you send is saved",
    confirmRelease: "Are you sure you want to release this gift?",
  },
};

/* ---------- state ---------- */
let lang = localStorage.getItem("wl_lang") || ((navigator.language || "es").toLowerCase().startsWith("es") ? "es" : "en");
let filter = "all";
let counts = {};                       // id -> number of active reservations
const token = localStorage.getItem("wl_token") || (crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2) + Date.now());
localStorage.setItem("wl_token", token);
const mine = new Set(JSON.parse(localStorage.getItem("wl_mine") || "[]"));
const saveMine = () => localStorage.setItem("wl_mine", JSON.stringify([...mine]));
const t = (k) => T[lang][k];
const $ = (s, r = document) => r.querySelector(s);
const fmt = (n) => "$" + n.toLocaleString("es-AR");

/* ---------- backend ---------- */
const demo = !API_URL;
async function api(payload) {
  if (demo) return demoApi(payload);
  const opts = payload ? { method: "POST", body: JSON.stringify(payload) } : {};   // text/plain → no CORS preflight
  const res = await fetch(API_URL + (payload ? "" : "?action=list&t=" + Date.now()), opts);
  if (!res.ok) throw new Error("http " + res.status);
  return res.json();
}
function demoApi(p) {
  if (p && (p.action === "letter" || p.action === "song")) return { ok: true, items: {} };
  const db = JSON.parse(localStorage.getItem("wl_demo") || "[]");
  const list = () => { const items = {}; db.filter((r) => r.on).forEach((r) => (items[r.id] = (items[r.id] || 0) + 1)); return { ok: true, items }; };
  if (!p) return list();
  const item = ITEMS.find((i) => i.id === p.id);
  if (p.action === "reserve") {
    if (!item?.multi && db.some((r) => r.on && r.id === p.id)) return { ...list(), ok: false, error: "taken" };
    db.push({ id: p.id, name: p.name, token: p.token, on: true });
  } else if (p.action === "release") {
    const r = db.find((r) => r.on && r.id === p.id && r.token === p.token); if (r) r.on = false;
  }
  localStorage.setItem("wl_demo", JSON.stringify(db));
  return list();
}
async function refresh() {
  try { const d = await api(); counts = d.items || {}; extras.letters = d.letters ?? null; extras.vaquita = d.vaquita ?? null; render(); } catch (e) { console.warn(e); }
}

/* ---------- render ---------- */
function applyI18n() {
  document.documentElement.lang = lang;
  document.querySelectorAll("[data-i18n]").forEach((el) => { const v = T[lang][el.dataset.i18n]; if (typeof v === "string") el.innerHTML = v; });
  document.querySelectorAll("[data-i18n-ph]").forEach((el) => { const v = T[lang][el.dataset.i18nPh]; if (typeof v === "string") el.placeholder = v; });
  const sel = $("#rSign");
  if (sel) { const v = sel.value || localStorage.getItem("wl_sign") || ""; sel.innerHTML = `<option value="">—</option>` + T[lang].signs.map((n, i) => `<option value="${i}">${n}</option>`).join(""); sel.value = v; }
  const g = $("#gcal");
  if (g) g.href = "https://calendar.google.com/calendar/render?action=TEMPLATE&text=" + encodeURIComponent(t("calTitle")) + "&dates=20261214T000000Z/20261214T060000Z&details=" + encodeURIComponent(t("calDesc") + " https://auralixstudio.com/birthday/");
  if (typeof tick === "function") tick();
  document.querySelectorAll(".lang button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.lang === lang));
}

function card(item) {
  const n = counts[item.id] || 0;
  const isMine = mine.has(item.id);
  const taken = !item.multi && n > 0;
  const name = item[lang];
  const note = item[lang === "es" ? "noteEs" : "noteEn"];
  const tierLabel = { mini: t("tierMini"), mid: t("tierMid"), dream: t("tierDream") }[item.tier];
  const price = item.price ? `${fmt(item.price)} ${item.each ? `<small>${t("each")}</small>` : ""}${lang === "en" ? " <small>ARS</small>" : ""}` : `<small>${item.priceText[lang]}</small>`;
  const ph = item.img ? `<img src="img/${item.img}" alt="${name}" loading="lazy" />` : `<span class="emoji">${item.emoji}</span>`;
  const linkLabel = item.linkEs ? item[lang === "es" ? "linkEs" : "linkEn"] : t("buy");

  let stamp = "", giveBtn = "", extra = "";
  if (isMine) {
    stamp = `<span class="stamp mine">${item.group ? t("mineGroup") : t("mine")}</span>`;
    extra = `<button class="release" data-release="${item.id}">${t("release")}</button>`;
  } else if (taken) {
    stamp = `<span class="stamp">${t("taken")}</span>`;
  } else {
    giveBtn = `<button class="btn btn-pink" data-give="${item.id}">${item.group ? t("joinGroup") : item.multi && n ? t("multiGive") : t("give")}</button>`;
  }
  if (item.multi && n) extra = `<span class="multi-count">${item.group ? t("groupCount")(n) : t("multiCount")(n)}</span>` + extra;
  if (item.group && !n && !isMine) extra = `<span class="multi-count group-hint">${t("groupHint")}</span>` + extra;

  return `<article class="card ${taken && !isMine ? "taken" : ""}" data-tier="${item.tier}">
    <div class="ph ${item.img ? "" : "art"}">${ph}<span class="tier ${item.tier}">${tierLabel}</span>${stamp}</div>
    <div class="body">
      <h3>${name}</h3>
      <p class="note">${note}</p>
      ${item.inspo ? `<span class="links-extra"><a href="${item.inspo}" target="_blank" rel="noopener">📌 ${t("inspo")}</a></span>` : ""}
      ${extra}
      <div class="price">${price}</div>
      <div class="actions">
        ${item.url ? `<a class="btn btn-ghost" href="${item.url}"${item.url[0] === "#" ? "" : ' target="_blank" rel="noopener"'}>${linkLabel}</a>` : ""}
        ${giveBtn}
      </div>
    </div>
  </article>`;
}

let budget = 0;
const extras = { letters: null, vaquita: null };
const fits = (it) => !budget || (it.price ? it.price <= budget : it.tier !== "dream");
const available = (it) => (it.multi || !(counts[it.id] > 0)) && !mine.has(it.id);

function render() {
  const grid = $("#grid");
  const show = (it) => (filter === "all" || it.tier === filter) && fits(it);
  // available first, then taken — inside each tier keep the price order
  const list = ITEMS.filter(show).sort((a, b) => {
    const ta = !a.multi && counts[a.id] > 0 && !mine.has(a.id), tb = !b.multi && counts[b.id] > 0 && !mine.has(b.id);
    const tier = { mini: 0, mid: 1, dream: 2 };
    const val = (i) => i.price ?? (i.tier === "dream" ? 1e9 : 0);   // experiences: first among mimitos, last among dreams
    return ta - tb || tier[a.tier] - tier[b.tier] || val(a) - val(b);
  });
  grid.innerHTML = list.length ? list.map(card).join("") : `<p class="no-fit">${t("noFit")}</p>`;
  const done = ITEMS.filter((i) => counts[i.id] > 0).length;
  $("#progBar").style.width = Math.max(2, (done / ITEMS.length) * 100) + "%";
  const vq = $("#vqTxt");
  if (vq) {
    const p = extras.vaquita;
    $("#vqBox").hidden = p === null;
    if (p !== null) { $("#vqBar").style.width = Math.max(2, p) + "%"; $(".cow-run").style.left = Math.max(2, p) + "%"; vq.innerHTML = p ? t("vqPct").replace("{p}", p) : t("vqZero"); }
  }
  const lc = $("#lettersCount");
  if (lc) { const n = extras.letters; lc.hidden = n === null; if (n !== null) lc.textContent = n ? t("lettersN")(n) : t("lettersZero"); }
  $("#progTxt").innerHTML = done ? t("prog").replace("{n}", done).replace("{t}", ITEMS.length) : t("progZero");
  grid.dataset.hidden = filter === "ny" ? "1" : "0";
  $("#vaquita").dataset.hidden = filter === "all" || filter === "ny" ? "0" : "1";
}

/* ---------- interactions ---------- */
const dlg = $("#reserve");
let current = null;
function openReserve(id) {
  current = ITEMS.find((i) => i.id === id);
  $("#rTitle").textContent = current[lang];
  const img = $("#rImg");
  if (current.img) { img.src = "img/" + current.img; img.hidden = false; } else img.hidden = true;
  $("#rErr").hidden = true;
  $("#rName").value = localStorage.getItem("wl_name") || "";
  dlg.showModal();
  setTimeout(() => $("#rName").focus(), 50);
}
$("#rCancel").onclick = () => dlg.close();
$("#reserveForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const name = $("#rName").value.trim();
  if (!name) return;
  const ok = $("#rOk"); ok.disabled = true;
  try {
    const d = await api({ action: "reserve", id: current.id, title: current.es, name, token });
    counts = d.items || counts;
    if (!d.ok) {
      $("#rErr").textContent = d.error === "taken" ? t("errTaken") : t("errNet");
      $("#rErr").hidden = false; render(); return;
    }
    localStorage.setItem("wl_name", name);
    const sign = $("#rSign").value; localStorage.setItem("wl_sign", sign);
    mine.add(current.id); saveMine();
    dlg.close(); render(); celebrate(current, sign);
  } catch (err) {
    $("#rErr").textContent = t("errNet"); $("#rErr").hidden = false;
  } finally { ok.disabled = false; }
});

document.addEventListener("click", async (e) => {
  const g = e.target.closest("[data-give]"); if (g) return openReserve(g.dataset.give);
  const r = e.target.closest("[data-release]");
  if (r) {
    if (!confirm(t("confirmRelease"))) return;
    try {
      const d = await api({ action: "release", id: r.dataset.release, token });
      counts = d.items || counts; mine.delete(r.dataset.release); saveMine(); render(); toast(t("okReleased"));
    } catch { toast(t("errNet")); }
    return;
  }
  const c = e.target.closest("[data-copy]");
  if (c) { navigator.clipboard?.writeText(c.dataset.copy).then(() => toast(t("copied"))); return; }
  const chip = e.target.closest("[data-filter]");
  if (chip) {
    filter = chip.dataset.filter;
    document.querySelectorAll(".chip").forEach((b) => b.setAttribute("aria-pressed", b === chip));
    render();
    if (filter === "ny") $("#vaquita").scrollIntoView({ behavior: "smooth", block: "center" });
    return;
  }
  const lb = e.target.closest("[data-lang]");
  if (lb) { lang = lb.dataset.lang; localStorage.setItem("wl_lang", lang); applyI18n(); render(); quizView(); }
});

let toastTimer;
function toast(msg) {
  const el = $("#toast"); el.textContent = msg; el.classList.add("show");
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove("show"), 3200);
}

function confetti() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const colors = ["#f04a86", "#b79be6", "#c9ccd6", "#ffd1e3", "#1b1418"];
  for (let i = 0; i < 70; i++) {
    const p = document.createElement("i");
    p.style.cssText = `position:fixed;z-index:60;left:50%;top:40%;width:8px;height:12px;border-radius:2px;background:${colors[i % colors.length]};pointer-events:none`;
    document.body.appendChild(p);
    const a = Math.random() * Math.PI * 2, v = 180 + Math.random() * 260;
    p.animate([{ transform: "translate(0,0) rotate(0)", opacity: 1 },
      { transform: `translate(${Math.cos(a) * v}px, ${Math.sin(a) * v + 260}px) rotate(${Math.random() * 720}deg)`, opacity: 0 }],
      { duration: 1300 + Math.random() * 700, easing: "cubic-bezier(.2,.7,.3,1)" }).onfinish = () => p.remove();
  }
}

function celebrate(item, sign) {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const L = T[lang], horo = L.horo[Math.floor(Math.random() * L.horo.length)];
  const ov = document.createElement("div");
  ov.className = "party-ov";
  ov.innerHTML = `<canvas></canvas><div class="words" aria-hidden="true"></div>
    <div class="cow" aria-hidden="true"><span class="halo"></span><span class="cape"></span><span class="moo">🐄</span></div>
    <button type="button" class="skip">${L.skip}</button>
    <div class="thx" role="dialog" aria-modal="true" aria-labelledby="thxT" hidden>
      <p class="kicker">${L.thxKicker}</p><h3 id="thxT">${item[lang]}</h3>
      <div class="letter">${L.letter}</div>
      ${sign !== undefined && sign !== "" ? `<div class="horo compat"><b>${L.compatTitle.replace("{s}", L.signs[sign])}</b><span>${L.compat[sign]}</span></div>` : ""}
      <div class="horo"><b>♐ ${L.horoTitle}</b><span>${horo}</span></div>
      <button type="button" class="btn btn-pink close">${L.thxClose}</button>
    </div>`;
  document.body.appendChild(ov);
  let alive = true, shown = false;
  const thx = ov.querySelector(".thx");
  const showLetter = () => {
    if (shown) return; shown = true;
    ov.querySelector(".skip").remove(); thx.hidden = false; ov.classList.add("letter-on");
    setTimeout(() => thx.querySelector(".close").focus(), 60);
  };
  const close = () => { alive = false; ov.classList.add("bye"); setTimeout(() => ov.remove(), 350); };
  thx.querySelector(".close").onclick = close;
  ov.querySelector(".skip").onclick = showLetter;
  document.addEventListener("keydown", function esc(e) { if (e.key === "Escape") { shown ? close() : showLetter(); if (shown && !alive) document.removeEventListener("keydown", esc); } });
  if (calm) { ov.querySelector(".cow").remove(); showLetter(); return; }
  setTimeout(showLetter, 5600);
  confetti();

  // "gracias" en muchos idiomas
  const words = ["¡Gracias!", "Thank you!", "Merci !", "Grazie!", "Obrigada!", "Danke!", "ありがとう", "감사합니다", "Спасибо!", "شكراً", "谢谢", "תודה", "Ευχαριστώ", "Tack!", "Dank je!", "Kiitos!", "Dziękuję!", "Gràcies!", "Asante!", "Mahalo!", "Teşekkürler!", "धन्यवाद", "Aguyje!", "Eskerrik asko!"];
  const wbox = ov.querySelector(".words");
  words.sort(() => Math.random() - 0.5).forEach((w, i) => {
    const el = document.createElement("span");
    el.textContent = w;
    el.style.cssText = `left:${4 + Math.random() * 82}%;top:${12 + Math.random() * 70}%;font-size:${18 + Math.random() * 22}px;animation-delay:${i * 0.2}s;--r:${-12 + Math.random() * 24}deg;color:${["#ffd1e3", "#fff", "#e9dcff", "#ffe08a", "#bfeaff"][i % 5]}`;
    wbox.appendChild(el);
  });

  // estela mágica de la vaquita
  const cow = ov.querySelector(".cow");
  const trail = setInterval(() => {
    if (!alive || shown) return clearInterval(trail);
    const r = cow.getBoundingClientRect();
    if (r.right < 0 || r.left > innerWidth) return;
    for (let k = 0; k < 2; k++) {
      const sp = document.createElement("i");
      sp.className = "trail";
      sp.textContent = ["✨", "⭐", "💖", "🌈", "✨", "💫"][Math.floor(Math.random() * 6)];
      sp.style.left = r.left + r.width * 0.15 + (Math.random() * 20 - 10) + "px";
      sp.style.top = r.top + r.height * (0.3 + Math.random() * 0.4) + "px";
      ov.appendChild(sp);
      setTimeout(() => sp.remove(), 1400);
    }
  }, 70);

  // muchos fuegos artificiales
  const cv = ov.querySelector("canvas"), cx = cv.getContext("2d"), dpr = Math.min(devicePixelRatio || 1, 2);
  const size = () => { cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; };
  size(); addEventListener("resize", size);
  const cols = ["#f04a86", "#ffd1e3", "#b79be6", "#ffffff", "#ffe08a", "#7fd6ff", "#9dffb0"];
  let parts = [], rockets = [], t0 = performance.now(), next = 0;
  const launch = () => rockets.push({ x: (0.08 + Math.random() * 0.84) * cv.width, y: cv.height, vy: -(10 + Math.random() * 5) * dpr, ty: (0.08 + Math.random() * 0.42) * cv.height, c: cols[Math.floor(Math.random() * cols.length)] });
  const boom = (r) => {
    const n = 80 + Math.floor(Math.random() * 50), ring = Math.random() < 0.35, c2 = cols[Math.floor(Math.random() * cols.length)];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2, v = (ring ? 4.5 : 1.5 + Math.random() * 5) * dpr;
      parts.push({ x: r.x, y: r.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, d: 0.009 + Math.random() * 0.008, c: Math.random() < 0.2 ? "#fff" : i % 2 ? r.c : c2 });
    }
  };
  for (let i = 0; i < 4; i++) launch();
  (function frame(now) {
    if (!alive) return removeEventListener("resize", size);
    const el = now - t0;
    if (el < 9000 && now > next) { launch(); if (Math.random() < 0.5) launch(); next = now + (shown ? 500 : 140) + Math.random() * 200; }
    cx.globalCompositeOperation = "destination-out"; cx.fillStyle = "rgba(0,0,0,.2)"; cx.fillRect(0, 0, cv.width, cv.height);
    cx.globalCompositeOperation = "lighter";
    rockets = rockets.filter((r) => { r.y += r.vy; r.vy *= 0.985; cx.fillStyle = r.c; cx.fillRect(r.x - 1.5 * dpr, r.y, 3 * dpr, 9 * dpr); if (r.y <= r.ty) { boom(r); return false; } return true; });
    parts = parts.filter((p) => { p.x += p.vx; p.y += p.vy; p.vy += 0.045 * dpr; p.vx *= 0.986; p.vy *= 0.986; p.life -= p.d; if (p.life <= 0) return false; cx.globalAlpha = p.life; cx.fillStyle = p.c; cx.beginPath(); cx.arc(p.x, p.y, 2.3 * dpr, 0, 7); cx.fill(); cx.globalAlpha = 1; return true; });
    if (el < 12000 || parts.length) requestAnimationFrame(frame); else cx.clearRect(0, 0, cv.width, cv.height);
  })(t0);
}

function sparkles() {
  const box = $(".sparkles"); let html = "";
  for (let i = 0; i < 28; i++) {
    const cls = i % 7 === 0 ? "bk" : i % 4 === 0 ? "pk" : "";
    html += `<i class="${cls}" style="--s:${10 + Math.random() * 22}px;--d:${3 + Math.random() * 4}s;--dl:${-Math.random() * 5}s;left:${Math.random() * 100}%;top:${Math.random() * 100}%"></i>`;
  }
  box.innerHTML = html;
}

$("#cartaForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const f = e.target, v = (n) => f.elements[n].value.trim();
  const body = { action: "letter", id: "carta", token, name: v("name"), how: v("how"), like: v("like"), wish: v("wish") };
  const err = $("#cErr");
  if (!body.name || !(body.how || body.like || body.wish)) { err.textContent = t("cErr"); err.hidden = false; return; }
  err.hidden = true;
  const btn = f.querySelector("button[type=submit]"); btn.disabled = true;
  try {
    const d = await api(body);
    if (!d.ok) throw new Error(d.error);
    localStorage.setItem("wl_name", body.name);
    f.reset(); f.elements.name.value = body.name;
    toast(t("cOk")); confetti();
  } catch { err.textContent = t("errNet"); err.hidden = false; }
  finally { btn.disabled = false; }
});
if ($("#cartaForm")) $("#cartaForm").elements.name.value = localStorage.getItem("wl_name") || "";

/* ---------- cuenta regresiva ---------- */
const PARTY = Date.parse("2026-12-14T00:00:00Z");     // domingo 13, 21 h (Argentina)
const BDAY_END = Date.parse("2026-12-15T03:00:00Z");  // fin del lunes 14
function tick() {
  const el = $("#countdown"); if (!el) return;
  const now = Date.now();
  if (now < PARTY) {
    let x = Math.floor((PARTY - now) / 1000); const u = t("cdUnits");
    const d = Math.floor(x / 86400); x %= 86400; const hh = Math.floor(x / 3600); x %= 3600; const mm = Math.floor(x / 60), ss = x % 60;
    const parts = (d ? [`${d} ${u[0]}`] : []).concat([`${hh} ${u[1]}`, `${mm} ${u[2]}`, `${ss} ${u[3]}`]);
    el.innerHTML = t("cdBefore").replace("{t}", parts.join(" "));
  } else if (now < PARTY + 9 * 3600e3) el.innerHTML = t("cdNow");
  else if (now < BDAY_END) el.innerHTML = t("cdBday");
  else el.innerHTML = t("cdAfter");
}
setInterval(tick, 1000);

/* ---------- agendar ---------- */
$("#agendar").onclick = () => {
  const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//aldi27//wishlist//ES", "CALSCALE:GREGORIAN", "BEGIN:VEVENT",
    "UID:aldi27-party@auralixstudio.com", "DTSTAMP:20261211T000000Z", "DTSTART:20261214T000000Z", "DTEND:20261214T060000Z",
    "SUMMARY:" + t("calTitle"), "DESCRIPTION:" + t("calDesc") + " https://auralixstudio.com/birthday/",
    "BEGIN:VALARM", "TRIGGER:-PT3H", "ACTION:DISPLAY", "DESCRIPTION:" + t("calTitle"), "END:VALARM",
    "END:VEVENT", "END:VCALENDAR"].join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
  a.download = "cumple-aldi-27.ics"; document.body.appendChild(a); a.click(); a.remove();
};

/* ---------- presupuesto ---------- */
$("#budget").addEventListener("input", (e) => { budget = Math.max(0, Number(e.target.value) || 0); render(); });

/* ---------- ruleta ---------- */
$("#roulette").onclick = () => {
  const pool = ITEMS.filter((i) => available(i) && fits(i));
  const ov = document.createElement("div");
  ov.className = "roul-ov";
  ov.innerHTML = `<div class="roul" role="dialog" aria-modal="true"><p class="kicker">🎰</p><div class="slot"><div class="pic"></div><h3></h3><p class="price"></p></div>
    <p class="verdict" hidden>${t("rouTitle")}</p>
    <div class="r-actions"><button type="button" class="btn btn-ghost again">${t("rouAgain")}</button><button type="button" class="btn btn-pink go" disabled>${t("rouGo")}</button></div>
    <button type="button" class="x" aria-label="${t("rouClose")}">✕</button></div>`;
  document.body.appendChild(ov);
  const close = () => ov.remove();
  ov.querySelector(".x").onclick = close;
  ov.addEventListener("click", (e) => { if (e.target === ov) close(); });
  if (!pool.length) { ov.querySelector(".slot h3").textContent = t("rouNone"); ov.querySelector(".r-actions").remove(); return; }
  let pick = null;
  const show = (it) => {
    ov.querySelector(".pic").innerHTML = it.img ? `<img src="img/${it.img}" alt="">` : `<span>${it.emoji}</span>`;
    ov.querySelector(".slot h3").textContent = it[lang];
    ov.querySelector(".price").textContent = it.price ? "$" + it.price.toLocaleString("es-AR") + (it.each ? " c/u" : "") : it.priceText[lang];
  };
  const spin = () => {
    const go = ov.querySelector(".go"), verdict = ov.querySelector(".verdict");
    go.disabled = true; verdict.hidden = true; ov.querySelector(".slot").classList.add("spinning");
    const final = pool[Math.floor(Math.random() * pool.length)];
    const steps = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 16;
    let k = 0;
    (function step() {
      if (k < steps) { show(pool[Math.floor(Math.random() * pool.length)]); k++; setTimeout(step, 40 + k * k * 1.1); }
      else { pick = final; show(final); ov.querySelector(".slot").classList.remove("spinning"); verdict.hidden = false; go.disabled = false; confetti(); }
    })();
  };
  ov.querySelector(".again").onclick = spin;
  ov.querySelector(".go").onclick = () => { close(); openReserve(pick.id); };
  spin();
};

/* ---------- modo after (tocá la bola 27 veces) ---------- */
let taps = 0, tapTimer;
const setAfter = (on) => {
  document.body.classList.toggle("after", on);
  window.discoBoost = on ? 4 : 1;
  $("#afterExit").hidden = !on;
  if (on) { toast(t("afterOn")); confetti(); }
};
$(".disco").addEventListener("click", () => {
  clearTimeout(tapTimer); tapTimer = setTimeout(() => (taps = 0), 4000);
  taps++;
  if (taps === 15) toast(t("afterHint"));
  if (taps >= 27) { taps = 0; setAfter(!document.body.classList.contains("after")); }
});
$("#afterExit").onclick = () => setAfter(false);

/* ---------- pedir un tema ---------- */
$("#temaForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const f = e.target, v = (n) => f.elements[n].value.trim();
  const body = { action: "song", id: "tema", token, name: v("name"), song: v("song"), artist: v("artist") };
  const err = $("#tErr");
  if (!body.song) { err.textContent = t("tErr"); err.hidden = false; return; }
  err.hidden = true;
  const btn = f.querySelector("button[type=submit]"); btn.disabled = true;
  try {
    const d = await api(body);
    if (!d.ok) throw new Error(d.error);
    if (body.name) localStorage.setItem("wl_name", body.name);
    f.elements.song.value = ""; f.elements.artist.value = "";
    toast(t("tOk")); confetti();
  } catch { err.textContent = t("errNet"); err.hidden = false; }
  finally { btn.disabled = false; }
});
$("#temaForm").elements.name.value = localStorage.getItem("wl_name") || "";

/* ---------- feliz cumple (cajita de música, melodía de dominio público) ---------- */
let singing = false;
$("#sing").onclick = () => {
  if (singing) return;
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  const ac = new AC(); singing = true;
  const N = { G4: 392, A4: 440, B4: 493.88, C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99 };
  const song = [["G4",.75],["G4",.25],["A4",1],["G4",1],["C5",1],["B4",2],
                ["G4",.75],["G4",.25],["A4",1],["G4",1],["D5",1],["C5",2],
                ["G4",.75],["G4",.25],["G5",1],["E5",1],["C5",1],["B4",1],["A4",2],
                ["F5",.75],["F5",.25],["E5",1],["C5",1],["D5",1],["C5",2.5]];
  const beat = 0.42; let tt = ac.currentTime + 0.1;
  const master = ac.createGain(); master.gain.value = 0.22; master.connect(ac.destination);
  song.forEach(([n, d]) => {
    [1, 2].forEach((h, i) => {                       // tono + armónico = cajita de música
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = i ? "sine" : "triangle"; o.frequency.value = N[n] * h;
      g.gain.setValueAtTime(0, tt); g.gain.linearRampToValueAtTime(i ? 0.25 : 1, tt + 0.01);
      g.gain.exponentialRampToValueAtTime(0.001, tt + d * beat + 0.6);
      o.connect(g); g.connect(master); o.start(tt); o.stop(tt + d * beat + 0.7);
    });
    tt += d * beat;
  });
  toast(t("singing")); confetti();
  const every = setInterval(confetti, 1600);
  setTimeout(() => { clearInterval(every); singing = false; ac.close(); }, (tt - ac.currentTime + 1) * 1000);
};

/* ---------- modo cumple (lunes 14) ---------- */
(function bday() {
  const now = Date.now(), start = Date.parse("2026-12-14T03:00:00Z"), end = Date.parse("2026-12-15T03:00:00Z");
  if (now < start || now >= end) return;
  document.body.classList.add("bday");
  const b = document.createElement("div"); b.className = "bday-banner"; b.setAttribute("data-i18n", "bdayBanner"); b.textContent = t("bdayBanner");
  document.body.prepend(b);
  const box = document.createElement("div"); box.className = "balloons"; box.setAttribute("aria-hidden", "true");
  box.innerHTML = Array.from({ length: 14 }, (_, i) => `<i style="left:${Math.random() * 96}%;--d:${7 + Math.random() * 6}s;--dl:${-Math.random() * 10}s;--c:${["#f04a86","#b79be6","#ffd1e3","#ffe08a","#c9ccd6"][i % 5]}"></i>`).join("");
  document.body.appendChild(box);
  setTimeout(confetti, 800); setTimeout(confetti, 1800);
})();

/* ---------- quiz ---------- */
const PRIZES = {
  normal: { min: 12, es: "🍸 Un gin tonic invitado por Aldi en la fiesta", en: "🍸 A gin & tonic on Aldi at the party" },
  pro:    { min: 45, es: "🎁 Un premio sorpresa que te da Aldi en la fiesta", en: "🎁 A surprise prize from Aldi at the party" },
  legend: { min: 90, es: "👑 EL PREMIO MAYOR: sorpresa VIP + corona de leyenda en la fiesta", en: "👑 THE GRAND PRIZE: VIP surprise + legend crown at the party" },
};
const quiz = { i: -1, score: 0, order: [], mode: "normal" };
const QZ = () => (quiz.mode === "legend" ? QUIZ_LEGEND : quiz.mode === "pro" ? QUIZ_PRO : QUIZ);
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function quizView() {
  const box = $("#quizBox"), n = QZ().es.length;
  if (quiz.i < 0) {
    box.innerHTML = `<div class="qz-modes"><button type="button" class="btn btn-pink" data-qz="start" data-mode="normal">${t("qzStart")}</button>
      <button type="button" class="btn btn-dark" data-qz="start" data-mode="pro">${t("qzPro")}</button>
      <button type="button" class="btn btn-gold" data-qz="start" data-mode="legend">${t("qzLegend")}</button></div>
      <p class="qz-prize-note">${t("qzPrizeNote")}</p>`;
  } else if (quiz.i >= n) {
    const pct = (quiz.score / n) * 100;
    const lv = t(quiz.mode === "normal" ? "qzLevels" : quiz.mode === "pro" ? "qzProLevels" : "qzLegendLevels").find(([min]) => pct >= (quiz.mode === "normal" ? (min / 12) * 100 : min));
    const prize = PRIZES[quiz.mode], won = quiz.score >= prize.min;
    quiz.result = { mode: quiz.mode, score: quiz.score, n, title: lv[1], text: lv[2], prize: won ? prize[lang] : "", min: prize.min, date: new Date() };
    box.innerHTML = `<div class="qz-result"><p class="qz-score">${t("qzScore").replace("{s}", quiz.score).replace("{n}", n)}</p><h3>${lv[1]}</h3><p>${lv[2]}</p>
      ${won ? `<div class="qz-prize"><p class="qz-prize-k">${t("qzWon")}</p><p class="qz-prize-t">${prize[lang]}</p><p class="qz-prize-h">${t("qzClaim")}</p><p class="qz-prize-stamp">${t("qzMode")[quiz.mode]} · ${quiz.score}/${n} · ${new Date().toLocaleString(lang === "es" ? "es-AR" : "en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</p></div>`
             : `<p class="qz-noprize">${t("qzNoPrize").replace("{m}", prize.min).replace("{n}", n)}</p>`}
      <div class="qz-cert">
        <label>${t("qzCertName")}<input type="text" id="qzName" maxlength="40" autocomplete="name" value="${(localStorage.getItem("wl_name") || "").replace(/"/g, "&quot;")}" placeholder="${t("qzCertPh")}" /></label>
        <div class="qz-modes"><button type="button" class="btn btn-pink" data-qz="pdf">${t("qzCertDl")}</button>
        ${navigator.canShare ? `<button type="button" class="btn btn-ghost" data-qz="share">${t("qzCertShare")}</button>` : ""}</div>
        <p class="qz-cert-h">${t(won ? "qzCertWon" : "qzCertLost")}</p>
      </div>
      <div class="qz-modes"><button type="button" class="btn btn-ghost" data-qz="start" data-mode="${quiz.mode}">${t("qzAgain")}</button>
      ${["normal", "pro", "legend"].filter((m) => m !== quiz.mode).map((m) => `<button type="button" class="btn ${m === "legend" ? "btn-gold" : m === "pro" ? "btn-dark" : "btn-pink"}" data-qz="start" data-mode="${m}">${t(m === "legend" ? "qzLegend" : m === "pro" ? "qzPro" : "qzStart")}</button>`).join("")}</div></div>`;
  } else {
    const q = QZ()[lang][quiz.i], opts = quiz.order[quiz.i];
    box.innerHTML = `<p class="qz-step">${t("qzOf").replace("{i}", quiz.i + 1).replace("{n}", n)}</p>
      <div class="qz-bar"><i style="width:${(quiz.i / n) * 100}%"></i></div>
      <h3 class="qz-q">${q.q}</h3>
      <div class="qz-opts">${opts.map((k) => `<button type="button" class="qz-opt" data-qz="pick" data-k="${k}">${q.o[k]}</button>`).join("")}</div>
      <p class="qz-fb" hidden></p>`;
  }
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-qz]"); if (!b) return;
  const act = b.dataset.qz;
  if (act === "start") {
    quiz.mode = b.dataset.mode || "normal"; quiz.i = 0; quiz.score = 0;
    quiz.order = QZ().es.map((q) => shuffle(q.o.map((_, k) => k))); quizView();
    $("#quiz").scrollIntoView({ behavior: "smooth", block: "start" }); return;
  }
  if (act === "pdf" || act === "share") { certDeliver(act); return; }
  if (act === "next") { quiz.i++; quizView();
    if (quiz.mode === "legend" && quiz.i === 50) { toast(t("qzHalf").replace("{s}", quiz.score)); confetti(); } if (quiz.i >= QZ().es.length) { confetti(); if (quiz.score / QZ().es.length >= 0.75) setTimeout(confetti, 600); } return; }
  if (act === "pick") {
    const box = $("#quizBox"); if (box.querySelector(".qz-opt[disabled]")) return;
    const k = Number(b.dataset.k), ok = k === 0;
    if (ok) quiz.score++;
    box.querySelectorAll(".qz-opt").forEach((o) => { o.disabled = true; if (o.dataset.k === "0") o.classList.add("right"); });
    if (!ok) b.classList.add("wrong");
    const fb = box.querySelector(".qz-fb"); fb.hidden = false;
    fb.innerHTML = `<b>${ok ? t("qzRight") : t("qzWrong")}</b> ${QZ()[lang][quiz.i].f || (ok ? "" : "→ " + QZ()[lang][quiz.i].o[0])} <button type="button" class="btn btn-pink" data-qz="next">${t("qzNext")}</button>`;
    if (ok) confetti();
  }
});
quizView();

/* ---------- certificado PDF del quiz ---------- */
function certCanvas(r, name) {
  const W = 1240, H = 1754, c = document.createElement("canvas"); c.width = W; c.height = H;
  const x = c.getContext("2d");
  const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, "#fff6ea"); g.addColorStop(1, "#ffe3ef");
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.strokeStyle = r.prize ? "#f5b942" : "#f04a86"; x.lineWidth = 10; x.setLineDash([28, 18]); x.strokeRect(50, 50, W - 100, H - 100); x.setLineDash([]);
  for (let i = 0; i < 60; i++) { x.fillStyle = ["#f04a86", "#b79be6", "#ffd1e3", "#ffe08a"][i % 4]; x.globalAlpha = .35; x.beginPath(); x.arc(Math.random() * W, Math.random() * H, 4 + Math.random() * 8, 0, 7); x.fill(); }
  x.globalAlpha = 1; x.textAlign = "center";
  const line = (txt, y, font, color, maxW = W - 220) => {
    x.font = font; x.fillStyle = color;
    const words = String(txt).split(" "); let cur = "", lines = [];
    words.forEach((w) => { const tst = cur ? cur + " " + w : w; if (x.measureText(tst).width > maxW && cur) { lines.push(cur); cur = w; } else cur = tst; });
    lines.push(cur); const fs = parseInt(font.match(/(\d+)px/)[1], 10), lh = fs * 1.2;
    lines.forEach((l, i) => x.fillText(l, W / 2, y + fs * 0.92 + i * lh)); return y + lines.length * lh;   // y = borde de arriba
  };
  const es = lang === "es";
  let y = line("🪩", 120, "130px serif", "#000");
  y = line(es ? "CERTIFICADO OFICIAL" : "OFFICIAL CERTIFICATE", y + 20, "900 40px Montserrat, sans-serif", "#c2185b");
  y = line(es ? "¿Cuánto conocés a Aldi?" : "How well do you know Aldi?", y + 30, "700 104px 'Amatic SC', cursive", "#1b1418");
  y = line(t("qzMode")[r.mode], y + 4, "600 40px Montserrat, sans-serif", "#7a5a6a");
  y = line(es ? "Se certifica que" : "This certifies that", y + 60, "500 38px Montserrat, sans-serif", "#5a4a52");
  y = line(name || (es ? "Alguien misterioso/a" : "Someone mysterious"), y + 20, "700 120px 'Amatic SC', cursive", "#f04a86");
  y = line(es ? `respondió bien ${r.score} de ${r.n} preguntas` : `got ${r.score} out of ${r.n} questions right`, y + 30, "700 46px Montserrat, sans-serif", "#1b1418");
  y = line(r.title, y + 40, "700 90px 'Amatic SC', cursive", "#1b1418");
  y = line(r.text, y + 10, "500 36px Montserrat, sans-serif", "#5a4a52");
  if (r.prize) {
    const top = y + 50;
    x.font = "700 64px 'Amatic SC', cursive"; const rows = Math.ceil(x.measureText(r.prize).width / (W - 360)) || 1;
    const h = 130 + rows * 77;
    x.fillStyle = "#fff8e1"; x.strokeStyle = "#f5b942"; x.lineWidth = 6; x.beginPath(); x.roundRect(140, top, W - 280, h, 30); x.fill(); x.stroke();
    const yy = line(es ? "🎉 PREMIO GANADO 🎉" : "🎉 PRIZE WON 🎉", top + 36, "900 40px Montserrat, sans-serif", "#b07800");
    line(r.prize, yy + 14, "700 64px 'Amatic SC', cursive", "#1b1418", W - 360);
    y = top + h;
  } else {
    y = line(es ? `Para el premio hacían falta ${r.min}. ¡La próxima sale! 💪` : `The prize needed ${r.min}. Next time! 💪`, y + 60, "600 36px Montserrat, sans-serif", "#7a5a6a");
  }
  line(es ? "📲 Mandale este PDF a Aldi para reclamar tu premio" : "📲 Send this PDF to Aldi to claim your prize", H - 280, "600 34px Montserrat, sans-serif", "#c2185b");
  line(r.date.toLocaleString(es ? "es-AR" : "en-GB", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" }) + " · auralixstudio.com/birthday", H - 210, "500 28px Montserrat, sans-serif", "#9a8a92");
  line("Cumple 27 de Aldi · 14·12·2026 ♐", H - 160, "700 30px Montserrat, sans-serif", "#b79be6");
  return c;
}
function jpegToPdf(jpeg, w, h) {             // PDF A4 de una página con la imagen (sin librerías)
  const enc = new TextEncoder(), parts = [], offs = []; let len = 0;
  const push = (p) => { const b = typeof p === "string" ? enc.encode(p) : p; parts.push(b); len += b.length; };
  const obj = (n, body) => { offs[n] = len; push(`${n} 0 obj\n${body}\nendobj\n`); };
  push("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n");
  obj(1, "<< /Type /Catalog /Pages 2 0 R >>");
  obj(2, "<< /Type /Pages /Kids [3 0 R] /Count 1 >>");
  obj(3, "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>");
  offs[4] = len; push(`4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${w} /Height ${h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`); push(jpeg); push("\nendstream\nendobj\n");
  const content = "q 595 0 0 842 0 0 cm /Im0 Do Q";
  obj(5, `<< /Length ${content.length} >>\nstream\n${content}\nendstream`);
  const xref = len;
  push("xref\n0 6\n0000000000 65535 f \n" + [1, 2, 3, 4, 5].map((n) => String(offs[n]).padStart(10, "0") + " 00000 n \n").join(""));
  push(`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`);
  return new Blob(parts, { type: "application/pdf" });
}
async function certDeliver(how) {
  const r = quiz.result; if (!r) return;
  const name = ($("#qzName")?.value || "").trim().slice(0, 40);
  if (name) localStorage.setItem("wl_name", name);
  await document.fonts.ready;
  const c = certCanvas(r, name);
  const bin = atob(c.toDataURL("image/jpeg", 0.9).split(",")[1]);
  const jpeg = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) jpeg[i] = bin.charCodeAt(i);
  const pdf = jpegToPdf(jpeg, c.width, c.height);
  const fname = `quiz-aldi-${r.mode}-${r.score}de${r.n}.pdf`;
  if (how === "share") {
    const file = new File([pdf], fname, { type: "application/pdf" });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file], title: t("qzTitle"), text: t("qzShareText").replace("{s}", r.score).replace("{n}", r.n) }); return; }
      catch (e) { if (e.name === "AbortError") return; }
    }
  }
  const a = document.createElement("a"); a.href = URL.createObjectURL(pdf); a.download = fname;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  toast(t("qzCertOk"));
}

/* ---------- visitas anónimas (ciudad aprox., sin IP ni nombres) ---------- */
(function visit() {
  const q = new URLSearchParams(location.search);
  if (q.has("yo")) localStorage.setItem("wl_owner", "1");            // auralixstudio.com/birthday?yo → no cuenta las visitas de Aldi
  if (q.has("noyo")) localStorage.removeItem("wl_owner");
  if (demo || localStorage.getItem("wl_owner") || sessionStorage.getItem("wl_seen") || /localhost|127\.0\.0\.1/.test(location.hostname)) return;
  sessionStorage.setItem("wl_seen", "1");
  const device = /iPad|Tablet/i.test(navigator.userAgent) ? "tablet" : /Mobi|Android|iPhone/i.test(navigator.userAgent) ? "celu" : "compu";
  fetch("https://get.geojs.io/v1/ip/geo.json").then((r) => r.json()).catch(() => ({}))
    .then((g) => api({ action: "visit", city: g.city || "", region: g.region || "", country: g.country || "", device, lang: (navigator.language || "").slice(0, 5) }))
    .catch(() => {});
})();

/* ---------- boot ---------- */
sparkles();
applyI18n();
render();
refresh();
setInterval(refresh, 20000);                       // keep everyone's view in sync
document.addEventListener("visibilitychange", () => { if (!document.hidden) refresh(); });
if (demo) {
  const b = document.createElement("div"); b.className = "demo-banner"; b.textContent = t("demo"); document.body.appendChild(b);
}
