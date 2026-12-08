"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Search, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { encargadosDe, ninosDe, permisos } from "../_lib/acceso";
import { BASE, edad, grupos as todosLosGrupos, usuario } from "../_lib/catalogo";
import { DIA, useAhora } from "../_lib/fechas";
import { asistenciaDe } from "../_lib/metricas";
import { useAula, useYo } from "../_lib/store";
import { DialogoNino } from "../_components/FormNino";
import { Avatar, ConsentimientoChip, MateriaChip } from "../_components/insignias";

export function Ninos() {
  const yo = useYo();
  const ahora = useAhora();
  const sesiones = useAula((s) => s.sesiones);
  const [busqueda, setBusqueda] = useState("");
  const router = useRouter();
  const ruta = usePathname();
  const params = useSearchParams();
  // ?nuevo=1 (enlace desde Grupos) abre el registro; se limpia de la URL para no reabrirlo.
  const [registrando, setRegistrando] = useState(() => params.get("nuevo") === "1" && permisos.gestionarPadron(yo));
  useEffect(() => {
    if (params.get("nuevo")) router.replace(ruta, { scroll: false });
  }, [params, router, ruta]);
  if (!ahora) return null;

  const termino = busqueda.trim().toLowerCase();
  const lista = ninosDe(yo).filter((n) => !termino || `${n.nombre} ${n.apellido}`.toLowerCase().includes(termino));
  // Una maestra solo ve los grupos propios de cada niño, no los de otras maestras.
  const gruposVisibles = todosLosGrupos().filter((g) => yo.rol === "Encargado" || g.maestraId === yo.id);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="titulo-tz text-3xl font-semibold">{yo.rol === "Maestra" ? "Alumnos" : "Mis hijos"}</h1>
          <p className="mt-1 text-muted-foreground">
            {yo.rol === "Maestra" ? `${lista.length} niños en tus grupos.` : "Progreso, asistencia y fotos de cada uno."}
          </p>
        </div>
        {permisos.gestionarPadron(yo) && (
          <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
              <label htmlFor="b-nino" className="sr-only">Buscar alumno</label>
              <input
                id="b-nino"
                type="search"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Buscar alumno"
                className="h-10 w-full rounded-lg border border-input bg-card pl-9 pr-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/20"
              />
            </div>
            <Button className="h-10 px-4" onClick={() => setRegistrando(true)}>
              <UserPlus aria-hidden />
              Nuevo alumno
            </Button>
          </div>
        )}
      </div>

      <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {lista.map((n) => {
          const grupos = gruposVisibles.filter((g) => g.ninos.includes(n.id));
          const asistencia = asistenciaDe(sesiones.filter((s) => grupos.some((g) => g.id === s.grupoId)), n.id, ahora - 30 * DIA);
          return (
            <li key={n.id}>
              <Link href={`${BASE}/panel/ninos/${n.id}`} className="flex h-full flex-col rounded-2xl border bg-card p-5 transition-colors hover:border-primary/40">
                <div className="flex items-center gap-3">
                  <Avatar id={n.id} nombre={`${n.nombre} ${n.apellido}`} className="size-12 text-sm" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-bold">{n.nombre} {n.apellido}</p>
                    <p className="text-sm text-muted-foreground">{n.grado} · {edad(n, ahora)} años</p>
                  </div>
                  <div className="text-right">
                    <p className="titulo-tz text-xl font-semibold tabular-nums">{asistencia.porcentaje ?? "—"}{asistencia.porcentaje !== null && "%"}</p>
                    <p className="text-[11px] text-muted-foreground">asistencia</p>
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {grupos.map((g) => <MateriaChip key={g.id} materia={g.materia} />)}
                </div>
                <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-4 text-xs text-muted-foreground">
                  <span>{encargadosDe(n.id).map((v) => `${usuario(v.encargadoId)?.nombre.split(" ")[0]} (${v.parentesco.toLowerCase()})`).join(" · ")}</span>
                  {permisos.verConsentimiento(yo) && <ConsentimientoChip valor={n.consentimiento} />}
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
      {lista.length === 0 && (
        <p className="mt-10 text-center text-muted-foreground">
          {termino ? `No hay alumnos que coincidan con “${busqueda}”.` : "Todavía no hay alumnos en tus grupos."}
        </p>
      )}
      <DialogoNino abierto={registrando} nino={null} onCerrar={() => setRegistrando(false)} />
    </div>
  );
}
