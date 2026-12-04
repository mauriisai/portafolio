"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Suspense, useEffect, type ReactNode } from "react";
import { ChevronDown, Inbox, LayoutDashboard, LogOut, RotateCcw, Undo2 } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { useAvisos } from "../_lib/avisos";
import { useFolio, useHidratado } from "../_lib/store";
import { Avatar } from "../_components/indicadores";
import { Avisos } from "../_components/Avisos";

const NAV = [
  { href: "/proyectos/dashboard/panel", texto: "Resumen", icono: LayoutDashboard },
  { href: "/proyectos/dashboard/panel/solicitudes", texto: "Solicitudes", icono: Inbox },
];

const cargando = <div className="grid min-h-screen place-items-center text-sm text-muted-foreground">Cargando Folio…</div>;

// Suspense: el marco lee la URL (sección activa), que solo existe en el navegador.
export default function PanelLayout({ children }: LayoutProps<"/proyectos/dashboard/panel">) {
  return (
    <Suspense fallback={cargando}>
      <Marco>{children}</Marco>
    </Suspense>
  );
}

// Marco de la aplicación: protege las rutas (requiere sesión) y muestra la navegación.
function Marco({ children }: { children: ReactNode }) {
  const router = useRouter();
  const ruta = usePathname();
  const hidratado = useHidratado();
  const sesion = useFolio((s) => s.sesion);
  const asegurarDatos = useFolio((s) => s.asegurarDatos);
  const cerrarSesion = useFolio((s) => s.cerrarSesion);
  const restablecer = useFolio((s) => s.restablecer);
  const avisar = useAvisos((s) => s.avisar);

  useEffect(() => {
    if (!hidratado) return;
    if (!sesion) router.replace("/proyectos/dashboard");
    else asegurarDatos();
  }, [hidratado, sesion, router, asegurarDatos]);

  if (!hidratado || !sesion) return cargando;

  const activo = (href: string) => (href.endsWith("/panel") ? ruta === href : ruta.startsWith(href));

  const salir = () => {
    cerrarSesion();
    router.push("/proyectos/dashboard");
  };

  const reiniciarDemo = () => {
    restablecer();
    avisar("Datos de la demo restablecidos");
  };

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <aside className="flex shrink-0 flex-col border-b bg-card md:sticky md:top-0 md:h-screen md:w-60 md:border-b-0 md:border-r">
        <div className="flex items-center justify-between gap-4 px-5 py-4 md:py-6">
          <Link href="/proyectos/dashboard/panel" className="text-xl font-bold tracking-tight text-primary">
            Folio
          </Link>
          {/* En móvil el menú de usuario va junto al logo */}
          <div className="md:hidden">
            <DropdownMenu>
              <DropdownMenuTrigger className="flex items-center gap-2 rounded-md p-1 text-sm">
                <Avatar nombre={sesion.nombre} />
                {sesion.rol}
                <ChevronDown className="size-4 text-muted-foreground" aria-hidden />
              </DropdownMenuTrigger>
              <MenuUsuario onSalir={salir} onRestablecer={reiniciarDemo} />
            </DropdownMenu>
          </div>
        </div>

        <nav aria-label="Principal" className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-col md:pb-0">
          {NAV.map(({ href, texto, icono: Icono }) => (
            <Link
              key={href}
              href={href}
              aria-current={activo(href) ? "page" : undefined}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
                activo(href) && "bg-accent text-primary hover:bg-accent hover:text-primary",
              )}
            >
              <Icono className="size-4" aria-hidden />
              {texto}
            </Link>
          ))}
        </nav>

        <div className="mt-auto hidden border-t p-3 md:block">
          <DropdownMenu>
            <DropdownMenuTrigger className="flex w-full items-center gap-3 rounded-md p-2 text-left hover:bg-muted">
              <Avatar nombre={sesion.nombre} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">{sesion.nombre}</span>
                <span className="block text-xs text-muted-foreground">{sesion.rol}</span>
              </span>
              <ChevronDown className="size-4 text-muted-foreground" aria-hidden />
            </DropdownMenuTrigger>
            <MenuUsuario onSalir={salir} onRestablecer={reiniciarDemo} />
          </DropdownMenu>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <main className="mx-auto max-w-6xl px-5 py-8 md:px-10 md:py-10">{children}</main>
      </div>
      <Avisos />
    </div>
  );
}

function MenuUsuario({ onSalir, onRestablecer }: { onSalir: () => void; onRestablecer: () => void }) {
  const router = useRouter();
  return (
    <DropdownMenuContent align="start" className="w-56">
      <DropdownMenuItem onClick={onSalir}>
        <Undo2 aria-hidden />
        Cambiar de rol
      </DropdownMenuItem>
      <DropdownMenuItem onClick={onRestablecer}>
        <RotateCcw aria-hidden />
        Restablecer datos de la demo
      </DropdownMenuItem>
      <DropdownMenuSeparator />
      <DropdownMenuItem onClick={() => router.push("/")}>
        <LogOut aria-hidden />
        Salir al portafolio
      </DropdownMenuItem>
    </DropdownMenuContent>
  );
}
