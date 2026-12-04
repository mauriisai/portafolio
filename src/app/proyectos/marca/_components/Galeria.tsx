"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { cielo, galeria } from "../_data/contenido";
import { contenedor, Marcador } from "./ui";

gsap.registerPlugin(ScrollTrigger);

// Anchos alternados para que la tira no se lea como una cuadrícula uniforme.
const anchos = ["md:w-[46vh]", "md:w-[86vh]", "md:w-[40vh]", "md:w-[78vh]", "md:w-[48vh]", "md:w-[82vh]"];

// En escritorio la sección se fija y las fotos avanzan en horizontal con el scroll; en móvil se deslizan con el dedo.
export function Galeria() {
  const seccion = useRef<HTMLElement>(null);
  const pista = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
      const recorrido = () => (pista.current?.scrollWidth ?? 0) - window.innerWidth;
      gsap.to(pista.current, {
        x: () => -recorrido(),
        ease: "none",
        scrollTrigger: {
          trigger: seccion.current,
          start: "top top",
          end: () => `+=${recorrido()}`,
          pin: true,
          scrub: 1,
          invalidateOnRefresh: true,
        },
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <section
      id="galeria"
      ref={seccion}
      data-sky={cielo.atardecer.sky}
      data-ink={cielo.atardecer.ink}
      className="flex min-h-svh flex-col justify-center overflow-hidden py-24"
    >
      <div className={contenedor}>
        <Marcador hora={galeria.hora} momento={galeria.momento} />
        <h2 className="mt-6 font-display text-[clamp(2.6rem,5vw,4.5rem)] font-light leading-[1.02] tracking-tight">
          {galeria.titulo}
        </h2>
      </div>

      <div
        ref={pista}
        className="mt-12 flex w-full snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-4 md:w-max md:snap-none md:overflow-visible md:px-10 md:pb-0"
      >
        {galeria.fotos.map((f, i) => (
          <figure key={f.pie} className={`w-[80vw] shrink-0 snap-center ${anchos[i % anchos.length]}`}>
            <div className="relative h-[52vh] overflow-hidden md:h-[58vh]">
              <Image src={f.src} alt={f.alt} fill placeholder="blur" sizes="(min-width: 768px) 60vw, 80vw" className="object-cover" />
            </div>
            <figcaption className="mt-3 text-sm opacity-75">{f.pie}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
