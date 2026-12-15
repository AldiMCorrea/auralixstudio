/* Tienda según el país: Mercado Libre en Latinoamérica, Amazon en el resto.
   Cada regalo lleva palabras de búsqueda (q) por idioma y, si hay un producto
   exacto, un link directo por país: links: { US: "https://www.amazon.com/dp/..." } */
const ml = (search, lang = "es") => ({ name: lang === "pt" ? "Mercado Livre" : "Mercado Libre", lang,
  url: (q) => search + encodeURIComponent(q.toLowerCase().replace(/\s+/g, "-")) });
const amz = (host, lang = "en") => ({ name: "Amazon", lang, amazon: true,
  url: (q, tag) => `https://www.${host}/s?k=${encodeURIComponent(q)}${tag ? "&tag=" + encodeURIComponent(tag) : ""}` });

const STORES = {
  US: { flag: "🇺🇸", label: "United States", ...amz("amazon.com") },
  CA: { flag: "🇨🇦", label: "Canada", ...amz("amazon.ca") },
  GB: { flag: "🇬🇧", label: "United Kingdom", ...amz("amazon.co.uk") },
  AU: { flag: "🇦🇺", label: "Australia", ...amz("amazon.com.au") },
  ES: { flag: "🇪🇸", label: "España", ...amz("amazon.es", "es") },
  AR: { flag: "🇦🇷", label: "Argentina", ...ml("https://listado.mercadolibre.com.ar/") },
  MX: { flag: "🇲🇽", label: "México", ...ml("https://listado.mercadolibre.com.mx/") },
  BR: { flag: "🇧🇷", label: "Brasil", ...ml("https://lista.mercadolivre.com.br/", "pt") },
  CL: { flag: "🇨🇱", label: "Chile", ...ml("https://listado.mercadolibre.cl/") },
  CO: { flag: "🇨🇴", label: "Colombia", ...ml("https://listado.mercadolibre.com.co/") },
  PE: { flag: "🇵🇪", label: "Perú", ...ml("https://listado.mercadolibre.com.pe/") },
  UY: { flag: "🇺🇾", label: "Uruguay", ...ml("https://listado.mercadolibre.com.uy/") },
};

/* País del invitado por zona horaria: no consulta IP ni servicios externos. */
function guessCountry(fallback) {
  let z = ""; try { z = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch {}
  const rules = [
    [/Argentina|Buenos_Aires|Cordoba|Mendoza|Catamarca|Jujuy/, "AR"],
    [/Mexico_City|Cancun|Merida|Monterrey|Tijuana|Hermosillo|Chihuahua|Mazatlan|Matamoros|Ojinaga|Ciudad_Juarez|Bahia_Banderas/, "MX"],
    [/Sao_Paulo|Fortaleza|Recife|Bahia$|Manaus|Belem|Cuiaba|Campo_Grande|Maceio|Porto_Velho|Araguaina|Boa_Vista|Rio_Branco|Santarem|Noronha/, "BR"],
    [/Santiago|Punta_Arenas|Coyhaique/, "CL"], [/Bogota/, "CO"], [/Lima/, "PE"], [/Montevideo/, "UY"],
    [/Madrid|Canary|Ceuta/, "ES"], [/London/, "GB"], [/^Australia\//, "AU"],
    [/Toronto|Vancouver|Edmonton|Winnipeg|Halifax|Regina|St_Johns|Moncton/, "CA"],
    [/New_York|Chicago|Denver|Los_Angeles|Phoenix|Detroit|Boise|Anchorage|Honolulu|Indiana|Kentucky/, "US"],
  ];
  return (rules.find(([re]) => re.test(z)) || [0, fallback])[1];
}

function giftLink(gift, country, tags = {}) {
  const s = STORES[country];
  if (gift.links && gift.links[country]) return gift.links[country];
  return s.url(gift.q[s.lang] || gift.q.en, s.amazon ? tags[country] : "");
}
