import Link from "next/link";
import { contenedor } from "./ui";

export function Footer() {
  return (
    <footer className={`${contenedor} border-t border-current/15 py-14`}>
      <div className="flex flex-col gap-10 md:flex-row md:items-start md:justify-between">
        <p className="font-display text-4xl tracking-tight">Costa Alta</p>
        <nav aria-label="Pie de página" className="flex flex-wrap gap-x-8 gap-y-3 opacity-80">
          <a href="#residencias">Residencias</a>
          <a href="#amenidades">Amenidades</a>
          <a href="#galeria">Galería</a>
          <a href="#contacto">Contacto</a>
          <Link href="/">Volver al portafolio</Link>
        </nav>
      </div>
      <p className="mt-12 max-w-2xl text-sm leading-relaxed opacity-60">
        Costa Alta es un proyecto conceptual creado para un portafolio. La marca, el desarrollo, los precios, los datos
        de contacto y la cita de prensa son ficticios. Fotografías de Unsplash.
      </p>
    </footer>
  );
}
