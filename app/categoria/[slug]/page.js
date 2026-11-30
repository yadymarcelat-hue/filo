import { notFound } from "next/navigation";
import { Header, Footer } from "@/components/Shell";
import Catalog from "@/components/Catalog";
import HowToBuy from "@/components/HowToBuy";
import { getStore, visible } from "@/lib/store";
import { catSeo } from "@/lib/seo";

export const revalidate = 600;

export async function generateMetadata({ params }) {
  const store = await getStore();
  const cat = store.categories.find((c) => c.id === params.slug);
  if (!cat) return {};
  const s = catSeo(cat);
  return { title: `${s.title} en hilo nacional`, description: s.text, alternates: { canonical: `/categoria/${cat.id}` } };
}

export default async function CategoryPage({ params }) {
  const store = await getStore();
  const cat = store.categories.find((c) => c.id === params.slug);
  if (!cat) notFound();
  const s = catSeo(cat);
  const products = visible(store).filter((p) => p.category === cat.id);
  return (
    <>
      <Header current={cat.id} />
      <main className="section" style={{ paddingTop: 30 }}>
        <div className="wrap">
          <div className="section-head"><div><h1 style={{ fontSize: "clamp(32px,4vw,48px)" }}>{s.title}</h1><p>{s.text}</p></div></div>
          <Catalog store={store} current={cat.id} products={products} />
        </div>
      </main>
      <HowToBuy />
      <Footer />
    </>
  );
}

export async function generateStaticParams() {
  const s = await getStore();
  return s.categories.map((c) => ({ slug: c.id }));
}
