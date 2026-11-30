import { isAdmin } from "@/lib/auth";
import { getMcp, enableMcp, rotateMcp, mcpUrl } from "@/lib/mcp";
export const dynamic = "force-dynamic";

const view = (c) => ({ enabled: c.enabled, url: mcpUrl(c.token), createdAt: c.createdAt, log: c.log });

export async function GET() {
  if (!isAdmin()) return Response.json({ error: "auth" }, { status: 401 });
  try { return Response.json(view(await getMcp())); } catch (e) { return Response.json({ error: e.message }, { status: 500 }); }
}
export async function POST(req) {
  if (!isAdmin()) return Response.json({ error: "auth" }, { status: 401 });
  const { action } = await req.json().catch(() => ({}));
  try {
    if (action === "on") return Response.json(view(await enableMcp(true)));
    if (action === "off") return Response.json(view(await enableMcp(false)));
    if (action === "rotate") return Response.json(view(await rotateMcp()));
    return Response.json({ error: "Acción no válida" }, { status: 400 });
  } catch (e) { return Response.json({ error: e.message }, { status: 500 }); }
}
