import "./globals.css";
import { Fraunces, DM_Sans } from "next/font/google";
import { site, siteUrl } from "@/lib/site";

const serif = Fraunces({ subsets: ["latin"], weight: ["300", "400"], style: ["normal", "italic"], variable: "--font-serif" });
const sans = DM_Sans({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-sans" });

export const metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: "Filo · Sacos tejidos para mujer en hilo nacional | Colombia", template: "%s · Filo sacos tejidos" },
  description: "Tienda de sacos tejidos, cardigans, chalecos y chaquetas para mujer, tejidos en hilo nacional colombiano. Envíos a toda Colombia y envío gratis desde $250.000. Compra fácil por WhatsApp.",
  keywords: site.keywords,
  openGraph: { type: "website", locale: "es_CO", siteName: "Filo", images: ["/catalogo/lote-1/cuello-v-rayas-1.jpg"] },
  alternates: { canonical: "/" },
  icons: { icon: "/icon.svg" },
};
export const viewport = { themeColor: "#F7F3EE" };

export default function RootLayout({ children }) {
  return (
    <html lang="es-CO" className={`${serif.variable} ${sans.variable}`}>
      <body>{children}</body>
    </html>
  );
}

