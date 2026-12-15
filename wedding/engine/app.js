(async function () {
const params = new URLSearchParams(location.search);
const slug = (params.get("event") || window.DEFAULT_EVENT || "baby-shower").replace(/[^a-z0-9-]/g, "");
await new Promise((ok, no) => { const s = document.createElement("script"); s.src = `events/${slug}.js${window.V || ""}`; s.onload = ok; s.onerror = no; document.head.append(s); })
  .catch(() => { document.getElementById("app").textContent = "Event not found."; });
if (!window.EVENT) return;
/* Versión nena / varón: resuelve {name} y {a|b} en todos los textos del evento */
let baby = null; try { baby = localStorage.getItem("imd_baby"); } catch {}
if (params.has("baby")) baby = params.get("baby"); if (!window.EVENT.babies[baby]) baby = window.EVENT.baby;
const version = (v) => typeof v === "string" ? v.replace(/\{name\}/g, window.EVENT.babies[baby].name).replace(/\{([^{}|]*)\|([^{}|]*)\}/g, (_, a, b) => baby === "girl" ? a : b) : Array.isArray(v) ? v.map(version) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, version(x)])) : v;
const build = () => ({ ...version(window.EVENT), color: window.EVENT.babies[baby].color });
let E = build(); applyStyle(E, params.has("estilo"));

const UI = {
  en: { rsvp: "RSVP", guessN: "Guess", albumN: "Album", who: "Boy or girl", boy: "Boy", girl: "Girl", prog: (n, t) => n ? `<b>${n}</b> of ${t} gifts reserved` : "Nothing reserved yet. You could be first.", spin: "Pick one for me", spinT: "Let luck decide", spinning: "Choosing…", again2: "Spin again", allGone: "Everything is reserved. Just bring yourself.", gifts: "Gifts", game: "Game", letter: "Letter", tap: "Turn the mobile, or tap it to play a lullaby.", lightsOff: "Lights off", lightsOn: "Lights on", shh: "Shh, baby's sleeping.", sizeK: (n) => `This week ${n} is about the size of`, sizeN: (w) => `Week ${w} of 40.`, sign: "Signed", openIn: (n) => `For ${n}`, more: "Write another", days: (n) => n > 1 ? `${n} days to go` : n === 1 ? "It's tomorrow" : n === 0 ? "It's today" : "Thanks for coming",
    scanT: "The first photo", scanP: "Week 12. About the size of a lime, already with a hand up to the face.", scanAlt: "Illustrated ultrasound of a baby in profile, with one hand near the face", beat: "Hear the heartbeat", beatStop: "Stop", left: "Starts in", units: ["days", "hours", "min", "sec"], mapT: "Map of the venue", openMap: "Open in Maps", when: "When", where: "Where", cal: "Add to Google Calendar", giftsT: "Gifts", shop: "Shopping in", see: (s) => `Find it on ${s}`, give: "I'll bring it", join: "I'm in", taken: "Reserved", yours: "You're bringing it", undo: "Cancel my reservation",
    people: (n) => n === 1 ? "1 person is in" : `${n} people are in`, size: { free: "Homemade", small: "Small", medium: "Medium", big: "Big, to share" },
    storeNote: (s) => `Store links open a search on ${s}. Reserving here doesn't buy anything.`, aff: "As an Amazon Associate we earn from qualifying purchases.",
    name: "Your name", cancel: "Cancel", reserve: "Reserve it", reserved: "Reserved. Thank you!", released: "Reservation canceled.", takenErr: "Someone just reserved this one. Try another gift.",
    score: (n, t) => `${n} out of ${t}`, again: "Play again", right: "Correct!", wrong: (x) => `It was ${x}.`, next: "Next", finish: "See my score",
    msg: "Your letter", send: "Send letter", sent: "Your letter is on its way.", rsvpT: "Are you coming?", by: (d) => `Please answer by ${d}.`, yes: "I'm coming", no: "I can't make it", guests: "How many people, including you?", diet: "Allergies or dietary needs (optional)", go: "Send RSVP", okYes: "You're on the list. See you there!", okNo: "Thanks for letting us know. We'll miss you.",
    demo: "Demo with made-up people. What you enter stays in this browser.", made: "Made by It's My Day", host: "Host view", back: "Back to the invitation", coming: "people coming", cant: "can't come", res: "gifts reserved", let: "letters", none: "Nothing yet.", answers: "Answers", err: "That didn't save. Please try again." },
  es: { rsvp: "Confirmar", guessN: "Apuesta", albumN: "Fotos", who: "Nene o nena", boy: "Nene", girl: "Nena", prog: (n, t) => n ? `Ya reservaron <b>${n}</b> de ${t} regalos` : "Todavía no reservaron nada. Podés ser el primero.", spin: "No sé qué regalar", spinT: "Que decida la suerte", spinning: "Eligiendo…", again2: "Girar de nuevo", allGone: "Ya está todo reservado. Con que vengas alcanza.", gifts: "Regalos", game: "Juego", letter: "Carta", tap: "Girá el móvil o tocalo para escuchar la canción de cuna.", lightsOff: "Apagar la luz", lightsOn: "Prender la luz", shh: "Shh, está durmiendo.", sizeK: (n) => `Esta semana ${n} tiene más o menos el tamaño de`, sizeN: (w) => `Semana ${w} de 40.`, sign: "Firma", openIn: (n) => `Para ${n}`, more: "Escribir otra", days: (n) => n > 1 ? `Faltan ${n} días` : n === 1 ? "Es mañana" : n === 0 ? "Es hoy" : "Gracias por venir",
    scanT: "La primera foto", scanP: "Semana 12. Tenía más o menos el tamaño de una lima y ya se llevaba la mano a la cara.", scanAlt: "Ecografía ilustrada de un bebé de perfil, con una mano cerca de la cara", beat: "Escuchar su corazón", beatStop: "Parar", left: "Faltan", units: ["días", "horas", "min", "seg"], mapT: "Mapa del lugar", openMap: "Abrir en Maps", when: "Cuándo", where: "Dónde", cal: "Agregar a Google Calendar", giftsT: "Regalos", shop: "Comprás en", see: (s) => `Buscar en ${s}`, give: "Lo llevo yo", join: "Me sumo", taken: "Reservado", yours: "Lo llevás vos", undo: "Cancelar mi reserva",
    people: (n) => n === 1 ? "Se sumó 1 persona" : `Se sumaron ${n} personas`, size: { free: "Casero", small: "Chico", medium: "Mediano", big: "Grande, entre varios" },
    storeNote: (s) => `Los links abren una búsqueda en ${s}. Reservar acá no compra nada.`, aff: "Como Afiliados de Amazon, obtenemos ingresos por las compras adscritas.",
    name: "Tu nombre", cancel: "Cancelar", reserve: "Reservar", reserved: "Reservado. ¡Gracias!", released: "Reserva cancelada.", takenErr: "Alguien lo acaba de reservar. Probá con otro regalo.",
    score: (n, t) => `${n} de ${t}`, again: "Jugar de nuevo", right: "¡Correcto!", wrong: (x) => `Fue ${x}.`, next: "Siguiente", finish: "Ver mi puntaje",
    msg: "Tu carta", send: "Enviar carta", sent: "Tu carta va en camino.", rsvpT: "¿Venís?", by: (d) => `Respondé antes del ${d}.`, yes: "Voy", no: "No puedo ir", guests: "¿Cuántos son, contándote?", diet: "Alergias o dieta especial (opcional)", go: "Enviar respuesta", okYes: "Estás en la lista. ¡Nos vemos!", okNo: "Gracias por avisar. Te vamos a extrañar.",
    demo: "Demo con personas inventadas. Lo que escribas queda en este navegador.", made: "Hecho por It's My Day", host: "Vista del anfitrión", back: "Volver a la invitación", coming: "personas vienen", cant: "no pueden", res: "regalos reservados", let: "cartas", none: "Todavía nada.", answers: "Respuestas", err: "No se guardó. Probá de nuevo." },
};
/* Tipo de fiesta: agrega su portada, secciones y textos sobre la misma base */
let K = null; if (E.kind) { for (const f of { kids: ["dinos", "sea", "cake", "kids"], wedding: ["dinos", "tower", "couple", "floor", "wedding"] }[E.kind]) await new Promise((ok, no) => { const s = document.createElement("script"); s.src = `engine/${f}.js${window.V || ""}`; s.onload = ok; s.onerror = no; document.head.append(s); }); }
const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
const db = makeBackend(E.slug, E.demo ? E.seed : {});
let lang = store.get("imd_lang") || ((navigator.language || "en").startsWith("es") ? "es" : "en");
let country = store.get("imd_shop"); if (!STORES[country]) country = E.detectCountry ? guessCountry(E.country) : E.country;
let quiz = { i: 0, score: 0, picked: null }, gifts = [];
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const loc = () => lang === "es" ? "es-AR" : "en-US";
const date = (iso, o) => new Intl.DateTimeFormat(loc(), { timeZone: E.timeZone, ...o }).format(new Date(iso));
const dayNo = (d) => { const p = new Intl.DateTimeFormat("en-CA", { timeZone: E.timeZone }).format(d); return Date.parse(p) / 864e5; };

const stage = document.createElement("div"); stage.className = "stage";
stage.innerHTML = `<img src="${E.poster || `assets/toys/${E.mobile[0]}.webp`}" alt="">`;
let mounting = 0, mob = null, night = false;
/* Tamaño del bebé según las semanas que faltan */
const SIZES = [[23, "papaya", "a papaya", "una papaya"], [27, "cauliflower", "a cauliflower", "un coliflor"], [31, "eggplant", "an eggplant", "una berenjena"], [35, "pineapple", "a pineapple", "un ananá"], [99, "watermelon", "a watermelon", "una sandía"]];
const weeks = () => 40 - Math.ceil((Date.parse(E.due) / 864e5 - dayNo(new Date())) / 7);

/* Almanaque: hojas desde hoy hasta el día del evento; se caen una por una */
function leaves() {
  const a = Date.now(), b = Date.parse(E.start), n = b > a ? Math.min(6, Math.ceil((b - a) / 864e5)) : 0;
  return Array.from({ length: n + 1 }, (_, i) => { const d = i === n ? b : a + (b - a) * i / n, f = (o) => date(d, o);
    return `<div class="leaf" style="--i:${i};z-index:${n - i + 1}" ${i === n ? "data-last" : ""}><small>${f({ month: "long" })}</small><b>${f({ day: "numeric" })}</b><span>${f({ weekday: "long" })}</span></div>`; }).join("");
}
let seen = new Set(), ramp = null;
function tick() {
  if (!$("[data-u=d]")) return; const t = Math.max(0, Date.parse(E.start) - Date.now()) / 1000, k = ramp === null ? 0 : Math.min(1, (performance.now() - ramp) / 1600), e = 1 - Math.pow(1 - k, 4);
  const v = { d: Math.floor(t / 86400), h: Math.floor(t / 3600) % 24, m: Math.floor(t / 60) % 60, s: Math.floor(t) % 60 };
  for (const q in v) { const el = $(`[data-u=${q}]`), n = String(Math.round(v[q] * e)).padStart(q === "d" ? 1 : 2, "0"); if (el.textContent !== n) { el.textContent = n; if (k === 1 && !calm()) el.animate([{ transform: "translateY(-.28em)", opacity: .2 }, { transform: "none", opacity: 1 }], { duration: 320, easing: "ease-out" }); } }
  if (ramp !== null && k < 1) requestAnimationFrame(tick);
}
setInterval(tick, 1000);
const io = new IntersectionObserver((es) => es.forEach((e) => { if (!e.isIntersecting) return; const c = e.target; io.unobserve(c); c.classList.add("go"); seen.add(c.id || c.classList[1]); if (c.matches(".count") && ramp === null) { ramp = calm() ? -1e9 : performance.now(); tick(); } }), { threshold: .35 });
function details() { document.querySelectorAll(".facts .card, #letter").forEach((c) => seen.has(c.id || c.classList[1]) ? c.classList.add("go", "still") : io.observe(c)); tick(); }

let born = params.has("born") && !E.kind;
const ex = makeExtras({ $, db, esc, date, calm: () => calm(), toast: (m) => toast(m), hearts: (b) => hearts(b), confetti: () => confetti(), ding: (f, v) => ding(f, v), get fly() { return E.fly || `assets/baby-${baby}.webp`; }, get E() { return E; }, get lang() { return lang; }, get born() { return born; }, get K() { return K; } });
if (E.kind) { K = window.KINDS[E.kind]({ showCard: (...a) => ex.showCard(...a), $, db, esc, store, date, stage, calm: () => calm(), toast: (m) => toast(m), hearts: (b) => hearts(b), confetti: () => confetti(), ding: (f, v) => ding(f, v), get night() { return night; }, setNight: (v) => setNight(v), get mob() { return mob; }, get E() { return E; }, get lang() { return lang; }, get UI() { return UI[lang]; } }); for (const l of ["en", "es"]) Object.assign(UI[l], K.ui[l]); }
function page() {
  clearInterval(beatT); beatT = null;
  const u = UI[lang], x = E.text[lang];
  document.documentElement.lang = lang; document.title = x.title;
  const left = dayNo(new Date(E.start)) - dayNo(new Date());
  const z = (s) => s.replace(/[-:]/g, "");
  const cal = "https://calendar.google.com/calendar/render?action=TEMPLATE&text=" + encodeURIComponent(x.title) + `&dates=${z(E.start)}/${z(E.end)}&location=` + encodeURIComponent(E.venue.name + ", " + E.venue.address);
  const langs = `<div class="lang">${["en", "es"].map((l) => `<button data-lang="${l}" aria-pressed="${l === lang}">${l.toUpperCase()}</button>`).join("")}</div>`;
  const facts = `<section class="facts" id="details">
    <article class="card when"><div class="leafs" aria-hidden="true">${leaves()}</div>
      <div><h2>${u.when}</h2><p><b>${date(E.start, { weekday: "long", month: "long", day: "numeric" })}</b><br>${date(E.start, { hour: "numeric", minute: "2-digit" })} – ${date(E.end, { hour: "numeric", minute: "2-digit" })}</p></div>
      <a class="btn line" href="${esc(cal)}" target="_blank" rel="noopener">${u.cal}</a></article>
    <article class="card where"><div class="map"><iframe title="${u.mapT}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=${E.venue.map}&z=15&hl=${lang}&output=embed"></iframe></div>
      <div><h2>${u.where}</h2><p><b>${E.venue.name}</b><br>${E.venue.address}</p></div>
      <a class="btn line" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(E.venue.map)}" target="_blank" rel="noopener">${u.openMap}</a></article>
    <article class="card count">${Date.parse(E.start) > Date.now() ? `<h2>${u.left}</h2><div class="clock" role="timer" aria-label="${u.days(left)}">${["d", "h", "m", "s"].map((k, i) => `<span class="u-${k}" aria-hidden="true"><b data-u="${k}">0</b><small>${u.units[i]}</small></span>`).join("")}</div>` : `<h2>${u.days(left)}</h2>`}</article>
    ${weeks() < 40 ? (([, toy, en, es]) => `<article class="card grow"><div class="dial" style="--p:${weeks() / 40}"><svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="92"/><circle class="arc" cx="100" cy="100" r="92" pathLength="1"/></svg><img src="assets/toys/${toy}.webp" alt=""></div><div><p>${u.sizeK(x.name)}</p><h2>${lang === "es" ? es : en}</h2><p>${u.sizeN(weeks())}</p></div></article>`)(SIZES.find(([w]) => weeks() <= w)) : ""}
    ${E.ultrasound ? `<article class="card scan"><figure><img src="${E.ultrasound}" alt="${u.scanAlt}" width="1200" height="900"><i class="sweep"></i><i class="heart"></i></figure><div><h2>${u.scanT}</h2><p>${u.scanP}</p><button class="btn line" data-beat aria-pressed="false">${u.beat}</button></div></article>` : ""}
    ${K ? K.fact() : ""}
  </section>`;
  const gifts = `<section id="gifts"><h2>${u.giftsT}</h2><p class="lead">${x.giftsIntro}</p>
    <div class="tools"><label class="shop">${u.shop} <select id="country">${Object.entries(STORES).map(([c, s]) => `<option value="${c}" ${c === country ? "selected" : ""}>${s.flag} ${s.label} · ${s.name}</option>`).join("")}</select></label><button class="btn line" data-spin>${u.spin}</button></div>
    <div class="tally"><div class="prog"><i id="bar"></i></div><p id="tally"></p></div>
    <ul id="grid"></ul><p class="small" id="storeNote"></p>${K ? "" : ex.fund()}</section>`;
  const game = `<section id="game" class="two"><div><h2>${x.quizTitle}</h2><p class="lead">${x.quizIntro}</p></div><div id="quiz" aria-live="polite"></div></section>`;
  const letter = K ? "" : `<section id="letter" class="two"><div><h2>${x.letterTitle}</h2><p class="lead">${x.letterIntro}</p></div><div>
    <form id="letterF"><div class="desk"><div class="paper"><label>${u.msg}<textarea name="msg" required rows="7" maxlength="3000" placeholder="${calm() ? esc(x.letterSample.text) : ""}"></textarea></label><label>${u.sign}<input name="name" placeholder="${calm() ? esc(x.letterSample.sign) : ""}" required maxlength="60" autocomplete="name"></label></div><div class="pocket" aria-hidden="true"></div></div><button class="btn">${u.send}</button></form>
    <div class="env" id="env" hidden><div class="puffs" aria-hidden="true">${"<i></i>".repeat(9)}</div><div class="envelope"><div class="sheet"></div><div class="front"></div><div class="flap"></div><span class="seal" aria-hidden="true">${x.name[0]}</span><p>${u.openIn(x.name)}</p></div><button class="btn line" data-more>${u.more}</button></div></div></section>`;
  const rsvp = K ? K.rsvp(u.by(date(E.rsvpBy, { month: "long", day: "numeric" }))) : `<section id="rsvp" class="two"><div><h2>${u.rsvpT}</h2><p class="lead">${u.by(date(E.rsvpBy, { month: "long", day: "numeric" }))}</p></div>
    <form id="rsvpF"><label>${u.name}<input name="name" required maxlength="60" autocomplete="name"></label>
    <div class="choice"><label><input type="radio" name="going" value="yes" required checked>${u.yes}</label><label><input type="radio" name="going" value="no">${u.no}</label></div>
    <div id="more"><label>${u.guests}<input name="count" type="number" min="1" max="10" value="1" required></label><label>${u.diet}<input name="diet" maxlength="200"></label></div>
    <button class="btn">${u.go}</button></form></section>`;
  const hi = born ? ex.hello() : x;
  $("#app").innerHTML = `
  ${E.demo ? `<p class="demo">${u.demo}</p>` : ""}
  <header class="top"><a class="mark" href="#top">${E.mark || x.name}</a><nav>${(K ? K.nav() : born ? [["guess", u.guessN], ["letter", u.letter], ["album", u.albumN]] : [["rsvp", u.rsvp], ["gifts", u.gifts], ["guess", u.guessN], ["letter", u.letter], ["album", u.albumN]]).map(([h, l]) => `<a href="#${h}">${l}</a>`).join("")}</nav>${langs}</header>
  <main id="top">
  <section class="hero">${ex.flyer()}
    <div class="copy">${Object.keys(E.babies).length > 1 ? `<div class="who" role="group" aria-label="${u.who}" data-on="${baby}">${Object.entries(E.babies).map(([k]) => `<button data-baby="${k}" aria-pressed="${k === baby}">${u[k]}</button>`).join("")}</div>` : ""}<h1><small>${hi.kicker}</small><span class="nm">${K?.title ? K.title() : x.name}</span>${E.age ? ` <span class="age" data-n="${E.age}">${E.age}</span>` : ""}</h1><p class="intro">${hi.intro}</p>
    <div class="cta">${born ? `<a class="btn" href="#letter">${ex.X().write}</a>` : `<a class="btn" href="#rsvp">${u.rsvp}</a>`}${K ? K.cta() : ""}<button class="btn line" data-night aria-pressed="${night}">${night ? u.lightsOn : u.lightsOff}</button></div></div>
    <div class="art"><div class="stage"></div><p class="tap">${u.tap}</p></div>
  </section>
  ${K ? K.body({ facts, gifts, album: ex.album(), thanks: ex.thankYou() }) : born ? ex.birth() + ex.guess() + letter + ex.album() + ex.thankYou() : facts + rsvp + gifts + game + ex.guess() + letter + ex.album() + ex.thankYou()}
  </main>
  <footer><span>${u.made}</span>${E.demo ? `<span class="prev">${K ? "" : `<button data-born>${born ? ex.X().back : ex.X().see}</button>`}<a href="?event=${E.slug}&host">${u.host}</a></span>` : ""}</footer>`;
  $(".stage").replaceWith(stage);
  drawGifts(); if (!born && !K) drawQuiz(); details(); ex.draw(); K?.draw();
}

async function drawGifts() {
  if (!$("#grid")) return;
  gifts = await db.list("gifts");
  const u = UI[lang], s = STORES[country];
  $("#grid").innerHTML = E.gifts.map((g) => {
    const rows = gifts.filter((r) => r.id === g.id), mine = rows.some((r) => r.mine), taken = !g.group && rows.length && !mine;
    return `<li class="${taken ? "taken" : mine ? "mine" : ""}" ><div class="pic"><img src="assets/gifts/${g.photo}" alt="" width="800" height="960"><div class="act">${mine ? `<b class="chip">${u.yours}</b><button class="chip" data-undo="${g.id}" aria-label="${u.undo}">${u.cancel}</button>` : taken ? `<b class="chip">${u.taken}</b>` : `<button class="btn sm" data-give="${g.id}">${g.group ? u.join : u.give}</button>`}</div></div><div><h3>${g[lang]}</h3><p class="small">${u.size[g.size]}${g.group && rows.length ? ` · ${u.people(rows.length)}` : ""}</p>
    ${g.q ? `<a href="${esc(giftLink(g, country, E.amazonTags))}" target="_blank" rel="noopener${s.amazon && E.amazonTags[country] ? " sponsored" : ""}">${u.see(s.name)}</a>` : ""}</div></li>`;
  }).join("");
  const done = new Set(gifts.map((r) => r.id)).size; $("#tally").innerHTML = u.prog(done, E.gifts.length); $("#bar").style.setProperty("--b", done / E.gifts.length);
  $("#storeNote").textContent = u.storeNote(s.name) + (s.amazon && E.amazonTags[country] ? " " + u.aff : "");
}

function drawQuiz() {
  const u = UI[lang], x = E.text[lang], Q = E.quiz, n = Q.items.length, box = $("#quiz");
  if (quiz.i >= n) {
    const r = quiz.score === n ? 2 : quiz.score >= n / 2 ? 1 : 0;
    box.innerHTML = `<div class="final"><div class="duo"><img src="assets/toys/${Q.toys[0]}.webp" alt=""><img src="assets/toys/${Q.toys[1]}.webp" alt=""></div><p class="big">${u.score(quiz.score, n)}</p><p>${x.results[r]}</p><button class="btn" data-again>${u.again}</button></div>`; return;
  }
  const q = Q.items[quiz.i], p = quiz.picked, hit = p === q.a;
  box.innerHTML = `<div class="prog" style="--a:${(quiz.i + (p === null ? -.0001 : 0)) / n};--b:${(quiz.i + (p === null ? 0 : 1)) / n}"><i></i></div><p class="small">${quiz.i + 1} / ${n}</p>
    <div class="deck ${p === null ? "deal" : hit ? "hit" : "miss"}"><p class="big">${q[lang]}</p>${p !== null ? `<b class="stamp">${hit ? u.right : u.wrong(Q.options[q.a])}</b>` : ""}</div>
    <div class="opts">${Q.options.map((o, i) => `<button data-pick="${i}" ${p !== null ? "disabled" : ""} class="${p === null ? "" : (i === q.a ? "ok" : "no") + (i === p && !hit ? " oops" : "")}"><img src="assets/toys/${Q.toys[i]}.webp" alt="" width="440" height="440">${o}</button>`).join("")}</div>
    <div class="after">${p !== null ? `<button class="btn" data-next>${quiz.i + 1 < n ? u.next : u.finish}</button>` : ""}</div>`;
}
/* Ruleta: una cinta de fotos que frena en un regalo libre */
function spin() {
  const u = UI[lang], d = $("#dlg"), free = E.gifts.filter((g) => { const rows = gifts.filter((r) => r.id === g.id); return g.group ? !rows.some((r) => r.mine) : !rows.length; });
  if (!free.length) return toast(u.allGone);
  const any = () => free[Math.floor(Math.random() * free.length)], N = 34, at = N - 4, list = []; for (let i = 0; i < N; i++) { let g = any(); if (free.length > 1) while (g === list[i - 1]) g = any(); list.push(g); } const pick = list[at];
  d.innerHTML = `<div class="spin"><h2 id="dlgT">${u.spinT}</h2><div class="reel" aria-hidden="true"><div class="strip">${list.map((g) => `<img src="assets/gifts/${g.photo}" alt="">`).join("")}</div></div><p class="won" aria-live="polite">${u.spinning}</p><div class="row"><button class="btn line" data-spin disabled>${u.again2}</button><button class="btn" data-give="${pick.id}" disabled>${pick.group ? u.join : u.give}</button></div><button class="x" data-close aria-label="${u.cancel}">×</button></div>`;
  if (!d.open) d.showModal();
  const st = d.querySelector(".strip"), w = st.children[1].offsetLeft - st.children[0].offsetLeft, mid = d.querySelector(".reel").clientWidth / 2, half = st.children[0].offsetWidth / 2, to = -(at * w + half - mid) + (calm() ? 0 : (Math.random() - .5) * half * .25), from = -(half - mid);
  const an = st.animate([{ transform: `translateX(${from}px)` }, { transform: `translateX(${to}px)` }], { duration: calm() ? 1 : 4600, easing: "cubic-bezier(.12,.72,.08,1)", fill: "forwards" }); let last = 0;
  const tickReel = () => { if (!st.isConnected || an.playState === "finished") return; const k = Math.round((mid - half - new DOMMatrix(getComputedStyle(st).transform).m41) / w); if (k !== last) { last = k; ding(1318, .1); } requestAnimationFrame(tickReel); }; if (!calm()) tickReel();
  an.finished.then(() => { if (!st.isConnected) return; st.children[at].classList.add("win"); d.querySelector(".won").textContent = pick[lang]; d.querySelectorAll("[disabled]").forEach((b) => b.disabled = false); [784, 1046, 1318].forEach((f, i) => setTimeout(() => ding(f, .5), i * 100)); hearts(st.children[at]); }).catch(() => {});
}
/* Corazones que salen del muñeco cuando se acierta */
function hearts(el) {
  if (calm() || !el) return; const b = el.getBoundingClientRect();
  for (let i = 0; i < 12; i++) { const h = document.createElement("i"); h.className = "hrt"; h.style.cssText = `left:${b.left + b.width / 2}px;top:${b.top + b.height * .35}px`; (el.closest("dialog") || document.body).append(h); const a = -Math.PI * (.1 + .8 * Math.random()), d = 80 + Math.random() * 120, z = .5 + Math.random();
    h.animate([{ transform: "translate(-50%,-50%) scale(0)", opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d}px) scale(${z}) rotate(${Math.random() * 50 - 25}deg)`, opacity: 1, offset: .6 }, { transform: `translate(${Math.cos(a) * d * 1.15}px,${Math.sin(a) * d - 50}px) scale(${z * .8})`, opacity: 0 }], { duration: 1100 + Math.random() * 500, easing: "cubic-bezier(.15,.8,.4,1)" }).onfinish = () => h.remove(); }
}
/* Carta de ejemplo: se escribe sola (texto y firma) hasta que alguien toca la hoja */
let typed = 0;
setInterval(() => { const f = $("#letterF textarea"), g = $("#letterF [name=name]"); if (!f || calm() || f.value || g.value || f === document.activeElement || g === document.activeElement || !$("#letter.go")) return;
  const { text, sign } = E.text[lang].letterSample, n = text.length, m = n + 10 + sign.length; typed = typed > m + 130 ? 0 : typed + 1; f.placeholder = text.slice(0, typed); g.placeholder = sign.slice(0, Math.max(0, typed - n - 10)); }, 48);

async function host() {
  const u = UI[lang], [r, g, l] = await Promise.all(["rsvp", "gifts", "letters"].map((t) => db.list(t)));
  document.documentElement.lang = lang; document.title = u.host;
  const yes = r.filter((a) => a.going === "yes"), sum = yes.reduce((n, a) => n + Number(a.count || 1), 0);
  const table = (rows) => rows.length ? `<ul class="rows">${rows.map((a) => `<li>${a}</li>`).join("")}</ul>` : `<p>${u.none}</p>`;
  $("#app").innerHTML = `<main class="host"><a href="?event=${E.slug}">${u.back}</a><h1>${u.host}</h1><p class="small">${u.demo}</p>
    <dl>${[[sum, u.coming], [r.length - yes.length, u.cant], [g.length, u.res], ...(K ? [] : [[l.length, u.let]])].map(([n, t]) => `<div><dd>${n}</dd><dt>${t}</dt></div>`).join("")}</dl>
    ${K ? K.host(yes) : ""}<h2>${u.answers}</h2>${table(r.map((a) => `<b>${esc(a.name)}</b><span>${a.going === "yes" ? `${u.yes} (${esc(a.count)})` : u.no}${K ? K.hostRow(a) : a.diet ? " · " + esc(a.diet) : ""}</span>`))}
    ${await ex.thanks()}
    ${K ? "" : `<h2>${u.letter}</h2>${table(l.map((a) => `<b>${esc(a.name)}</b><span>${esc(a.msg)}</span>`))}`}</main>`;
}

/* Estrellita (dominio público). Cada toque es la nota siguiente; con la luz apagada suena sola. */
const A = [523, 523, 784, 784, 880, 880, 784, 698, 698, 659, 659, 587, 587, 523], B = [784, 784, 698, 698, 659, 659, 587], SONG = [...A, ...B, ...B, ...A];
let note = 0, ac, timer;
function ding(f, vol = 1) { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume();
  [[1, .2, 1.8], [2, .05, .9], [5.4, .025, .25]].forEach(([m, v, l]) => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime; o.frequency.value = f * m; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v * vol, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + l); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + l + .1); }); } catch {} }
function tapToy(i) { ding(A[note]); mob?.bounce(i); if (++note === A.length) { note = 0; toast(E.text[lang].song); confetti(); if (!night) setTimeout(() => setNight(true), 900); } }
function lullaby() { let i = 0; clearTimeout(timer); const step = () => { if (!night || i >= SONG.length) return; if (!document.hidden) { ding(SONG[i], .6); mob?.bounce(i % E.mobile.length, .5); } const long = i % 7 === 6; i++; timer = setTimeout(step, long ? 1150 : 575); }; timer = setTimeout(step, 900); }
function setNight(on) { night = on; document.body.classList.toggle("night", on); K?.party?.(on); mob?.night(on); const b = $("[data-night]"), u = UI[lang]; if (b) { b.textContent = on ? u.lightsOn : u.lightsOff; b.setAttribute("aria-pressed", on); } if (on) { paintStars(); toast(u.shh); if (!K) lullaby(); } else clearTimeout(timer); }
/* Estrellas proyectadas en toda la página, como la bola disco */
function paintStars() {
  const p = $("#proj"); if (p.firstChild) return; const c = document.createElement("canvas"), S = c.width = c.height = 1800, x = c.getContext("2d");
  for (let i = 0; i < 190; i++) { const a = i * 2.39996, r = Math.sqrt((i + 2) / 192) * S / 2, z = 7 + r / S * 34 * (.5 + (i * 7 % 10) / 10); x.save(); x.translate(S / 2 + Math.cos(a) * r, S / 2 + Math.sin(a) * r); x.rotate(a); x.globalAlpha = .16 + (i * 13 % 10) / 32; x.fillStyle = x.shadowColor = ["#ffdf7a", "#ffdf7a", "#ffc1d8", "#bcd2ff"][i % 4]; x.shadowBlur = z * .7; x.beginPath();
    if (i % 11 === 0) { x.arc(0, 0, z, .6, 5.7); x.arc(z * .45, 0, z * .75, 5.3, 1, true); } else for (let k = 0; k < 10; k++) { const q = k % 2 ? z * .48 : z, b = k * Math.PI / 5; x.lineTo(Math.cos(b) * q, Math.sin(b) * q); } x.closePath(); x.fill(); x.restore(); }
  p.append(c);
}
/* Latido simulado: 156 por minuto, con el "fush-fush" del doppler */
let beatT = null;
function heart(on) {
  clearInterval(beatT); beatT = null; const b = $("[data-beat]"); if (b) { b.textContent = on ? UI[lang].beatStop : UI[lang].beat; b.setAttribute("aria-pressed", on); } $(".scan")?.classList.toggle("beating", on); if (!on) return;
  try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch { return; }
  const buf = ac.createBuffer(1, ac.sampleRate * .2, ac.sampleRate), ch = buf.getChannelData(0); for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
  const puff = (at, f, v) => { const n = ac.createBufferSource(), q = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime + at; n.buffer = buf; q.type = "bandpass"; q.Q.value = 1.1; q.frequency.setValueAtTime(f * .6, t); q.frequency.linearRampToValueAtTime(f, t + .05); q.frequency.linearRampToValueAtTime(f * .5, t + .16); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .04); g.gain.exponentialRampToValueAtTime(.0001, t + .17); n.connect(q).connect(g).connect(ac.destination); n.start(t); n.stop(t + .2); };
  let n = 0; const go = () => { if (++n > 40) return heart(false); puff(0, 420, .9); puff(.17, 260, .5); }; go(); beatT = setInterval(go, 385);
}
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
function confetti() {
  if (calm()) return;
  for (let i = 0; i < 36; i++) { const p = document.createElement("i"); p.className = "conf"; p.style.cssText = `left:${Math.random() * 100}%;background:var(--${["pop", "sun", "leaf", "ink"][i % 4]})`; document.body.append(p);
    p.animate([{ transform: "translateY(-20px)" }, { transform: `translateY(105vh) rotate(${Math.random() * 900}deg)` }], { duration: 1600 + Math.random() * 1600, easing: "ease-in" }).onfinish = () => p.remove(); }
}
let tt; function toast(m) { const t = $("#toast"); t.textContent = m; t.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => t.classList.remove("on"), 4200); }

document.addEventListener("click", async (e) => {
  const b = e.target.closest("button"); if (!b) return; const d = b.dataset, u = UI[lang];
  if (d.baby) { if (d.baby === baby) return; baby = d.baby; store.set("imd_baby", baby); try { localStorage.removeItem("imd_color"); } catch {} E = build(); applyStyle(E, params.has("estilo")); typed = 0; page(); $(".nm").classList.add("swap"); $(`[data-baby=${baby}]`).focus({ preventScroll: true }); confetti(); const m = ++mounting, old = mob;
    mountMobile(stage, E.mobile, { tap: tapToy, calm: calm() }).then((n) => { old?.destroy(); if (m !== mounting) return n.destroy(); mob = n; mob.night(night); }).catch(console.warn); }
  else if ("born" in d) { born = !born; page(); scrollTo({ top: 0, behavior: "instant" }); if (born) confetti(); }
  else if ("spin" in d) spin();
  else if ("night" in d) setNight(!night);
  else if ("beat" in d) heart(!beatT);
  else if ("more" in d) { $("#env").hidden = true; $("#letterF").hidden = false; $("#letterF textarea").focus(); }
  else if (d.lang) { lang = d.lang; store.set("imd_lang", lang); page(); }
  else if (d.give) { const g = E.gifts.find((i) => i.id === d.give);
    $("#dlg").innerHTML = `<form id="giveF" data-id="${g.id}"><img src="assets/gifts/${g.photo}" alt=""><h2 id="dlgT">${g[lang]}</h2><label>${u.name}<input name="name" required maxlength="60" autocomplete="name"></label><div class="row"><button type="button" class="link" data-close>${u.cancel}</button><button class="btn">${u.reserve}</button></div></form>`;
    if (!$("#dlg").open) $("#dlg").showModal(); }
  else if ("close" in d) $("#dlg").close();
  else if (d.undo) { await db.release(d.undo); await drawGifts(); toast(u.released); }
  else if (d.pick) { quiz.picked = +d.pick; if (quiz.picked === E.quiz.items[quiz.i].a) quiz.score++; const ok = quiz.picked === E.quiz.items[quiz.i].a; drawQuiz(); if (ok) { [784, 1046].forEach((f, i) => setTimeout(() => ding(f, .5), i * 110)); hearts($(".opts .ok img")); } else ding(262, .45); $("[data-next]").focus({ preventScroll: true }); }
  else if ("next" in d) { quiz.i++; quiz.picked = null; drawQuiz(); if (quiz.i === E.quiz.items.length && quiz.score === quiz.i) confetti(); }
  else if ("again" in d) { quiz = { i: 0, score: 0, picked: null }; drawQuiz(); }
});
document.addEventListener("change", (e) => {
  if (e.target.id === "country") { country = e.target.value; store.set("imd_shop", country); drawGifts(); }
  if (e.target.name === "going") { const no = e.target.value === "no"; $("#more").hidden = no; $("#more [name=count]").disabled = no; }
});
document.addEventListener("submit", async (e) => {
  e.preventDefault(); const f = e.target, u = UI[lang], v = Object.fromEntries(new FormData(f)); if (!v.name?.trim()) return; v.name = v.name.trim(); const al = new FormData(f).getAll("allergy"); if (al.length) v.allergy = al; if (f.id === "rsvpF") K?.collect?.(f, v);
  try {
    if (f.id === "giveF") { const g = E.gifts.find((i) => i.id === f.dataset.id); const r = await db.add("gifts", { id: g.id, group: !!g.group, name: v.name, mine: true }); $("#dlg").close(); await drawGifts(); if (r.ok) { confetti(); ex.showCard(v.name, g.group ? "" : ex.label(g), u.reserved); } else toast(u.takenErr); }
    if (f.id === "letterF") { await db.add("letters", v); $("#env .sheet").textContent = v.msg; f.reset(); f.hidden = true; $("#env").hidden = false; $("[data-more]").focus({ preventScroll: true }); $("#env").scrollIntoView({ block: "center" }); toast(u.sent); }
    if (f.id === "rsvpF") { await db.add("rsvp", v); f.reset(); $("#more").hidden = false; $("#more [name=count]").disabled = false; toast(v.going === "yes" ? u.okYes : u.okNo); if (v.going === "yes") confetti(); }
  } catch { toast(u.err); }
});
if (params.has("host") && E.demo) return host();
page(); if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
try { mob = await (K ? K.mount() : mountMobile(stage, E.mobile, { tap: tapToy, calm: calm() })); mob.night(night); } catch (err) { console.warn("3D", err); stage.classList.add("flat"); }
})();
