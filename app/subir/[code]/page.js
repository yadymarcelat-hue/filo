import { getUpload } from "@/lib/mcp";
import { getStore } from "@/lib/store";
import Uploader from "./Uploader";

export const dynamic = "force-dynamic";
export const metadata = { title: "Subir fotos", robots: { index: false, follow: false } };

export default async function Page({ params }) {
  const up = await getUpload(params.code).catch(() => null);
  let name = "";
  if (up) name = (await getStore({ fresh: true }).catch(() => null))?.products.find((p) => p.id === up.productId)?.name || "";
  return (
    <main className="adm-center">
      <div className="adm-login" style={{ maxWidth: 420 }}>
        <img src="/marca/filo-horizontal.png" alt="Filo" />
        {up && name ? (
          <>
            <h1>Subir fotos</h1>
            <p className="adm-help" style={{ margin: 0 }}>
              <b>{name}</b> · {up.color || "fotos generales"}
            </p>
            <Uploader code={params.code} />
          </>
        ) : (
          <>
            <h1>Enlace vencido</h1>
            <p className="adm-help" style={{ margin: 0 }}>Este enlace ya no sirve. Pídele a Claude uno nuevo.</p>
          </>
        )}
      </div>
    </main>
  );
}
