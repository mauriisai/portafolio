"use client";

import Link from "next/link";
import { useMemo } from "react";
import { TriangleAlert } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { GraficaAreas, GraficaSemanal } from "../_components/Graficas";
import { EstadoBadge, PrioridadTexto, VenceTexto } from "../_components/indicadores";
import { useAhora } from "../_lib/fechas";
import { abiertasPorArea, indicadores, porSemana, requierenAtencion } from "../_lib/metricas";
import { useFolio } from "../_lib/store";

const diaLargo = new Intl.DateTimeFormat("es-SV", { weekday: "long", day: "numeric", month: "long" });

export function Resumen() {
  const ahora = useAhora();
  const sesion = useFolio((s) => s.sesion)!;
  const solicitudes = useFolio((s) => s.solicitudes);

  // El analista ve primero lo suyo; supervisión y administración ven al equipo completo.
  const propias = sesion.rol === "Analista";
  const base = useMemo(
    () => (propias ? solicitudes.filter((s) => s.asignadoA === sesion.id) : solicitudes),
    [propias, solicitudes, sesion.id],
  );
  const atencion = useMemo(() => requierenAtencion(base, ahora), [base, ahora]);
  const kpi = useMemo(() => indicadores(solicitudes, ahora), [solicitudes, ahora]);
  const semanal = useMemo(() => porSemana(solicitudes, ahora), [solicitudes, ahora]);
  const areas = useMemo(() => abiertasPorArea(solicitudes), [solicitudes]);

  if (!ahora) return null;

  return (
    <div className="space-y-10">
      <header>
        <p className="text-sm text-muted-foreground first-letter:uppercase">{diaLargo.format(ahora)}</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight">Hola, {sesion.nombre.split(" ")[0]}</h1>
      </header>

      <section aria-labelledby="titulo-atencion">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="titulo-atencion" className="text-lg font-semibold">
              Requieren atención hoy
            </h2>
            <p className="text-sm text-muted-foreground">
              {propias ? "Tus solicitudes" : "Solicitudes del equipo"} vencidas o que vencen en las próximas 24 horas
            </p>
          </div>
          <Link
            href={`/proyectos/dashboard/panel/solicitudes?vista=atencion${propias ? "&asignadas=mias" : ""}`}
            className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
          >
            Ver todas ({atencion.length})
          </Link>
        </div>

        {atencion.length === 0 ? (
          <p className="mt-4 rounded-xl border border-dashed p-6 text-sm text-muted-foreground">
            Nada pendiente por vencer. Revisa las solicitudes nuevas sin asignar en la lista de solicitudes.
          </p>
        ) : (
          <ul className="mt-4 divide-y rounded-xl border bg-card">
            {atencion.slice(0, 5).map((s) => (
              <li key={s.id}>
                <Link
                  href={`/proyectos/dashboard/panel/solicitudes/${s.id}`}
                  className="grid gap-2 px-5 py-4 transition-colors hover:bg-muted/50 sm:grid-cols-[6rem_1fr_auto_11rem] sm:items-center sm:gap-4"
                >
                  <span className="font-mono text-sm text-muted-foreground">{s.id}</span>
                  <span className="min-w-0">
                    <span className="block truncate font-medium">{s.titulo}</span>
                    <span className="text-sm text-muted-foreground">{s.area}</span>
                  </span>
                  <span className="flex items-center gap-3">
                    <PrioridadTexto prioridad={s.prioridad} />
                    <EstadoBadge estado={s.estado} />
                  </span>
                  <span className="sm:text-right">
                    <VenceTexto solicitud={s} ahora={ahora} />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-label="Indicadores del equipo" className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border bg-border lg:grid-cols-4">
        <Indicador valor={kpi.abiertas} etiqueta="Abiertas" detalle="Nuevas, en proceso y en espera" />
        <Indicador
          valor={kpi.vencidas}
          etiqueta="Vencidas"
          detalle="Fuera del tiempo comprometido"
          icono={kpi.vencidas > 0 ? <TriangleAlert className="size-4 text-[var(--estado-critico)]" aria-hidden /> : null}
        />
        <Indicador valor={`${kpi.cumplimientoSla} %`} etiqueta="Resueltas a tiempo" detalle={`${kpi.resueltas30} resueltas en 30 días`} />
        <Indicador
          valor={`${kpi.promedioDias.toLocaleString("es-SV", { maximumFractionDigits: 1 })} días`}
          etiqueta="Tiempo medio de resolución"
          detalle="Últimos 30 días"
        />
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <GraficaSemanal datos={semanal} />
        <GraficaAreas datos={areas} />
      </div>
    </div>
  );
}

function Indicador({ valor, etiqueta, detalle, icono }: { valor: string | number; etiqueta: string; detalle: string; icono?: React.ReactNode }) {
  return (
    <div className="bg-card p-5">
      <p className="flex items-center gap-2 text-sm font-medium">
        {icono}
        {etiqueta}
      </p>
      <p className="mt-2 text-3xl font-semibold tabular-nums tracking-tight">{valor}</p>
      <p className="mt-1 text-xs text-muted-foreground">{detalle}</p>
    </div>
  );
}
