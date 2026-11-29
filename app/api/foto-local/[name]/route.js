// Solo para probar en el computador: en Vercel las fotos van a Supabase.
import fs from "fs";
import path from "path";
import { hasDb } from "@/lib/store";
export async function GET(_req, { params }) {
  if (hasDb() || !/^[\w.-]+\.jpg$/.test(params.name)) return new Response("No", { status: 404 });
  try {
    const buf = fs.readFileSync(path.join(process.cwd(), ".local-uploads", params.name));
    return new Response(buf, { headers: { "Content-Type": "image/jpeg" } });
  } catch { return new Response("No", { status: 404 }); }
}
