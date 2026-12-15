/* Datos del evento. Para un cliente nuevo: copiar este archivo y cambiar textos.
   Todo lo de esta demo es ficticio. */
window.EVENT = {
  slug: "baby-shower", demo: true,
  country: "US", detectCountry: false, // tienda inicial; con true se elige según el país del invitado
  amazonTags: {},                      // afiliados, ej. { US: "itsmyday-20" }; activa el aviso legal solo
  start: "2027-03-13T19:00:00Z", end: "2027-03-13T22:00:00Z",
  timeZone: "America/New_York",
  venue: { name: "The Juniper Room", address: "214 Juniper Lane, Brooklyn, NY", map: "40.6602,-73.9690" },  // lugar ficticio; map = punto que abre Google Maps (acá, Prospect Park)
  rsvpBy: "2027-03-01T17:00:00Z",
  // Textos: {name} es el nombre y {a|b} elige según el bebé: a = girl, b = boy.
  // Con dos versiones aparece el botón para cambiar; para un cliente real se deja una sola.
  babies: { boy: { name: "Madox", color: "sage" }, girl: { name: "Maya", color: "rose" } }, baby: "boy",
  font: "outfit",                      // color: rose, blue, lilac, sage, honey · font: outfit, montserrat, quicksand, playfair
  due: "2027-04-17",                   // fecha probable: calcula el "tamaño de la semana"
  ultrasound: "assets/ultrasound-{girl|boy}.webp", // ficticia (tools/scan.html); un cliente manda la suya
  born: { day: -3, oz: 118, min: 222, inches: 20, photo: "feet.jpg" },  // modo "ya nació": día respecto de due, peso en onzas, minuto del día
  fund: { goal: 2500, tiers: [{ n: 10, usd: 5 }, { n: 70, usd: 25 }, { n: 300, usd: 95 }], pay: [{ label: "Venmo", url: "" }, { label: "Cash App", url: "" }, { label: "Zelle", url: "" }] },  // url vacía = demo; el pago va directo a los papás
  album: ["cake.jpg", "toast.jpg", "balloons.jpg", "table.jpg", "cupcakes.jpg", "present.jpg"],
  mobile: ["moon", "bunny", "starPink", "whale", "balloon", "cloud", "starBlue"],  // el primero cuelga en el centro y es el velador
  text: {
    en: {
      title: "Baby {name}'s shower", kicker: "A baby shower for", name: "{name}",
      intro: "Join Ashley and Jake for lunch, cake and a first toast to their {daughter|son}, due this April.",
      song: "The whole lullaby! You're hired as babysitter.",
      giftsIntro: "Having you there is plenty. If you'd like to bring something, reserve it here so nothing is repeated.",
      quizTitle: "Ashley or Jake?", quizIntro: "Ten small confessions. Guess whose they are.",
      results: ["Are you sure you're at the right shower?", "Not bad. You clearly follow them on Instagram.", "Perfect score. {name} will be asking you for the family gossip."],
      letterTitle: "A letter for {name}", letterIntro: "A wish, a piece of advice, or a good story about {her|his} parents. Ashley and Jake will read it to {her|him}.",
      thankYou: { to: "Dear friends and family,", hi: "Dear {guest},", text: "Thank you for every gift, every letter and every opinion about names. {name} isn't here yet and already has a crowd waiting.", gift: "Thank you for the {gift}. It means a lot to us, and we'll make sure {name} knows it came from you.", born: "Thank you for every gift, every letter and every guess. {name} is here, and can't wait to meet you.", sign: "Love, Ashley, Jake and {name}" },
      letterSample: { text: "Dear {name},\nWe can't wait to meet you. We've been counting the days, painting your room and arguing over who gets to hold you first. (It's going to be me.) The cookie jar already has your name on it.", sign: "Love, Grammy" },
    },
    es: {
      title: "Baby shower de {name}", kicker: "Baby shower de", name: "{name}",
      intro: "Ashley y Jake te invitan a almorzar, comer torta y brindar por su {hija|hijo}, que llega en abril.",
      song: "¡La canción completa! El puesto de niñera es tuyo.",
      giftsIntro: "Con que vengas alcanza. Si querés llevar algo, reservalo acá para que no se repita.",
      quizTitle: "¿Ashley o Jake?", quizIntro: "Diez pequeñas confesiones. Adiviná de quién es cada una.",
      results: ["¿Seguro que es este el baby shower?", "Nada mal. Se nota que los seguís en Instagram.", "Puntaje perfecto. {name} te va a pedir a vos los chismes de la familia."],
      letterTitle: "Una carta para {name}", letterIntro: "Un deseo, un consejo o una buena historia de sus papás. Ashley y Jake se la van a leer.",
      thankYou: { to: "Querida familia, queridos amigos:", hi: "Hola, {guest}:", text: "Gracias por cada regalo, cada carta y cada opinión sobre el nombre. {name} todavía no llegó y ya tiene mucha gente esperando.", gift: "Gracias por tu regalo: {gift}. Significa mucho para nosotros, y le vamos a contar a {name} que fue de tu parte.", born: "Gracias por cada regalo, cada carta y cada apuesta. {name} ya está acá y tiene muchas ganas de conocerte.", sign: "Con amor, Ashley, Jake y {name}" },
      letterSample: { text: "Querid{a|o} {name}:\nAnsiamos conocerte. Venimos contando los días, pintando tu cuarto y discutiendo quién te va a alzar primero. (Voy a ser yo.) El frasco de galletitas ya tiene tu nombre.", sign: "Con amor, tu abuela" },
    },
  },
  quiz: {
    options: ["Ashley", "Jake"], toys: ["mom", "dad"],
    items: [
      { a: 1, en: "Cried at the first ultrasound, then at the parking machine", es: "Lloró en la primera ecografía y después en la máquina del estacionamiento" },
      { a: 0, en: "Built the crib without reading the instructions", es: "Armó la cuna sin leer las instrucciones" },
      { a: 1, en: "Practiced changing diapers on the cat", es: "Practicó cambiar pañales con el gato" },
      { a: 0, en: "Has a spreadsheet to compare strollers", es: "Tiene una planilla para comparar cochecitos" },
      { a: 1, en: "Already bought {name} a drum kit", es: "Ya le compró una batería a {name}" },
      { a: 1, en: "Fainted during the birth class video", es: "Se desmayó con el video del curso de parto" },
      { a: 0, en: "Ate pickles with ice cream and defended it in public", es: "Comió pepinillos con helado y lo defendió en público" },
      { a: 0, en: "Timed the drive to the hospital. Four times.", es: "Cronometró el viaje al hospital. Cuatro veces." },
      { a: 1, en: "Reads soccer scores to the bump every night", es: "Le lee los resultados de fútbol a la panza todas las noches" },
      { a: 0, en: "Named the stroller", es: "Le puso nombre al cochecito" },
    ],
  },
  gifts: [
    { id: "blanket", photo: "blanket.jpg", size: "small", en: "Muslin blanket", es: "Manta de muselina", q: { en: "muslin baby blanket", es: "manta muselina bebe", pt: "manta de musselina bebe" } },
    { id: "bear", photo: "bear.jpg", size: "small", en: "Teddy bear", es: "Osito de peluche", q: { en: "classic teddy bear baby", es: "oso peluche bebe", pt: "urso de pelucia bebe" } },
    { id: "booties", photo: "booties.jpg", size: "small", en: "Knitted booties", es: "Escarpines tejidos", q: { en: "knitted baby booties", es: "escarpines tejidos bebe", pt: "sapatinho de trico bebe" } },
    { id: "books", photo: "books.jpg", size: "small", group: true, en: "A book for {her|his} first library", es: "Un libro para su primera biblioteca", q: { en: "classic picture books for babies", es: "libros infantiles bebe", pt: "livros infantis bebe" } },
    { id: "light", photo: "light.jpg", size: "medium", en: "Night light", es: "Luz de noche", q: { en: "silicone night light nursery", es: "velador silicona bebe", pt: "luminaria silicone bebe" } },
    { id: "outfit", photo: "outfit.jpg", size: "medium", en: "Knitted sweater", es: "Suéter tejido", q: { en: "baby knit sweater newborn", es: "sueter tejido bebe", pt: "sueter trico bebe" } },
    { id: "stroller", photo: "stroller.jpg", size: "big", group: true, en: "Stroller", es: "Cochecito", q: { en: "baby stroller newborn", es: "cochecito bebe", pt: "carrinho de bebe" } },
    { id: "crib", photo: "crib.jpg", size: "big", group: true, en: "White wooden crib", es: "Cuna blanca de madera", q: { en: "white wooden baby crib", es: "cuna madera blanca bebe", pt: "berco madeira branco" } },
    { id: "rattle", photo: "rattle.jpg", size: "small", en: "Wooden rattles", es: "Sonajeros de madera", q: { en: "wooden baby rattle set", es: "sonajero madera bebe", pt: "chocalho madeira bebe" } },
    { id: "hat", photo: "hat.jpg", size: "small", en: "Cable-knit hat", es: "Gorrito tejido", q: { en: "cable knit baby hat", es: "gorro tejido bebe", pt: "gorro trico bebe" } },
    { id: "elephant", photo: "elephant.jpg", size: "small", en: "Plush elephant", es: "Elefante de peluche", q: { en: "plush elephant baby", es: "elefante peluche bebe", pt: "elefante pelucia bebe" } },
    { id: "blocks", photo: "blocks.jpg", size: "small", en: "Alphabet blocks", es: "Cubos con letras", q: { en: "wooden alphabet blocks", es: "cubos madera letras", pt: "blocos madeira letras" } },
    { id: "basket", photo: "basket.jpg", size: "small", en: "Wicker baskets", es: "Canastos de mimbre", q: { en: "wicker nursery basket", es: "canasto mimbre bebe", pt: "cesto vime bebe" } },
    { id: "sheep", photo: "sheep.jpg", size: "medium", en: "Wool sheep mobile", es: "Móvil de ovejitas", q: { en: "felt sheep crib mobile", es: "movil cuna ovejas", pt: "mobile berco ovelhas" } },
    { id: "bag", photo: "bag.jpg", size: "medium", en: "Diaper backpack", es: "Mochila para pañales", q: { en: "diaper bag backpack", es: "mochila maternal", pt: "mochila maternidade" } },
    { id: "camera", photo: "camera.jpg", size: "medium", en: "Instant camera", es: "Cámara instantánea", q: { en: "instant camera", es: "camara instantanea", pt: "camera instantanea" } },
    { id: "rug", photo: "rug.jpg", size: "medium", en: "Alphabet rug", es: "Alfombra con letras", q: { en: "round alphabet rug nursery", es: "alfombra infantil letras", pt: "tapete infantil letras" } },
    { id: "highchair", photo: "highchair.jpg", size: "big", group: true, en: "High chair", es: "Silla para comer", q: { en: "baby high chair", es: "silla de comer bebe", pt: "cadeira alimentacao bebe" } },
    { id: "rocker", photo: "rocker.jpg", size: "big", group: true, en: "Rocking chair", es: "Mecedora", q: { en: "nursery rocking chair", es: "mecedora lactancia", pt: "cadeira balanco amamentacao" } },
    { id: "dinner", photo: "dinner.jpg", size: "free", group: true, en: "A home-cooked dinner in week two", es: "Una cena casera en la segunda semana" },
  ],
  // Solo demo: reservas inventadas para que el contador no arranque vacío
  seed: {
    guess: [{ name: "Emma", day: -4, oz: 122, min: 190, like: 0 }, { name: "Olivia", day: 2, oz: 130, min: 840, like: 0 }, { name: "Noah", day: -9, oz: 101, min: 1320, like: 1 }, { name: "Grammy", day: 0, oz: 138, min: 420, like: 0 }, { name: "Uncle Mike", day: 8, oz: 158, min: 1020, like: 1 }, { name: "Sophie", day: -1, oz: 112, min: 600, like: 2 }, { name: "Liam", day: 5, oz: 124, min: 75, like: 2 }, { name: "Aunt Kate", day: -6, oz: 127, min: 930, like: 0 }],
    fund: [{ name: "Ben", n: 70, usd: 25 }, { name: "Aunt Kate", n: 300, usd: 95 }, { name: "Chloe", n: 70, usd: 25 }, { name: "Grandpa Joe", n: 300, usd: 95 }],
    gifts: [{ id: "light", name: "Emma" }, { id: "books", group: true, name: "Olivia" }, { id: "books", group: true, name: "Noah" }, { id: "stroller", group: true, name: "Grammy" }, { id: "stroller", group: true, name: "Uncle Mike" }, { id: "rattle", name: "Sophie" }, { id: "rug", name: "Liam" }] },
};
