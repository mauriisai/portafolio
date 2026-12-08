"use client";

import Link from "next/link";
import { CalendarClock, Sparkles } from "lucide-react";
import { ninosDe } from "../_lib/acceso";
import { BASE, grupos as todosLosGrupos } from "../_lib/catalogo";
import { clasesEntre, DIA, formatoCorto, formatoDia, formatoHora, sumarDias, useAhora } from "../_lib/fechas";
import { asistenciaDe, progresoDe } from "../_lib/metricas";
import { useAula, useYo } from "../_lib/store";
import { Avatar, ModalidadTexto } from "../_components/insignias";
import { Feed } from "../_components/Feed";

export function InicioEncargado() {
  const yo = useYo();
  const ahora = useAhora();
  const sesiones = useAula((s) => s.sesiones);
  const avances = useAula((s) => s.avances);
  if (!ahora) return null;

  const hijos = ninosDe(yo);

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_20rem]">
      <div className="min-w-0">
        <p className="text-sm font-semibold capitalize text-muted-foreground">{formatoDia(ahora)}</p>
        <h1 className="titulo-tz mt-1 text-3xl font-semibold sm:text-4xl">Hola, {yo.nombre.split(" ")[0]}</h1>
        <p className="mt-2 text-muted-foreground">Esto es lo que han hecho en sus clases.</p>
        <div className="mt-8">
          <Feed />
        </div>
      </div>

      {/* Resumen por niño: próxima clase, asistencia y el avance más reciente. */}
      <aside aria-label="Resumen de mis hijos" className="order-first space-y-4 lg:order-none lg:sticky lg:top-24 lg:self-start">
        {hijos.map((n) => {
          const grupos = todosLosGrupos().filter((g) => g.ninos.includes(n.id));
          const proxima = clasesEntre(grupos, ahora, sumarDias(ahora, 8)).find((c) => c.inicio > ahora);
          const asistencia = asistenciaDe(sesiones, n.id, ahora - 30 * DIA);
          const logro = progresoDe(avances, n.id)
            .map((h) => h.actual)
            .filter((a) => a.nivel === "Logrado" || a.nivel === "Destacado")
            .sort((a, b) => b.fecha.localeCompare(a.fecha))[0];
          return (
            <Link key={n.id} href={`${BASE}/panel/ninos/${n.id}`} className="block rounded-2xl border bg-card p-5 transition-colors hover:border-primary/40">
              <div className="flex items-center gap-3">
                <Avatar id={n.id} nombre={`${n.nombre} ${n.apellido}`} className="size-11 text-sm" />
                <div>
                  <p className="font-bold">{n.nombre}</p>
                  <p className="text-xs text-muted-foreground">{n.grado} · {grupos.length} {grupos.length === 1 ? "clase" : "clases"}</p>
                </div>
                <div className="ml-auto text-right">
                  <p className="titulo-tz text-2xl font-semibold tabular-nums">{asistencia.porcentaje ?? "—"}{asistencia.porcentaje !== null && "%"}</p>
                  <p className="text-[11px] text-muted-foreground">asistencia del mes</p>
                </div>
              </div>
              {proxima && (
                <p className="mt-4 flex items-start gap-2 text-sm">
                  <CalendarClock className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                  <span>
                    <span className="font-semibold">{proxima.grupo.nombre}</span>
                    <span className="block text-xs capitalize text-muted-foreground">
                      {formatoDia(proxima.inicio)}, {formatoHora(proxima.inicio)}
                    </span>
                    <ModalidadTexto modalidad={proxima.grupo.modalidad} />
                  </span>
                </p>
              )}
              {logro && (
                <p className="mt-3 flex items-start gap-2 rounded-xl bg-tz-arte/60 p-3 text-sm">
                  <Sparkles className="mt-0.5 size-4 shrink-0 text-tz-arte-texto" aria-hidden />
                  <span>
                    <span className="font-semibold">{logro.nivel}:</span> {logro.habilidad}
                    <span className="block text-xs text-muted-foreground">{formatoCorto(logro.fecha)}</span>
                  </span>
                </p>
              )}
            </Link>
          );
        })}
      </aside>
    </div>
  );
}
