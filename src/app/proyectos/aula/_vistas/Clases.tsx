"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { BookOpenText, Check, ChevronLeft, ChevronRight, ClipboardCheck, Clock, ImagePlus, Settings2, Video } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { gruposDe, ninosDe, permisos } from "../_lib/acceso";
import { useAvisos } from "../_lib/avisos";
import { BASE, DIAS, nino, usuario } from "../_lib/catalogo";
import { clasesEntre, formatoCorto, formatoDia, formatoHora, idSesion, inicioSemana, mismoDia, sumarDias, useAhora } from "../_lib/fechas";
import { useAula, useYo } from "../_lib/store";
import type { Asistencia, Grupo, Sesion } from "../_lib/tipos";
import { Avatar, BORDE_MATERIA, MateriaChip, ModalidadTexto } from "../_components/insignias";

type Clase = { grupo: Grupo; inicio: number };

const ASISTENCIA: { valor: Asistencia; texto: string; clase: string }[] = [
  { valor: "presente", texto: "Presente", clase: "data-[activo=true]:bg-tz-ciencia data-[activo=true]:text-tz-ciencia-texto" },
  { valor: "tarde", texto: "Tarde", clase: "data-[activo=true]:bg-tz-arte data-[activo=true]:text-tz-arte-texto" },
  { valor: "ausente", texto: "Ausente", clase: "data-[activo=true]:bg-tz-lectura data-[activo=true]:text-tz-lectura-texto" },
];

export function Clases() {
  const yo = useYo();
  const ahora = useAhora();
  const params = useSearchParams();
  const sesiones = useAula((s) => s.sesiones);
  const publicaciones = useAula((s) => s.publicaciones);

  // ?clase=grupo.inicio abre directamente el detalle de una clase (enlaces desde el inicio).
  const [abierta, setAbierta] = useState<Clase | null>(() => {
    const [g, t] = (params.get("clase") ?? "").split(".");
    const grupo = gruposDe(yo).find((x) => x.id === g);
    return grupo && Number(t) ? { grupo, inicio: Number(t) } : null;
  });
  const [semana, setSemana] = useState<number | null>(() => (abierta ? inicioSemana(abierta.inicio) : null));

  if (!ahora) return null;
  const lunes = semana ?? inicioSemana(ahora);
  const grupos = gruposDe(yo);
  const clases = clasesEntre(grupos, lunes, sumarDias(lunes, 7));
  const dias = Array.from({ length: 6 }, (_, i) => sumarDias(lunes, i));
  const sesionDe = (c: Clase) => sesiones.find((s) => s.id === idSesion(c.grupo.id, c.inicio));
  const publicada = new Set(publicaciones.filter((p) => p.estado === "publicada").map((p) => p.sesionId));
  const hijos = yo.rol === "Encargado" ? ninosDe(yo) : [];

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="titulo-tz text-3xl font-semibold">Clases</h1>
          <p className="mt-1 text-muted-foreground">
            {yo.rol === "Maestra"
              ? "Tu horario semanal. Abre una clase para pasar asistencia o compartir la actividad."
              : `Horario de ${hijos.map((n) => n.nombre).join(" y ")}. Abre una clase para ver el tema y la asistencia.`}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {permisos.gestionarPadron(yo) && (
            <Link href={`${BASE}/panel/grupos`} className="mr-2 inline-flex h-8 items-center gap-1.5 rounded-lg border bg-background px-2.5 text-sm font-medium hover:bg-muted">
              <Settings2 className="size-4" aria-hidden />
              Grupos
            </Link>
          )}
          <Button variant="outline" size="icon" onClick={() => setSemana(sumarDias(lunes, -7))} aria-label="Semana anterior">
            <ChevronLeft />
          </Button>
          <Button variant="outline" onClick={() => setSemana(null)} disabled={semana === null}>Hoy</Button>
          <Button variant="outline" size="icon" onClick={() => setSemana(sumarDias(lunes, 7))} aria-label="Semana siguiente">
            <ChevronRight />
          </Button>
          <p className="ml-2 min-w-36 text-sm font-semibold" aria-live="polite">
            {formatoCorto(lunes)} – {formatoCorto(dias[5])}
          </p>
        </div>
      </div>

      {/* En escritorio, una columna por día; en móvil, los días se apilan. */}
      <div className="mt-8 grid gap-3 md:grid-cols-6">
        {dias.map((dia) => {
          const delDia = clases.filter((c) => mismoDia(c.inicio, dia));
          const hoy = mismoDia(dia, ahora);
          return (
            <section key={dia} aria-label={formatoDia(dia)} className={cn("rounded-2xl border bg-card/60 p-2.5", hoy && "border-primary/50 bg-accent/40")}>
              <h2 className="flex items-baseline justify-between px-1.5 pb-2 text-sm">
                <span className={cn("font-bold", hoy && "text-primary")}>{DIAS[new Date(dia).getDay()]}</span>
                <span className="text-xs text-muted-foreground">{hoy ? "Hoy" : formatoCorto(dia)}</span>
              </h2>
              {delDia.length === 0 ? (
                <p className="px-1.5 pb-2 text-xs text-muted-foreground">Sin clases</p>
              ) : (
                <ul className="space-y-2">
                  {delDia.map((c) => {
                    const s = sesionDe(c);
                    const fin = c.inicio + c.grupo.minutos * 60_000;
                    const estado = s ? "registrada" : ahora >= fin ? "sin-registro" : ahora >= c.inicio ? "en-curso" : "programada";
                    const presentes = s ? Object.values(s.asistencia).filter((a) => a !== "ausente").length : 0;
                    return (
                      <li key={`${c.grupo.id}-${c.inicio}`}>
                        <button
                          type="button"
                          onClick={() => setAbierta(c)}
                          className={cn(
                            "w-full rounded-xl border-l-4 bg-card p-2.5 text-left shadow-xs transition-shadow hover:shadow-md focus-visible:outline-2 focus-visible:outline-ring",
                            BORDE_MATERIA[c.grupo.materia],
                          )}
                        >
                          <span className="block text-xs font-bold tabular-nums text-muted-foreground">{formatoHora(c.inicio)}</span>
                          <span className="mt-0.5 block text-sm font-bold leading-tight">{c.grupo.nombre}</span>
                          <span className="mt-1 block"><ModalidadTexto modalidad={c.grupo.modalidad} /></span>
                          <span className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
                            {estado === "registrada" && (
                              <span className="inline-flex items-center gap-1 text-tz-ciencia-texto">
                                <Check className="size-3" aria-hidden />
                                {presentes}/{Object.keys(s!.asistencia).length}
                              </span>
                            )}
                            {estado === "en-curso" && <span className="text-tz-coral">En curso</span>}
                            {estado === "sin-registro" && yo.rol === "Maestra" && <span className="text-tz-arte-texto">Pasar asistencia</span>}
                            {s && publicada.has(s.id) && (
                              <span className="inline-flex items-center gap-1 text-primary">
                                <ImagePlus className="size-3" aria-hidden />
                                Actividad
                              </span>
                            )}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          );
        })}
      </div>

      <DetalleClase clase={abierta} sesion={abierta ? sesionDe(abierta) : undefined} ahora={ahora} onCerrar={() => setAbierta(null)} />
    </div>
  );
}

function DetalleClase({ clase, sesion, ahora, onCerrar }: { clase: Clase | null; sesion?: Sesion; ahora: number; onCerrar: () => void }) {
  return (
    <Dialog open={clase !== null} onOpenChange={(v) => !v && onCerrar()}>
      <DialogContent className="max-h-[calc(100svh-2rem)] overflow-y-auto sm:max-w-lg">
        {clase && <Contenido key={`${clase.grupo.id}-${clase.inicio}`} clase={clase} sesion={sesion} ahora={ahora} onCerrar={onCerrar} />}
      </DialogContent>
    </Dialog>
  );
}

function Contenido({ clase, sesion, ahora, onCerrar }: { clase: Clase; sesion?: Sesion; ahora: number; onCerrar: () => void }) {
  const yo = useYo();
  const registrar = useAula((s) => s.registrarSesion);
  const publicacion = useAula((s) => s.publicaciones.find((p) => sesion && p.sesionId === sesion.id && p.estado === "publicada"));
  const avisar = useAvisos((s) => s.avisar);
  const { grupo: g, inicio } = clase;
  const id = idSesion(g.id, inicio);
  const editable = permisos.registrarSesion(yo, g) && ahora >= inicio;
  const fin = inicio + g.minutos * 60_000;

  const [tema, setTema] = useState(sesion?.tema ?? "");
  const [nota, setNota] = useState(sesion?.nota ?? "");
  const [asistencia, setAsistencia] = useState<Record<string, Asistencia>>(
    () => sesion?.asistencia ?? Object.fromEntries(g.ninos.map((n) => [n, "presente" as Asistencia])),
  );
  const [error, setError] = useState("");

  // El encargado solo ve la asistencia de sus propios niños.
  const visibles = yo.rol === "Maestra" ? g.ninos : g.ninos.filter((n) => ninosDe(yo).some((x) => x.id === n));

  const guardar = () => {
    if (tema.trim().length < 3) {
      setError("Escribe el tema de la clase.");
      document.getElementById("c-tema")?.focus();
      return;
    }
    registrar({ id, grupoId: g.id, fecha: new Date(inicio).toISOString(), tema: tema.trim(), asistencia, nota: nota.trim() });
    avisar(sesion ? "Clase actualizada" : "Asistencia registrada", publicacion ? undefined : { href: `${BASE}/panel/publicar?grupo=${g.id}&sesion=${id}`, texto: "Compartir actividad" });
    onCerrar();
  };

  return (
    <>
      <DialogHeader>
        <div className="flex flex-wrap items-center gap-2">
          <MateriaChip materia={g.materia} />
          <ModalidadTexto modalidad={g.modalidad} />
        </div>
        <DialogTitle className="titulo-tz text-2xl font-semibold">{g.nombre}</DialogTitle>
        <DialogDescription className="flex items-center gap-1.5 capitalize">
          <Clock className="size-3.5" aria-hidden />
          {formatoDia(inicio)} · {formatoHora(inicio)} – {formatoHora(fin)} · {usuario(g.maestraId)?.nombre}
        </DialogDescription>
      </DialogHeader>

      {g.modalidad === "En línea" && ahora < fin && (
        <a href="#" onClick={(e) => e.preventDefault()} title="Enlace simulado" className="flex items-center gap-3 rounded-xl border bg-tz-mate/50 p-3 text-sm hover:bg-tz-mate">
          <Video className="size-5 text-tz-mate-texto" aria-hidden />
          <span>
            <span className="block font-semibold text-tz-mate-texto">Sala de la clase en línea</span>
            <span className="text-xs text-muted-foreground">El enlace se habilita 10 minutos antes (simulado)</span>
          </span>
        </a>
      )}

      {editable ? (
        <div className="space-y-4">
          <div>
            <label htmlFor="c-tema" className="text-sm font-semibold">Tema de la clase</label>
            <input
              id="c-tema"
              value={tema}
              maxLength={80}
              onChange={(e) => {
                setTema(e.target.value);
                setError("");
              }}
              aria-invalid={!!error}
              className="mt-1.5 h-10 w-full rounded-lg border border-input bg-card px-3 outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/20 aria-invalid:border-destructive"
            />
            {error && <p className="mt-1 text-sm text-destructive">{error}</p>}
          </div>
          <fieldset>
            <legend className="text-sm font-semibold">Asistencia</legend>
            <ul className="mt-2 divide-y rounded-xl border">
              {g.ninos.map((nid) => {
                const n = nino(nid)!;
                return (
                  <li key={nid} className="flex flex-wrap items-center gap-3 px-3 py-2">
                    <Avatar id={nid} nombre={`${n.nombre} ${n.apellido}`} className="size-7 text-[10px]" />
                    <span className="min-w-0 flex-1 text-sm font-semibold">{n.nombre} {n.apellido}</span>
                    <span role="radiogroup" aria-label={`Asistencia de ${n.nombre}`} className="flex rounded-lg border p-0.5">
                      {ASISTENCIA.map((a) => (
                        <button
                          key={a.valor}
                          type="button"
                          role="radio"
                          aria-checked={asistencia[nid] === a.valor}
                          data-activo={asistencia[nid] === a.valor}
                          onClick={() => setAsistencia((x) => ({ ...x, [nid]: a.valor }))}
                          className={cn("rounded-md px-2 py-1 text-xs font-semibold text-muted-foreground", a.clase)}
                        >
                          {a.texto}
                        </button>
                      ))}
                    </span>
                  </li>
                );
              })}
            </ul>
          </fieldset>
          <div>
            <label htmlFor="c-nota" className="text-sm font-semibold">Nota para las familias <span className="font-normal text-muted-foreground">(opcional)</span></label>
            <textarea
              id="c-nota"
              value={nota}
              rows={2}
              maxLength={300}
              onChange={(e) => setNota(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-input bg-card px-3 py-2 outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/20"
            />
          </div>
        </div>
      ) : sesion ? (
        <div className="space-y-4 text-sm">
          <p>
            <span className="font-semibold">Tema:</span> {sesion.tema}
          </p>
          {sesion.nota && <p className="rounded-xl bg-muted p-3">{sesion.nota}</p>}
          <ul className="space-y-2">
            {visibles.map((nid) => {
              const n = nino(nid)!;
              const a = ASISTENCIA.find((x) => x.valor === sesion.asistencia[nid]);
              return (
                <li key={nid} className="flex items-center gap-3">
                  <Avatar id={nid} nombre={`${n.nombre} ${n.apellido}`} className="size-7 text-[10px]" />
                  <span className="flex-1 font-semibold">{n.nombre}</span>
                  {a && <span data-activo className={cn("rounded-md px-2 py-0.5 text-xs font-semibold", a.clase)}>{a.texto}</span>}
                </li>
              );
            })}
          </ul>
        </div>
      ) : (
        <p className="rounded-xl bg-muted p-4 text-sm text-muted-foreground">
          {ahora < inicio ? "Clase programada. El tema y la asistencia aparecerán cuando se imparta." : "La maestra aún no registra esta clase."}
        </p>
      )}

      <DialogFooter className="gap-2 sm:justify-between">
        {publicacion ? (
          <Link href={`${BASE}/panel${yo.rol === "Maestra" ? "/bitacora" : ""}?publicacion=${publicacion.id}`} className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
            <BookOpenText className="size-4" aria-hidden />
            Ver la actividad compartida
          </Link>
        ) : editable && sesion ? (
          <Link href={`${BASE}/panel/publicar?grupo=${g.id}&sesion=${id}`} className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
            <ImagePlus className="size-4" aria-hidden />
            Compartir actividad
          </Link>
        ) : (
          <span />
        )}
        {editable && (
          <Button onClick={guardar}>
            <ClipboardCheck aria-hidden />
            {sesion ? "Guardar cambios" : "Registrar asistencia"}
          </Button>
        )}
      </DialogFooter>
    </>
  );
}
