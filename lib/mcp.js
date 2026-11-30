// Configuración del MCP: se guarda en Supabase (fila "mcp") y se maneja desde el admin
import crypto from "crypto";
import { getRow, saveRow } from "@/lib/store";
import { siteUrl } from "@/lib/site";

const newToken = () => "filo-" + crypto.randomBytes(16).toString("hex");

export async function getMcp() {
  const c = (await getRow("mcp")) || {};
  return { enabled: c.enabled ?? false, token: c.token || "", createdAt: c.createdAt || null, log: c.log || [] };
}
export async function setMcp(patch) {
  const c = { ...(await getMcp()), ...patch };
  await saveRow("mcp", c);
  return c;
}
export async function rotateMcp() {
  return setMcp({ token: newToken(), createdAt: new Date().toISOString() });
}
export async function enableMcp(on) {
  const c = await getMcp();
  return setMcp({ enabled: !!on, ...(on && !c.token ? { token: newToken(), createdAt: new Date().toISOString() } : {}) });
}
export const mcpUrl = (token) => (token ? `${siteUrl()}/api/mcp/${token}` : "");

const same = (a, b) => { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && x.length >= 16 && crypto.timingSafeEqual(x, y); };
// Devuelve true si la clave sirve y el MCP está prendido (todo se maneja desde el admin)
export async function checkMcpToken(t) {
  const c = await getMcp();
  return c.enabled && !!c.token && same(t, c.token);
}
export async function logMcp(entry) {
  try {
    const c = await getMcp();
    await saveRow("mcp", { ...c, log: [{ at: new Date().toISOString(), ...entry }, ...c.log].slice(0, 40) });
  } catch (e) { console.error("mcp log", e); }
}
