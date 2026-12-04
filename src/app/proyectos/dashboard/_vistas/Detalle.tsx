"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ArrowLeft, MessageSquare, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ConfirmarEliminar } from "../_components/ConfirmarEliminar";
import { FormSolicitud, selectNativo } from "../_components/FormSolicitud";
import { Avatar, EstadoBadge, PrioridadTexto, VenceTexto } from "../_components/indicadores";
import { useAvisos } from "../_lib/avisos";
import { formatoLargo, useAhora } from "../_lib/fechas";
import { permisos } from "../_lib/permisos";
import { useFolio } from "../_lib/store";
import { ESTADOS, SLA_DIAS, type Estado } from "../_lib/tipos";
import { ASIGNABLES, nombreDe } from "../_lib/usuarios";

export function Detalle() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const ahora = useAhora();
  const sesion = useFolio((s) => s.sesion)!;
  const solicitud = useFolio((s) => s.solicitudes.find((x) => x.id === id));
  const cambiarEstado = useFolio((s) => s.cambiarEstado);
  const asignar = useFolio((s) => s.asignar);
  const comentar = useFolio((s) => s.comentar);
  const avisar = useAvisos((s) => s.avisar);

  const [editando, setEditando] = useState(false);
  const [eliminando, setEliminando] = useState(false);
  const [comentario, setComentario] = useState("");
  const [errorComentario, setErrorComentario] = useState("");

  if (!ahora) return null;

  if (!solicitud) {
    return (
      <div className="py-16 text-center">
        <h1 className="text-xl font-semibold">No encontramos la solicitud {id}</h1>
        <p className="mt-2 text-muted-foreground">Puede que se haya eliminado o que el número no exista.</p>
        <Link href="/proyectos/dashboard/panel/solicitudes" className="mt-6 inline-block text-primary underline underline-offset-4">
          Volver a solicitudes
        </Link>
      </div>
    );
  }

  const puedeEstado = permisos.cambiarEstado(sesion, solicitud);
  const puedeAsignar = permisos.asignar(sesion);

  const enviarComentario = (ev: FormEvent) => {
    ev.preventDefault();
    if (comentario.trim().length < 3) {
      setErrorComentario("Escribe un comentario antes de publicarlo.");
      return;
    }
    comentar(solicitud.id, comentario.trim());
    setComentario("");
    setErrorComentario("");
    avisar("Comentario publicado");
  };

  return (
    <div className="space-y-8">
      <Link href="/proyectos/dashboard/panel/solicitudes" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" aria-hidden />
        Solicitudes
      </Link>

      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="font-mono text-sm text-muted-foreground">{solicitud.id}</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight">{solicitud.titulo}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <EstadoBadge estado={solicitud.estado} />
            <PrioridadTexto prioridad={solicitud.prioridad} />
            <VenceTexto solicitud={solicitud} ahora={ahora} />
          </div>
        </div>
        <div className="flex gap-2">
          {permisos.editar(sesion, solicitud) && (
            <Button variant="outline" onClick={() => setEditando(true)}>
              <Pencil aria-hidden />
              Editar
            </Button>
          )}
          {permisos.eliminar(sesion) && (
            <Button variant="destructive" onClick={() => setEliminando(true)}>
              <Trash2 aria-hidden />
              Eliminar
            </Button>
          )}
        </div>
      </header>

      <div className="grid gap-8 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-8">
          <section className="rounded-xl border bg-card p-6">
            <h2 className="font-semibold">Descripción</h2>
            <p className="mt-3 max-w-prose leading-relaxed">{solicitud.descripcion}</p>
          </section>

          <section aria-labelledby="titulo-historial">
            <h2 id="titulo-historial" className="font-semibold">
              Historial
            </h2>
            <ol className="mt-4 space-y-0">
              {[...solicitud.historial].reverse().map((e) => (
                <li key={e.id} className="relative flex gap-4 pb-6 last:pb-0">
                  <span className="absolute left-[13px] top-8 bottom-0 w-px bg-border" aria-hidden />
                  <Avatar nombre={e.autor} />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm">
                      <span className="font-medium">{e.autor}</span>{" "}
                      {e.tipo === "comentario" ? <span className="text-muted-foreground">comentó</span> : <span>{e.texto.charAt(0).toLowerCase() + e.texto.slice(1)}</span>}
                    </p>
                    <p className="text-xs text-muted-foreground">{formatoLargo(e.fecha)}</p>
                    {e.tipo === "comentario" && <p className="mt-2 rounded-lg border bg-card p-3 text-sm leading-relaxed">{e.texto}</p>}
                  </div>
                </li>
              ))}
            </ol>

            <form onSubmit={enviarComentario} className="mt-6 grid gap-2 rounded-xl border bg-card p-4">
              <Label htmlFor="comentario">Agregar comentario</Label>
              <Textarea
                id="comentario"
                rows={3}
                value={comentario}
                onChange={(e) => setComentario(e.target.value)}
                aria-invalid={Boolean(errorComentario)}
                aria-describedby={errorComentario ? "error-comentario" : undefined}
                placeholder="Actualiza al equipo o al solicitante sobre el avance"
              />
              {errorComentario && (
                <p id="error-comentario" className="text-xs text-destructive">
                  {errorComentario}
                </p>
              )}
              <Button type="submit" className="justify-self-end">
                <MessageSquare aria-hidden />
                Publicar comentario
              </Button>
            </form>
          </section>
        </div>

        <aside className="h-fit space-y-5 rounded-xl border bg-card p-5 text-sm">
          <div className="grid gap-1.5">
            <Label htmlFor="estado">Estado</Label>
            {puedeEstado ? (
              <select
                id="estado"
                className={selectNativo}
                value={solicitud.estado}
                onChange={(e) => {
                  cambiarEstado(solicitud.id, e.target.value as Estado);
                  avisar(`Estado cambiado a ${e.target.value}`);
                }}
              >
                {ESTADOS.map((e) => (
                  <option key={e}>{e}</option>
                ))}
              </select>
            ) : (
              <p className="text-muted-foreground">Solo la persona asignada o la supervisión pueden cambiar el estado.</p>
            )}
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="responsable">Responsable</Label>
            {puedeAsignar ? (
              <select
                id="responsable"
                className={selectNativo}
                value={solicitud.asignadoA ?? ""}
                onChange={(e) => {
                  const valor = e.target.value || null;
                  asignar(solicitud.id, valor);
                  avisar(valor ? `Asignada a ${nombreDe(valor)}` : "Asignación quitada");
                }}
              >
                <option value="">Sin asignar</option>
                {ASIGNABLES.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.nombre}
                  </option>
                ))}
              </select>
            ) : (
              <p>{nombreDe(solicitud.asignadoA)}</p>
            )}
          </div>

          <dl className="grid gap-3 border-t pt-5">
            {[
              ["Área", solicitud.area],
              ["Solicitante", solicitud.solicitante],
              ["Creada", formatoLargo(solicitud.creada)],
              ["Vence", `${formatoLargo(solicitud.vence)} (${SLA_DIAS[solicitud.prioridad]} ${SLA_DIAS[solicitud.prioridad] === 1 ? "día" : "días"} de plazo)`],
              ...(solicitud.resuelta ? [["Resuelta", formatoLargo(solicitud.resuelta)]] : []),
            ].map(([k, v]) => (
              <div key={k}>
                <dt className="text-muted-foreground">{k}</dt>
                <dd className="mt-0.5">{v}</dd>
              </div>
            ))}
          </dl>
        </aside>
      </div>

      {editando && <FormSolicitud abierto solicitud={solicitud} onCambio={setEditando} />}
      <ConfirmarEliminar
        solicitud={eliminando ? solicitud : null}
        onCerrar={() => setEliminando(false)}
        onEliminada={() => router.push("/proyectos/dashboard/panel/solicitudes")}
      />
    </div>
  );
}
