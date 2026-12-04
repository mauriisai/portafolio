import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import { Bolsa } from "../../_components/Bolsa";
import { Comprar } from "../../_components/Comprar";
import { PerfilTaza } from "../../_components/PerfilTaza";
import { CAFES, cafePorSlug } from "../../_lib/catalogo";

// Una página estática por café, generada al compilar (mejor SEO y carga inmediata).
export function generateStaticParams() {
  return CAFES.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/proyectos/tienda/cafe/[slug]">): Promise<Metadata> {
  const cafe = cafePorSlug((await params).slug);
  return cafe ? { title: `${cafe.nombre} | Tierra Roja`, description: `${cafe.notas.join(", ")}. ${cafe.descripcion}` } : {};
}

// params se lee dentro de Suspense: las rutas conocidas siguen siendo estáticas y una desconocida muestra el fallback.
export default function CafePage({ params }: PageProps<"/proyectos/tienda/cafe/[slug]">) {
  return (
    <Suspense fallback={<p className="py-24 text-center text-muted-foreground">Cargando café…</p>}>
      <Detalle params={params} />
    </Suspense>
  );
}

async function Detalle({ params }: { params: Promise<{ slug: string }> }) {
  const cafe = cafePorSlug((await params).slug);
  if (!cafe) notFound();

  const ficha = [
    ["Finca", cafe.finca],
    ["Región", cafe.region],
    ["Altitud", cafe.altitud],
    ["Variedad", cafe.variedad],
    ["Proceso", cafe.proceso],
    ["Tueste", cafe.tueste],
    ["Puntaje SCA", `${cafe.puntaje} puntos`],
  ];

  return (
    <main className="mx-auto max-w-7xl px-5 pt-8 md:px-8">
      <Link href="/proyectos/tienda#cafes" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-grafito">
        <ArrowLeft className="size-4" aria-hidden />
        Todos los cafés
      </Link>

      <div className="mt-6 grid gap-12 md:grid-cols-2 md:gap-16">
        <div className="rounded-md bg-papel px-[16%] py-[10%] md:sticky md:top-24 md:self-start">
          <Bolsa cafe={cafe} />
        </div>

        <div>
          <p className="text-sm text-muted-foreground">{cafe.region}</p>
          <h1 className="ancho mt-2 text-[clamp(2.2rem,4.5vw,3.6rem)] font-bold leading-[1.02] tracking-tight">{cafe.nombre}</h1>
          <p className="mt-4 text-xl">{cafe.notas.join(", ")}</p>
          <p className="mt-6 max-w-prose leading-relaxed text-muted-foreground">{cafe.descripcion}</p>

          <div className="mt-10">
            <Comprar cafe={cafe} />
          </div>

          <section className="mt-12 border-t pt-8">
            <h2 className="font-semibold">Perfil de taza</h2>
            <div className="mt-4 max-w-sm">
              <PerfilTaza cafe={cafe} />
            </div>
          </section>

          <section className="mt-10 border-t pt-8">
            <h2 className="font-semibold">Origen</h2>
            <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-4 text-sm sm:grid-cols-3">
              {ficha.map(([k, v]) => (
                <div key={k}>
                  <dt className="text-muted-foreground">{k}</dt>
                  <dd className="mt-0.5 font-medium">{v}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>
      </div>
    </main>
  );
}
