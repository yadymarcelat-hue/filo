export const CAT_SEO = {
  sacos: { title: "Sacos tejidos para mujer", text: "Sacos tejidos para mujer en hilo nacional: cuello V, rayas, rombos, corazones y lunares. Talla única, suaves y abrigados, con envío a toda Colombia." },
  cardigans: { title: "Cardigans tejidos para mujer", text: "Cardigans tejidos con botones, abiertos y de colores, tejidos en hilo nacional colombiano. Ideales para el frío de Bogotá." },
  chalecos: { title: "Chalecos tejidos para mujer", text: "Chalecos tejidos de rayas, lunares y corazones para combinar con camisas y blusas. Hilo nacional, talla única." },
  chaquetas: { title: "Chaquetas y trench para mujer", text: "Chaquetas tejidas, de dril y gamuza para mujer. Prendas de abrigo con estilo, con envío a toda Colombia." },
  camisas: { title: "Camisas tejidas para mujer", text: "Camisas y polos tejidos, frescos y livianos, en hilo nacional." },
  chales: { title: "Chales tejidos para mujer", text: "Chales tejidos amplios y abrigados, de rayas y corazones." },
  navidad: { title: "Sacos navideños tejidos", text: "Sacos navideños tejidos para mujer, hombre y niños: renos, Papá Noel y más para regalar en diciembre." },
};
export function catSeo(cat) {
  return CAT_SEO[cat?.id] || { title: `${cat?.name || "Prendas"} tejidas`, text: `${cat?.name || "Prendas"} tejidas en hilo nacional, hechas en Colombia.` };
}
