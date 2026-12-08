"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Camera, LineChart, ShieldCheck, Users } from "lucide-react";
import escritura from "@/assets/aula/escritura-manos.jpg";
import mariposa from "@/assets/aula/mariposa-colorear.jpg";
import ciencia from "@/assets/aula/ciencia-experimento.jpg";
import { BASE, MARCA, perfilesEntrada } from "./_lib/catalogo";
import { useAula, useHidratado } from "./_lib/store";
import { Avatar } from "./_components/insignias";
import { Marca } from "./_components/Marca";

const PUNTOS = [
  { icono: Camera, texto: "Fotos y videos de cada clase, presencial o en línea" },
  { icono: Users, texto: "Cada familia ve solo las actividades de sus hijos" },
  { icono: LineChart, texto: "Avances por habilidad y reporte mensual" },
  { icono: ShieldCheck, texto: "Autorización de imagen por niño" },
];

const QUE_VE: Record<string, string> = {
  "u-ana": "Publica actividades, pasa asistencia y registra avances de sus cuatro grupos.",
  "u-marcela": "Segunda maestra: solo ve a los niños de sus grupos de inglés y arte.",
  "u-laura": "Encargada con dos hijos en grados distintos; cambia entre uno y otro.",
  "u-carlos": "Encargado de un solo niño; tiene avisos de actividades sin ver.",
};

// Inicio de sesión simulado: se elige un perfil de demostración en lugar de escribir credenciales.
export default function Entrada() {
  const router = useRouter();
  const entrar = useAula((s) => s.entrar);
  const asegurarDatos = useAula((s) => s.asegurarDatos);
  // Los encargados creados en la demo viven en el navegador: se muestran tras leerlo para no romper la hidratación.
  const hidratado = useHidratado();
  const { destacados, extra } = perfilesEntrada();

  const elegir = (id: string) => {
    entrar(id);
    asegurarDatos();
    router.push(`${BASE}/panel`);
  };

  return (
    <div className="min-h-screen">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <Marca />
        <Link href="/" className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
          Volver al portafolio
        </Link>
      </header>

      <main className="mx-auto grid max-w-6xl gap-14 px-6 pb-20 pt-6 lg:grid-cols-[1.1fr_1fr] lg:gap-20 lg:pt-14">
        <section>
          <h1 className="titulo-tz text-[clamp(2.4rem,5vw,3.8rem)] font-semibold leading-[1.05]">
            Lo que aprenden, <span className="trazo-tz">clase a clase</span>.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
            {MARCA} es la bitácora de una maestra de clases particulares: comparte fotos, videos y avances de cada sesión con las familias de
            cada niño, en un lugar privado y ordenado.
          </p>
          <ul className="mt-8 grid gap-3 sm:grid-cols-2">
            {PUNTOS.map(({ icono: Icono, texto }) => (
              <li key={texto} className="flex items-start gap-3 text-sm">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-accent text-primary">
                  <Icono className="size-4" aria-hidden />
                </span>
                <span className="pt-1.5">{texto}</span>
              </li>
            ))}
          </ul>

          <div aria-hidden className="mt-12 hidden grid-cols-[1.3fr_1fr] gap-3 sm:grid">
            <div className="relative row-span-2 aspect-[4/5] overflow-hidden rounded-2xl">
              <Image src={escritura} alt="" fill sizes="340px" placeholder="blur" className="object-cover" priority />
            </div>
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl">
              <Image src={mariposa} alt="" fill sizes="260px" placeholder="blur" className="object-cover" />
            </div>
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl">
              <Image src={ciencia} alt="" fill sizes="260px" placeholder="blur" className="object-cover" />
            </div>
          </div>
        </section>

        <section aria-labelledby="titulo-perfiles" className="lg:pt-4">
          <div className="rounded-3xl border bg-card p-6 shadow-sm sm:p-8">
            <h2 id="titulo-perfiles" className="titulo-tz text-2xl font-semibold">Entra a la demo</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Elige un perfil para ver la aplicación desde su lado. No hace falta contraseña.
            </p>
            <ul className="mt-6 space-y-3">
              {destacados.map((u) => (
                <li key={u.id}>
                  <button
                    type="button"
                    onClick={() => elegir(u.id)}
                    className="group flex w-full items-start gap-4 rounded-2xl border bg-background p-4 text-left transition-colors hover:border-primary/50 hover:bg-accent/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  >
                    <Avatar id={u.id} nombre={u.nombre} className="size-11 text-sm" />
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-baseline justify-between gap-x-3">
                        <span className="font-bold">{u.nombre}</span>
                        <span className="text-xs font-semibold uppercase tracking-wide text-primary">{u.rol === "Maestra" ? "Maestra" : "Familia"}</span>
                      </span>
                      <span className="block text-sm text-muted-foreground">{u.detalle}</span>
                      <span className="mt-1.5 block text-xs leading-relaxed text-muted-foreground/90">{QUE_VE[u.id]}</span>
                    </span>
                    <ArrowRight className="mt-3 size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden />
                  </button>
                </li>
              ))}
            </ul>
            {hidratado && extra.length > 0 && (
              <div className="mt-6">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Familias que registraste</h3>
                <ul className="mt-2 grid gap-2 sm:grid-cols-2">
                  {extra.map((u) => (
                    <li key={u.id}>
                      <button
                        type="button"
                        onClick={() => elegir(u.id)}
                        className="flex w-full items-center gap-3 rounded-xl border bg-background p-3 text-left transition-colors hover:border-primary/50 hover:bg-accent/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                      >
                        <Avatar id={u.id} nombre={u.nombre} className="size-9 text-xs" />
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-bold">{u.nombre}</span>
                          <span className="block truncate text-xs text-muted-foreground">{u.detalle}</span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <p className="mt-6 rounded-xl border border-dashed border-input p-4 text-xs leading-relaxed text-muted-foreground">
              Demo con personas y datos ficticios. Lo que publiques, incluidas tus propias fotos y videos, se guarda solo en este navegador.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
