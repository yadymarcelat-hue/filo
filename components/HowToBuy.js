import { site, money } from "@/lib/site";
export default function HowToBuy() {
  return (
    <section className="section" id="como-comprar">
      <div className="wrap">
        <div className="section-head"><div><h2>Cómo comprar</h2><p>Sin registros ni carritos: eliges y nos escribes.</p></div></div>
        <div className="how">
          <div><b>1</b><p>Elige tu prenda y el color que más te guste. Todas son talla única.</p></div>
          <div><b>2</b><p>Toca <strong>Comprar por WhatsApp</strong> y te confirmamos disponibilidad.</p></div>
          <div><b>3</b><p>Pagas por Nequi o Daviplata y nos envías tu nombre, cédula, celular y dirección.</p></div>
          <div><b>4</b><p>Empacamos y despachamos al siguiente día hábil. Envío gratis desde {money(site.freeShippingFrom)}.</p></div>
        </div>
      </div>
    </section>
  );
}
