import Link from "next/link";
import { site, waLink } from "@/lib/site";
import { getStore } from "@/lib/store";

// Encabezado con las categorías siempre arriba (las que tienen productos visibles)
export async function Header({ current } = {}) {
  const store = await getStore().catch(() => null);
  const used = new Set((store?.products || []).filter((p) => !p.hidden).map((p) => p.category));
  const cats = (store?.categories || []).filter((c) => used.has(c.id));
  return (
    <header className="top">
      <div className="wrap">
        <Link href="/" className="logo" aria-label="Filo, inicio"><img src="/marca/filo-horizontal.png" alt="Filo" width="94" height="35" /></Link>
        <nav aria-label="Principal">
          <Link href="/#tienda">Tienda</Link>
          <Link href="/#como-comprar">Cómo comprar</Link>
        </nav>
      </div>
      {!!cats.length && (
        <nav className="wrap cats top-cats" aria-label="Categorías">
          <Link href="/#tienda" className={"chip" + (current === "all" ? " on" : "")}>Todo</Link>
          {cats.map((c) => (
            <Link key={c.id} href={`/categoria/${c.id}`} className={"chip" + (current === c.id ? " on" : "")}>{c.name}</Link>
          ))}
        </nav>
      )}
    </header>
  );
}

export function Footer() {
  return (
    <>
      <footer className="foot">
        <div className="wrap">
          <div>
            <img src="/marca/filo-horizontal.png" alt="Filo" width="86" height="32" />
            <div>{site.slogan}. Tejidos en hilo nacional, hechos en Colombia.</div>
          </div>
          <div>
            <div>WhatsApp: <a href={waLink("Hola Filo 👋")} target="_blank" rel="noopener">{site.whatsappLabel}</a></div>
            <div>Instagram: <a href={site.instagram} target="_blank" rel="noopener">{site.instagramUser}</a></div>
            <div>Envíos a toda Colombia</div>
            <div style={{ marginTop: 10 }}><a href="/admin" rel="nofollow">Administrar tienda</a></div>
          </div>
        </div>
      </footer>
      <a className="wa-float" href={waLink("Hola Filo 👋")} target="_blank" rel="noopener" aria-label="Escríbenos por WhatsApp">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z"/></svg>
      </a>
    </>
  );
}
