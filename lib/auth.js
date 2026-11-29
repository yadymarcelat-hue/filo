import crypto from "crypto";
import { cookies } from "next/headers";

const NAME = "filo_admin";
function token() {
  const pass = process.env.ADMIN_PASSWORD || "filo-local";
  return crypto.createHmac("sha256", pass + (process.env.SUPABASE_SERVICE_ROLE_KEY || "")).update("admin-ok").digest("hex");
}
export function checkPassword(p) {
  const pass = process.env.ADMIN_PASSWORD || (process.env.NODE_ENV !== "production" ? "filo-local" : "");
  if (!pass || typeof p !== "string") return false;
  const a = Buffer.from(p), b = Buffer.from(pass);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
export function setSession() {
  cookies().set(NAME, token(), { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 60 });
}
export function clearSession() { cookies().delete(NAME); }
export function isAdmin() { return cookies().get(NAME)?.value === token(); }
