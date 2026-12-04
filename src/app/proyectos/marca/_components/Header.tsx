"use client";

import { useEffect, useState } from "react";
import { botonPrimario, contenedor } from "./ui";

const enlaces = [
  { href: "#residencias", texto: "Residencias" },
  { href: "#amenidades", texto: "Amenidades" },
  { href: "#galeria", texto: "Galería" },
];

export function Header() {
  const [conFondo, setConFondo] = useState(false);
  const [menuAbierto, setMenuAbierto] = useState(false);

  useEffect(() => {
    const alScroll = () => setConFondo(window.scrollY > 40);
    alScroll();
    window.addEventListener("scroll", alScroll, { passive: true });
    return () => window.removeEventListener("scroll", alScroll);
  }, []);

  const cerrar = () => setMenuAbierto(false);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 ${
        conFondo || menuAbierto ? "bg-[color-mix(in_oklab,var(--sky)_88%,transparent)] backdrop-blur-md" : ""
      }`}
    >
      <div className={`${contenedor} flex h-18 items-center justify-between gap-6`}>
        <a href="#inicio" className="font-display text-2xl tracking-tight" onClick={cerrar}>
          Costa Alta
        </a>

        <nav aria-label="Principal" className="hidden items-center gap-8 md:flex">
          {enlaces.map((e) => (
            <a key={e.href} href={e.href} className="opacity-80 transition-opacity hover:opacity-100">
              {e.texto}
            </a>
          ))}
          <a href="#contacto" className={botonPrimario}>
            Agendar visita
          </a>
        </nav>

        <button
          type="button"
          className="md:hidden"
          aria-expanded={menuAbierto}
          aria-controls="menu-movil"
          onClick={() => setMenuAbierto((v) => !v)}
        >
          {menuAbierto ? "Cerrar" : "Menú"}
        </button>
      </div>

      {menuAbierto && (
        <nav id="menu-movil" aria-label="Principal" className={`${contenedor} flex flex-col gap-5 pb-8 pt-2 md:hidden`}>
          {enlaces.map((e) => (
            <a key={e.href} href={e.href} className="font-display text-3xl" onClick={cerrar}>
              {e.texto}
            </a>
          ))}
          <a href="#contacto" className={`${botonPrimario} self-start`} onClick={cerrar}>
            Agendar visita
          </a>
        </nav>
      )}
    </header>
  );
}
