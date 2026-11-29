import crypto from "crypto";
import { isAdmin } from "@/lib/auth";
import { uploadImage } from "@/lib/store";
export async function POST(req) {
  if (!isAdmin()) return Response.json({ error: "auth" }, { status: 401 });
  const form = await req.formData();
  const file = form.get("file");
  if (!file || typeof file === "string") return Response.json({ error: "Falta la foto" }, { status: 400 });
  const buf = Buffer.from(await file.arrayBuffer());
  if (buf.length > 8 * 1024 * 1024) return Response.json({ error: "La foto pesa demasiado" }, { status: 400 });
  const name = `${Date.now()}-${crypto.randomBytes(4).toString("hex")}.jpg`;
  try { return Response.json({ url: await uploadImage(buf, name) }); }
  catch (e) { return Response.json({ error: e.message }, { status: 500 }); }
}
