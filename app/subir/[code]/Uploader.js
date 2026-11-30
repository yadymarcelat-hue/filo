"use client";
import { useState } from "react";
import "../../admin/admin.css";

// Achica la foto en el navegador antes de subirla (igual que el admin)
async function resize(file, max = 1400) {
  const img = await new Promise((ok, bad) => { const i = new Image(); i.onload = () => ok(i); i.onerror = bad; i.src = URL.createObjectURL(file); });
  const k = Math.min(1, max / Math.max(img.width, img.height));
  const c = document.createElement("canvas");
  c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
  c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
  return new Promise((ok) => c.toBlob(ok, "image/jpeg", 0.85));
}

export default function Uploader({ code }) {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [done, setDone] = useState([]);

  async function send(list) {
    const files = [...list]; if (!files.length) return;
    setBusy(true); setErr(""); setMsg(`Subiendo ${files.length} foto(s)…`);
    try {
      // Una por una para no pasar el límite de tamaño de Vercel
      for (const [i, f] of files.entries()) {
        setMsg(`Subiendo foto ${i + 1} de ${files.length}…`);
        let blob; try { blob = await resize(f); } catch { blob = f; }
        const fd = new FormData(); fd.append("file", blob, "foto.jpg");
        const r = await fetch(`/api/subir/${code}`, { method: "POST", body: fd });
        const j = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(j.error || "No se pudo subir la foto.");
        setDone((d) => [...d, ...j.urls]); setMsg(j.text);
      }
    } catch (e) { setErr(e.message); setMsg(""); }
    finally { setBusy(false); }
  }

  return (
    <>
      <label className="btn" style={{ textAlign: "center", cursor: busy ? "wait" : "pointer", opacity: busy ? 0.6 : 1 }}>
        {busy ? "Subiendo…" : done.length ? "Subir más fotos" : "Elegir fotos"}
        <input type="file" accept="image/*" multiple hidden disabled={busy} onChange={(e) => { send(e.target.files); e.target.value = ""; }} />
      </label>
      {msg && <p className="adm-help" style={{ margin: 0, color: "var(--ok)" }}>{msg}</p>}
      {err && <p className="adm-err">{err}</p>}
      {!!done.length && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 8 }}>
          {done.map((u) => <img key={u} src={u} alt="" style={{ width: "100%", aspectRatio: "1", objectFit: "cover", borderRadius: 10, height: "auto" }} />)}
        </div>
      )}
      {!!done.length && <p className="adm-help" style={{ margin: 0 }}>Listo. Ya puedes volver a Claude.</p>}
    </>
  );
}
