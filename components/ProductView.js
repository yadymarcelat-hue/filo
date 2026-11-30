"use client";
import { useState, useMemo } from "react";
import { money, waLink, colorOf } from "@/lib/site";
import Placeholder from "./Placeholder";

export default function ProductView({ p, url, catName }) {
  const allOut = p.soldOut || p.colors.every((c) => c.soldOut);
  const firstAvail = Math.max(0, p.colors.findIndex((c) => !c.soldOut));
  const [sel, setSel] = useState(allOut ? -1 : firstAvail);
  const images = useMemo(() => {
    const arr = p.colors.map((c) => c.image).filter(Boolean);
    return [...new Set([...arr, ...(p.extraImages || [])])];
  }, [p]);
  const [img, setImg] = useState(p.colors[firstAvail]?.image || images[0]);
  const color = sel >= 0 ? p.colors[sel] : null;

  function pick(i) {
    setSel(i);
    setImg(p.colors[i].image || (images.length ? img : ""));
  }
  const canBuy = !allOut && color && !color.soldOut;
  const msg = color
    ? `Hola Filo 👋 Quiero comprar el *${p.name}* en color *${color.name}* (${money(p.price)}).\n${url}`
    : `Hola Filo 👋 Me interesa el *${p.name}*. ¿Lo vuelven a tener?\n${url}`;

  return (
    <div className="pd">
      <div className="gallery">
        <div className="main">{img
          ? <img src={img} alt={`${p.name}${color ? " color " + color.name : ""}`} width="600" height="750" />
          : <Placeholder color={colorOf(color || p.colors[0])} big />}</div>
        {images.length > 1 && (
          <div className="thumbs">
            {images.map((src) => (
              <button key={src} className={src === img ? "on" : ""} onClick={() => setImg(src)} aria-label="Ver foto"><img src={src} alt="" loading="lazy" /></button>
            ))}
          </div>
        )}
      </div>
      <div className="info">
        {catName && <div className="eyebrow">{catName}</div>}
        <h1>{p.name}</h1>
        <div className="price">{money(p.price)}</div>
        <div className="note">Talla única · Tejido en hilo nacional</div>

        <div className="label">Color{color && <b>{color.name}</b>}</div>
        <div className="swatches" role="radiogroup" aria-label="Colores">
          {p.colors.map((c, i) => (
            <button key={i} role="radio" aria-checked={sel === i} className={"sw" + (sel === i ? " on" : "") + (c.soldOut ? " off" : "")} onClick={() => pick(i)} title={c.soldOut ? `${c.name} (agotado)` : c.name}>
              <span className="img" style={c.image ? undefined : { background: colorOf(c) }}>{c.image ? <img src={c.image} alt="" loading="lazy" /> : null}</span>
              <small>{c.name}{c.soldOut ? " · agotado" : ""}</small>
            </button>
          ))}
        </div>

        <div className="buy">
          {canBuy ? (
            <a className="btn clay" href={waLink(msg)} target="_blank" rel="noopener">Comprar por WhatsApp</a>
          ) : (
            <a className="btn ghost" href={waLink(msg)} target="_blank" rel="noopener">{allOut ? "Agotado · avísame cuando vuelva" : "Este color está agotado · pregúntanos"}</a>
          )}
          <span className="hint">Te respondemos por WhatsApp para confirmar disponibilidad y envío.</span>
        </div>

        <div className="desc">
          {p.description ? <p style={{ whiteSpace: "pre-line", margin: 0 }}>{p.description}</p> : <p style={{ margin: 0 }}>Prenda tejida en hilo nacional, suave y abrigada. Talla única que se ajusta a la mayoría de cuerpos.</p>}
          <ul>
            <li>Envíos a toda Colombia por transportadora, con guía de rastreo.</li>
            <li>Envío gratis en compras desde $250.000.</li>
            <li>Pago por Nequi o Daviplata.</li>
            <li>Lávalo a mano o en ciclo delicado y sécalo a la sombra. <a href="/#cuidado" style={{ textDecoration: "underline" }}>Ver todos los cuidados</a></li>
          </ul>
        </div>
      </div>
    </div>
  );
}
