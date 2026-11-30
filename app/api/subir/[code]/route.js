// Recibe las fotos del enlace temporal que entrega la herramienta subir_fotos del MCP
import { getUpload, logMcp } from "@/lib/mcp";
import { attachPhotos } from "@/lib/catalog";
import { savePhoto } from "@/lib/photos";

export const dynamic = "force-dynamic";

export async function POST(req, { params }) {
  const up = await getUpload(params.code).catch(() => null);
  if (!up) return Response.json({ error: "Este enlace ya venció. Pídele a Claude uno nuevo." }, { status: 404 });
  let files;
  try { files = (await req.formData()).getAll("file").filter((f) => f && typeof f !== "string"); }
  catch { return Response.json({ error: "No llegó ninguna foto." }, { status: 400 }); }
  if (!files.length) return Response.json({ error: "No llegó ninguna foto." }, { status: 400 });
  try {
    const urls = [];
    for (const f of files) urls.push(await savePhoto(Buffer.from(await f.arrayBuffer())));
    const text = await attachPhotos({ productId: up.productId, color: up.color, urls });
    await logMcp({ tool: "subir_fotos (enlace)", args: { producto: up.productId, color: up.color, fotos: `${urls.length} archivo(s)` }, ok: true, text });
    return Response.json({ ok: true, text, urls });
  } catch (e) {
    return Response.json({ error: e.message }, { status: 400 });
  }
}
