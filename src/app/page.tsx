import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { Geist_Mono } from "next/font/google";
import { ArrowUpRight, CodeXml, Mail, MessageCircle, Phone } from "lucide-react";
import { CopiarCorreo } from "./_portada/CopiarCorreo";
import marca from "@/assets/portafolio/marca.jpg";
import dashboard from "@/assets/portafolio/dashboard.jpg";
import tienda from "@/assets/portafolio/tienda.jpg";
import aula from "@/assets/portafolio/aula.jpg";

const mono = Geist_Mono({ variable: "--font-mono-portada", subsets: ["latin"] });

const CONTACTO = {
  correo: "mauriisai@hotmail.com",
  telefono: { texto: "+503 6016-2155", href: "tel:+50360162155" },
  whatsapp: "https://wa.me/50360162155",
  github: "https://github.com/mauriisai",
};

const BOTON_SECUNDARIO =
  "inline-flex items-center gap-2 rounded-full border border-[#3a3a36] px-4 py-2 text-sm font-medium transition-colors hover:border-[#d9f99d] hover:bg-[#d9f99d] hover:text-[#141413] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d9f99d]";

type Proyecto = {
  area: string;
  nombre: string;
  resumen: string;
  puntos: string[];
  stack: string[];
  href: string;
  imagen: StaticImageData;
  alt: string;
};

const PROYECTOS: Proyecto[] = [
  {
    area: "Sitio de marca",
    nombre: "Costa Alta Residences",
    resumen: "Sitio de lanzamiento para un desarrollo residencial frente al Pacífico. El objetivo es que la experiencia transmita el lugar antes de mostrar precios.",
    puntos: [
      "Animaciones ligadas al scroll con GSAP ScrollTrigger y desplazamiento suave con Lenis",
      "Galería horizontal fijada y color de fondo que cambia a lo largo del recorrido",
      "Tabla de disponibilidad filtrable conectada al formulario para agendar visita",
      "Respeta la preferencia de movimiento reducido del sistema",
    ],
    stack: ["Next.js", "GSAP", "Lenis", "Tailwind CSS"],
    href: "/proyectos/marca",
    imagen: marca,
    alt: "Portada de Costa Alta: el nombre en tipografía serif grande sobre una playa al atardecer",
  },
  {
    area: "Aplicación de gestión",
    nombre: "Folio",
    resumen: "Panel interno para registrar y dar seguimiento a solicitudes entre áreas, con vencimientos y permisos por rol.",
    puntos: [
      "Tres roles (administración, supervisión y analista) con permisos distintos",
      "Alta, edición, cambio de estado y eliminación con validación de formularios",
      "Indicadores y gráficas accesibles, con vista de tabla alternativa",
      "Datos de ejemplo generados y guardados en el navegador: no requiere servidor",
    ],
    stack: ["Next.js", "TypeScript", "Zustand", "Recharts", "shadcn/ui"],
    href: "/proyectos/dashboard",
    imagen: dashboard,
    alt: "Resumen de Folio con solicitudes vencidas, indicadores y gráficas",
  },
  {
    area: "Comercio electrónico",
    nombre: "Tierra Roja",
    resumen: "Tienda en línea de café salvadoreño de especialidad, del catálogo a la confirmación del pedido.",
    puntos: [
      "Catálogo con filtros por proceso y tueste, y orden por precio o puntaje",
      "Variantes de tamaño y molienda con precio calculado",
      "Carrito persistente con avance hacia el envío gratis",
      "Checkout en tres pasos con validación de tarjeta y pago simulado (aprobado o rechazado)",
    ],
    stack: ["Next.js", "Zustand", "shadcn/ui", "Tailwind CSS"],
    href: "/proyectos/tienda",
    imagen: tienda,
    alt: "Catálogo de Tierra Roja con bolsas de café de colores y sus precios",
  },
  {
    area: "Plataforma educativa",
    nombre: "Trazos",
    resumen: "Bitácora de clases particulares: la maestra comparte fotos, videos y avances de cada sesión, y cada familia ve solo lo de sus hijos.",
    puntos: [
      "Vínculos de familias y maestras con cada niño: un encargado con varios hijos y un niño con varios encargados",
      "Subida de fotos y videos con arrastrar y soltar, optimización en el navegador y guardado en IndexedDB",
      "Autorización de imagen por niño, privacidad entre familias y avisos de actividades sin ver",
      "Calendario con asistencia, avances por habilidad y reporte mensual imprimible",
    ],
    stack: ["Next.js", "TypeScript", "Zustand", "IndexedDB", "shadcn/ui"],
    href: "/proyectos/aula",
    imagen: aula,
    alt: "Portada de Trazos con fotos de niños escribiendo, coloreando y haciendo experimentos",
  },
];

export default function Portada() {
  return (
    <div className={`${mono.variable} min-h-screen bg-[#141413] text-[#ecebe6] selection:bg-[#d9f99d] selection:text-[#141413]`}>
      <header className="sticky top-0 z-50 border-b border-[#2c2c29]/70 bg-[#141413]/75 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6 md:px-10">
          <a href="#" className="group flex items-center gap-3 rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d9f99d]">
            <span className="grid size-9 place-items-center rounded-xl bg-[#d9f99d] text-sm font-bold text-[#141413] transition-transform group-hover:-rotate-6 motion-reduce:transition-none">
              MV
            </span>
            <span className="leading-tight">
              <span className="block font-semibold">Mauricio Valdez</span>
              <span className="block font-[family-name:var(--font-mono-portada)] text-[11px] text-[#7a7973]">desarrollador full stack</span>
            </span>
          </a>

          <nav aria-label="Principal" className="flex items-center gap-1 text-sm">
            <a
              href="#proyectos"
              className="hidden rounded-full border border-[#2c2c29] bg-[#1d1d1b]/80 px-4 py-2 text-[#a3a29b] transition-colors hover:border-[#3a3a36] hover:bg-[#2c2c29] hover:text-[#ecebe6] focus-visible:outline-2 focus-visible:outline-[#d9f99d] sm:block"
            >
              Proyectos
            </a>
            <a
              href="#contacto"
              className="group ml-2 inline-flex items-center gap-1.5 rounded-full bg-[#d9f99d] px-4 py-2 font-semibold text-[#141413] shadow-[0_0_24px_-6px_#d9f99d] transition-transform hover:scale-[1.04] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d9f99d] motion-reduce:transition-none"
            >
              Hablemos
              <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden />
            </a>
          </nav>
        </div>
      </header>

      <main>
        <section className="mx-auto max-w-6xl px-6 pb-24 pt-20 md:px-10 md:pt-32">
          <p className="font-[family-name:var(--font-mono-portada)] text-sm text-[#d9f99d]">Desarrollador web full stack</p>
          <h1 className="mt-6 max-w-4xl text-[clamp(2.4rem,6vw,4.75rem)] font-semibold leading-[1.04] tracking-tight">
            Construyo aplicaciones web que se entienden a la primera.
          </h1>
          <p className="mt-8 max-w-2xl text-lg leading-relaxed text-[#a3a29b]">
            Trabajo en el backend con Java, Spring y Oracle, y en el frontend con Angular y React. Aquí hay cuatro demos de áreas distintas: un sitio de
            marca, una aplicación de gestión, una tienda en línea y una plataforma educativa. Todas funcionan; ábrelas y úsalas.
          </p>
        </section>

        <section id="proyectos" aria-label="Proyectos" className="mx-auto max-w-6xl scroll-mt-16 px-6 md:px-10">
          {PROYECTOS.map((p, i) => (
            <article key={p.href} className="grid gap-10 border-t border-[#2c2c29] py-16 md:grid-cols-12 md:gap-12 md:py-24">
              <div className="md:col-span-5">
                <p className="font-[family-name:var(--font-mono-portada)] text-sm text-[#a3a29b]">
                  {String(i + 1).padStart(2, "0")} / {p.area}
                </p>
                <h2 className="mt-4 text-3xl font-semibold tracking-tight md:text-4xl">{p.nombre}</h2>
                <p className="mt-4 leading-relaxed text-[#c9c8c1]">{p.resumen}</p>
                <ul className="mt-6 space-y-2.5 text-sm leading-relaxed text-[#a3a29b]">
                  {p.puntos.map((punto) => (
                    <li key={punto} className="flex gap-3">
                      <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-[#d9f99d]" />
                      {punto}
                    </li>
                  ))}
                </ul>
                <ul aria-label="Tecnologías" className="mt-6 flex flex-wrap gap-2">
                  {p.stack.map((t) => (
                    <li key={t} className="rounded-full border border-[#2c2c29] px-3 py-1 font-[family-name:var(--font-mono-portada)] text-xs text-[#c9c8c1]">
                      {t}
                    </li>
                  ))}
                </ul>
                <Link
                  href={p.href}
                  className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#ecebe6] px-5 py-2.5 text-sm font-medium text-[#141413] transition-colors hover:bg-[#d9f99d] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d9f99d]"
                >
                  Abrir la demo
                  <ArrowUpRight className="size-4" aria-hidden />
                </Link>
              </div>

              <Link href={p.href} tabIndex={-1} className="group md:col-span-7">
                <div className="overflow-hidden rounded-lg border border-[#2c2c29] bg-[#1d1d1b]">
                  <Image
                    src={p.imagen}
                    alt={p.alt}
                    placeholder="blur"
                    sizes="(min-width: 768px) 58vw, 100vw"
                    priority={i === 0}
                    className="h-auto w-full transition-transform duration-500 group-hover:scale-[1.02] motion-reduce:transition-none"
                  />
                </div>
              </Link>
            </article>
          ))}
        </section>

        <section id="contacto" className="relative isolate scroll-mt-16 overflow-hidden border-t border-[#2c2c29]">
          {/* Brillo de fondo decorativo */}
          <div aria-hidden className="absolute -top-40 left-1/2 -z-10 h-[32rem] w-[56rem] -translate-x-1/2 rounded-full bg-[#d9f99d]/10 blur-3xl" />

          <div className="mx-auto max-w-6xl px-6 py-24 md:px-10 md:py-32">
            <p className="font-[family-name:var(--font-mono-portada)] text-sm text-[#d9f99d]">Contacto</p>
            <h2 className="mt-4 max-w-3xl text-[clamp(2.2rem,5vw,4rem)] font-semibold leading-[1.05] tracking-tight">
              ¿Tienes un proyecto en mente? Conversemos.
            </h2>

            <ul className="mt-14 grid gap-5 md:grid-cols-3">
              {/* Acción principal: siempre resaltada */}
              <li className="relative flex flex-col rounded-2xl bg-[#d9f99d] p-7 text-[#141413] shadow-[0_0_60px_-15px_#d9f99d] transition-transform hover:-translate-y-1 has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-4 has-[a:focus-visible]:outline-[#d9f99d] motion-reduce:transition-none">
                <div className="flex items-start justify-between">
                  <span className="grid size-12 place-items-center rounded-full bg-[#141413] text-[#d9f99d]">
                    <Mail className="size-5" aria-hidden />
                  </span>
                  <ArrowUpRight className="size-6" aria-hidden />
                </div>
                <p className="mt-10 font-[family-name:var(--font-mono-portada)] text-xs uppercase tracking-wider text-[#141413]/70">Correo</p>
                <a href={`mailto:${CONTACTO.correo}`} className="mt-1 break-all text-xl font-semibold outline-none after:absolute after:inset-0 after:rounded-2xl">
                  {CONTACTO.correo}
                </a>
                <div className="mt-6">
                  <CopiarCorreo correo={CONTACTO.correo} />
                </div>
              </li>

              <li className="group flex flex-col rounded-2xl border border-[#2c2c29] bg-[#1d1d1b] p-7 transition-colors hover:border-[#d9f99d]/60">
                <span className="grid size-12 place-items-center rounded-full bg-[#2c2c29] text-[#d9f99d] transition-colors group-hover:bg-[#d9f99d] group-hover:text-[#141413]">
                  <Phone className="size-5" aria-hidden />
                </span>
                <p className="mt-10 font-[family-name:var(--font-mono-portada)] text-xs uppercase tracking-wider text-[#a3a29b]">Teléfono / WhatsApp</p>
                <p className="mt-1 text-xl font-semibold">{CONTACTO.telefono.texto}</p>
                <div className="mt-6 flex flex-wrap gap-2">
                  <a href={CONTACTO.telefono.href} className={BOTON_SECUNDARIO}>
                    <Phone className="size-4" aria-hidden />
                    Llamar
                  </a>
                  <a href={CONTACTO.whatsapp} target="_blank" rel="noreferrer" className={BOTON_SECUNDARIO}>
                    <MessageCircle className="size-4" aria-hidden />
                    WhatsApp
                  </a>
                </div>
              </li>

              <li className="group relative flex flex-col rounded-2xl border border-[#2c2c29] bg-[#1d1d1b] p-7 transition-colors hover:border-[#d9f99d]/60 has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-4 has-[a:focus-visible]:outline-[#d9f99d]">
                <div className="flex items-start justify-between">
                  <span className="grid size-12 place-items-center rounded-full bg-[#2c2c29] text-[#d9f99d] transition-colors group-hover:bg-[#d9f99d] group-hover:text-[#141413]">
                    <CodeXml className="size-5" aria-hidden />
                  </span>
                  <ArrowUpRight className="size-6 text-[#a3a29b] transition-transform group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-[#d9f99d] motion-reduce:transition-none" aria-hidden />
                </div>
                <p className="mt-10 font-[family-name:var(--font-mono-portada)] text-xs uppercase tracking-wider text-[#a3a29b]">GitHub</p>
                <a href={CONTACTO.github} target="_blank" rel="noreferrer" className="mt-1 text-xl font-semibold outline-none after:absolute after:inset-0 after:rounded-2xl">
                  {CONTACTO.github.replace("https://", "")}
                </a>
                <p className="mt-6 text-sm text-[#a3a29b]">Código y proyectos personales</p>
              </li>
            </ul>
          </div>
        </section>
      </main>

      <footer className="mx-auto max-w-6xl border-t border-[#2c2c29] px-6 py-8 text-sm text-[#7a7973] md:px-10">
        Las marcas, personas y datos de las demos son ficticios. Las fotografías provienen de Unsplash.
      </footer>
    </div>
  );
}
