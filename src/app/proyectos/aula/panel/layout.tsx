"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Suspense, useEffect, type ReactNode } from "react";
import { BookOpenText, CalendarDays, ChevronDown, House, ImagePlus, LayoutGrid, LogOut, RotateCcw, Undo2, Users } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { useAvisos } from "../_lib/avisos";
import { BASE, usuario } from "../_lib/catalogo";
import { borrarArchivos } from "../_lib/medios";
import { useRegistro } from "../_lib/registro";
import { useAula, useHidratado } from "../_lib/store";
import type { Usuario } from "../_lib/tipos";
import { Avatar } from "../_components/insignias";
import { Avisos } from "../_components/Avisos";
import { Marca } from "../_components/Marca";
import { Notificaciones } from "../_components/Notificaciones";

const NAV = {
  Maestra: [
    { href: `${BASE}/panel`, texto: "Inicio", icono: House },
    { href: `${BASE}/panel/bitacora`, texto: "Bitácora", icono: BookOpenText },
    { href: `${BASE}/panel/clases`, texto: "Clases", icono: CalendarDays },
    // En móvil se llega desde Clases, para no saturar la barra inferior.
    { href: `${BASE}/panel/grupos`, texto: "Grupos", icono: LayoutGrid, soloEscritorio: true },
    { href: `${BASE}/panel/ninos`, texto: "Alumnos", icono: Users },
  ],
  Encargado: [
    { href: `${BASE}/panel`, texto: "Actividades", icono: House },
    { href: `${BASE}/panel/clases`, texto: "Clases", icono: CalendarDays },
    { href: `${BASE}/panel/ninos`, texto: "Mis hijos", icono: Users },
  ],
};

const cargando = <div className="grid min-h-screen place-items-center text-sm text-muted-foreground">Cargando…</div>;

// Suspense: el marco lee la URL (sección activa), que solo existe en el navegador.
export default function PanelLayout({ children }: LayoutProps<"/proyectos/aula/panel">) {
  return (
    <Suspense fallback={cargando}>
      <Marco>{children}</Marco>
    </Suspense>
  );
}

// Marco de la aplicación: protege las rutas (requiere sesión) y muestra la navegación según el rol.
function Marco({ children }: { children: ReactNode }) {
  const router = useRouter();
  const ruta = usePathname();
  const hidratado = useHidratado();
  const sesionId = useAula((s) => s.sesionId);
  const asegurarDatos = useAula((s) => s.asegurarDatos);
  const version = useRegistro((s) => s.version);
  const yo = usuario(sesionId ?? "");

  useEffect(() => {
    if (!hidratado) return;
    if (!yo) router.replace(BASE);
    else asegurarDatos();
  }, [hidratado, yo, router, asegurarDatos]);

  if (!hidratado || !yo) return cargando;

  const nav = NAV[yo.rol];
  const activo = (href: string) => (href.endsWith("/panel") ? ruta === href : ruta.startsWith(href));

  return (
    <div className="min-h-screen pb-20 md:pb-0">
      <header data-no-imprimir className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-4 sm:px-6">
          <Link href={`${BASE}/panel`} aria-label="Inicio">
            <Marca />
          </Link>
          <nav aria-label="Principal" className="hidden items-center gap-1 md:flex">
            {nav.map(({ href, texto, icono: Icono }) => (
              <Link
                key={href}
                href={href}
                aria-current={activo(href) ? "page" : undefined}
                className={cn(
                  "flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
                  activo(href) && "bg-accent text-primary hover:bg-accent hover:text-primary",
                )}
              >
                <Icono className="size-4" aria-hidden />
                {texto}
              </Link>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-1 sm:gap-2">
            {yo.rol === "Maestra" && (
              <Link
                href={`${BASE}/panel/publicar`}
                className="hidden items-center gap-2 rounded-lg bg-primary px-3.5 py-2 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 sm:inline-flex"
              >
                <ImagePlus className="size-4" aria-hidden />
                Publicar
              </Link>
            )}
            <Notificaciones />
            <MenuUsuario yo={yo} />
          </div>
        </div>
      </header>

      {/* Las vistas leen el padrón sin suscribirse: al editarlo se vuelven a montar con los datos nuevos. */}
      <main key={version} className="mx-auto max-w-6xl px-4 py-8 sm:px-6 md:py-10">{children}</main>

      {/* Barra inferior en móvil, como en una app: la mayoría de las familias entra desde el celular. */}
      <nav aria-label="Principal móvil" data-no-imprimir className="fixed inset-x-0 bottom-0 z-40 border-t bg-card/95 backdrop-blur-md md:hidden">
        <ul className="mx-auto flex max-w-md justify-around px-2 pb-[env(safe-area-inset-bottom)]">
          {nav.filter((item) => !("soloEscritorio" in item)).map(({ href, texto, icono: Icono }, i) => (
            <li key={href} className="contents">
              {yo.rol === "Maestra" && i === 2 && (
                <Link href={`${BASE}/panel/publicar`} aria-label="Publicar actividad" className="-mt-5 grid size-14 place-items-center rounded-full bg-primary text-primary-foreground shadow-lg ring-4 ring-background">
                  <ImagePlus className="size-6" aria-hidden />
                </Link>
              )}
              <Link
                href={href}
                aria-current={activo(href) ? "page" : undefined}
                className={cn("flex flex-1 flex-col items-center gap-0.5 py-2.5 text-[11px] font-semibold text-muted-foreground", activo(href) && "text-primary")}
              >
                <Icono className="size-5" aria-hidden />
                {texto}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <Avisos />
    </div>
  );
}

function MenuUsuario({ yo }: { yo: Usuario }) {
  const router = useRouter();
  const salir = useAula((s) => s.salir);
  const restablecer = useAula((s) => s.restablecer);
  const avisar = useAvisos((s) => s.avisar);

  const reiniciar = async () => {
    await borrarArchivos().catch(() => undefined);
    restablecer();
    avisar("Datos de la demo restablecidos");
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex items-center gap-2 rounded-full p-1 pr-2 text-left hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring">
        <Avatar id={yo.id} nombre={yo.nombre} />
        <span className="hidden leading-tight lg:block">
          <span className="block text-sm font-semibold">{yo.nombre}</span>
          <span className="block text-xs text-muted-foreground">{yo.rol === "Maestra" ? "Maestra" : yo.detalle}</span>
        </span>
        <ChevronDown className="size-4 text-muted-foreground" aria-hidden />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuGroup>
          <DropdownMenuLabel>
            <span className="block text-sm font-semibold text-foreground">{yo.nombre}</span>
            <span className="block">{yo.detalle}</span>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={() => {
            salir();
            router.push(BASE);
          }}
        >
          <Undo2 aria-hidden />
          Cambiar de perfil
        </DropdownMenuItem>
        <DropdownMenuItem onClick={reiniciar}>
          <RotateCcw aria-hidden />
          Restablecer datos de la demo
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => router.push("/")}>
          <LogOut aria-hidden />
          Salir al portafolio
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
