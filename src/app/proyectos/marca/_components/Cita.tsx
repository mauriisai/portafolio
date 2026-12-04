import { cielo, cita } from "../_data/contenido";
import { contenedor } from "./ui";

export function Cita() {
  return (
    <section data-sky={cielo.ocaso.sky} data-ink={cielo.ocaso.ink} className={`${contenedor} py-32 md:py-48`}>
      <figure className="md:ml-[16.66%] md:max-w-[62rem]">
        <blockquote className="font-display text-[clamp(2rem,4.4vw,4rem)] font-light leading-[1.12] tracking-tight">
          <p>“{cita.texto}”</p>
        </blockquote>
        <figcaption className="mt-10 flex flex-col gap-1">
          <span className="font-medium">{cita.fuente}</span>
          <span className="opacity-70">{cita.detalle}</span>
        </figcaption>
      </figure>
    </section>
  );
}
