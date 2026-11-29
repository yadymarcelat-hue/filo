import seed from "@/data/catalogo.json";
import fs from "fs";
import path from "path";

const URL_ = process.env.NEXT_PUBLIC_SUPABASE_URL;
const ANON = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const SERVICE = process.env.SUPABASE_SERVICE_ROLE_KEY;
export const hasDb = () => Boolean(URL_ && ANON);
const LOCAL = path.join(process.cwd(), "data", "local-store.json");

function normalize(d) {
  const data = d && d.products ? d : seed;
  return { categories: data.categories || [], products: data.products || [] };
}

export async function getStore({ fresh = false } = {}) {
  if (!hasDb()) {
    try { return normalize(JSON.parse(fs.readFileSync(LOCAL, "utf8"))); } catch { return normalize(seed); }
  }
  try {
    const r = await fetch(`${URL_}/rest/v1/filo_store?key=eq.main&select=data`, {
      headers: { apikey: ANON, Authorization: `Bearer ${ANON}` },
      ...(fresh ? { cache: "no-store" } : { next: { tags: ["store"], revalidate: 600 } }),
    });
    if (!r.ok) throw new Error(await r.text());
    const rows = await r.json();
    return normalize(rows[0]?.data);
  } catch (e) {
    console.error("filo store", e);
    return normalize(seed);
  }
}

export async function saveStore(data) {
  const clean = normalize(data);
  if (!hasDb()) { fs.writeFileSync(LOCAL, JSON.stringify(clean, null, 1)); return; }
  const r = await fetch(`${URL_}/rest/v1/filo_store?on_conflict=key`, {
    method: "POST",
    headers: { apikey: SERVICE, Authorization: `Bearer ${SERVICE}`, "Content-Type": "application/json", Prefer: "resolution=merge-duplicates" },
    body: JSON.stringify({ key: "main", data: clean, updated_at: new Date().toISOString() }),
  });
  if (!r.ok) throw new Error("No se pudo guardar: " + (await r.text()));
}

export async function uploadImage(buf, name) {
  if (!hasDb()) {
    const dir = path.join(process.cwd(), "public", "subidas");
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, name), buf);
    return "/subidas/" + name;
  }
  const r = await fetch(`${URL_}/storage/v1/object/filo/${name}`, {
    method: "POST",
    headers: { apikey: SERVICE, Authorization: `Bearer ${SERVICE}`, "Content-Type": "image/jpeg", "x-upsert": "true", "cache-control": "31536000" },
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
  return c?.image || p.extraImages?.[0] || "/marca/filo-logo.svg";
}
