import type { CSSProperties } from "react";
import { cielo } from "./_data/contenido";
import { Amenidades } from "./_components/Amenidades";
import { Cita } from "./_components/Cita";
import { Contacto } from "./_components/Contacto";
import { Footer } from "./_components/Footer";
import { Galeria } from "./_components/Galeria";
import { Header } from "./_components/Header";
import { Hero } from "./_components/Hero";
import { Intro } from "./_components/Intro";
import { Residencias } from "./_components/Residencias";
import { SkyController } from "./_components/SkyController";
import { SmoothScroll } from "./_components/SmoothScroll";

export default function CostaAltaPage() {
  return (
    <div
      data-costa
      className="bg-[var(--sky)] font-body text-[var(--ink)]"
      style={{ "--sky": cielo.noche.sky, "--ink": cielo.noche.ink } as CSSProperties}
    >
      <a
        href="#contenido"
        className="sr-only z-50 rounded-full bg-maquilishuat px-4 py-2 text-basalto focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Saltar al contenido
      </a>
      <SmoothScroll />
      <Header />
      <main id="contenido">
        <Hero />
        <Intro />
        <Residencias />
        <Amenidades />
        <Galeria />
        <Cita />
        <Contacto />
      </main>
      <Footer />
      {/* Va al final para crear sus triggers después del pin de la galería y medir bien las posiciones. */}
      <SkyController />
    </div>
  );
}
