// Operaciones sobre el catálogo que usa el MCP (las mismas reglas que el admin)
import { revalidatePath, revalidateTag } from "next/cache";
import { getStore, saveStore } from "@/lib/store";
import { slugify, money, siteUrl, groupColors } from "@/lib/site";

const norm = (s) => slugify(s).replace(/-/g, " ");
const isOut = (p) => p.soldOut || !p.colors.length || p.colors.every((c) => c.soldOut);

function find(list, query, label, nameOf = (x) => x.name) {
  const q = norm(query);
  if (!q) throw new Error(`Falta el nombre del ${label}.`);
  const exact = list.filter((x) => x.id === query || norm(nameOf(x)) === q);
  if (exact.length === 1) return exact[0];
  const partial = list.filter((x) => norm(nameOf(x)).includes(q) || q.includes(norm(nameOf(x))));
  if (partial.length === 1) return partial[0];
  if (!partial.length) throw new Error(`No encontré ningún ${label} llamado "${query}". Opciones: ${list.map(nameOf).join(", ") || "(ninguno)"}.`);
  throw new Error(`Hay varios ${label}s que coinciden con "${query}": ${partial.map(nameOf).join(", ")}. Dime cuál.`);
}

async function change(fn) {
  const store = await getStore({ fresh: true });
  const result = fn(store);
  await saveStore(store);
  revalidateTag("store");
  revalidatePath("/", "layout");
  return result;
}

const describe = (p, cats) => {
  const cat = cats.find((c) => c.id === p.category)?.name || "Sin categoría";
  const colors = groupColors(p.colors).map((c) => `${c.name}${c.soldOut ? " (agotado)" : ""}`).join(", ");
  const flags = [isOut(p) && "AGOTADO", p.hidden && "oculto", p.featured && "en banner", p.nuevo && "Nuevo"].filter(Boolean).join(", ");
  return `• ${p.name} — ${money(p.price)} — ${cat}${flags ? ` [${flags}]` : ""}\n  Colores: ${colors || "ninguno"}`;
};

export async function listProducts({ buscar, categoria } = {}) {
  const s = await getStore({ fresh: true });
  let list = s.products;
  if (categoria) { const c = find(s.categories, categoria, "categoría"); list = list.filter((p) => p.category === c.id); }
  if (buscar) list = list.filter((p) => norm(p.name).includes(norm(buscar)));
  if (!list.length) return "No hay productos con ese filtro.";
  return `${list.length} producto(s):\n` + list.map((p) => describe(p, s.categories)).join("\n");
}

export async function listCategories() {
  const s = await getStore({ fresh: true });
  if (!s.categories.length) return "Todavía no hay categorías.";
  return s.categories.map((c) => `• ${c.name} (${s.products.filter((p) => p.category === c.id).length} productos)`).join("\n");
}

export async function createCategory({ nombre }) {
  return change((s) => {
    const name = String(nombre || "").trim();
    if (!name) throw new Error("Falta el nombre de la categoría.");
    if (s.categories.some((c) => norm(c.name) === norm(name))) return `La categoría "${name}" ya existía.`;
    let id = slugify(name); while (s.categories.some((c) => c.id === id)) id += "-2";
    s.categories.push({ id, name });
    return `Categoría "${name}" creada.`;
  });
}

export async function setProductSoldOut({ producto, agotado = true }) {
  return change((s) => {
    const p = find(s.products, producto, "producto");
    p.soldOut = !!agotado;
    if (!agotado && p.colors.length && p.colors.every((c) => c.soldOut)) p.colors.forEach((c) => (c.soldOut = false));
    return agotado ? `"${p.name}" quedó AGOTADO (todos los colores).` : `"${p.name}" está disponible otra vez.`;
  });
}

export async function setColorSoldOut({ producto, color, agotado = true }) {
  return change((s) => {
    const p = find(s.products, producto, "producto");
    const names = Array.isArray(color) ? color : [color];
    const groups = groupColors(p.colors);
    const done = names.map((n) => { const g = find(groups, n, "color"); g.idx.forEach((i) => (p.colors[i].soldOut = !!agotado)); return g.name; });
    if (!agotado) p.soldOut = false;
    const left = groupColors(p.colors).filter((g) => !g.soldOut).map((g) => g.name);
    return `${p.name}: ${done.join(", ")} ${agotado ? "agotado(s)" : "disponible(s) otra vez"}. Disponibles ahora: ${left.join(", ") || "ninguno (el producto se ve agotado)"}.`;
  });
}

export async function createProduct({ nombre, precio, categoria, colores, descripcion = "", banner = false, nuevo = false, crear_categoria = true }) {
  return change((s) => {
    const name = String(nombre || "").trim();
    const price = Number(String(precio ?? "").replace(/\D/g, ""));
    if (!name) throw new Error("Falta el nombre del producto.");
    if (!price) throw new Error("Falta el precio.");
    if (!Array.isArray(colores) || !colores.length) throw new Error("Agrega al menos un color.");
    let cat;
    try { cat = find(s.categories, categoria, "categoría"); }
    catch (e) {
      if (!crear_categoria || !String(categoria || "").trim()) throw e;
      let id = slugify(categoria); while (s.categories.some((c) => c.id === id)) id += "-2";
      cat = { id, name: String(categoria).trim() }; s.categories.push(cat);
    }
    let id = slugify(name); const base = id; let n = 2;
    while (s.products.some((x) => x.id === id)) id = `${base}-${n++}`;
    const colors = colores.map((c) => (typeof c === "string" ? { name: c } : c)).map((c) => ({
      name: String(c.nombre || c.name || "").trim(), image: c.foto_url || c.image || "", soldOut: !!c.agotado, ...(c.hex ? { hex: c.hex } : {}),
    }));
    if (colors.some((c) => !c.name)) throw new Error("Cada color necesita un nombre.");
    s.products.unshift({ id, name, price, category: cat.id, description: descripcion, colors, extraImages: [], soldOut: false, hidden: false, featured: !!banner, nuevo: !!nuevo });
    return `Producto creado: ${name} — ${money(price)} — ${cat.name} — colores: ${colors.map((c) => c.name).join(", ")}.\n${siteUrl()}/producto/${id}\nPara agregar fotos usa subir_fotos (o el admin).`;
  });
}

export async function editProduct({ producto, nombre, precio, categoria, descripcion, oculto, banner, nuevo, agregar_colores, quitar_colores }) {
  return change((s) => {
    const p = find(s.products, producto, "producto");
    const done = [];
    if (nombre) { p.name = String(nombre).trim(); done.push(`nombre → ${p.name}`); }
    if (precio != null && precio !== "") { p.price = Number(String(precio).replace(/\D/g, "")); done.push(`precio → ${money(p.price)}`); }
    if (categoria) { const c = find(s.categories, categoria, "categoría"); p.category = c.id; done.push(`categoría → ${c.name}`); }
    if (descripcion != null) { p.description = descripcion; done.push("descripción actualizada"); }
    if (oculto != null) { p.hidden = !!oculto; done.push(oculto ? "oculto de la tienda" : "visible en la tienda"); }
    if (banner != null) { p.featured = !!banner; done.push(banner ? "en el banner" : "fuera del banner"); }
    if (nuevo != null) { p.nuevo = !!nuevo; done.push(nuevo ? "con etiqueta Nuevo" : "sin etiqueta Nuevo"); }
    for (const c of agregar_colores || []) { p.colors.push({ name: String(c).trim(), image: "", soldOut: false }); done.push(`color agregado: ${c}`); }
    for (const c of quitar_colores || []) { const g = find(groupColors(p.colors), c, "color"); p.colors = p.colors.filter((_, i) => !g.idx.includes(i)); done.push(`color quitado: ${g.name}`); }
    if (!done.length) return "No indicaste ningún cambio.";
    return `${p.name}: ${done.join("; ")}.`;
  });
}

// ---- Fotos ----
// Busca producto y color (opcional) para saber a dónde van las fotos
export async function resolvePhotoTarget({ producto, color }) {
  const s = await getStore({ fresh: true });
  const p = find(s.products, producto, "producto");
  const g = color ? find(groupColors(p.colors), color, "color") : null;
  return { productId: p.id, productName: p.name, color: g ? g.name : "" };
}

// Agrega fotos ya subidas a un producto: al color indicado (como fotos de ese color) o a las fotos extra
export async function attachPhotos({ productId, color, urls }) {
  return change((s) => {
    const p = s.products.find((x) => x.id === productId);
    if (!p) throw new Error("Ese producto ya no existe.");
    if (!color) { p.extraImages = [...(p.extraImages || []), ...urls]; return `${p.name}: ${urls.length} foto(s) agregada(s) a las fotos generales.`; }
    const g = groupColors(p.colors).find((x) => x.key === slugify(color));
    if (!g) throw new Error(`El color "${color}" ya no existe en ${p.name}.`);
    const added = [];
    for (const url of urls) {
      const empty = g.idx.find((i) => !p.colors[i].image);
      if (empty != null) { p.colors[empty].image = url; added.push(url); continue; }
      const last = Math.max(...g.idx);
      const base = p.colors[last];
      p.colors.splice(last + 1, 0, { name: base.name, image: url, soldOut: !!base.soldOut, ...(base.hex ? { hex: base.hex } : {}) });
      g.idx = [...g.idx, last + 1];
      added.push(url);
    }
    const total = groupColors(p.colors).find((x) => x.key === g.key).images.length;
    return `${p.name} · ${g.name}: ${added.length} foto(s) agregada(s). Ahora tiene ${total} foto(s).`;
  });
}
