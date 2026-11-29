import Link from "next/link";
import { money, colorHex } from "@/lib/site";
import { isSoldOut, mainImage } from "@/lib/store";
import Placeholder from "./Placeholder";

export default function ProductCard({ p, priority }) {
  const out = isSoldOut(p);
  return (
    <Link href={`/producto/${p.id}`} className={"card" + (out ? " out" : "")}>
      <div className="ph">
        {mainImage(p)
          ? <img src={mainImage(p)} alt={`${p.name} tejido en hilo nacional`} loading={priority ? "eager" : "lazy"} width="400" height="500" />
          : <Placeholder color={colorHex(p.colors.find((c) => !c.soldOut)?.name || p.colors[0]?.name)} />}
        {out ? <span className="badge out">Agotado</span> : p.isNew ? <span className="badge">Nuevo</span> : null}
      </div>
      <div className="meta">
        <h3>{p.name}</h3>
        <div className="price">{money(p.price)}</div>
        <div className="dots" aria-label={`${p.colors.length} colores`}>
          {p.colors.slice(0, 9).map((c, i) => (
            <span key={i} className={"dot" + (c.soldOut ? " off" : "")} style={{ background: colorHex(c.name) }} title={c.name} />
          ))}
        </div>
      </div>
    </Link>
  );
}
