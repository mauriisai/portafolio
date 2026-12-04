import Image from "next/image";
import barra from "@/assets/tierra-roja/barra.jpg";
import saco from "@/assets/tierra-roja/saco.jpg";
import taza from "@/assets/tierra-roja/taza.jpg";
import { Catalogo } from "./_components/Catalogo";

const PRACTICAS = [
  {
    titulo: "Compramos directo a la finca",
    texto: "Pagamos en promedio 40 % sobre el precio de bolsa y visitamos cada finca antes de la cosecha.",
  },
  {
    titulo: "Tostamos cada lunes",
    texto: "En lotes pequeños de 12 kg, con un perfil distinto para cada café según su densidad y proceso.",
  },
  {
    titulo: "Llega fresco a tu casa",
    texto: "Tu pedido sale en menos de cinco días desde el tueste, con la fecha impresa en la bolsa.",
  },
];

export default function TiendaPage() {
  return (
    <main>
      <section className="mx-auto grid max-w-7xl items-center gap-10 px-5 pb-20 pt-12 md:grid-cols-2 md:px-8 md:pt-20">
        <div>
          <h1 className="ancho text-[clamp(2.6rem,6vw,5rem)] font-bold leading-[0.98] tracking-tight">
            Café salvadoreño, tostado cada lunes
          </h1>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-muted-foreground">
            Ocho cafés de fincas de Apaneca, Chalatenango y Santa Ana. Elige el tamaño y la molienda; nosotros lo tostamos y te lo
            enviamos esa misma semana.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <a href="#cafes" className="rounded-md bg-hoja px-6 py-3 font-medium text-white hover:bg-hoja/90">
              Ver los cafés
            </a>
            <p className="text-sm text-muted-foreground">Envío gratis desde $40</p>
          </div>
        </div>
        <div className="relative aspect-[5/4] overflow-hidden rounded-md">
          <Image src={taza} alt="Taza de vidrio con café filtrado sobre una mesa blanca" fill priority placeholder="blur" sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
        </div>
      </section>

      <section id="cafes" className="mx-auto max-w-7xl scroll-mt-20 px-5 md:px-8">
        <h2 className="ancho text-3xl font-bold tracking-tight md:text-4xl">Nuestros cafés</h2>
        <p className="mt-2 max-w-xl text-muted-foreground">Precios por bolsa de 250 g. Puedes pedir 500 g o 1 kg en la página de cada café.</p>
        <div className="mt-8">
          <Catalogo />
        </div>
      </section>

      <section id="tostamos" className="mx-auto mt-28 grid max-w-7xl scroll-mt-20 gap-10 px-5 md:grid-cols-12 md:px-8">
        <div className="md:col-span-5">
          <h2 className="ancho text-3xl font-bold tracking-tight md:text-4xl">Cómo tostamos</h2>
          <dl className="mt-10 space-y-8">
            {PRACTICAS.map((p) => (
              <div key={p.titulo} className="border-t pt-5">
                <dt className="text-lg font-semibold">{p.titulo}</dt>
                <dd className="mt-2 leading-relaxed text-muted-foreground">{p.texto}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="grid grid-cols-2 gap-4 md:col-span-6 md:col-start-7">
          <div className="relative row-span-2 aspect-[3/5] overflow-hidden rounded-md">
            <Image src={saco} alt="Saco de yute lleno de café tostado" fill placeholder="blur" sizes="(min-width: 768px) 25vw, 50vw" className="object-cover" />
          </div>
          <div className="relative aspect-square overflow-hidden rounded-md">
            <Image src={barra} alt="Barra de café con cafeteras de filtro y una tetera de cuello largo" fill placeholder="blur" sizes="(min-width: 768px) 25vw, 50vw" className="object-cover" />
          </div>
          <p className="self-end text-sm leading-relaxed text-muted-foreground">
            ¿Tienes una cafetería? Escríbenos para precios por mayoreo y perfiles de tueste a la medida.
          </p>
        </div>
      </section>
    </main>
  );
}
