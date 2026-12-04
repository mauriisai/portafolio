"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight, Ellipsis, Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { ConfirmarEliminar } from "../_components/ConfirmarEliminar";
import { FormSolicitud, selectNativo } from "../_components/FormSolicitud";
import { Avatar, EstadoBadge, PrioridadTexto, VenceTexto } from "../_components/indicadores";
import { useAhora, vencimiento } from "../_lib/fechas";
import { permisos } from "../_lib/permisos";
import { useFolio } from "../_lib/store";
import { AREAS, ESTADOS, ESTADOS_ABIERTOS, PRIORIDADES, type Solicitud } from "../_lib/tipos";
import { nombreDe } from "../_lib/usuarios";

const POR_PAGINA = 10;
type Campo = "id" | "prioridad" | "vence";
type Orden = { campo: Campo; dir: "asc" | "desc" };

const comparar: Record<Campo, (a: Solicitud, b: Solicitud) => number> = {
  id: (a, b) => Number(a.id.slice(4)) - Number(b.id.slice(4)),
  prioridad: (a, b) => PRIORIDADES.indexOf(a.prioridad) - PRIORIDADES.indexOf(b.prioridad),
  vence: (a, b) => Date.parse(a.vence) - Date.parse(b.vence),
};

// Encabezado de columna ordenable; aria-sort indica el orden actual a los lectores de pantalla.
function Encabezado({
  campo,
  orden,
  onOrdenar,
  children,
  className,
}: { campo: Campo; orden: Orden; onOrdenar: (c: Campo) => void; children: React.ReactNode; className?: string }) {
  const activo = orden.campo === campo;
  const Icono = !activo ? ArrowUpDown : orden.dir === "asc" ? ArrowUp : ArrowDown;
  return (
    <th scope="col" aria-sort={activo ? (orden.dir === "asc" ? "ascending" : "descending") : "none"} className={cn("px-3 py-2.5 font-medium", className)}>
      <button type="button" onClick={() => onOrdenar(campo)} className="inline-flex items-center gap-1 hover:text-foreground">
        {children}
        <Icono className={cn("size-3.5", !activo && "opacity-40")} aria-hidden />
      </button>
    </th>
  );
}

export function Solicitudes() {
  return (
    <Suspense>
      <ListaSolicitudes />
    </Suspense>
  );
}

function ListaSolicitudes() {
  const router = useRouter();
  const params = useSearchParams();
  const ahora = useAhora();
  const sesion = useFolio((s) => s.sesion)!;
  const solicitudes = useFolio((s) => s.solicitudes);

  const [texto, setTexto] = useState("");
  const [estado, setEstado] = useState(params.get("vista") === "atencion" ? "abiertas" : "todos");
  const [prioridad, setPrioridad] = useState("todas");
  const [area, setArea] = useState("todas");
  const [soloMias, setSoloMias] = useState(params.get("asignadas") === "mias");
  const [soloAtencion, setSoloAtencion] = useState(params.get("vista") === "atencion");
  const [orden, setOrden] = useState<Orden>({ campo: "id", dir: "desc" });
  const [pagina, setPagina] = useState(1);
  const [formAbierto, setFormAbierto] = useState(false);
  const [editando, setEditando] = useState<Solicitud | null>(null);
  const [aEliminar, setAEliminar] = useState<Solicitud | null>(null);

  const filtradas = useMemo(() => {
    const q = texto.trim().toLowerCase();
    return solicitudes
      .filter((s) => {
        if (q && ![s.id, s.titulo, s.solicitante].some((v) => v.toLowerCase().includes(q))) return false;
        if (estado === "abiertas" && !ESTADOS_ABIERTOS.includes(s.estado)) return false;
        if (estado !== "todos" && estado !== "abiertas" && s.estado !== estado) return false;
        if (prioridad !== "todas" && s.prioridad !== prioridad) return false;
        if (area !== "todas" && s.area !== area) return false;
        if (soloMias && s.asignadoA !== sesion.id) return false;
        if (soloAtencion && !["vencida", "hoy"].includes(vencimiento(s, ahora))) return false;
        return true;
      })
      .sort((a, b) => comparar[orden.campo](a, b) * (orden.dir === "asc" ? 1 : -1));
  }, [solicitudes, texto, estado, prioridad, area, soloMias, soloAtencion, orden, sesion.id, ahora]);

  const totalPaginas = Math.max(1, Math.ceil(filtradas.length / POR_PAGINA));
  const paginaActual = Math.min(pagina, totalPaginas);
  const visibles = filtradas.slice((paginaActual - 1) * POR_PAGINA, paginaActual * POR_PAGINA);

  // Cualquier cambio de filtro vuelve a la primera página.
  const filtro = <T,>(set: (v: T) => void) => (v: T) => {
    set(v);
    setPagina(1);
  };

  const hayFiltros = texto || estado !== "todos" || prioridad !== "todas" || area !== "todas" || soloMias || soloAtencion;
  const limpiar = () => {
    setTexto("");
    setEstado("todos");
    setPrioridad("todas");
    setArea("todas");
    setSoloMias(false);
    setSoloAtencion(false);
    setPagina(1);
  };

  const ordenarPor = (campo: Campo) =>
    setOrden((o) => ({ campo, dir: o.campo === campo && o.dir === "asc" ? "desc" : "asc" }));

  if (!ahora) return null;

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Solicitudes</h1>
          <p className="mt-1 text-sm text-muted-foreground">{solicitudes.length} registradas en total</p>
        </div>
        <Button onClick={() => setFormAbierto(true)}>
          <Plus aria-hidden />
          Nueva solicitud
        </Button>
      </header>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input
            type="search"
            aria-label="Buscar por número, título o solicitante"
            placeholder="Buscar por número, título o solicitante"
            value={texto}
            onChange={(e) => filtro(setTexto)(e.target.value)}
            className="bg-card pl-8"
          />
        </div>
        <select aria-label="Estado" className={cn(selectNativo, "w-auto")} value={estado} onChange={(e) => filtro(setEstado)(e.target.value)}>
          <option value="todos">Todos los estados</option>
          <option value="abiertas">Solo abiertas</option>
          {ESTADOS.map((e) => (
            <option key={e}>{e}</option>
          ))}
        </select>
        <select aria-label="Prioridad" className={cn(selectNativo, "w-auto")} value={prioridad} onChange={(e) => filtro(setPrioridad)(e.target.value)}>
          <option value="todas">Todas las prioridades</option>
          {PRIORIDADES.map((p) => (
            <option key={p}>{p}</option>
          ))}
        </select>
        <select aria-label="Área" className={cn(selectNativo, "w-auto")} value={area} onChange={(e) => filtro(setArea)(e.target.value)}>
          <option value="todas">Todas las áreas</option>
          {AREAS.map((a) => (
            <option key={a}>{a}</option>
          ))}
        </select>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={soloMias} onChange={(e) => filtro(setSoloMias)(e.target.checked)} className="size-4 accent-primary" />
          Asignadas a mí
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={soloAtencion} onChange={(e) => filtro(setSoloAtencion)(e.target.checked)} className="size-4 accent-primary" />
          Vencidas o por vencer
        </label>
        {hayFiltros && (
          <button type="button" onClick={limpiar} className="text-sm text-primary underline underline-offset-4">
            Limpiar filtros
          </button>
        )}
      </div>

      <div className="overflow-hidden rounded-xl border bg-card">
        <div className="relative overflow-x-auto">
          <table className="w-full min-w-[880px] text-sm">
            <thead className="border-b bg-muted/50 text-left text-muted-foreground">
              <tr>
                <Encabezado campo="id" orden={orden} onOrdenar={ordenarPor} className="w-28">Número</Encabezado>
                <th scope="col" className="px-3 py-2.5 font-medium">Solicitud</th>
                <Encabezado campo="prioridad" orden={orden} onOrdenar={ordenarPor}>Prioridad</Encabezado>
                <th scope="col" className="px-3 py-2.5 font-medium">Estado</th>
                <th scope="col" className="px-3 py-2.5 font-medium">Responsable</th>
                <Encabezado campo="vence" orden={orden} onOrdenar={ordenarPor}>Vencimiento</Encabezado>
                <th scope="col" className="w-12 px-3 py-2.5"><span className="sr-only">Acciones</span></th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {visibles.map((s) => (
                <tr key={s.id} className="transition-colors hover:bg-muted/40">
                  <td className="px-3 py-3 font-mono text-muted-foreground">{s.id}</td>
                  <td className="max-w-80 px-3 py-3">
                    <Link href={`/proyectos/dashboard/panel/solicitudes/${s.id}`} className="block truncate font-medium hover:text-primary hover:underline">
                      {s.titulo}
                    </Link>
                    <span className="text-muted-foreground">{s.area}, de {s.solicitante}</span>
                  </td>
                  <td className="px-3 py-3"><PrioridadTexto prioridad={s.prioridad} /></td>
                  <td className="px-3 py-3"><EstadoBadge estado={s.estado} /></td>
                  <td className="px-3 py-3">
                    {s.asignadoA ? (
                      <span className="flex items-center gap-2">
                        <Avatar nombre={nombreDe(s.asignadoA)} className="size-6 text-[10px]" />
                        {nombreDe(s.asignadoA)}
                      </span>
                    ) : (
                      <span className="text-muted-foreground">Sin asignar</span>
                    )}
                  </td>
                  <td className="px-3 py-3"><VenceTexto solicitud={s} ahora={ahora} /></td>
                  <td className="px-3 py-3">
                    <DropdownMenu>
                      <DropdownMenuTrigger aria-label={`Acciones de ${s.id}`} className="rounded-md p-1.5 hover:bg-muted">
                        <Ellipsis className="size-4" />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => router.push(`/proyectos/dashboard/panel/solicitudes/${s.id}`)}>Ver detalle</DropdownMenuItem>
                        {permisos.editar(sesion, s) && <DropdownMenuItem onClick={() => setEditando(s)}>Editar</DropdownMenuItem>}
                        {permisos.eliminar(sesion) && (
                          <DropdownMenuItem variant="destructive" onClick={() => setAEliminar(s)}>
                            Eliminar
                          </DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filtradas.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="font-medium">Ninguna solicitud coincide con los filtros</p>
            <button type="button" onClick={limpiar} className="mt-2 text-sm text-primary underline underline-offset-4">
              Limpiar filtros
            </button>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t px-4 py-3 text-sm text-muted-foreground">
            <p aria-live="polite">
              Mostrando {(paginaActual - 1) * POR_PAGINA + 1} a {Math.min(paginaActual * POR_PAGINA, filtradas.length)} de {filtradas.length}
            </p>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" disabled={paginaActual === 1} onClick={() => setPagina(paginaActual - 1)}>
                <ChevronLeft aria-hidden />
                Anterior
              </Button>
              <span className="tabular-nums">
                Página {paginaActual} de {totalPaginas}
              </span>
              <Button variant="outline" size="sm" disabled={paginaActual === totalPaginas} onClick={() => setPagina(paginaActual + 1)}>
                Siguiente
                <ChevronRight aria-hidden />
              </Button>
            </div>
          </div>
        )}
      </div>

      {formAbierto && <FormSolicitud abierto onCambio={setFormAbierto} />}
      {editando && <FormSolicitud key={editando.id} abierto solicitud={editando} onCambio={(v) => !v && setEditando(null)} />}
      <ConfirmarEliminar solicitud={aEliminar} onCerrar={() => setAEliminar(null)} />
    </div>
  );
}
