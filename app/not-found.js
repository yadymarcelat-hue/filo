import Link from "next/link";
import { Header, Footer } from "@/components/Shell";
export default function NotFound() {
  return (<><Header /><main className="wrap section" style={{ textAlign: "center", minHeight: "50vh" }}><h1>No encontramos esta página</h1><p className="hint">Puede que el producto ya no esté.</p><Link className="btn" href="/">Volver a la tienda</Link></main><Footer /></>);
}
