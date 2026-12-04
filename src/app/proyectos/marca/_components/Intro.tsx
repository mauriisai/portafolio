import Image from "next/image";
import { cielo, intro } from "../_data/contenido";
import { contenedor, Marcador } from "./ui";

export function Intro() {
  const [principal, secundaria] = intro.fotos;

  return (
    <section
      id="historia"
      data-sky={cielo.amanecer.sky}
      data-ink={cielo.amanecer.ink}
      className={`${contenedor} grid gap-16 py-28 md:grid-cols-12 md:py-40`}
    >
      <div className="md:col-span-5">
        <Marcador hora={intro.hora} momento={intro.momento} />
        <h2 className="mt-6 font-display text-[clamp(2.6rem,5vw,4.5rem)] font-light leading-[1.02] tracking-tight">
          {intro.titulo}
        </h2>
        <div className="mt-8 max-w-[34rem] space-y-5 text-lg leading-relaxed">
          {intro.texto.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
        <dl className="mt-12 grid grid-cols-3 gap-6 border-t border-current/20 pt-6">
          {intro.datos.map((d) => (
            <div key={d.valor}>
              <dt className="font-display text-3xl md:text-4xl">{d.valor}</dt>
              <dd className="mt-2 text-sm leading-snug opacity-75">{d.etiqueta}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="relative md:col-span-6 md:col-start-7">
        <div className="relative aspect-[4/5] overflow-hidden">
          <Image src={principal.src} alt={principal.alt} fill placeholder="blur" sizes="(min-width: 768px) 45vw, 100vw" className="object-cover" />
        </div>
        <div className="absolute -bottom-10 -left-6 aspect-square w-[45%] overflow-hidden border-[6px] border-[var(--sky)] md:-left-20">
          <Image src={secundaria.src} alt={secundaria.alt} fill placeholder="blur" sizes="25vw" className="object-cover" />
        </div>
      </div>
    </section>
  );
}
