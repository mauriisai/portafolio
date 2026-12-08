"use client";

import { useState, type FormEvent } from "react";
import { Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { encargadosDe, gruposDe } from "../_lib/acceso";
import { useAvisos } from "../_lib/avisos";
import { ninos, usuarios } from "../_lib/catalogo";
import { useAhora } from "../_lib/fechas";
import { useRegistro, type EncargadoForm } from "../_lib/registro";
import { useYo } from "../_lib/store";
import { GRADOS, type Consentimiento, type Grado, type Nino, type Parentesco } from "../_lib/tipos";
import { CAMPO, Campo, ErrorForm } from "./campos";
import { MateriaChip, TEXTO_CONSENTIMIENTO } from "./insignias";

const PARENTESCOS: Parentesco[] = ["Madre", "Padre", "Abuela", "Tutor"];
const CONSENTIMIENTOS: { valor: Consentimiento; texto: string }[] = [
  { valor: "completo", texto: "Fotos y videos" },
  { valor: "sin-rostro", texto: "Sin rostro" },
  { valor: "ninguno", texto: "Sin imágenes" },
];
const NUEVO = "__nuevo";

type Props = { abierto: boolean; nino: Nino | null; onCerrar: () => void };

export function DialogoNino({ abierto, nino, onCerrar }: Props) {
  return (
    <Dialog open={abierto} onOpenChange={(v) => !v && onCerrar()}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-xl">
        {abierto && <FormNino key={nino?.id ?? "nuevo"} nino={nino} onCerrar={onCerrar} />}
      </DialogContent>
    </Dialog>
  );
}

const fechaIso = (d: Date) => d.toISOString().slice(0, 10);

function FormNino({ nino, onCerrar }: { nino: Nino | null; onCerrar: () => void }) {
  const yo = useYo();
  const guardar = useRegistro((s) => s.guardarNino);
  const avisar = useAvisos((s) => s.avisar);
  const misGrupos = gruposDe(yo);

  const [nombre, setNombre] = useState(nino?.nombre ?? "");
  const [apellido, setApellido] = useState(nino?.apellido ?? "");
  const [grado, setGrado] = useState<Grado>(nino?.grado ?? GRADOS[0]);
  const [nacimiento, setNacimiento] = useState(nino?.nacimiento ?? "");
  const [consentimiento, setConsentimiento] = useState<Consentimiento>(nino?.consentimiento ?? "completo");
  const [grupos, setGrupos] = useState<string[]>(() => (nino ? misGrupos.filter((g) => g.ninos.includes(nino.id)).map((g) => g.id) : []));
  const [encargados, setEncargados] = useState<EncargadoForm[]>(() =>
    nino
      ? encargadosDe(nino.id).map((v) => ({ encargadoId: v.encargadoId, nombre: "", parentesco: v.parentesco }))
      : [{ encargadoId: null, nombre: "", parentesco: "Madre" }],
  );
  const [error, setError] = useState("");

  const existentes = usuarios()
    .filter((u) => u.rol === "Encargado")
    .sort((a, b) => a.nombre.localeCompare(b.nombre));
  // Primaria: entre 5 y 13 años.
  const hoy = new Date(useAhora());
  const minNac = fechaIso(new Date(hoy.getFullYear() - 13, hoy.getMonth(), hoy.getDate()));
  const maxNac = fechaIso(new Date(hoy.getFullYear() - 5, hoy.getMonth(), hoy.getDate()));

  const cambiarEncargado = (i: number, cambio: Partial<EncargadoForm>) =>
    setEncargados((lista) => lista.map((e, j) => (j === i ? { ...e, ...cambio } : e)));

  const validar = () => {
    if (!nombre.trim() || !apellido.trim()) return "Escribe el nombre y el apellido.";
    if (!nacimiento || nacimiento < minNac || nacimiento > maxNac) return "Indica una fecha de nacimiento válida (entre 5 y 13 años).";
    const duplicado = ninos().some(
      (n) => n.id !== nino?.id && n.nombre.toLowerCase() === nombre.trim().toLowerCase() && n.apellido.toLowerCase() === apellido.trim().toLowerCase() && n.nacimiento === nacimiento,
    );
    if (duplicado) return "Ya hay un alumno registrado con ese nombre y fecha de nacimiento.";
    if (grupos.length === 0) return "Asígnalo al menos a uno de tus grupos: así queda vinculado a ti.";
    if (encargados.length === 0) return "Agrega al menos un encargado: es quien verá sus actividades.";
    if (encargados.some((e) => !e.encargadoId && e.nombre.trim().length < 3)) return "Escribe el nombre completo de cada encargado nuevo.";
    const ids = encargados.flatMap((e) => (e.encargadoId ? [e.encargadoId] : []));
    if (new Set(ids).size !== ids.length) return "Un encargado aparece dos veces.";
    return "";
  };

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    const fallo = validar();
    setError(fallo);
    if (fallo) return;
    const { nuevosEncargados } = guardar(
      {
        nino: { nombre: nombre.trim(), apellido: apellido.trim(), grado, nacimiento, consentimiento },
        encargados,
        grupos,
        ambito: misGrupos.map((g) => g.id),
      },
      nino?.id,
    );
    const invitados = nuevosEncargados.map((u) => u.nombre.split(" ")[0]).join(" y ");
    avisar(
      `${nino ? "Datos actualizados" : `${nombre.trim()} quedó registrado`}${invitados ? `. Se envió la invitación a ${invitados} (simulado)` : ""}`,
    );
    onCerrar();
  };

  return (
    <form onSubmit={enviar} noValidate className="grid gap-5">
      <DialogHeader>
        <DialogTitle className="titulo-tz text-xl">{nino ? `Editar a ${nino.nombre}` : "Nuevo alumno"}</DialogTitle>
        <DialogDescription>
          El alumno queda vinculado a ti por sus grupos y a su familia por sus encargados.
        </DialogDescription>
      </DialogHeader>

      <div className="grid gap-4 sm:grid-cols-2">
        <Campo id="n-nombre" etiqueta="Nombre">
          <input id="n-nombre" value={nombre} maxLength={30} autoComplete="off" onChange={(e) => setNombre(e.target.value)} className={CAMPO} />
        </Campo>
        <Campo id="n-apellido" etiqueta="Apellido">
          <input id="n-apellido" value={apellido} maxLength={30} autoComplete="off" onChange={(e) => setApellido(e.target.value)} className={CAMPO} />
        </Campo>
        <Campo id="n-grado" etiqueta="Grado">
          <select id="n-grado" value={grado} onChange={(e) => setGrado(e.target.value as Grado)} className={CAMPO}>
            {GRADOS.map((g) => <option key={g}>{g}</option>)}
          </select>
        </Campo>
        <Campo id="n-nacimiento" etiqueta="Fecha de nacimiento">
          <input id="n-nacimiento" type="date" min={minNac} max={maxNac} value={nacimiento} onChange={(e) => setNacimiento(e.target.value)} className={CAMPO} />
        </Campo>
      </div>

      <fieldset>
        <legend className="text-sm font-semibold">Autorización de imagen</legend>
        <div className="mt-1.5 grid grid-cols-3 gap-2">
          {CONSENTIMIENTOS.map((c) => (
            <label key={c.valor} className={cn("flex h-10 cursor-pointer items-center justify-center rounded-lg border px-2 text-center text-sm has-focus-visible:outline-2 has-focus-visible:outline-ring", consentimiento === c.valor && "border-primary bg-accent font-semibold")}>
              <input type="radio" name="consentimiento" checked={consentimiento === c.valor} onChange={() => setConsentimiento(c.valor)} className="sr-only" />
              {c.texto}
            </label>
          ))}
        </div>
        <p className="mt-1.5 text-xs text-muted-foreground">{TEXTO_CONSENTIMIENTO[consentimiento]}</p>
      </fieldset>

      <fieldset>
        <legend className="text-sm font-semibold">Tus grupos</legend>
        <ul className="mt-1.5 grid gap-1.5 sm:grid-cols-2">
          {misGrupos.map((g) => (
            <li key={g.id}>
              <label className={cn("flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm", grupos.includes(g.id) && "border-primary bg-accent")}>
                <input
                  type="checkbox"
                  checked={grupos.includes(g.id)}
                  onChange={() => setGrupos((l) => (l.includes(g.id) ? l.filter((x) => x !== g.id) : [...l, g.id]))}
                  className="accent-[var(--primary)]"
                />
                <span className="min-w-0 flex-1 truncate font-semibold">{g.nombre}</span>
                <MateriaChip materia={g.materia} className="hidden sm:inline-flex" />
              </label>
            </li>
          ))}
        </ul>
      </fieldset>

      <fieldset>
        <legend className="text-sm font-semibold">Encargados</legend>
        <p className="text-xs text-muted-foreground">Elige uno existente (por ejemplo, para hermanos) o registra uno nuevo.</p>
        <ul className="mt-2 space-y-2">
          {encargados.map((enc, i) => (
            <li key={i} className="grid grid-cols-[1fr_7.5rem_auto] items-start gap-2 rounded-lg border bg-muted/30 p-2">
              <div className="min-w-0">
                <label htmlFor={`n-enc-${i}`} className="sr-only">Encargado {i + 1}</label>
                <select
                  id={`n-enc-${i}`}
                  value={enc.encargadoId ?? NUEVO}
                  onChange={(e) => cambiarEncargado(i, { encargadoId: e.target.value === NUEVO ? null : e.target.value })}
                  className={cn(CAMPO, "mt-0")}
                >
                  <option value={NUEVO}>Nuevo encargado…</option>
                  {existentes.map((u) => <option key={u.id} value={u.id}>{u.nombre} · {u.detalle}</option>)}
                </select>
                {!enc.encargadoId && (
                  <>
                    <label htmlFor={`n-enc-nombre-${i}`} className="sr-only">Nombre del encargado {i + 1}</label>
                    <input
                      id={`n-enc-nombre-${i}`}
                      value={enc.nombre}
                      maxLength={50}
                      autoComplete="off"
                      placeholder="Nombre y apellido"
                      onChange={(e) => cambiarEncargado(i, { nombre: e.target.value })}
                      className={CAMPO}
                    />
                  </>
                )}
              </div>
              <div>
                <label htmlFor={`n-par-${i}`} className="sr-only">Parentesco del encargado {i + 1}</label>
                <select id={`n-par-${i}`} value={enc.parentesco} onChange={(e) => cambiarEncargado(i, { parentesco: e.target.value as Parentesco })} className={cn(CAMPO, "mt-0")}>
                  {PARENTESCOS.map((p) => <option key={p}>{p}</option>)}
                </select>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon-lg"
                disabled={encargados.length === 1}
                onClick={() => setEncargados((l) => l.filter((_, j) => j !== i))}
                aria-label={`Quitar encargado ${i + 1}`}
              >
                <X aria-hidden />
              </Button>
            </li>
          ))}
        </ul>
        {encargados.length < 4 && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="mt-2"
            onClick={() => setEncargados((l) => [...l, { encargadoId: null, nombre: "", parentesco: "Padre" }])}
          >
            <Plus aria-hidden />
            Agregar encargado
          </Button>
        )}
        {encargados.some((e) => !e.encargadoId) && (
          <p className="mt-2 text-xs text-muted-foreground">
            En la versión en producción, cada encargado nuevo recibe una invitación por correo para crear su acceso.
          </p>
        )}
      </fieldset>

      <ErrorForm mensaje={error} />
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCerrar}>Cancelar</Button>
        <Button type="submit">{nino ? "Guardar cambios" : "Registrar alumno"}</Button>
      </DialogFooter>
    </form>
  );
}
