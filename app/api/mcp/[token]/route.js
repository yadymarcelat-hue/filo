// Servidor MCP de la tienda Filo (HTTP, sin estado). Se conecta en Claude con:
//   https://<tienda>/api/mcp/<MCP_TOKEN>
import * as cat from "@/lib/catalog";
import { checkMcpToken, logMcp, createUpload } from "@/lib/mcp";
import { savePhoto, fromBase64 } from "@/lib/photos";

export const dynamic = "force-dynamic";

const TOOLS = [
  { name: "listar_productos", description: "Lista los productos de la tienda Filo con precio, categoría, colores y si están agotados. Úsala para ver qué hay antes de cambiar algo.",
    inputSchema: { type: "object", properties: { buscar: { type: "string", description: "Parte del nombre del producto (opcional)" }, categoria: { type: "string", description: "Nombre de la categoría (opcional)" } } } },
  { name: "listar_categorias", description: "Lista las categorías de la tienda y cuántos productos tiene cada una.", inputSchema: { type: "object", properties: {} } },
  { name: "agotar_producto", description: "Agota un producto completo (todos sus colores) o lo vuelve a poner disponible.",
    inputSchema: { type: "object", required: ["producto"], properties: { producto: { type: "string", description: "Nombre del producto (puede ser parcial)" }, agotado: { type: "boolean", description: "true para agotar, false para reactivar. Por defecto true." } } } },
  { name: "agotar_color", description: "Agota uno o varios colores de un producto, o los vuelve a poner disponibles.",
    inputSchema: { type: "object", required: ["producto", "color"], properties: { producto: { type: "string" }, color: { description: "Nombre del color o lista de colores", anyOf: [{ type: "string" }, { type: "array", items: { type: "string" } }] }, agotado: { type: "boolean", description: "true para agotar, false para reactivar. Por defecto true." } } } },
  { name: "crear_producto", description: "Crea un producto nuevo en la tienda. Las fotos se agregan después desde el admin, salvo que se den enlaces públicos de imagen.",
    inputSchema: { type: "object", required: ["nombre", "precio", "categoria", "colores"], properties: {
      nombre: { type: "string" }, precio: { type: "number", description: "Precio en pesos colombianos, sin puntos. Ej. 105000" },
      categoria: { type: "string", description: "Nombre de la categoría. Si no existe se crea." },
      colores: { type: "array", description: "Colores disponibles", items: { anyOf: [{ type: "string" }, { type: "object", properties: { nombre: { type: "string" }, foto_url: { type: "string" }, agotado: { type: "boolean" } }, required: ["nombre"] }] } },
      descripcion: { type: "string" }, banner: { type: "boolean", description: "Mostrar en el banner de inicio" }, nuevo: { type: "boolean", description: "Mostrar la etiqueta Nuevo. Por defecto false." } } } },
  { name: "editar_producto", description: "Cambia nombre, precio, categoría, descripción, visibilidad, banner, etiqueta Nuevo o colores de un producto existente.",
    inputSchema: { type: "object", required: ["producto"], properties: {
      producto: { type: "string", description: "Producto a editar" }, nombre: { type: "string" }, precio: { type: "number" }, categoria: { type: "string" }, descripcion: { type: "string" },
      oculto: { type: "boolean", description: "true oculta el producto de la tienda" }, banner: { type: "boolean" }, nuevo: { type: "boolean", description: "Poner o quitar la etiqueta Nuevo" },
      agregar_colores: { type: "array", items: { type: "string" } }, quitar_colores: { type: "array", items: { type: "string" } } } } },
  { name: "crear_categoria", description: "Crea una categoría nueva.", inputSchema: { type: "object", required: ["nombre"], properties: { nombre: { type: "string" } } } },
  { name: "subir_fotos", description: "Agrega fotos a un producto (a un color o a las fotos generales). Si tienes el archivo de la foto, mándalo en base64 en 'fotos'. Si no puedes mandar el archivo (por ejemplo, la persona te pegó la foto en el chat), llama sin 'fotos': te devuelvo un enlace temporal donde la persona elige las fotos desde su celular o computador y quedan guardadas en ese producto y color. Dale ese enlace tal cual.",
    inputSchema: { type: "object", required: ["producto"], properties: {
      producto: { type: "string", description: "Producto al que van las fotos" },
      color: { type: "string", description: "Color al que van las fotos (opcional). Sin color, van a las fotos generales del producto." },
      fotos: { type: "array", description: "Opcional: archivos de foto (JPG, PNG o WEBP, máx. 8 MB c/u) en base64.", items: { type: "string", description: "Contenido del archivo en base64 (puede venir como data:image/...;base64,...)" } } } } },
];

const RUN = {
  listar_productos: cat.listProducts, listar_categorias: cat.listCategories, agotar_producto: cat.setProductSoldOut,
  agotar_color: cat.setColorSoldOut, crear_producto: cat.createProduct, editar_producto: cat.editProduct, crear_categoria: cat.createCategory, subir_fotos: uploadPhotos,
};

async function uploadPhotos({ producto, color, fotos }) {
  const t = await cat.resolvePhotoTarget({ producto, color });
  const where = `${t.productName}${t.color ? ` · ${t.color}` : " (fotos generales)"}`;
  if (Array.isArray(fotos) && fotos.length) {
    const urls = [];
    for (const [i, f] of fotos.entries()) {
      try { urls.push(await savePhoto(fromBase64(typeof f === "string" ? f : f?.base64 || f?.datos))); }
      catch (e) { throw new Error(`Foto ${i + 1}: ${e.message}${urls.length ? ` (las ${urls.length} anteriores no se guardaron en el producto)` : ""}`); }
    }
    return cat.attachPhotos({ productId: t.productId, color: t.color, urls });
  }
  const up = await createUpload(t);
  return `Enlace para subir fotos a ${where} (sirve ${up.minutes} minutos):\n${up.url}\n\nÁbrelo, elige las fotos desde el celular o el computador y quedan guardadas solas en ese producto y color.`;
}

const slim = (a) => (Array.isArray(a?.fotos) ? { ...a, fotos: `${a.fotos.length} archivo(s)` } : a);

async function handle(msg) {
  const { id, method, params } = msg || {};
  const reply = (result) => ({ jsonrpc: "2.0", id, result });
  const fail = (code, message) => ({ jsonrpc: "2.0", id, error: { code, message } });
  if (id === undefined || id === null) return null; // notificación
  switch (method) {
    case "initialize":
      return reply({ protocolVersion: params?.protocolVersion || "2025-03-26", capabilities: { tools: {} }, serverInfo: { name: "filo-tienda", version: "1.0.0" },
        instructions: "Herramientas para administrar la tienda Filo (sacos tejidos). Antes de agotar o editar, si el nombre es ambiguo usa listar_productos. Responde en español." });
    case "ping": return reply({});
    case "tools/list": return reply({ tools: TOOLS });
    case "tools/call": {
      const fn = RUN[params?.name];
      if (!fn) return fail(-32602, `Herramienta desconocida: ${params?.name}`);
      const args = params.arguments || {};
      try {
        const text = String(await fn(args));
        if (!params.name.startsWith("listar")) await logMcp({ tool: params.name, args: slim(args), ok: true, text: text.slice(0, 300) });
        return reply({ content: [{ type: "text", text }] });
      } catch (e) {
        await logMcp({ tool: params.name, args: slim(args), ok: false, text: e.message.slice(0, 300) });
        return reply({ content: [{ type: "text", text: e.message }], isError: true });
      }
    }
    default: return fail(-32601, `Método no soportado: ${method}`);
  }
}

export async function POST(req, { params }) {
  if (!(await checkMcpToken(params.token).catch(() => false))) return new Response("No encontrado", { status: 404 });
  let body;
  try { body = await req.json(); } catch { return Response.json({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "JSON inválido" } }, { status: 400 }); }
  const out = Array.isArray(body) ? (await Promise.all(body.map(handle))).filter(Boolean) : await handle(body);
  if (!out || (Array.isArray(out) && !out.length)) return new Response(null, { status: 202 });
  return Response.json(out);
}

export async function GET(_req, { params }) {
  if (!(await checkMcpToken(params.token).catch(() => false))) return new Response("No encontrado", { status: 404 });
  return new Response("Usa POST", { status: 405, headers: { Allow: "POST" } });
}
export async function DELETE() { return new Response(null, { status: 405 }); }
