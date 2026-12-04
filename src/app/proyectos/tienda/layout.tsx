import type { Metadata } from "next";
import Link from "next/link";
import { Archivo } from "next/font/google";
import { Encabezado } from "./_components/Encabezado";

const archivo = Archivo({ variable: "--font-archivo", subsets: ["latin"], axes: ["wdth"] });

export const metadata: Metadata = {
  title: "Tierra Roja | Café de especialidad de El Salvador",
  description: "Cafés de especialidad de fincas salvadoreñas, tostados cada semana. Tienda de demostración con datos ficticios.",
};

export default function TiendaLayout({ children }: LayoutProps<"/proyectos/tienda">) {
  return (
    <div data-tienda className={`${archivo.variable} flex min-h-screen flex-col bg-white font-[family-name:var(--font-archivo)] text-grafito`}>
      <Encabezado />
      <div className="flex-1">{children}</div>
      <footer className="mt-24 bg-hoja text-white">
        <div className="mx-auto grid max-w-7xl gap-8 px-5 py-12 md:grid-cols-[1fr_auto] md:px-8">
          <div>
            <p className="ancho text-2xl font-bold">Tierra Roja</p>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-white/75">
              Tienda de demostración creada para un portafolio. La marca, las fincas, los precios y los pedidos son ficticios; no se
              realizan cobros. Fotografías de Unsplash.
            </p>
          </div>
          <nav aria-label="Pie de página" className="flex flex-col gap-2 text-sm md:items-end">
            <Link href="/proyectos/tienda#cafes" className="hover:underline">Cafés</Link>
            <Link href="/proyectos/tienda#tostamos" className="hover:underline">Cómo tostamos</Link>
            <Link href="/" className="hover:underline">Volver al portafolio</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
