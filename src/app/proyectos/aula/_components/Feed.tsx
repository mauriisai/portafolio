"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { ImagePlus } from "lucide-react";
import { cn } from "@/lib/utils";
import { gruposDe, ninosDe, puedeVerPublicacion } from "../_lib/acceso";
import { BASE, grupo } from "../_lib/catalogo";
import { useAula, useYo } from "../_lib/store";
import { MATERIAS, type Materia, type Publicacion } from "../_lib/tipos";
import { ConfirmarEliminar } from "./ConfirmarEliminar";
import { Avatar } from "./insignias";
import { TarjetaPublicacion } from "./TarjetaPublicacion";

const selectClase = "h-9 rounded-lg border border-input bg-card px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/20";

// Publicaciones visibles para el usuario, con filtros por niño, grupo, materia y estado.
export function Feed({ ninoFijo }: { ninoFijo?: string }) {
  const yo = useYo();
  const todas = useAula((s) => s.publicaciones);
  const destacada = useSearchParams().get("publicacion");
  const [nino, setNino] = useState<string>("todos");
  const [materia, setMateria] = useState<Materia | "todas">("todas");
  const [grupoId, setGrupoId] = useState("todos");
  const [estado, setEstado] = useState<"todas" | Publicacion["estado"]>("todas");
  const [eliminando, setEliminando] = useState<Publicacion | null>(null);

  const misNinos = ninosDe(yo);
  const misGrupos = gruposDe(yo);
  const filtroNino = ninoFijo ?? nino;

  const lista = useMemo(
    () =>
      todas
        .filter((p) => puedeVerPublicacion(yo, p))
        .filter((p) => filtroNino === "todos" || p.ninos.includes(filtroNino))
        .filter((p) => materia === "todas" || grupo(p.grupoId)?.materia === materia)
        .filter((p) => grupoId === "todos" || p.grupoId === grupoId)
        .filter((p) => estado === "todas" || p.estado === estado)
        // Borradores primero; luego, lo más reciente.
        .sort((a, b) => (a.estado === b.estado ? b.fecha.localeCompare(a.fecha) : a.estado === "borrador" ? -1 : 1)),
    [todas, yo, filtroNino, materia, grupoId, estado],
  );

  const hayFiltros = nino !== "todos" || materia !== "todas" || grupoId !== "todos" || estado !== "todas";

  return (
    <div>
      {/* Selector de niño: los encargados con varios hijos cambian de uno a otro con un toque. */}
      {!ninoFijo && yo.rol === "Encargado" && misNinos.length > 1 && (
        <div role="group" aria-label="Ver actividades de" className="mb-4 flex gap-2 overflow-x-auto pb-1">
          {[{ id: "todos", nombre: "Todos" }, ...misNinos].map((n) => (
            <button
              key={n.id}
              type="button"
              aria-pressed={nino === n.id}
              onClick={() => setNino(n.id)}
              className={cn(
                "inline-flex shrink-0 items-center gap-2 rounded-full border bg-card py-1 pl-1 pr-4 text-sm font-semibold transition-colors hover:border-primary/50",
                n.id === "todos" && "pl-4",
                nino === n.id && "border-primary bg-primary text-primary-foreground hover:border-primary",
              )}
            >
              {n.id !== "todos" && <Avatar id={n.id} nombre={n.nombre} className="size-7" />}
              {n.nombre}
            </button>
          ))}
        </div>
      )}

      <div className="mb-6 flex flex-wrap items-center gap-2">
        <label className="sr-only" htmlFor="f-materia">Materia</label>
        <select id="f-materia" value={materia} onChange={(e) => setMateria(e.target.value as Materia | "todas")} className={selectClase}>
          <option value="todas">Todas las materias</option>
          {MATERIAS.map((m) => <option key={m}>{m}</option>)}
        </select>
        {yo.rol === "Maestra" && (
          <>
            <label className="sr-only" htmlFor="f-grupo">Grupo</label>
            <select id="f-grupo" value={grupoId} onChange={(e) => setGrupoId(e.target.value)} className={selectClase}>
              <option value="todos">Todos los grupos</option>
              {misGrupos.map((g) => <option key={g.id} value={g.id}>{g.nombre}</option>)}
            </select>
            {!ninoFijo && (
              <>
                <label className="sr-only" htmlFor="f-nino">Niño</label>
                <select id="f-nino" value={nino} onChange={(e) => setNino(e.target.value)} className={selectClase}>
                  <option value="todos">Todos los niños</option>
                  {misNinos.map((n) => <option key={n.id} value={n.id}>{n.nombre} {n.apellido}</option>)}
                </select>
              </>
            )}
            <label className="sr-only" htmlFor="f-estado">Estado</label>
            <select id="f-estado" value={estado} onChange={(e) => setEstado(e.target.value as typeof estado)} className={selectClase}>
              <option value="todas">Publicadas y borradores</option>
              <option value="publicada">Publicadas</option>
              <option value="borrador">Borradores</option>
            </select>
          </>
        )}
        <span className="ml-auto text-sm text-muted-foreground" aria-live="polite">
          {lista.length} {lista.length === 1 ? "actividad" : "actividades"}
        </span>
      </div>

      {lista.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-input bg-card px-6 py-14 text-center">
          <p className="titulo-tz text-xl font-semibold">{hayFiltros ? "Nada con estos filtros" : "Todavía no hay actividades"}</p>
          <p className="mt-2 text-sm text-muted-foreground">
            {yo.rol === "Maestra" ? "Comparte la primera actividad de tus clases con las familias." : "Cuando la maestra comparta una actividad aparecerá aquí."}
          </p>
          {yo.rol === "Maestra" && (
            <Link href={`${BASE}/panel/publicar`} className="mt-6 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">
              <ImagePlus className="size-4" aria-hidden />
              Publicar actividad
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          {lista.map((p) => (
            <TarjetaPublicacion key={p.id} publicacion={p} destacada={destacada === p.id} onEliminar={setEliminando} />
          ))}
        </div>
      )}

      <ConfirmarEliminar publicacion={eliminando} onCerrar={() => setEliminando(null)} />
    </div>
  );
}
