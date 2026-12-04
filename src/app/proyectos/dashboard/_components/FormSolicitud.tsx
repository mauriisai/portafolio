"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAvisos } from "../_lib/avisos";
import { useFolio } from "../_lib/store";
import { AREAS, PRIORIDADES, SLA_DIAS, type DatosSolicitud, type Solicitud } from "../_lib/tipos";

export const selectNativo =
  "h-9 w-full rounded-lg border border-input bg-card px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

type Errores = Partial<Record<keyof DatosSolicitud, string>>;

function validar(d: DatosSolicitud): Errores {
  const e: Errores = {};
  if (d.titulo.trim().length < 6) e.titulo = "Escribe un título de al menos 6 caracteres.";
  if (d.descripcion.trim().length < 15) e.descripcion = "Describe la solicitud con al menos 15 caracteres.";
  if (d.solicitante.trim().length < 3) e.solicitante = "Indica quién hace la solicitud.";
  return e;
}

type Props = { abierto: boolean; onCambio: (abierto: boolean) => void; solicitud?: Solicitud };

// Crea una solicitud nueva o edita una existente (si recibe `solicitud`).
export function FormSolicitud({ abierto, onCambio, solicitud }: Props) {
  const sesion = useFolio((s) => s.sesion)!;
  const crear = useFolio((s) => s.crear);
  const editar = useFolio((s) => s.editar);
  const avisar = useAvisos((s) => s.avisar);

  const [datos, setDatos] = useState<DatosSolicitud>(() =>
    solicitud
      ? { titulo: solicitud.titulo, descripcion: solicitud.descripcion, area: solicitud.area, prioridad: solicitud.prioridad, solicitante: solicitud.solicitante }
      : { titulo: "", descripcion: "", area: sesion.area, prioridad: "Media", solicitante: sesion.nombre },
  );
  const [errores, setErrores] = useState<Errores>({});

  const cambiar = <K extends keyof DatosSolicitud>(k: K, v: DatosSolicitud[K]) => {
    setDatos((d) => ({ ...d, [k]: v }));
    if (errores[k]) setErrores((e) => ({ ...e, [k]: undefined }));
  };

  const guardar = (ev: FormEvent) => {
    ev.preventDefault();
    const e = validar(datos);
    setErrores(e);
    const primero = Object.keys(e)[0];
    if (primero) {
      document.getElementById(`f-${primero}`)?.focus();
      return;
    }
    if (solicitud) {
      editar(solicitud.id, datos);
      avisar(`Cambios guardados en ${solicitud.id}`);
    } else {
      const id = crear(datos);
      avisar(`Solicitud ${id} creada`, { href: `/proyectos/dashboard/panel/solicitudes/${id}`, texto: "Ver" });
    }
    onCambio(false);
  };

  const error = (k: keyof DatosSolicitud) =>
    errores[k] ? (
      <p id={`err-${k}`} className="text-xs text-destructive">
        {errores[k]}
      </p>
    ) : null;
  const aria = (k: keyof DatosSolicitud) => ({ id: `f-${k}`, "aria-invalid": Boolean(errores[k]), "aria-describedby": errores[k] ? `err-${k}` : undefined });

  return (
    <Dialog open={abierto} onOpenChange={(v) => onCambio(v)}>
      <DialogContent className="sm:max-w-lg">
        <form noValidate onSubmit={guardar} className="grid gap-5">
          <DialogHeader>
            <DialogTitle>{solicitud ? `Editar ${solicitud.id}` : "Nueva solicitud"}</DialogTitle>
            <DialogDescription>
              {solicitud ? "Si cambias la prioridad se recalcula la fecha de vencimiento." : "Se registrará como Nueva y quedará pendiente de asignar."}
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-1.5">
            <Label htmlFor="f-titulo">Título</Label>
            <Input {...aria("titulo")} value={datos.titulo} onChange={(e) => cambiar("titulo", e.target.value)} placeholder="Ej. Acceso a la carpeta de contratos" />
            {error("titulo")}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-1.5">
              <Label htmlFor="f-area">Área</Label>
              <select id="f-area" className={selectNativo} value={datos.area} onChange={(e) => cambiar("area", e.target.value as DatosSolicitud["area"])}>
                {AREAS.map((a) => (
                  <option key={a}>{a}</option>
                ))}
              </select>
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="f-prioridad">Prioridad</Label>
              <select id="f-prioridad" className={selectNativo} value={datos.prioridad} onChange={(e) => cambiar("prioridad", e.target.value as DatosSolicitud["prioridad"])}>
                {PRIORIDADES.map((p) => (
                  <option key={p} value={p}>
                    {p} ({SLA_DIAS[p]} {SLA_DIAS[p] === 1 ? "día" : "días"})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="f-solicitante">Solicitante</Label>
            <Input {...aria("solicitante")} value={datos.solicitante} onChange={(e) => cambiar("solicitante", e.target.value)} />
            {error("solicitante")}
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="f-descripcion">Descripción</Label>
            <Textarea {...aria("descripcion")} rows={4} value={datos.descripcion} onChange={(e) => cambiar("descripcion", e.target.value)} placeholder="Qué se necesita y para cuándo" />
            {error("descripcion")}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onCambio(false)}>
              Cancelar
            </Button>
            <Button type="submit">{solicitud ? "Guardar cambios" : "Crear solicitud"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
