import ProductCard from "./ProductCard";
import { isSoldOut } from "@/lib/store";

export default function Catalog({ store, current, products }) {
  // Disponibles primero, conservando el orden del admin
  const list = [...products].sort((a, b) => Number(isSoldOut(a)) - Number(isSoldOut(b)));
  return (
    <>
      <div className="grid">
        {list.map((p, i) => <ProductCard key={p.id} p={p} priority={i < 4} />)}
      </div>
      {!list.length && <p className="hint">Pronto tendremos productos en esta categoría.</p>}
    </>
  );
}
