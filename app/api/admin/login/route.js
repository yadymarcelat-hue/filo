import { checkPassword, setSession } from "@/lib/auth";
export async function POST(req) {
  const { password } = await req.json().catch(() => ({}));
  if (!checkPassword(password)) return Response.json({ error: "Contraseña incorrecta" }, { status: 401 });
  setSession();
  return Response.json({ ok: true });
}
