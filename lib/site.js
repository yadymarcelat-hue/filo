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

// Color de la bolita cuando no hay foto
const HEX = { negro: "#222", blanco: "#fafafa", crudo: "#f1e9da", beige: "#e3d3bc", arena: "#dccbb0", camel: "#c08a55", cafe: "#6f4a33", chocolate: "#4a2e22", rojo: "#c4302b", vinotinto: "#6d1f2c", fucsia: "#d6337a", rosado: "#f2a7bb", "palo": "#d8a9a0", lila: "#c3a9d8", azul: "#3557a7", celeste: "#9fc6e8", turquesa: "#3fb3b0", verde: "#3f7a4a", menta: "#a8dcc5", oliva: "#6f7243", salvia: "#a3ae94", amarillo: "#f2cf4a", mostaza: "#d0a22c", naranja: "#e8743b", durazno: "#f3b48e", gris: "#9b9b9b", multicolor: "linear-gradient(135deg,#e8743b,#f2cf4a,#3fb3b0,#d6337a)", pastel: "linear-gradient(135deg,#f2a7bb,#a8dcc5,#f3e39b)", vaca: "#f5f5f5" };
export function colorHex(name) {
  const n = slugify(name).split("-");
  for (const w of n) if (HEX[w]) return HEX[w];
  return "#d9cbb9";
}
