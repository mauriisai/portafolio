"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { gruposDe } from "../_lib/acceso";
import { useAvisos } from "../_lib/avisos";
import { BASE, DIAS, ninos } from "../_lib/catalogo";
import { useRegistro } from "../_lib/registro";
import { useYo } from "../_lib/store";
import { MATERIAS, type Grupo, type Materia, type Modalidad } from "../_lib/tipos";
import { CAMPO, Campo, ErrorForm } from "./campos";

const DURACIONES = [30, 45, 50, 60, 75, 90, 120];
const DIAS_CLASE = [1, 2, 3, 4, 5, 6];

type Props = { abierto: boolean; grupo: Grupo | null; onCerrar: () => void };

export function DialogoGrupo({ abierto, grupo, onCerrar }: Props) {
  return (
    <Dialog open={abierto} onOpenChange={(v) => !v && onCerrar()}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-lg">
        {abierto && <FormGrupo key={grupo?.id ?? "nuevo"} grupo={grupo} onCerrar={onCerrar} />}
      </DialogContent>
    </Dialog>
  );
}

const minutosDe = (hora: string) => {
  const [h, m] = hora.split(":").map(Number);
  return h * 60 + m;
};

// Clases propias que se traslapan con el horario propuesto (aviso, no bloquea: puede ser intencional).
function choques(propuesta: Pick<Grupo, "dias" | "hora" | "minutos">, otros: Grupo[]) {
  const ini = minutosDe(propuesta.hora);
  const fin = ini + propuesta.minutos;
  return otros.flatMap((g) => {
    const oIni = minutosDe(g.hora);
    if (ini >= oIni + g.minutos || oIni >= fin) return [];
    return g.dias.filter((d) => propuesta.dias.includes(d)).map((d) => `${g.nombre} (${DIAS[d].toLowerCase()} ${g.hora})`);
  });
}

function FormGrupo({ grupo, onCerrar }: { grupo: Grupo | null; onCerrar: () => void }) {
  const yo = useYo();
  const guardar = useRegistro((s) => s.guardarGrupo);
  const avisar = useAvisos((s) => s.avisar);
  const [nombre, setNombre] = useState(grupo?.nombre ?? "");
  const [materia, setMateria] = useState<Materia>(grupo?.materia ?? MATERIAS[0]);
  const [modalidad, setModalidad] = useState<Modalidad>(grupo?.modalidad ?? "Presencial");
  const [dias, setDias] = useState<number[]>(grupo?.dias ?? []);
  const [hora, setHora] = useState(grupo?.hora ?? "15:00");
  const [minutos, setMinutos] = useState(grupo?.minutos ?? 60);
  const [alumnos, setAlumnos] = useState<string[]>(grupo?.ninos ?? []);
  const [error, setError] = useState("");

  // El padrón de alumnos es compartido por las maestras de la academia.
  const padron = [...ninos()].sort((a, b) => a.nombre.localeCompare(b.nombre));
  const cruces = dias.length ? choques({ dias, hora, minutos }, gruposDe(yo).filter((g) => g.id !== grupo?.id)) : [];

  const alternar = <T,>(lista: T[], valor: T) => (lista.includes(valor) ? lista.filter((x) => x !== valor) : [...lista, valor]);

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    if (nombre.trim().length < 3) return setError("Escribe un nombre de al menos 3 letras.");
    if (dias.length === 0) return setError("Elige al menos un día de clase.");
    if (!/^\d{2}:\d{2}$/.test(hora)) return setError("Indica la hora de inicio.");
    guardar(
      { nombre: nombre.trim(), materia, modalidad, maestraId: yo.id, ninos: alumnos, dias: [...dias].sort((a, b) => a - b), hora, minutos },
      grupo?.id,
    );
    avisar(grupo ? `Cambios guardados en ${nombre.trim()}` : `Grupo creado: ${nombre.trim()}. Ya aparece en tu calendario.`);
    onCerrar();
  };

  return (
    <form onSubmit={enviar} noValidate className="grid gap-5">
      <DialogHeader>
        <DialogTitle className="titulo-tz text-xl">{grupo ? "Editar grupo" : "Nuevo grupo"}</DialogTitle>
        <DialogDescription>Una clase recurrente: se repite cada semana en los días y la hora que indiques.</DialogDescription>
      </DialogHeader>

      <Campo id="g-nombre" etiqueta="Nombre del grupo">
        <input id="g-nombre" value={nombre} maxLength={40} onChange={(e) => setNombre(e.target.value)} placeholder="Ej.: Refuerzo de lectura" className={CAMPO} />
      </Campo>

      <div className="grid gap-4 sm:grid-cols-2">
        <Campo id="g-materia" etiqueta="Materia">
          <select id="g-materia" value={materia} onChange={(e) => setMateria(e.target.value as Materia)} className={CAMPO}>
            {MATERIAS.map((m) => <option key={m}>{m}</option>)}
          </select>
        </Campo>
        <fieldset>
          <legend className="text-sm font-semibold">Modalidad</legend>
          <div className="mt-1.5 grid grid-cols-2 gap-2">
            {(["Presencial", "En línea"] as const).map((m) => (
              <label key={m} className={cn("flex h-10 cursor-pointer items-center justify-center gap-2 rounded-lg border text-sm", modalidad === m && "border-primary bg-accent font-semibold")}>
                <input type="radio" name="modalidad" checked={modalidad === m} onChange={() => setModalidad(m)} className="sr-only" />
                {m}
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      <fieldset>
        <legend className="text-sm font-semibold">Días</legend>
        <div className="mt-1.5 grid grid-cols-6 gap-1.5">
          {DIAS_CLASE.map((d) => (
            <label key={d} className={cn("flex h-10 cursor-pointer items-center justify-center rounded-lg border text-sm has-focus-visible:outline-2 has-focus-visible:outline-ring", dias.includes(d) && "border-primary bg-primary font-semibold text-primary-foreground")}>
              <input type="checkbox" checked={dias.includes(d)} onChange={() => setDias(alternar(dias, d))} className="sr-only" />
              <span aria-hidden>{DIAS[d].slice(0, 3)}</span>
              <span className="sr-only">{DIAS[d]}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid grid-cols-2 gap-4">
        <Campo id="g-hora" etiqueta="Hora de inicio">
          <input id="g-hora" type="time" min="07:00" max="20:00" step={300} value={hora} onChange={(e) => setHora(e.target.value)} className={CAMPO} />
        </Campo>
        <Campo id="g-minutos" etiqueta="Duración">
          <select id="g-minutos" value={minutos} onChange={(e) => setMinutos(Number(e.target.value))} className={CAMPO}>
            {DURACIONES.map((m) => <option key={m} value={m}>{m} min</option>)}
          </select>
        </Campo>
      </div>

      {cruces.length > 0 && (
        <p role="status" className="flex gap-2 rounded-lg bg-tz-arte px-3 py-2 text-xs text-tz-arte-texto">
          <TriangleAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden />
          Se cruza con {cruces.join(", ")}.
        </p>
      )}

      <fieldset>
        <legend className="text-sm font-semibold">
          Alumnos <span className="font-normal text-muted-foreground">({alumnos.length})</span>
        </legend>
        <ul className="mt-1.5 grid max-h-52 gap-1 overflow-y-auto rounded-lg border p-1.5 sm:grid-cols-2">
          {padron.map((n) => (
            <li key={n.id}>
              <label className={cn("flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-muted", alumnos.includes(n.id) && "bg-accent")}>
                <input type="checkbox" checked={alumnos.includes(n.id)} onChange={() => setAlumnos(alternar(alumnos, n.id))} className="accent-[var(--primary)]" />
                <span className="min-w-0 flex-1 truncate">{n.nombre} {n.apellido}</span>
                <span className="text-xs text-muted-foreground">{n.grado.split(" ")[0]}</span>
              </label>
            </li>
          ))}
        </ul>
        <p className="mt-1.5 text-xs text-muted-foreground">
          ¿Falta alguien? <Link href={`${BASE}/panel/ninos?nuevo=1`} className="font-semibold text-primary hover:underline">Registra un alumno nuevo</Link> y luego agrégalo.
        </p>
      </fieldset>

      <ErrorForm mensaje={error} />
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCerrar}>Cancelar</Button>
        <Button type="submit">{grupo ? "Guardar cambios" : "Crear grupo"}</Button>
      </DialogFooter>
    </form>
  );
}
