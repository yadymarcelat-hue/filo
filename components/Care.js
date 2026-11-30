// Cuidados de las prendas tejidas, con íconos sólidos
const BG = "var(--care-cut)"; // color del recorte dentro del ícono
const I = {
  lavado: (
    <>
      <path d="M2.5 9.5h19l-1.7 9.1A2.4 2.4 0 0 1 17.4 20.6H6.6a2.4 2.4 0 0 1-2.4-2L2.5 9.5Z" />
      <path d="M3 6.4c1.5 0 1.5-1.2 3-1.2s1.5 1.2 3 1.2 1.5-1.2 3-1.2 1.5 1.2 3 1.2 1.5-1.2 3-1.2 1.5 1.2 3 1.2" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </>
  ),
  accesorios: (
    <>
      <rect x="8.2" y="1.8" width="7.6" height="5" rx="1.4" />
      <rect x="8.2" y="17.2" width="7.6" height="5" rx="1.4" />
      <circle cx="12" cy="12" r="6.6" />
      <path d="M12 8.6V12l2.4 1.6" fill="none" stroke={BG} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  remojo: (
    <>
      <path d="M12 2.4c3.7 4.6 6.3 8 6.3 11.2a6.3 6.3 0 0 1-12.6 0c0-3.2 2.6-6.6 6.3-11.2Z" />
      <path d="M4 4l16 16" stroke={BG} strokeWidth="4.2" strokeLinecap="round" />
      <path d="M4 4l16 16" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
    </>
  ),
  cloro: (
    <>
      <path d="M12 2.8c.5 0 1 .3 1.3.8l8.4 14.6c.6 1-.1 2.3-1.3 2.3H3.6c-1.2 0-1.9-1.3-1.3-2.3l8.4-14.6c.3-.5.8-.8 1.3-.8Z" />
      <path d="M9.3 11.2l5.4 5.4M14.7 11.2l-5.4 5.4" stroke={BG} strokeWidth="1.9" strokeLinecap="round" />
    </>
  ),
  retorcer: (
    <>
      <path d="M8.3 3.2 3.4 5.9a1 1 0 0 0-.4 1.3l1.7 3.6a1 1 0 0 0 1.3.5l1-.4v8.9c0 .6.4 1 1 1h8c.6 0 1-.4 1-1v-8.9l1 .4a1 1 0 0 0 1.3-.5L21 7.2a1 1 0 0 0-.4-1.3l-4.9-2.7c-.6 1.6-2 2.6-3.7 2.6s-3.1-1-3.7-2.6Z" />
      <path d="M9.6 13.6h4.8M9.6 16.6h4.8" stroke={BG} strokeWidth="1.6" strokeLinecap="round" />
    </>
  ),
  secado: (
    <>
      <circle cx="9" cy="8.6" r="3.6" />
      <path d="M9 2v1M3.6 4.2l.7.7M2 8.6h1M14.4 4.2l-.7.7" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      <path d="M8.2 20.8h9.6a4.4 4.4 0 0 0 .6-8.8 5.4 5.4 0 0 0-10.3 1.6 3.6 3.6 0 0 0 .1 7.2Z" stroke={BG} strokeWidth="2.6" />
      <path d="M8.2 20.8h9.6a4.4 4.4 0 0 0 .6-8.8 5.4 5.4 0 0 0-10.3 1.6 3.6 3.6 0 0 0 .1 7.2Z" />
    </>
  ),
  plancha: (
    <>
      <path d="M8.2 4.2h7.6a1 1 0 0 1 0 2H10v1.9h3.4a7.6 7.6 0 0 1 7.6 7.6v2.1a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1v-1.3a8.4 8.4 0 0 1 6.2-8.1V4.2Z" />
      <circle cx="12.6" cy="14.6" r="1.4" fill={BG} />
    </>
  ),
  doblar: (
    <>
      <rect x="3" y="14.6" width="18" height="5.6" rx="1.6" />
      <rect x="4.6" y="8.4" width="14.8" height="5" rx="1.5" />
      <path d="M7 7.2V5.6c0-.9.7-1.6 1.6-1.6h6.8c.9 0 1.6.7 1.6 1.6v1.6Z" />
    </>
  ),
};

const TIPS = [
  { i: "lavado", t: "Lavado suave", d: "A mano o en ciclo delicado, con detergente suave." },
  { i: "accesorios", t: "Ojo con los accesorios", d: "Bolsos, joyas y relojes pueden enganchar y sacar hebras." },
  { i: "remojo", t: "Sin remojo", d: "Evita dejar tus prendas en remojo." },
  { i: "cloro", t: "Nada de cloro", d: "No uses cloro ni productos blanqueadores." },
  { i: "retorcer", t: "Sin retorcer", d: "Retira el exceso de agua presionando con suavidad." },
  { i: "secado", t: "Seca a la sombra", d: "Sin secadora: déjalas secar al aire libre, a la sombra." },
  { i: "plancha", t: "Plancha suave", d: "Solo si hace falta, a baja temperatura y sin calor directo." },
  { i: "doblar", t: "Guárdalas dobladas", d: "Colgarlas por mucho tiempo las deforma. Dóblalas y te durarán más.", special: true },
];

export default function Care() {
  return (
    <section className="section care" id="cuidado" aria-labelledby="cuidado-t">
      <div className="wrap">
        <div className="section-head">
          <div>
            <div className="eyebrow">Cuidado</div>
            <h2 id="cuidado-t">Cuida tus tejidos</h2>
            <p>Con estos cuidados tus sacos tejidos se mantienen suaves y con su forma por mucho más tiempo.</p>
          </div>
        </div>
        <div className="care-grid">
          {TIPS.map((x) => (
            <div key={x.i} className={"care-card" + (x.special ? " special" : "")}>
              <span className="care-ic" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor">{I[x.i]}</svg>
              </span>
              <div>
                {x.special && <div className="care-tag">Consejo especial</div>}
                <h3>{x.t}</h3>
                <p>{x.d}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
