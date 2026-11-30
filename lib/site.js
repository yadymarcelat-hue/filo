export const site = {
  name: "Filo",
  slogan: "Tejidos que abrazan",
  sub: "Sacos, cardigans y chalecos tejidos en hilo nacional, hechos en Colombia.",
  whatsapp: "573115076813",
  whatsappLabel: "311 507 6813",
  instagram: "https://www.instagram.com/filoseason/",
  instagramUser: "@filoseason",
  freeShippingFrom: 250000,
  keywords: [
    "sacos tejidos", "sacos tejidos para mujer", "sacos tejidos Colombia", "sacos tejidos Bogotá",
    "cardigan tejido mujer", "chaleco tejido", "suéter tejido", "chaqueta tejida", "chal tejido",
    "ropa tejida colombiana", "tejidos en hilo nacional", "saco navideño tejido", "tienda de sacos tejidos",
  ],
};

export function siteUrl() {
  const u = process.env.SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");
  return u.replace(/\/$/, "");
}

export const money = (n) => "$" + Number(n || 0).toLocaleString("es-CO").replace(/,/g, ".");

export function waLink(text) {
  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`;
}

export function slugify(s) {
  return String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "producto";
}

// Color de la bolita: el que se elige en el admin; si no hay, se adivina por el nombre
const PHRASES = {
  "azul cielo": "#9cc3e6", "azul claro": "#9cc3e6", "azul bebe": "#b9d6ef", "azul marino": "#1f2b4d", "azul oscuro": "#1f2b4d", "azul noche": "#1c2440", "azul rey": "#2747a8",
  "verde oliva": "#6f7243", "verde militar": "#5b6141", "verde menta": "#a8dcc5", "verde salvia": "#a3ae94", "verde botella": "#1f4a32", "verde esmeralda": "#2f8a5f",
  "palo de rosa": "#d8a9a0", "rosa palido": "#f3cfd3", "rosado claro": "#f6c9d2", "rosa viejo": "#c48c8c", "gris claro": "#cfcfcf", "gris oscuro": "#555", "gris jaspe": "#a7a7a7",
  "cafe claro": "#a47b5a", "cafe oscuro": "#4a2e22", "rojo vino": "#6d1f2c", "amarillo pastel": "#f5e3a1", "lila pastel": "#d9c8ea",
};
const WORDS = { negro: "#222", blanco: "#fafafa", crudo: "#f1e9da", hueso: "#efe6d6", marfil: "#f4ecd8", perla: "#ece6dc", beige: "#e3d3bc", arena: "#dccbb0", nude: "#e0bfa5", kaki: "#b9a77f", caqui: "#b9a77f", camel: "#c08a55", miel: "#c98d3e", cafe: "#6f4a33", marron: "#6f4a33", chocolate: "#4a2e22", tabaco: "#7a4b2a", terracota: "#c0623f", ladrillo: "#a8473a", oxido: "#a4532f", rojo: "#c4302b", vino: "#6d1f2c", vinotinto: "#6d1f2c", burdeos: "#6d1f2c", cereza: "#9b1b30", fucsia: "#d6337a", magenta: "#c2307f", rosado: "#f2a7bb", rosa: "#f2a7bb", coral: "#e8756a", salmon: "#f19b84", durazno: "#f3b48e", palo: "#d8a9a0", lila: "#c3a9d8", lavanda: "#b9a7d9", morado: "#6e3f8f", purpura: "#6e3f8f", uva: "#5a2d5f", azul: "#3557a7", celeste: "#9fc6e8", turquesa: "#3fb3b0", aguamarina: "#6fd1c2", petroleo: "#1f5562", verde: "#3f7a4a", menta: "#a8dcc5", oliva: "#6f7243", salvia: "#a3ae94", militar: "#5b6141", amarillo: "#f2cf4a", mostaza: "#d0a22c", naranja: "#e8743b", gris: "#9b9b9b", plata: "#c8c8c8", plateado: "#c8c8c8", dorado: "#c9a84a", champana: "#e8d7b0", multicolor: "linear-gradient(135deg,#e8743b,#f2cf4a,#3fb3b0,#d6337a)", pastel: "linear-gradient(135deg,#f2a7bb,#a8dcc5,#f3e39b)" };
export function colorHex(name) {
  const n = slugify(name).replace(/-/g, " ");
  for (const [k, v] of Object.entries(PHRASES)) if (n.includes(k)) return v;
  for (const w of n.split(" ")) if (WORDS[w]) return WORDS[w];
  return "#d9cbb9";
}
export const colorOf = (c) => (c?.hex ? c.hex : colorHex(c?.name));

// Colores con el mismo nombre = un solo color con varias fotos
export function groupColors(colors = []) {
  const map = new Map();
  colors.forEach((c, i) => {
    const key = slugify(c.name);
    if (!map.has(key)) map.set(key, { key, name: c.name, hex: c.hex, images: [], idx: [], entries: [] });
    const g = map.get(key);
    if (c.image) g.images.push(c.image);
    if (!g.hex && c.hex) g.hex = c.hex;
    g.idx.push(i); g.entries.push(c);
  });
  return [...map.values()].map((g) => ({ ...g, image: g.images[0] || "", soldOut: g.entries.every((c) => c.soldOut) }));
}
