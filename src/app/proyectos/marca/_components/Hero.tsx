"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import hero from "@/assets/costa-alta/hero.jpg";
import { cielo } from "../_data/contenido";
import { botonPrimario, botonSecundario, contenedor } from "./ui";

// Única animación de entrada del sitio: la foto se asienta y el nombre sube desde el horizonte.
export function Hero() {
  const raiz = useRef<HTMLElement>(null);

  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(
      "(prefers-reduced-motion: no-preference)",
      () => {
        gsap
          .timeline({ defaults: { ease: "power3.out" } })
          .from("[data-hero-img]", { scale: 1.12, duration: 2.6, ease: "power2.out" })
          .from("[data-hero-linea]", { yPercent: 105, duration: 1.3, stagger: 0.14 }, 0.2)
          .from("[data-hero-pie]", { autoAlpha: 0, y: 14, duration: 0.8 }, 1.1);
      },
      raiz,
    );
    return () => mm.revert();
  }, []);

  return (
    <section
      id="inicio"
      ref={raiz}
      data-sky={cielo.noche.sky}
      data-ink={cielo.noche.ink}
      className="relative h-svh min-h-[640px] overflow-hidden text-sal"
    >
      <div data-hero-img className="absolute inset-0">
        <Image
          src={hero}
          alt="Dos surfistas caminan por la orilla con sus tablas al amanecer"
          fill
          priority
          placeholder="blur"
          sizes="100vw"
          className="object-cover"
        />
      </div>
      <div className="absolute inset-0 bg-linear-to-t from-basalto/90 via-basalto/25 to-basalto/40" />

      <div className={`${contenedor} relative flex h-full flex-col justify-end pb-10 md:pb-14`}>
        <h1 className="font-display font-light leading-[0.8] tracking-[-0.035em] text-[clamp(5.5rem,21vw,20rem)]">
          {/* El padding superior evita que la máscara recorte la parte alta de las letras */}
          <span className="-mt-[0.14em] block overflow-hidden pb-[0.06em] pt-[0.14em]">
            <span data-hero-linea className="block">
              Costa
            </span>
          </span>
          <span className="-mt-[0.14em] block overflow-hidden pb-[0.06em] pt-[0.14em]">
            <span data-hero-linea className="block pl-[0.9em]">
              Alta
            </span>
          </span>
        </h1>

        <div data-hero-pie className="mt-8 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <p className="max-w-md text-lg leading-relaxed text-sal/90">
            Dieciocho villas y veinticuatro lotes sobre un acantilado del Pacífico, a cinco minutos de la mejor ola de
            izquierda de la costa.
          </p>
          <div className="flex flex-wrap gap-3">
            <a href="#residencias" className={botonSecundario}>
              Ver residencias
            </a>
            <a href="#contacto" className={botonPrimario}>
              Agendar visita
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
