import Image from "next/image";
import { cielo, residencias } from "../_data/contenido";
import { Disponibilidad } from "./Disponibilidad";
import { contenedor, Marcador } from "./ui";

export function Residencias() {
  return (
    <section
      id="residencias"
      data-sky={cielo.manana.sky}
      data-ink={cielo.manana.ink}
      className={`${contenedor} py-28 md:py-40`}
    >
      <Marcador hora={residencias.hora} momento={residencias.momento} />
      <h2 className="mt-6 max-w-3xl font-display text-[clamp(2.6rem,5vw,4.5rem)] font-light leading-[1.02] tracking-tight">
        {residencias.titulo}
      </h2>

      <div className="mt-20 space-y-28">
        {residencias.opciones.map((op, i) => {
          const [principal, detalle] = op.fotos;
          const invertido = i % 2 === 1;
          return (
            <article key={op.id} className="grid items-end gap-10 md:grid-cols-12">
              <div className={`relative md:col-span-7 ${invertido ? "md:order-2 md:col-start-6" : ""}`}>
                <div className="relative aspect-[4/3] overflow-hidden">
                  <Image src={principal.src} alt={principal.alt} fill placeholder="blur" sizes="(min-width: 768px) 58vw, 100vw" className="object-cover" />
                </div>
                <div
                  className={`absolute -bottom-8 hidden aspect-[3/4] w-[28%] overflow-hidden border-[6px] border-[var(--sky)] md:block ${
                    invertido ? "-left-10" : "-right-10"
                  }`}
                >
                  <Image src={detalle.src} alt={detalle.alt} fill placeholder="blur" sizes="18vw" className="object-cover" />
                </div>
              </div>

              <div className={`md:col-span-4 ${invertido ? "md:order-1 md:col-start-1" : "md:col-start-9"}`}>
                <h3 className="font-display text-5xl font-light tracking-tight">{op.nombre}</h3>
                <p className="mt-5 text-lg leading-relaxed">{op.resumen}</p>
                <dl className="mt-8">
                  {op.ficha.map(([clave, valor]) => (
                    <div key={clave} className="flex justify-between gap-4 border-b border-current/15 py-3">
                      <dt className="opacity-70">{clave}</dt>
                      <dd className="text-right font-medium">{valor}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </article>
          );
        })}
      </div>

      <Disponibilidad />
    </section>
  );
}
