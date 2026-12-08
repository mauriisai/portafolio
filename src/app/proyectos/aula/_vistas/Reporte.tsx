"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { maestrasDe, puedeVerNino, puedeVerPublicacion } from "../_lib/acceso";
import { BASE, edad, grupo, nino as buscarNino, usuario } from "../_lib/catalogo";
import { formatoCorto, formatoMes, useAhora } from "../_lib/fechas";
import { asistenciaDe, progresoDe } from "../_lib/metricas";
import { useAula, useYo } from "../_lib/store";
import { Marca } from "../_components/Marca";
import { MateriaChip, NivelBarra } from "../_components/insignias";
import { MedioMiniatura } from "../_components/Medio";

// Rango [inicio, fin) del mes que está `atras` meses antes del actual.
function rangoMes(ahora: number, atras: number) {
  const d = new Date(ahora);
  const inicio = new Date(d.getFullYear(), d.getMonth() - atras, 1).getTime();
  const fin = new Date(d.getFullYear(), d.getMonth() - atras + 1, 1).getTime();
  return { inicio, fin };
}

// Reporte mensual listo para imprimir o guardar como PDF desde el navegador.
export function Reporte() {
  const { id } = useParams<{ id: string }>();
  const yo = useYo();
  const ahora = useAhora();
  const publicaciones = useAula((s) => s.publicaciones);
  const sesiones = useAula((s) => s.sesiones);
  const avances = useAula((s) => s.avances);
  const [atras, setAtras] = useState(0);
  const n = buscarNino(id);

  if (!ahora) return null;
  if (!n || !puedeVerNino(yo, id)) return <p className="py-16 text-center text-muted-foreground">No tienes acceso a este reporte.</p>;

  const { inicio, fin } = rangoMes(ahora, atras);
  const enMes = (iso: string) => {
    const t = Date.parse(iso);
    return t >= inicio && t < fin;
  };
  const asistencia = asistenciaDe(sesiones, n.id, inicio, fin);
  const actividades = publicaciones
    .filter((p) => p.estado === "publicada" && p.ninos.includes(n.id) && enMes(p.fecha) && puedeVerPublicacion(yo, p))
    .sort((a, b) => a.fecha.localeCompare(b.fecha));
  const progreso = progresoDe(avances, n.id);
  const delMes = avances.filter((a) => a.ninoId === n.id && enMes(a.fecha)).sort((a, b) => a.fecha.localeCompare(b.fecha));
  const materias = [...new Set(maestrasDe(n.id).map((g) => g.materia))];

  return (
    <div className="mx-auto max-w-4xl">
      <div data-no-imprimir className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link href={`${BASE}/panel/ninos/${n.id}`} className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="size-4" aria-hidden />
          Perfil de {n.nombre}
        </Link>
        <div className="flex items-center gap-2">
          <label htmlFor="r-mes" className="sr-only">Mes</label>
          <select id="r-mes" value={atras} onChange={(e) => setAtras(Number(e.target.value))} className="h-9 rounded-lg border border-input bg-card px-3 text-sm capitalize">
            {[0, 1, 2].map((m) => (
              <option key={m} value={m}>{formatoMes(rangoMes(ahora, m).inicio)}</option>
            ))}
          </select>
          <Button onClick={() => window.print()}>
            <Printer aria-hidden />
            Imprimir o guardar PDF
          </Button>
        </div>
      </div>

      <article className="rounded-3xl border bg-card p-6 sm:p-10 print:rounded-none print:border-0 print:p-0">
        <header className="flex flex-wrap items-start justify-between gap-4 border-b pb-6">
          <div>
            <Marca />
            <h1 className="titulo-tz mt-6 text-3xl font-semibold">Reporte de {formatoMes(inicio)}</h1>
            <p className="mt-1 text-lg">{n.nombre} {n.apellido} · {n.grado} · {edad(n, ahora)} años</p>
          </div>
          <div className="text-sm text-muted-foreground sm:text-right">
            {[...new Set(maestrasDe(n.id).map((g) => g.maestraId))].map((m) => (
              <p key={m}>Maestra {usuario(m)?.nombre}</p>
            ))}
            <p className="mt-2">Emitido el {formatoCorto(ahora)}</p>
          </div>
        </header>

        <section className="grid gap-4 border-b py-6 sm:grid-cols-4">
          <Dato valor={asistencia.porcentaje === null ? "—" : `${asistencia.porcentaje}%`} texto="Asistencia" />
          <Dato valor={String(asistencia.total)} texto="Clases del mes" />
          <Dato valor={String(actividades.length)} texto="Actividades compartidas" />
          <Dato valor={String(delMes.length)} texto="Avances registrados" />
        </section>

        <section className="border-b py-6 print:break-inside-avoid">
          <h2 className="titulo-tz text-xl font-semibold">Habilidades</h2>
          <div className="mt-4 grid gap-5 sm:grid-cols-2">
            {materias.map((m) => (
              <div key={m}>
                <MateriaChip materia={m} />
                <ul className="mt-2 space-y-1.5">
                  {progreso.filter((h) => h.actual.materia === m).map(({ actual }) => (
                    <li key={actual.habilidad} className="flex items-center justify-between gap-3 text-sm">
                      <span>{actual.habilidad}</span>
                      <NivelBarra nivel={actual.nivel} />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          {delMes.length > 0 && (
            <div className="mt-6 rounded-xl bg-muted p-4 text-sm">
              <p className="font-semibold">Avances de este mes</p>
              <ul className="mt-2 space-y-1">
                {delMes.map((a) => (
                  <li key={a.id}>
                    {formatoCorto(a.fecha)} · <strong>{a.habilidad}</strong>: {a.nivel}
                    {a.nota && <span className="text-muted-foreground"> — {a.nota}</span>}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        <section className="py-6">
          <h2 className="titulo-tz text-xl font-semibold">Actividades del mes</h2>
          {actividades.length === 0 ? (
            <p className="mt-3 text-sm text-muted-foreground">No hay actividades compartidas en este mes.</p>
          ) : (
            <ul className="mt-4 space-y-4">
              {actividades.map((p) => (
                <li key={p.id} className="flex gap-4 print:break-inside-avoid">
                  {p.medios[0] && (
                    <span className="relative size-24 shrink-0 overflow-hidden rounded-xl bg-muted">
                      <MedioMiniatura medio={p.medios[0]} sizes="96px" />
                    </span>
                  )}
                  <div className="min-w-0">
                    <p className="text-xs text-muted-foreground">{formatoCorto(p.fecha)} · {grupo(p.grupoId)?.nombre}</p>
                    <p className="font-semibold">{p.titulo}</p>
                    <p className="mt-1 line-clamp-2 text-sm text-foreground/80">{p.descripcion}</p>
                    {p.aprendizajes.length > 0 && <p className="mt-1 text-xs text-primary">Trabajamos: {p.aprendizajes.join(", ")}</p>}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </article>
    </div>
  );
}

function Dato({ valor, texto }: { valor: string; texto: string }) {
  return (
    <div>
      <p className="titulo-tz text-3xl font-semibold tabular-nums">{valor}</p>
      <p className="text-sm text-muted-foreground">{texto}</p>
    </div>
  );
}
