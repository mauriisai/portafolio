"use client";

import { useState } from "react";
import Image from "next/image";
import { amenidades, cielo } from "../_data/contenido";
import { contenedor, Marcador } from "./ui";

// Lista interactiva: al pasar, enfocar o tocar un nombre cambia la foto y se abre su descripción.
export function Amenidades() {
  const [activa, setActiva] = useState(0);

  return (
    <section
      id="amenidades"
      data-sky={cielo.mediodia.sky}
      data-ink={cielo.mediodia.ink}
      className={`${contenedor} grid gap-14 py-28 md:grid-cols-12 md:py-40`}
    >
      <div className="md:col-span-6">
        <Marcador hora={amenidades.hora} momento={amenidades.momento} />
        <h2 className="mt-6 font-display text-[clamp(2.6rem,5vw,4.5rem)] font-light leading-[1.02] tracking-tight">
          {amenidades.titulo}
        </h2>

        <ul className="mt-14 border-t border-current/20">
          {amenidades.lista.map((a, i) => {
            const abierta = i === activa;
            return (
              <li key={a.nombre} className="border-b border-current/20">
                <button
                  type="button"
                  aria-expanded={abierta}
                  aria-controls={`amenidad-${i}`}
                  onClick={() => setActiva(i)}
                  onMouseEnter={() => setActiva(i)}
                  onFocus={() => setActiva(i)}
                  className={`w-full py-5 text-left font-display text-[clamp(1.9rem,3.4vw,3rem)] font-light leading-none tracking-tight transition-opacity ${
                    abierta ? "opacity-100" : "opacity-40 hover:opacity-70"
                  }`}
                >
                  {a.nombre}
                </button>
                <div
                  id={`amenidad-${i}`}
                  className={`grid transition-[grid-template-rows] duration-500 ${abierta ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
                >
                  <p className="max-w-md overflow-hidden text-lg leading-relaxed">
                    <span className="block pb-6">{a.texto}</span>
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="order-first md:order-none md:col-span-5 md:col-start-8">
        <div className="relative aspect-[4/5] overflow-hidden md:sticky md:top-28">
          {amenidades.lista.map((a, i) => (
            <Image
              key={a.nombre}
              src={a.foto.src}
              alt={a.foto.alt}
              fill
              placeholder="blur"
              sizes="(min-width: 768px) 40vw, 100vw"
              aria-hidden={i !== activa}
              className={`object-cover transition-opacity duration-700 ${i === activa ? "opacity-100" : "opacity-0"}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
