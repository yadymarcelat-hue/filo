import { notFound } from "next/navigation";
import Link from "next/link";
import { Header, Footer } from "@/components/Shell";
import ProductView from "@/components/ProductView";
import ProductCard from "@/components/ProductCard";
import { getStore, visible, isSoldOut, mainImage } from "@/lib/store";
import { siteUrl, money } from "@/lib/site";

export const revalidate = 600;

async function load(slug) {
  const store = await getStore();
  const p = store.products.find((x) => x.id === slug && !x.hidden);
  return { store, p, cat: p && store.categories.find((c) => c.id === p.category) };
}

export async function generateMetadata({ params }) {
  const { p, cat } = await load(params.slug);
  if (!p) return {};
  const colors = p.colors.filter((c) => !c.soldOut).map((c) => c.name.toLowerCase());
  const desc = `${p.name} tejido en hilo nacional por ${money(p.price)}. ${colors.length ? "Disponible en " + colors.slice(0, 6).join(", ") + "." : "Agotado por ahora."} Talla única. Compra por WhatsApp con envío a toda Colombia.`;
  return {
    title: `${p.name}${cat ? " · " + cat.name : ""}`,
    description: desc,
    alternates: { canonical: `/producto/${p.id}` },
    openGraph: { title: p.name, description: desc, images: [mainImage(p)] },
  };
}

export default async function ProductPage({ params }) {
  const { store, p, cat } = await load(params.slug);
  if (!p) notFound();
  const related = visible(store).filter((x) => x.id !== p.id && x.category === p.category && !isSoldOut(x)).slice(0, 4);
  const url = `${siteUrl()}/producto/${p.id}`;
  const ld = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    image: p.colors.map((c) => c.image).filter(Boolean).map((i) => (i.startsWith("http") ? i : siteUrl() + i)),
    description: p.description || `${p.name} tejido en hilo nacional, talla única.`,
    brand: { "@type": "Brand", name: "Filo" },
    category: cat?.name,
    color: p.colors.map((c) => c.name).join(", "),
    offers: {
      "@type": "Offer", url, priceCurrency: "COP", price: p.price,
      availability: isSoldOut(p) ? "https://schema.org/OutOfStock" : "https://schema.org/InStock",
    },
  };
  return (
    <>
      <Header current={p.category} />
      <main className="wrap">
        <div className="crumbs"><Link href="/">Inicio</Link> / {cat ? <Link href={`/categoria/${cat.id}`}>{cat.name}</Link> : "Tienda"} / {p.name}</div>
        <ProductView p={p} url={url} catName={cat?.name} />
        {related.length > 0 && (
          <section className="section" style={{ paddingTop: 0 }}>
            <div className="section-head"><h2>También te puede gustar</h2></div>
            <div className="grid">{related.map((x) => <ProductCard key={x.id} p={x} />)}</div>
          </section>
        )}
      </main>
      <Footer />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </>
  );
}

export async function generateStaticParams() {
  const s = await getStore();
  return visible(s).map((p) => ({ slug: p.id }));
}
