import { revalidatePath, revalidateTag } from "next/cache";
import { isAdmin } from "@/lib/auth";
import { getStore, saveStore, hasDb } from "@/lib/store";
export const dynamic = "force-dynamic";
export async function GET() {
  if (!isAdmin()) return Response.json({ error: "auth" }, { status: 401 });
  try {
    return Response.json({ ...(await getStore({ fresh: true })), db: hasDb() });
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}
export async function PUT(req) {
  if (!isAdmin()) return Response.json({ error: "auth" }, { status: 401 });
  const data = await req.json();
  if (!Array.isArray(data?.products) || !Array.isArray(data?.categories)) return Response.json({ error: "Datos inválidos" }, { status: 400 });
  try {
    await saveStore({ categories: data.categories, products: data.products, settings: data.settings || {} });
    revalidateTag("store");
    revalidatePath("/", "layout");
    return Response.json({ ok: true });
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}
