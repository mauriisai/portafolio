"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { DESCRIPCION_ROL } from "./_lib/permisos";
import { useFolio, useHidratado } from "./_lib/store";
import type { Usuario } from "./_lib/tipos";
import { USUARIOS_LOGIN } from "./_lib/usuarios";
import { Avatar } from "./_components/indicadores";

// Inicio de sesión simulado: se elige un rol de demostración en lugar de escribir credenciales.
export default function LoginPage() {
  const router = useRouter();
  const hidratado = useHidratado();
  const sesion = useFolio((s) => s.sesion);
  const iniciarSesion = useFolio((s) => s.iniciarSesion);
  const asegurarDatos = useFolio((s) => s.asegurarDatos);

  const entrar = (u: Usuario) => {
    iniciarSesion(u);
    asegurarDatos();
    router.push("/proyectos/dashboard/panel");
  };

  return (
    <main className="mx-auto grid min-h-screen max-w-5xl content-center gap-12 px-6 py-16 md:grid-cols-[1fr_1.1fr] md:gap-20">
      <div>
        <p className="text-3xl font-bold tracking-tight text-primary">Folio</p>
        <h1 className="mt-8 text-4xl font-semibold leading-tight tracking-tight md:text-5xl">
          Las solicitudes internas, en un solo lugar
        </h1>
        <p className="mt-6 max-w-md text-lg leading-relaxed text-muted-foreground">
          Registra pedidos de TI, RRHH, compras, finanzas y legal; asígnalos al equipo y cumple los tiempos de atención.
        </p>
        <p className="mt-10 max-w-md rounded-lg border border-dashed border-input p-4 text-sm leading-relaxed text-muted-foreground">
          Demo con datos ficticios. Elige un rol para entrar; lo que cambies se guarda solo en este navegador.
        </p>
        <Link href="/" className="mt-8 inline-block text-sm text-muted-foreground underline underline-offset-4">
          Volver al portafolio
        </Link>
      </div>

      <section aria-labelledby="titulo-roles" className="self-center">
        <h2 id="titulo-roles" className="text-sm font-medium text-muted-foreground">
          Entrar como
        </h2>
        <ul className="mt-4 space-y-3">
          {USUARIOS_LOGIN.map((u) => (
            <li key={u.id}>
              <button
                type="button"
                onClick={() => entrar(u)}
                className="flex w-full items-start gap-4 rounded-xl border bg-card p-5 text-left shadow-xs transition-colors hover:border-primary/50 hover:bg-accent/40 focus-visible:outline-2 focus-visible:outline-ring"
              >
                <Avatar nombre={u.nombre} className="size-10 text-sm" />
                <span className="flex-1">
                  <span className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="font-semibold">{u.nombre}</span>
                    <span className="text-sm text-primary">{u.rol}</span>
                  </span>
                  <span className="mt-1 block text-sm leading-relaxed text-muted-foreground">{DESCRIPCION_ROL[u.rol]}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
        {hidratado && sesion && (
          <p className="mt-6 text-sm text-muted-foreground">
            Tienes una sesión abierta como {sesion.nombre}.{" "}
            <Link href="/proyectos/dashboard/panel" className="font-medium text-primary underline underline-offset-4">
              Continuar
            </Link>
          </p>
        )}
      </section>
    </main>
  );
}
