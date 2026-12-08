"use client";

import Link from "next/link";
import { useState } from "react";
import { CalendarDays, Clock, Pencil, Plus, Trash2, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { cn } from "@/lib/utils";
import { gruposDe } from "../_lib/acceso";
import { useAvisos } from "../_lib/avisos";
import { BASE, horario, nino } from "../_lib/catalogo";
import { useRegistro } from "../_lib/registro";
import { useAula, useYo } from "../_lib/store";
import type { Grupo } from "../_lib/tipos";
import { DialogoGrupo } from "../_components/FormGrupo";
import { Avatar, BORDE_MATERIA, MateriaChip, ModalidadTexto } from "../_components/insignias";
import { SoloMaestra } from "../_components/SoloMaestra";

export function Grupos() {
  return (
    <SoloMaestra>
      <ListaGrupos />
    </SoloMaestra>
  );
}

function ListaGrupos() {
  const yo = useYo();
  const sesiones = useAula((s) => s.sesiones);
  const publicaciones = useAula((s) => s.publicaciones);
  const [editando, setEditando] = useState<Grupo | "nuevo" | null>(null);
  const [eliminando, setEliminando] = useState<Grupo | null>(null);
  const grupos = gruposDe(yo);

  // Un grupo con clases registradas o publicaciones conserva su historial: no se elimina.
  const conHistorial = (g: Grupo) => sesiones.some((s) => s.grupoId === g.id) || publicaciones.some((p) => p.grupoId === g.id);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="titulo-tz text-3xl font-semibold">Grupos</h1>
          <p className="mt-1 text-muted-foreground">Tus clases recurrentes: horario, modalidad y alumnos de cada una.</p>
        </div>
        <Button size="lg" className="px-4" onClick={() => setEditando("nuevo")}>
          <Plus aria-hidden />
          Nuevo grupo
        </Button>
      </div>

      {grupos.length === 0 ? (
        <p className="mt-8 rounded-2xl border border-dashed border-input bg-card px-6 py-12 text-center text-muted-foreground">
          Todavía no tienes grupos. Crea el primero para que aparezca en tu calendario.
        </p>
      ) : (
        <ul className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {grupos.map((g) => {
            const alumnos = g.ninos.map((id) => nino(id)).filter((n) => n !== undefined);
            return (
              <li key={g.id} className={cn("flex flex-col rounded-2xl border-t-4 bg-card p-5 shadow-xs ring-1 ring-foreground/10", BORDE_MATERIA[g.materia])}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <MateriaChip materia={g.materia} />
                  <ModalidadTexto modalidad={g.modalidad} />
                </div>
                <h2 className="titulo-tz mt-3 text-xl font-semibold">{g.nombre}</h2>
                <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
                  <Clock className="size-3.5" aria-hidden />
                  {horario(g)}
                </p>
                <p className="mt-4 flex items-center gap-1.5 text-sm font-semibold">
                  <Users className="size-4 text-muted-foreground" aria-hidden />
                  {alumnos.length === 1 ? "1 alumno" : `${alumnos.length} alumnos`}
                </p>
                {alumnos.length > 0 ? (
                  <ul className="mt-2 flex flex-wrap gap-1.5">
                    {alumnos.map((n) => (
                      <li key={n.id}>
                        <Link href={`${BASE}/panel/ninos/${n.id}`} className="flex items-center gap-1.5 rounded-full border bg-background py-0.5 pl-0.5 pr-2.5 text-xs font-semibold hover:border-primary/50">
                          <Avatar id={n.id} nombre={`${n.nombre} ${n.apellido}`} className="size-5 text-[9px]" />
                          {n.nombre}
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-2 text-xs text-muted-foreground">Sin alumnos todavía.</p>
                )}
                <div className="mt-auto flex flex-wrap items-center gap-2 pt-5">
                  <Button variant="outline" size="sm" onClick={() => setEditando(g)}>
                    <Pencil aria-hidden />
                    Editar
                  </Button>
                  {!conHistorial(g) && (
                    <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive" onClick={() => setEliminando(g)}>
                      <Trash2 aria-hidden />
                      Eliminar
                    </Button>
                  )}
                  <Link href={`${BASE}/panel/clases`} className="ml-auto inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline">
                    <CalendarDays className="size-3.5" aria-hidden />
                    Calendario
                  </Link>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <DialogoGrupo abierto={editando !== null} grupo={editando === "nuevo" ? null : editando} onCerrar={() => setEditando(null)} />
      <ConfirmarEliminarGrupo grupo={eliminando} onCerrar={() => setEliminando(null)} />
    </div>
  );
}

function ConfirmarEliminarGrupo({ grupo, onCerrar }: { grupo: Grupo | null; onCerrar: () => void }) {
  const eliminar = useRegistro((s) => s.eliminarGrupo);
  const avisar = useAvisos((s) => s.avisar);

  return (
    <AlertDialog open={grupo !== null} onOpenChange={(v) => !v && onCerrar()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>¿Eliminar “{grupo?.nombre}”?</AlertDialogTitle>
          <AlertDialogDescription>
            Sale de tu calendario. Los alumnos no se borran: siguen en el padrón con sus otros grupos.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            onClick={() => {
              if (!grupo) return;
              eliminar(grupo.id);
              avisar(`Grupo eliminado: ${grupo.nombre}`);
              onCerrar();
            }}
          >
            Eliminar
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
