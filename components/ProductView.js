"use client";
import { useState, useMemo, useRef } from "react";
import { money, waLink, colorOf, groupColors } from "@/lib/site";
import Placeholder from "./Placeholder";

export default function ProductView({ p, url, catName }) {
  const groups = useMemo(() => groupColors(p.colors), [p]);
  const allOut = p.soldOut || groups.every((g) => g.soldOut);
  const firstAvail = Math.max(0, groups.findIndex((g) => !g.soldOut));
  const [sel, setSel] = useState(allOut ? -1 : firstAvail);
  const color = sel >= 0 ? groups[sel] : null;
  // Fotos: las del color elegido primero, luego las demás
  const allImages = useMemo(() => [...new Set([...groups.flatMap((g) => g.images), ...(p.extraImages || [])])], [groups, p]);
  // Fotos para navegar: las del color elegido (más las fotos extra del producto)
  const extra = (p.extraImages || []).filter((s) => !groups.some((g) => g.images.includes(s)));
  const images = color?.images.length ? [...color.images, ...extra] : allImages;
  const [img, setImg] = useState(groups[firstAvail]?.image || allImages[0]);

  function pick(i) {
    setSel(i);
    if (groups[i].image) setImg(groups[i].image);
  }
  function view(src) { setImg(src); }
  const pos = Math.max(0, images.indexOf(img));
  const go = (d) => images.length > 1 && setImg(images[(pos + d + images.length) % images.length]);
  const touch = useRef(null);
  const canBuy = !allOut && color && !color.soldOut;
  const msg = color
    ? `Hola Filo 👋 Quiero comprar el *${p.name}* en color *${color.name}* (${money(p.price)}).\n${url}`
    : `Hola Filo 👋 Me interesa el *${p.name}*. ¿Lo vuelven a tener?\n${url}`;

  return (
    <div className="pd">
      <div className="gallery">
        <div className="main"
          onTouchStart={(e) => { touch.current = e.touches[0].clientX; }}
          onTouchEnd={(e) => { if (touch.current == null) return; const dx = e.changedTouches[0].clientX - touch.current; touch.current = null; if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1); }}>
          {img
            ? <img src={img} alt={`${p.name}${color ? " color " + color.name : ""}`} width="600" height="750" />
            : <Placeholder color={colorOf(color || p.colors[0])} big />}
          {images.length > 1 && (
            <>
              <button className="nav prev" onClick={() => go(-1)} aria-label="Foto anterior"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 5l-7 7 7 7" /></svg></button>
              <button className="nav next" onClick={() => go(1)} aria-label="Foto siguiente"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 5l7 7-7 7" /></svg></button>
              <span className="count">{pos + 1} / {images.length}</span>
            </>
          )}
        </div>
        {images.length > 1 && (
          <div className="thumbs">
            {images.map((src) => (
              <button key={src} className={src === img ? "on" : ""} onClick={() => view(src)} aria-label="Ver foto"><img src={src} alt="" loading="lazy" /></button>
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
          {groups.map((c, i) => (
            <button key={i} role="radio" aria-checked={sel === i} className={"sw" + (sel === i ? " on" : "") + (c.soldOut ? " off" : "")} onClick={() => pick(i)} title={c.soldOut ? `${c.name} (agotado)` : c.name}>
              <span className="img" style={c.image ? undefined : { background: colorOf(c) }}>{c.image ? <img src={c.image} alt="" loading="lazy" /> : null}</span>
              <small>{c.name}</small>{c.soldOut && <span className="out">Agotado</span>}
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
