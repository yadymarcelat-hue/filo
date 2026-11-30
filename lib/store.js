import fs from "fs";
import path from "path";

const URL_ = process.env.NEXT_PUBLIC_SUPABASE_URL;
const ANON = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const SERVICE = process.env.SUPABASE_SERVICE_ROLE_KEY;
export const hasDb = () => Boolean(URL_ && ANON);
const auth = (k) => (String(k).startsWith("eyJ") ? { apikey: k, Authorization: `Bearer ${k}` } : { apikey: k });
const LOCAL = path.join(process.cwd(), ".local-store.json"); // solo para pruebas en el computador

const EMPTY = { categories: [], products: [], settings: {} };

function normalize(d) {
  const data = d && d.products ? d : EMPTY;
  return { categories: data.categories || [], products: data.products || [], settings: data.settings || {} };
}

export async function getStore({ fresh = false } = {}) {
  if (!hasDb()) {
    try { return normalize(JSON.parse(fs.readFileSync(LOCAL, "utf8"))); } catch { return normalize(EMPTY); }
  }
  try {
    const r = await fetch(`${URL_}/rest/v1/filo_store?key=eq.main&select=data`, {
      // Se lee desde el servidor con la llave de servicio (nunca llega al navegador)
      headers: auth(SERVICE || ANON),
      ...(fresh ? { cache: "no-store" } : { next: { tags: ["store"], revalidate: 600 } }),
    });
    if (!r.ok) throw new Error(await r.text());
    const rows = await r.json();
    return normalize(rows[0]?.data);
  } catch (e) {
    console.error("filo store", e);
    if (fresh) throw new Error("No se pudo leer el catálogo de Supabase: " + e.message);
    return normalize(EMPTY);
  }
}

export async function saveStore(data) {
  const clean = normalize(data);
  if (!hasDb()) { fs.writeFileSync(LOCAL, JSON.stringify(clean, null, 1)); return; }
  const r = await fetch(`${URL_}/rest/v1/filo_store?on_conflict=key`, {
    method: "POST",
    headers: { ...auth(SERVICE), "Content-Type": "application/json", Prefer: "resolution=merge-duplicates" },
    body: JSON.stringify({ key: "main", data: clean, updated_at: new Date().toISOString() }),
  });
  if (!r.ok) throw new Error("No se pudo guardar: " + (await r.text()));
}

export async function uploadImage(buf, name, type = "image/jpeg") {
  if (!hasDb()) {
    const dir = path.join(process.cwd(), ".local-uploads");
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, name), buf);
    return "/api/foto-local/" + name;
  }
  const r = await fetch(`${URL_}/storage/v1/object/filo/${name}`, {
    method: "POST",
    headers: { ...auth(SERVICE), "Content-Type": type, "x-upsert": "true", "cache-control": "31536000" },
    body: buf,
  });
  if (!r.ok) throw new Error("No se pudo subir la foto: " + (await r.text()));
  return `${URL_}/storage/v1/object/public/filo/${name}`;
}

// Ayudas para las páginas públicas
export function visible(store) {
  return store.products.filter((p) => !p.hidden);
}
export function isSoldOut(p) {
  return p.soldOut || !p.colors?.length || p.colors.every((c) => c.soldOut);
}
export function mainImage(p) {
  const c = p.colors?.find((c) => !c.soldOut && c.image) || p.colors?.find((c) => c.image);
  return c?.image || p.extraImages?.[0] || "";
}

// Filas privadas adicionales de filo_store (solo servidor). Ej: "mcp"
export async function getRow(key) {
  if (!hasDb()) {
    try { return JSON.parse(fs.readFileSync(path.join(process.cwd(), `.local-${key}.json`), "utf8")); } catch { return null; }
  }
  const r = await fetch(`${URL_}/rest/v1/filo_store?key=eq.${encodeURIComponent(key)}&select=data`, { headers: auth(SERVICE), cache: "no-store" });
  if (!r.ok) throw new Error("No se pudo leer " + key + ": " + (await r.text()));
  return (await r.json())[0]?.data || null;
}
export async function saveRow(key, data) {
  if (!hasDb()) { fs.writeFileSync(path.join(process.cwd(), `.local-${key}.json`), JSON.stringify(data, null, 1)); return; }
  const r = await fetch(`${URL_}/rest/v1/filo_store?on_conflict=key`, {
    method: "POST",
    headers: { ...auth(SERVICE), "Content-Type": "application/json", Prefer: "resolution=merge-duplicates" },
    body: JSON.stringify({ key, data, updated_at: new Date().toISOString() }),
  });
  if (!r.ok) throw new Error("No se pudo guardar " + key + ": " + (await r.text()));
}
