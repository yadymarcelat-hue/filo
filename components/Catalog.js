import Link from "next/link";
import ProductCard from "./ProductCard";
import { isSoldOut } from "@/lib/store";

export default function Catalog({ store, current, products }) {
  // Disponibles primero, conservando el orden del admin
  const list = [...products].sort((a, b) => Number(isSoldOut(a)) - Number(isSoldOut(b)));
  const used = new Set(store.products.filter((p) => !p.hidden).map((p) => p.category));
  return (
    <>
      <nav className="cats" aria-label="Categorías">
        <Link href="/#tienda" className={"chip" + (!current ? " on" : "")}>Todo</Link>
        {store.categories.filter((c) => used.has(c.id)).map((c) => (
          <Link key={c.id} href={`/categoria/${c.id}`} className={"chip" + (current === c.id ? " on" : "")}>{c.name}</Link>
        ))}
      </nav>
      <div className="grid" style={{ marginTop: 22 }}>
        {list.map((p, i) => <ProductCard key={p.id} p={p} priority={i < 4} />)}
      </div>
      {!list.length && <p className="hint">Pronto tendremos productos en esta categoría.</p>}
    </>
  );
}
