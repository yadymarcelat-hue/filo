// Revisa y sube fotos que llegan como archivo (formulario o base64 desde Claude)
import crypto from "crypto";
import { uploadImage } from "@/lib/store";

const MAX = 8 * 1024 * 1024;
const TYPES = [
  { type: "image/jpeg", ext: "jpg", test: (b) => b[0] === 0xff && b[1] === 0xd8 },
  { type: "image/png", ext: "png", test: (b) => b.slice(0, 4).toString("hex") === "89504e47" },
  { type: "image/webp", ext: "webp", test: (b) => b.slice(0, 4).toString() === "RIFF" && b.slice(8, 12).toString() === "WEBP" },
];

export async function savePhoto(buf) {
  if (!buf?.length) throw new Error("La foto está vacía.");
  if (buf.length > MAX) throw new Error("La foto pesa más de 8 MB.");
  const t = TYPES.find((x) => x.test(buf));
  if (!t) throw new Error("Ese archivo no es una foto JPG, PNG o WEBP.");
  return uploadImage(buf, `${Date.now()}-${crypto.randomBytes(4).toString("hex")}.${t.ext}`, t.type);
}

export function fromBase64(s) {
  const clean = String(s || "").replace(/^data:[^;]+;base64,/, "").replace(/\s/g, "");
  return Buffer.from(clean, "base64");
}
