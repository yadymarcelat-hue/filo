import Link from "next/link";
import { Header, Footer } from "@/components/Shell";
import Catalog from "@/components/Catalog";
import HowToBuy from "@/components/HowToBuy";
import Reel from "@/components/Reel";
import BrandPanel from "@/components/BrandPanel";
import { getStore, visible, isSoldOut, mainImage } from "@/lib/store";
import { site, siteUrl, waLink, money } from "@/lib/site";

export const revalidate = 600;

export default async function Home() {
  const store = await getStore();
  const products = visible(store);
  let banner = products.filter((p) => p.featured && !isSoldOut(p));
  if (banner.length < 6) banner = [...banner, ...products.filter((p) => !banner.includes(p) && !isSoldOut(p))].slice(0, 9);
  const b = { eyebrow: "Sacos tejidos · hilo nacional", title: "Tejidos que", highlight: "abrazan", text: site.sub, ...(store.settings?.banner || {}) };
  const productImages = banner.flatMap((p) => p.colors.filter((c) => !c.soldOut && c.image).slice(0, 2).map((c) => c.image)).slice(0, 12);
  const images = b.images?.length ? b.images : productImages;

  const ld = {
    "@context": "https://schema.org",
    "@type": "ClothingStore",
    name: "Filo",
    description: site.sub,
    url: siteUrl(),
    logo: siteUrl() + "/marca/filo-logo.png",
    telephone: "+" + site.whatsapp,
    sameAs: [site.instagram],
    areaServed: "CO",
    address: { "@type": "PostalAddress", addressLocality: "Bogotá", addressCountry: "CO" },
  };

  return (
    <>
      <Header />
      <main>
        <section className="hero">
          <div className="wrap hero-grid">
            <div>
              {b.eyebrow && <div className="eyebrow">{b.eyebrow}</div>}
              <h1>{b.title} {b.highlight && <span>{b.highlight}</span>}</h1>
              {b.text && <p style={{ whiteSpace: "pre-line" }}>{b.text}</p>}
              <div className="ctas">
                <Link href="#tienda" className="btn">Ver la tienda</Link>
                <a href={waLink("Hola Filo 👋 quiero ver el catálogo")} className="btn ghost" target="_blank" rel="noopener">Escríbenos</a>
              </div>
              <div className="perks"><span>Talla única</span><span>Envíos a toda Colombia</span><span>Envío gratis desde {money(site.freeShippingFrom)}</span></div>
            </div>
            {images.length >= 3 ? <Reel images={images} /> : images.length ? <div className={"hero-photos n" + images.length}>{images.map((src) => <img key={src} src={src} alt="Sacos tejidos Filo" />)}</div> : <BrandPanel />}
          </div>
        </section>

        <section className="section" id="tienda">
          <div className="wrap">
            <div className="section-head">
              <div>
                <h2>La colección</h2>
                <p>Sacos tejidos para mujer, cardigans, chalecos y chaquetas. Elige tu color y compra por WhatsApp.</p>
              </div>
            </div>
            {products.length ? <Catalog store={store} products={products} /> : <p className="hint">Estamos preparando la colección. Mientras tanto, escríbenos por WhatsApp para ver lo disponible.</p>}
          </div>
        </section>

        <HowToBuy />

        <section className="section">
          <div className="wrap seo">
            <h2 style={{ fontSize: 26, marginBottom: 12 }}>Sacos tejidos hechos en Colombia</h2>
            <p>En Filo tejemos sacos, cardigans, chalecos, chales y chaquetas para mujer con hilo nacional. Cada prenda es talla única, cómoda y pensada para el clima de Bogotá y de toda Colombia. Encuentra sacos tejidos de rayas, rombos, corazones y lunares, cardigans con botones, chalecos tejidos y sacos navideños para regalar.</p>
          </div>
        </section>
      </main>
      <Footer />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </>
  );
}
