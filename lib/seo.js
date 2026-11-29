export function catSeo(cat) {
  const n = cat?.name || "Prendas";
  return {
    title: `${n} tejidos para mujer`,
    text: `${n} tejidos en hilo nacional, hechos en Colombia. Talla única, envíos a toda Colombia y compra fácil por WhatsApp.`,
  };
}
