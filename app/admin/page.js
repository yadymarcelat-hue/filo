"use client";
import { useEffect, useRef, useState, useCallback } from "react";
import { money, slugify, colorHex, colorOf, groupColors } from "@/lib/site";
import "./admin.css";

const isOut = (p) => p.soldOut || !p.colors.length || p.colors.every((c) => c.soldOut);

async function resize(file, max = 1400) {
  const img = await new Promise((ok, bad) => {
    const i = new Image(); i.onload = () => ok(i); i.onerror = bad; i.src = URL.createObjectURL(file);
  });
  const k = Math.min(1, max / Math.max(img.width, img.height));
  const c = document.createElement("canvas");
  c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
  c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
  return new Promise((ok) => c.toBlob(ok, "image/jpeg", 0.85));
}
// Notificaciones: notify("texto", "ok" | "error" | "info")
const listeners = new Set();
let toastId = 0;
function notify(text, type = "info") { const t = { id: ++toastId, text, type }; listeners.forEach((fn) => fn(t)); return t.id; }
function dismiss(id) { listeners.forEach((fn) => fn({ id, remove: true })); }
function Toasts() {
  const [list, setList] = useState([]);
  useEffect(() => {
    const fn = (t) => {
      if (t.remove) return setList((l) => l.filter((x) => x.id !== t.id));
      setList((l) => [...l.filter((x) => !(x.type === "ok" && t.type === "ok")), t].slice(-4));
      if (t.type === "ok") setTimeout(() => dismiss(t.id), 2200);
      if (t.type === "info") setTimeout(() => dismiss(t.id), 4000);
    };
    listeners.add(fn); return () => listeners.delete(fn);
  }, []);
  return (
    <div className="toasts" aria-live="assertive">
      {list.map((t) => (
        <div key={t.id} className={"toast " + t.type} role={t.type === "error" ? "alert" : "status"}>
          <span className="ticon">{t.type === "error" ? "!" : t.type === "ok" ? "✓" : "i"}</span>
          <span className="ttext">{t.text}</span>
          <button onClick={() => dismiss(t.id)} aria-label="Cerrar">×</button>
        </div>
      ))}
    </div>
  );
}

async function upload(file) {
  let blob;
  try { blob = await resize(file); }
  catch { if (file.size < 4 * 1024 * 1024) blob = file; else throw new Error("No pude leer esa foto. Prueba con otra (JPG o PNG)."); }
  const fd = new FormData(); fd.append("file", blob, "foto.jpg");
  const ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), 90000);
  try {
    const r = await fetch("/api/admin/upload", { method: "POST", body: fd, signal: ctrl.signal });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.error || "No se pudo subir la foto");
    return j.url;
  } catch (e) {
    throw new Error(e.name === "AbortError" ? "La foto tardó demasiado en subir. Revisa tu conexión e intenta de nuevo." : e.message);
  } finally { clearTimeout(t); }
}

export default function Admin() {
  const [auth, setAuth] = useState(null); // null = cargando
  const [store, setStore] = useState(null);
  const [db, setDb] = useState(true);
  const [tab, setTab] = useState("productos");

  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  const [editing, setEditing] = useState(null); // id | "new"
  const [loadErr, setLoadErr] = useState("");
  const [editingCat, setEditingCat] = useState(null); // id | "new"
  const timer = useRef(null);
  const latest = useRef(null);

  const load = useCallback(async () => {
    const r = await fetch("/api/admin/store", { cache: "no-store" });
    if (r.status === 401) return setAuth(false);
    const j = await r.json();
    if (!r.ok) { setLoadErr(j.error || "No se pudo cargar el catálogo"); setAuth(true); return; }
    setLoadErr("");
    setDb(j.db); setStore({ categories: j.categories, products: j.products, settings: j.settings || {} }); setAuth(true);
  }, []);
  useEffect(() => { load(); }, [load]);
  // Si Claude (MCP) cambió algo, se ve al volver a la pestaña o al cambiar de sección
  const pending = useRef(false);
  useEffect(() => {
    const refresh = () => { if (document.visibilityState === "visible" && !pending.current) load(); };
    document.addEventListener("visibilitychange", refresh); window.addEventListener("focus", refresh);
    return () => { document.removeEventListener("visibilitychange", refresh); window.removeEventListener("focus", refresh); };
  }, [load]);
  useEffect(() => { if (auth && !pending.current) load(); }, [tab]); // eslint-disable-line

  const persist = useCallback((next) => {
    latest.current = next;
    pending.current = true;

    clearTimeout(timer.current);
    timer.current = setTimeout(async () => {
      try {
        const r = await fetch("/api/admin/store", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(latest.current) });
        const j = await r.json();
        if (r.status === 401) { setAuth(false); return; }
        if (!r.ok) throw new Error(j.error);
        pending.current = false;
        notify("Guardado", "ok");
      } catch (e) { pending.current = false; notify("No se guardó: " + e.message, "error"); }
    }, 450);
  }, []);

  const update = (fn) => setStore((s) => { const n = fn(structuredClone(s)); persist(n); return n; });
  const updProduct = (id, fn) => update((s) => { const p = s.products.find((x) => x.id === id); if (p) fn(p, s); return s; });

  function move(id, dir) {
    update((s) => {
      const vis = filtered(s).map((p) => p.id);
      const i = vis.indexOf(id);
      const j = dir === "top" ? 0 : i + dir;
      if (i < 0 || j < 0 || j >= vis.length || i === j) return s;
      const from = s.products.findIndex((p) => p.id === id);
      const [item] = s.products.splice(from, 1);
      const targetId = vis[j];
      let to = s.products.findIndex((p) => p.id === targetId);
      if (dir === 1) to += 1;
      s.products.splice(to, 0, item);
      return s;
    });
  }

  const filtered = (s) => s.products.filter((p) =>
    (!cat || p.category === cat) && (!q || slugify(p.name).includes(slugify(q))));

  if (auth === null) return <div className="adm-center">Cargando…</div>;
  if (!auth) return <Login onOk={load} />;
  // Si no se pudo leer, no mostramos el admin vacío (guardar borraría lo que hay)
  if (loadErr) return <div className="adm-center"><div className="adm-login"><h1>No se pudo cargar</h1><div className="adm-err" style={{ wordBreak: "break-word" }}>{loadErr}</div><button className="btn" onClick={load}>Reintentar</button></div></div>;

  const list = filtered(store);
  const catName = (id) => store.categories.find((c) => c.id === id)?.name || "Sin categoría";

  return (
    <div className="adm">
      <Toasts />
      <header className="adm-top">
        <div className="adm-brand"><img src="/marca/filo-horizontal.png" alt="Filo" /> <span>Admin</span></div>
        <div className="adm-status" />
        <div className="adm-actions">
          <a className="btn ghost sm" href="/" target="_blank">Ver tienda</a>
          <button className="btn ghost sm" onClick={async () => { await fetch("/api/admin/logout", { method: "POST" }); setAuth(false); }}>Salir</button>
        </div>
      </header>
      {!db && <div className="adm-warn">Modo de prueba: los cambios se guardan solo en este computador. En Vercel se guardan en Supabase.</div>}

      <div className="adm-tabs">
        <button className={tab === "productos" ? "on" : ""} onClick={() => setTab("productos")}>Productos <em>{store.products.length}</em></button>
        <button className={tab === "categorias" ? "on" : ""} onClick={() => setTab("categorias")}>Categorías <em>{store.categories.length}</em></button>
        <button className={tab === "inicio" ? "on" : ""} onClick={() => setTab("inicio")}>Banner de inicio</button>
        <button className={tab === "mcp" ? "on" : ""} onClick={() => setTab("mcp")}>Claude (MCP)</button>
        <span style={{ flex: 1 }} />
        {tab === "productos" && <button className="btn clay sm" onClick={() => setEditing("new")}>＋ Nuevo producto</button>}
        {tab === "categorias" && <button className="btn clay sm" onClick={() => setEditingCat("new")}>＋ Nueva categoría</button>}
      </div>

      {tab === "productos" && (
        <main className="adm-main">
          <div className="adm-filters">
            <input type="search" placeholder="Buscar producto…" value={q} onChange={(e) => setQ(e.target.value)} />
            <select value={cat} onChange={(e) => setCat(e.target.value)}>
              <option value="">Todas las categorías</option>
              {store.categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <p className="adm-help">Toca un color para agotarlo o volver a activarlo. Usa las flechas para cambiar el orden en la tienda.</p>
          <ul className="adm-list">
            {list.map((p, idx) => {
              const out = isOut(p);
              return (
                <li key={p.id} className={"adm-row" + (out ? " out" : "") + (p.hidden ? " hid" : "")}>
                  <div className="adm-order">
                    <button title="Llevar al inicio" disabled={idx === 0} onClick={() => move(p.id, "top")}>⤒</button>
                    <button title="Subir" disabled={idx === 0} onClick={() => move(p.id, -1)}>↑</button>
                    <button title="Bajar" disabled={idx === list.length - 1} onClick={() => move(p.id, 1)}>↓</button>
                  </div>
                  <img className="adm-thumb" src={p.colors[0]?.image || p.extraImages?.[0] || "/marca/filo-horizontal.png"} alt="" />
                  <div className="adm-body">
                    <div className="adm-name">
                      <b>{p.name}</b>
                      {p.hidden && <span className="tag">Oculto</span>}
                      {p.nuevo && <span className="tag new">Nuevo</span>}
                      {p.featured && <span className="tag clay">En banner</span>}
                      {out && <span className="tag dark">Agotado</span>}
                    </div>
                    <div className="adm-sub">{money(p.price)} · {catName(p.category)}</div>
                    <div className="adm-colors">
                      {groupColors(p.colors).map((g) => (
                        <button key={g.key} className={"cchip" + (g.soldOut ? " off" : "")} onClick={() => updProduct(p.id, (x) => { g.idx.forEach((i) => { x.colors[i].soldOut = !g.soldOut; }); })} title={g.soldOut ? "Agotado: toca para activar" : "Disponible: toca para agotar"}>
                          <span className="cdot" style={{ background: colorOf(g) }} />{g.name}{g.images.length > 1 && <em className="cnum">{g.images.length} fotos</em>}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="adm-btns">
                    {p.soldOut
                      ? <button className="btn sm" onClick={() => updProduct(p.id, (x) => { x.soldOut = false; })}>Reactivar</button>
                      : <button className="btn ghost sm" onClick={() => updProduct(p.id, (x) => { x.soldOut = true; })}>Agotar todo</button>}
                    <button className="btn ghost sm" onClick={() => setEditing(p.id)}>Editar</button>
                  </div>
                </li>
              );
            })}
          </ul>
          {!list.length && <p className="adm-help">{store.products.length ? "No hay productos con ese filtro." : "Aún no hay productos. Toca “＋ Nuevo producto” para crear el primero."}</p>}
        </main>
      )}

      {tab === "categorias" && <Categories store={store} update={update} editing={editingCat} setEditing={setEditingCat} />}
      {tab === "inicio" && <Banner store={store} update={update} />}
      {tab === "mcp" && <McpPanel />}

      {editing && (
        <Editor
          key={editing}
          store={store}
          product={editing === "new" ? null : store.products.find((p) => p.id === editing)}
          onClose={() => setEditing(null)}
          onSave={(prod, isNew) => {
            update((s) => {
              if (isNew) s.products.unshift(prod);
              else s.products = s.products.map((p) => (p.id === prod.id ? prod : p));
              return s;
            });
            setEditing(null);
          }}
          onDelete={(id) => { update((s) => { s.products = s.products.filter((p) => p.id !== id); return s; }); setEditing(null); }}
        />
      )}
    </div>
  );
}

function Login({ onOk }) {
  const [pw, setPw] = useState(""); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  return (
    <div className="adm-center">
      <Toasts />
      <form className="adm-login" onSubmit={async (e) => {
        e.preventDefault(); setBusy(true); setErr("");
        const r = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password: pw }) });
        setBusy(false);
        if (r.ok) onOk(); else { setErr("Contraseña incorrecta"); notify("Contraseña incorrecta", "error"); }
      }}>
        <img src="/marca/filo-horizontal.png" alt="Filo" />
        <h1>Administrar tienda</h1>
        <input type="password" placeholder="Contraseña" value={pw} onChange={(e) => setPw(e.target.value)} autoFocus />
        {err && <div className="adm-err">{err}</div>}
        <button className="btn" disabled={busy || !pw}>{busy ? "Entrando…" : "Entrar"}</button>
      </form>
    </div>
  );
}

const BANNER_DEFAULT = { eyebrow: "Sacos tejidos · hilo nacional", title: "Tejidos que", highlight: "abrazan", text: "Sacos, cardigans y chalecos tejidos en hilo nacional, hechos en Colombia." };

function Banner({ store, update }) {
  const b = { ...BANNER_DEFAULT, images: [], ...(store.settings?.banner || {}) };
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const setB = (patch) => update((s) => { s.settings = s.settings || {}; s.settings.banner = { ...b, ...(s.settings.banner || {}), ...patch }; return s; });
  async function add(files) {
    setBusy(true); setErr("");
    try { const urls = []; for (const f of files) urls.push(await upload(f)); setB({ images: [...b.images, ...urls] }); }
    catch (e) { setErr(e.message); notify(e.message, "error"); }
    setBusy(false);
  }
  const move = (i, d) => { const a = [...b.images]; const j = i + d; if (j < 0 || j >= a.length) return; [a[i], a[j]] = [a[j], a[i]]; setB({ images: a }); };
  const Field = ({ k, label, area }) => (
    <label>{label}{area
      ? <textarea rows={3} defaultValue={b[k]} onBlur={(e) => e.target.value !== b[k] && setB({ [k]: e.target.value })} />
      : <input defaultValue={b[k]} onBlur={(e) => e.target.value !== b[k] && setB({ [k]: e.target.value })} />}
    </label>
  );
  return (
    <main className="adm-main">
      <p className="adm-help">Esto es lo primero que ven al entrar a la tienda. Los cambios se guardan al salir de cada campo.</p>
      <div className="adm-form adm-fieldset">
        <Field k="eyebrow" label="Texto pequeño de arriba" />
        <div className="two">
          <Field k="title" label="Título" />
          <Field k="highlight" label="Palabra resaltada (en coral)" />
        </div>
        <Field k="text" label="Texto debajo del título" area />
      </div>
      <div className="adm-fieldset" style={{ marginTop: 14 }}>
        <div className="adm-legend">Fotos del banner <small>(si no subes ninguna, se usan las de los productos marcados “en banner”)</small></div>
        <div className="adm-extras">
          {b.images.map((src, i) => (
            <div key={src} className="bimg">
              <img src={src} alt="" />
              <button type="button" onClick={() => setB({ images: b.images.filter((_, k) => k !== i) })} aria-label="Quitar foto">×</button>
              <span className="bord"><button type="button" onClick={() => move(i, -1)} disabled={i === 0}>←</button><button type="button" onClick={() => move(i, 1)} disabled={i === b.images.length - 1}>→</button></span>
            </div>
          ))}
          <label className="addph">＋<input type="file" accept="image/*" multiple hidden onChange={(e) => add([...e.target.files])} /></label>
        </div>
        {busy && <div className="adm-help"><span className="spin sm" /> Subiendo fotos… espera un momento</div>}
        {err && <div className="adm-err">{err}</div>}
      </div>
    </main>
  );
}

const TOOL_LABEL = { agotar_producto: "Agotar / reactivar producto", agotar_color: "Agotar / reactivar color", crear_producto: "Crear producto", editar_producto: "Editar producto", crear_categoria: "Crear categoría" };

function McpPanel() {
  const [c, setC] = useState(null);
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const load = useCallback(async () => {
    const r = await fetch("/api/admin/mcp", { cache: "no-store" }); const j = await r.json();
    if (!r.ok) return notify(j.error || "No se pudo cargar el MCP", "error");
    setC(j);
  }, []);
  useEffect(() => { load(); }, [load]);
  async function act(action, okMsg) {
    setBusy(true);
    const r = await fetch("/api/admin/mcp", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action }) });
    const j = await r.json(); setBusy(false);
    if (!r.ok) return notify(j.error || "No se pudo cambiar", "error");
    setC(j); notify(okMsg, "ok");
  }
  async function copy() {
    try { await navigator.clipboard.writeText(c.url); notify("Dirección copiada", "ok"); }
    catch { setShow(true); notify("No pude copiar automáticamente: selecciónala y cópiala a mano.", "info"); }
  }
  if (!c) return <main className="adm-main"><p className="adm-help"><span className="spin sm" /> Cargando…</p></main>;
  const masked = c.url ? c.url.replace(/(\/api\/mcp\/filo-)[0-9a-f]+/, "$1••••••••••••") : "";
  const fmt = (d) => new Date(d).toLocaleString("es-CO", { dateStyle: "medium", timeStyle: "short" });
  return (
    <main className="adm-main">
      <p className="adm-help">Con el MCP le pides a Claude cosas como “agota el color vino del Saco Siena” o “crea el Saco Luna de $110.000” y la tienda se actualiza sola.</p>

      <div className="adm-row mcp">
        <div className="adm-body">
          <div className="adm-name"><b>Conexión con Claude</b>{c.enabled ? <span className="tag new">Activa</span> : <span className="tag">Apagada</span>}</div>
          <div className="adm-sub">{c.enabled ? "Claude puede ver y cambiar productos, colores, precios y categorías." : "Nadie puede usar el MCP mientras esté apagado."}</div>
        </div>
        <div className="adm-btns">
          {c.enabled
            ? <button className="btn ghost sm" disabled={busy} onClick={() => confirm("¿Apagar la conexión? Claude dejará de poder cambiar la tienda hasta que la prendas otra vez.") && act("off", "Conexión apagada")}>Apagar</button>
            : <button className="btn sm" disabled={busy} onClick={() => act("on", "Conexión activada")}>Activar</button>}
        </div>
      </div>

      {c.enabled && c.url && (
        <div className="adm-fieldset" style={{ marginTop: 10 }}>
          <div className="adm-legend">Dirección del conector <small>(es como una contraseña: no la compartas)</small></div>
          <div className="mcp-url"><code>{show ? c.url : masked}</code></div>
          <div className="adm-add">
            <button className="btn sm" onClick={copy}>Copiar dirección</button>
            <button className="btn ghost sm" onClick={() => setShow((v) => !v)}>{show ? "Ocultar" : "Mostrar"}</button>
            <button className="btn ghost sm" disabled={busy} onClick={() => confirm("¿Crear una dirección nueva? La actual deja de funcionar y tendrás que actualizar el conector en Claude.") && act("rotate", "Dirección nueva creada. Actualiza el conector en Claude.")}>Cambiar dirección</button>
          </div>
          {c.createdAt && <p className="adm-help">Creada el {fmt(c.createdAt)}. Cámbiala si crees que alguien más la tiene.</p>}
        </div>
      )}

      <div className="adm-fieldset" style={{ marginTop: 10 }}>
        <div className="adm-legend">Cómo conectarlo (una sola vez)</div>
        <ol className="mcp-steps">
          <li>Toca <b>Activar</b> y luego <b>Copiar dirección</b>.</li>
          <li>En claude.ai (computador): <b>Settings → Connectors → Add custom connector</b>.</li>
          <li>Nombre: <b>Filo tienda</b>. URL: pega la dirección. Toca <b>Add</b>.</li>
          <li>En un chat nuevo, activa <b>Filo tienda</b> en el botón de herramientas y escríbele normal. También funciona en la app del celular.</li>
        </ol>
        <div className="adm-legend" style={{ marginTop: 12 }}>Ejemplos</div>
        <ul className="mcp-ex">
          <li>“¿Qué productos tengo agotados?”</li>
          <li>“Agota el Saco Siena” · “Volvió a llegar el Saco Siena”</li>
          <li>“Agota el color vino del Saco Siena”</li>
          <li>“Crea el Saco Luna, $110.000, en Sacos, colores beige y negro, con etiqueta Nuevo”</li>
          <li>“Cámbiale el precio al Saco Siena a 99.000 y quítale la etiqueta Nuevo”</li>
        </ul>
        <p className="adm-help">Las fotos se siguen subiendo desde aquí, en Productos → Editar.</p>
      </div>

      <div className="adm-fieldset" style={{ marginTop: 10 }}>
        <div className="adm-legend">Lo que Claude ha hecho <small>(últimos cambios)</small> <button className="linkbtn" onClick={load}>Actualizar</button></div>
        {!c.log.length && <p className="adm-help">Todavía no hay cambios hechos desde Claude.</p>}
        <ul className="mcp-log">
          {c.log.map((l, i) => (
            <li key={i} className={l.ok ? "" : "bad"}>
              <span className="when">{fmt(l.at)}</span>
              <b>{TOOL_LABEL[l.tool] || l.tool}</b>
              <span>{l.text}</span>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}

function Categories({ store, update, editing, setEditing }) {
  const count = (id) => store.products.filter((p) => p.category === id).length;
  const move = (i, to) => update((s) => { const [x] = s.categories.splice(i, 1); s.categories.splice(to, 0, x); return s; });
  const last = store.categories.length - 1;
  return (
    <main className="adm-main">
      <p className="adm-help">Las categorías aparecen como botones en la tienda, en este orden. Las que no tienen productos no se muestran.</p>
      <ul className="adm-list">
        {store.categories.map((c, i) => (
          <li key={c.id} className="adm-row cat">
            <div className="adm-order">
              <button title="Llevar al inicio" disabled={i === 0} onClick={() => move(i, 0)}>⤒</button>
              <button title="Subir" disabled={i === 0} onClick={() => move(i, i - 1)}>↑</button>
              <button title="Bajar" disabled={i === last} onClick={() => move(i, i + 1)}>↓</button>
            </div>
            <div className="adm-body">
              <div className="adm-name"><b>{c.name}</b></div>
              <div className="adm-sub">{count(c.id)} {count(c.id) === 1 ? "producto" : "productos"}</div>
            </div>
            <div className="adm-btns">
              <button className="btn ghost sm" onClick={() => setEditing(c.id)}>Editar</button>
              <button className="btn ghost sm" onClick={() => {
                if (count(c.id)) return notify(`Primero mueve los ${count(c.id)} productos de "${c.name}" a otra categoría.`, "error");
                if (confirm(`¿Borrar la categoría "${c.name}"?`)) update((s) => { s.categories.splice(i, 1); return s; });
              }}>Borrar</button>
            </div>
          </li>
        ))}
      </ul>
      {!store.categories.length && <p className="adm-help">Aún no hay categorías. Toca “＋ Nueva categoría” para crear la primera.</p>}
      {editing && (
        <CategoryEditor
          key={editing}
          store={store}
          cat={editing === "new" ? null : store.categories.find((c) => c.id === editing)}
          onClose={() => setEditing(null)}
          onSave={(name) => {
            if (editing === "new") {
              let id = slugify(name); while (store.categories.some((c) => c.id === id)) id += "-2";
              update((s) => { s.categories.push({ id, name }); return s; });
            } else update((s) => { s.categories.find((c) => c.id === editing).name = name; return s; });
            setEditing(null);
          }}
        />
      )}
    </main>
  );
}

function CategoryEditor({ store, cat, onClose, onSave }) {
  const [name, setName] = useState(cat?.name || "");
  function save(e) {
    e?.preventDefault();
    const v = name.trim();
    if (!v) return notify("Escribe el nombre de la categoría.", "error");
    if (store.categories.some((c) => c.id !== cat?.id && slugify(c.name) === slugify(v))) return notify(`Ya existe una categoría llamada "${v}".`, "error");
    onSave(v);
  }
  return (
    <div className="adm-modal" role="dialog" aria-modal="true" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form className="adm-sheet small" onSubmit={save}>
        <div className="adm-sheet-head">
          <h2>{cat ? "Editar categoría" : "Nueva categoría"}</h2>
          <button type="button" className="x" onClick={onClose} aria-label="Cerrar">×</button>
        </div>
        <div className="adm-form">
          <label>Nombre<input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ej. Camisetas" autoFocus /></label>
        </div>
        <div className="adm-sheet-foot">
          <span style={{ flex: 1 }} />
          <button type="button" className="btn ghost" onClick={onClose}>Cancelar</button>
          <button className="btn clay">{cat ? "Guardar" : "Crear categoría"}</button>
        </div>
      </form>
    </div>
  );
}

function Editor({ store, product, onClose, onSave, onDelete }) {
  const isNew = !product;
  const [p, setP] = useState(() => product ? structuredClone(product) : {
    id: "", name: "", price: "", category: store.categories[0]?.id || "", description: "",
    colors: [], extraImages: [], soldOut: false, hidden: false, featured: false,
  });
  const [up, setUp] = useState(null); // { done, total, mode, index }
  const busy = !!up;
  const [err, setErr] = useState("");
  const footRef = useRef(null);
  const showErr = (m) => { setErr(m); notify(m, "error"); };
  const set = (k, v) => setP((x) => ({ ...x, [k]: v }));
  const setColor = (i, k, v) => setP((x) => { const c = [...x.colors]; c[i] = { ...c[i], [k]: v }; return { ...x, colors: c }; });

  async function addPhotos(files, mode, index) {
    if (!files.length) return;
    setErr("");
    let done = 0;
    setUp({ done, total: files.length, mode, index });
    try {
      for (const f of files) {
        const url = await upload(f);
        done += 1; setUp({ done, total: files.length, mode, index });
        if (mode === "color") setColor(index, "image", url);
        else if (mode === "newcolor") setP((x) => ({ ...x, colors: [...x.colors, { name: "", image: url, soldOut: false }] }));
        else setP((x) => ({ ...x, extraImages: [...(x.extraImages || []), url] }));
      }
    } catch (e) { showErr(e.message); }
    setUp(null);
  }
  const pick = (e, mode, index) => { const fs = [...e.target.files]; e.target.value = ""; addPhotos(mode === "color" ? fs.slice(0, 1) : fs, mode, index); };

  function save() {
    if (!p.name.trim()) return showErr("Escribe el nombre del producto.");
    if (!Number(p.price)) return showErr("Escribe el precio.");
    if (!p.category) return showErr("Elige una categoría. Si no tienes ninguna, créala primero en la pestaña Categorías.");
    if (!p.colors.length) return showErr("Agrega al menos un color.");
    if (p.colors.some((c) => !c.name.trim())) return showErr("Cada color necesita un nombre.");
    let out = { ...p, name: p.name.trim(), price: Number(String(p.price).replace(/\D/g, "")), colors: p.colors.map((c) => ({ ...c, name: c.name.trim() })) };
    if (isNew) {
      let id = slugify(out.name); const base = id; let n = 2;
      while (store.products.some((x) => x.id === id)) id = `${base}-${n++}`;
      out.id = id;
    }
    onSave(out, isNew);
  }

  return (
    <div className="adm-modal" role="dialog" aria-modal="true" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="adm-sheet">
        <div className="adm-sheet-head">
          <h2>{isNew ? "Nuevo producto" : "Editar producto"}</h2>
          <button className="x" onClick={onClose} aria-label="Cerrar">×</button>
        </div>
        <div className="adm-form">
          <label>Nombre<input value={p.name} onChange={(e) => set("name", e.target.value)} placeholder="Ej. Saco cuello V rayas" /></label>
          <div className="two">
            <label>Precio<input inputMode="numeric" value={p.price ? Number(String(p.price).replace(/\D/g, "")).toLocaleString("es-CO") : ""} onChange={(e) => set("price", e.target.value.replace(/\D/g, ""))} placeholder="105.000" /></label>
            <label>Categoría
              <select value={p.category} onChange={(e) => set("category", e.target.value)}>
                {!store.categories.length && <option value="">Primero crea una categoría</option>}
                {store.categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </label>
          </div>
          <label>Descripción <small>(opcional)</small><textarea rows={3} value={p.description} onChange={(e) => set("description", e.target.value)} placeholder="Ej. Saco tejido de hombros caídos, ideal para clima frío." /></label>

          <div className="adm-fieldset">
            <div className="adm-legend">Colores y fotos <small>(¿varias fotos del mismo color? agrégalo otra vez con el mismo nombre)</small></div>
            <ul className="adm-ecolors">
              {p.colors.map((c, i) => (
                <li key={i}>
                  <label className="ephoto" title="Cambiar foto">
                    {up?.mode === "color" && up.index === i ? <span className="spin" aria-label="Subiendo" /> : c.image ? <img src={c.image} alt="" /> : <span>＋ Foto</span>}
                    <input type="file" accept="image/*" hidden disabled={busy} onChange={(e) => pick(e, "color", i)} />
                  </label>
                  <div className="cname">
                    <label className="cpick" title="Elegir el color exacto" style={{ background: colorOf(c) }}>
                      <input type="color" value={/^#[0-9a-f]{6}$/i.test(colorOf(c)) ? colorOf(c) : "#d9cbb9"} onChange={(e) => setColor(i, "hex", e.target.value)} />
                    </label>
                    <input value={c.name} onChange={(e) => setColor(i, "name", e.target.value)} placeholder="Nombre del color" />
                  </div>
                  <label className="check"><input type="checkbox" checked={!!c.soldOut} onChange={(e) => setColor(i, "soldOut", e.target.checked)} /> Agotado</label>
                  <div className="eord">
                    <button type="button" disabled={i === 0} onClick={() => setP((x) => { const a = [...x.colors]; [a[i - 1], a[i]] = [a[i], a[i - 1]]; return { ...x, colors: a }; })}>↑</button>
                    <button type="button" onClick={() => confirm(`¿Quitar el color "${c.name || "sin nombre"}"?`) && setP((x) => ({ ...x, colors: x.colors.filter((_, k) => k !== i) }))}>Quitar</button>
                  </div>
                </li>
              ))}
              {up?.mode === "newcolor" && Array.from({ length: up.total - up.done }).map((_, k) => (
                <li key={"up" + k} className="uploading"><span className="ephoto"><span className="spin" /></span><span className="adm-help">Subiendo foto…</span></li>
              ))}
            </ul>
            <div className="adm-add">
              <label className={"btn ghost sm" + (busy ? " dis" : "")}>＋ Color con foto<input type="file" accept="image/*" multiple hidden disabled={busy} onChange={(e) => pick(e, "newcolor")} /></label>
              <button type="button" className="btn ghost sm" onClick={() => setP((x) => ({ ...x, colors: [...x.colors, { name: "", image: "", soldOut: false }] }))}>＋ Color sin foto</button>
            </div>
          </div>

          <div className="adm-fieldset">
            <div className="adm-legend">Fotos adicionales <small>(se ven en la galería)</small></div>
            <div className="adm-extras">
              {(p.extraImages || []).map((src, i) => (
                <div key={src}><img src={src} alt="" /><button type="button" onClick={() => set("extraImages", p.extraImages.filter((_, k) => k !== i))} aria-label="Quitar foto">×</button></div>
              ))}
              {up?.mode === "extra" && Array.from({ length: up.total - up.done }).map((_, k) => <div key={"up" + k} className="addph"><span className="spin" /></div>)}
              <label className="addph">＋<input type="file" accept="image/*" multiple hidden disabled={busy} onChange={(e) => pick(e, "extra")} /></label>
            </div>
          </div>

          <div className="adm-toggles">
            <label className="check"><input type="checkbox" checked={!!p.nuevo} onChange={(e) => set("nuevo", e.target.checked)} /> Marcar como “Nuevo” (etiqueta en la tienda)</label>
            <label className="check"><input type="checkbox" checked={!!p.featured} onChange={(e) => set("featured", e.target.checked)} /> Mostrar en el banner de inicio</label>
            <label className="check"><input type="checkbox" checked={!!p.soldOut} onChange={(e) => set("soldOut", e.target.checked)} /> Producto agotado (todos los colores)</label>
            <label className="check"><input type="checkbox" checked={!!p.hidden} onChange={(e) => set("hidden", e.target.checked)} /> Ocultar de la tienda</label>
          </div>
        </div>
        <div className="adm-sheet-foot" ref={footRef}>
          {busy && (
            <div className="foot-msg" role="status" aria-live="polite">
              <span className="spin sm" /> Subiendo foto {Math.min(up.done + 1, up.total)} de {up.total}… espera un momento
            </div>
          )}
          {!isNew && <button className="btn ghost sm danger" onClick={() => confirm(`¿Borrar "${p.name}" para siempre? Si solo quieres sacarlo un tiempo, usa "Ocultar".`) && onDelete(p.id)}>Borrar</button>}
          <span style={{ flex: 1 }} />
          <button className="btn ghost" onClick={onClose}>Cancelar</button>
          <button className="btn clay" onClick={save} disabled={busy}>{busy ? "Subiendo fotos…" : isNew ? "Crear producto" : "Guardar"}</button>
        </div>
      </div>
    </div>
  );
}
