"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState, type FormEvent, type ReactNode } from "react";
import { ArrowLeft, FileText, Lock, Pencil, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { encargadosDe, maestrasDe, permisos, puedeVerNino, puedeVerPublicacion } from "../_lib/acceso";
import { useAvisos } from "../_lib/avisos";
import { BASE, edad, grupo, HABILIDADES, nino as buscarNino, usuario } from "../_lib/catalogo";
import { formatoCorto, formatoDia, formatoHora, useAhora } from "../_lib/fechas";
import { asistenciaDe, progresoDe } from "../_lib/metricas";
import { useAula, useYo } from "../_lib/store";
import { NIVELES, type Materia, type Nivel } from "../_lib/tipos";
import { Feed } from "../_components/Feed";
import { DialogoNino } from "../_components/FormNino";
import { Avatar, ConsentimientoChip, MateriaChip, ModalidadTexto, NivelBarra, TEXTO_CONSENTIMIENTO } from "../_components/insignias";
import { MedioMiniatura } from "../_components/Medio";
import { Visor } from "../_components/Visor";

const PESTANAS = ["Progreso", "Actividades", "Galería", "Asistencia"] as const;
type Pestana = (typeof PESTANAS)[number];

export function PerfilNino() {
  const { id } = useParams<{ id: string }>();
  const yo = useYo();
  const ahora = useAhora();
  const [pestana, setPestana] = useState<Pestana>("Progreso");
  const [editando, setEditando] = useState(false);
  const n = buscarNino(id);

  if (!ahora) return null;

  // Autorización: solo las maestras del niño y sus encargados vinculados pueden ver el perfil.
  if (!n || !puedeVerNino(yo, id)) {
    return (
      <div className="mx-auto max-w-md py-16 text-center">
        <Lock className="mx-auto size-8 text-muted-foreground" aria-hidden />
        <h1 className="titulo-tz mt-4 text-2xl font-semibold">No tienes acceso a este perfil</h1>
        <p className="mt-2 text-muted-foreground">Solo las maestras del niño y las personas vinculadas como sus encargados pueden verlo.</p>
        <Link href={`${BASE}/panel/ninos`} className="mt-6 inline-block font-semibold text-primary hover:underline">Volver</Link>
      </div>
    );
  }

  const grupos = maestrasDe(n.id);

  return (
    <div>
      <Link href={`${BASE}/panel/ninos`} className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" aria-hidden />
        {yo.rol === "Maestra" ? "Alumnos" : "Mis hijos"}
      </Link>

      <header className="mt-4 rounded-3xl border bg-card p-6 sm:p-8">
        <div className="flex flex-wrap items-start gap-5">
          <Avatar id={n.id} nombre={`${n.nombre} ${n.apellido}`} className="size-20 text-2xl" />
          <div className="min-w-0 flex-1">
            <h1 className="titulo-tz text-3xl font-semibold">{n.nombre} {n.apellido}</h1>
            <p className="mt-1 text-muted-foreground">{n.grado} · {edad(n, ahora)} años</p>
            {permisos.verConsentimiento(yo) && (
              <p className="mt-3 flex flex-wrap items-center gap-2 text-sm">
                <ConsentimientoChip valor={n.consentimiento} />
                <span className="text-muted-foreground">{TEXTO_CONSENTIMIENTO[n.consentimiento]}</span>
              </p>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {permisos.editarNino(yo, n.id) && (
              <button
                type="button"
                onClick={() => setEditando(true)}
                className="inline-flex items-center gap-2 rounded-lg border bg-background px-3.5 py-2 text-sm font-semibold hover:bg-muted"
              >
                <Pencil className="size-4" aria-hidden />
                Editar datos
              </button>
            )}
            <Link
              href={`${BASE}/panel/ninos/${n.id}/reporte`}
              className="inline-flex items-center gap-2 rounded-lg border bg-background px-3.5 py-2 text-sm font-semibold hover:bg-muted"
            >
              <FileText className="size-4" aria-hidden />
              Reporte mensual
            </Link>
          </div>
        </div>
        <dl className="mt-6 grid gap-4 border-t pt-6 text-sm sm:grid-cols-2">
          <div>
            <dt className="font-semibold text-muted-foreground">Encargados</dt>
            <dd className="mt-1.5 space-y-1">
              {encargadosDe(n.id).map((v) => (
                <span key={v.encargadoId} className="flex items-center gap-2">
                  <Avatar id={v.encargadoId} nombre={usuario(v.encargadoId)!.nombre} className="size-6 text-[10px]" />
                  {usuario(v.encargadoId)?.nombre} <span className="text-muted-foreground">· {v.parentesco}</span>
                </span>
              ))}
            </dd>
          </div>
          <div>
            <dt className="font-semibold text-muted-foreground">Clases y maestras</dt>
            <dd className="mt-1.5 space-y-1">
              {grupos.map((g) => (
                <span key={g.id} className="flex flex-wrap items-center gap-x-2">
                  <span className="font-semibold">{g.nombre}</span>
                  <span className="text-muted-foreground">· {usuario(g.maestraId)?.nombre}</span>
                  <ModalidadTexto modalidad={g.modalidad} />
                </span>
              ))}
            </dd>
          </div>
        </dl>
      </header>

      <div role="tablist" aria-label="Secciones del perfil" className="mt-8 flex gap-1 overflow-x-auto border-b">
        {PESTANAS.map((p) => (
          <button
            key={p}
            role="tab"
            id={`tab-${p}`}
            aria-selected={pestana === p}
            aria-controls={`panel-${p}`}
            onClick={() => setPestana(p)}
            className={cn(
              "-mb-px shrink-0 border-b-2 border-transparent px-4 py-2.5 text-sm font-semibold text-muted-foreground hover:text-foreground",
              pestana === p && "border-primary text-primary",
            )}
          >
            {p}
          </button>
        ))}
      </div>

      <div role="tabpanel" id={`panel-${pestana}`} aria-labelledby={`tab-${pestana}`} className="pt-8">
        {pestana === "Progreso" && <Progreso ninoId={n.id} />}
        {pestana === "Actividades" && <Feed ninoFijo={n.id} />}
        {pestana === "Galería" && <Galeria ninoId={n.id} />}
        {pestana === "Asistencia" && <AsistenciaNino ninoId={n.id} />}
      </div>
      <DialogoNino abierto={editando} nino={n} onCerrar={() => setEditando(false)} />
    </div>
  );
}

function Progreso({ ninoId }: { ninoId: string }) {
  const yo = useYo();
  const avances = useAula((s) => s.avances);
  const [registrando, setRegistrando] = useState<Materia | null>(null);
  const progreso = progresoDe(avances, ninoId);
  const materias = [...new Set(maestrasDe(ninoId).map((g) => g.materia))];
  // La maestra registra avances solo en las materias que ella imparte al niño.
  const propias = new Set(maestrasDe(ninoId).filter((g) => g.maestraId === yo.id).map((g) => g.materia));

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {materias.map((m) => {
        const habilidades = progreso.filter((h) => h.actual.materia === m);
        return (
          <section key={m} aria-label={m} className="rounded-2xl border bg-card p-5">
            <div className="flex items-center justify-between gap-2">
              <MateriaChip materia={m} />
              {permisos.registrarAvance(yo, ninoId) && propias.has(m) && (
                <Button variant="outline" size="sm" onClick={() => setRegistrando(m)}>
                  <Plus aria-hidden />
                  Registrar avance
                </Button>
              )}
            </div>
            <ul className="mt-4 space-y-4">
              {habilidades.map(({ actual, historial }) => (
                <li key={actual.habilidad}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-semibold">{actual.habilidad}</span>
                    <NivelBarra nivel={actual.nivel} />
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {historial.map((h) => `${h.nivel} (${formatoCorto(h.fecha)})`).join(" → ")}
                  </p>
                  {actual.nota && <p className="mt-1 text-xs italic">“{actual.nota}”</p>}
                </li>
              ))}
              {habilidades.length === 0 && <li className="text-sm text-muted-foreground">Sin registros todavía.</li>}
            </ul>
          </section>
        );
      })}
      <NuevoAvance ninoId={ninoId} materia={registrando} onCerrar={() => setRegistrando(null)} />
    </div>
  );
}

function NuevoAvance({ ninoId, materia, onCerrar }: { ninoId: string; materia: Materia | null; onCerrar: () => void }) {
  return (
    <Dialog open={materia !== null} onOpenChange={(v) => !v && onCerrar()}>
      <DialogContent className="sm:max-w-md">{materia && <FormAvance key={materia} ninoId={ninoId} materia={materia} onCerrar={onCerrar} />}</DialogContent>
    </Dialog>
  );
}

function FormAvance({ ninoId, materia, onCerrar }: { ninoId: string; materia: Materia; onCerrar: () => void }) {
  const registrar = useAula((s) => s.registrarAvance);
  const avisar = useAvisos((s) => s.avisar);
  const [habilidad, setHabilidad] = useState(HABILIDADES[materia][0]);
  const [nivel, setNivel] = useState<Nivel>("En proceso");
  const [nota, setNota] = useState("");

  const guardar = (e: FormEvent) => {
    e.preventDefault();
    registrar({ ninoId, materia, habilidad, nivel, nota: nota.trim() });
    avisar(`Avance registrado: ${habilidad} · ${nivel}`);
    onCerrar();
  };

  return (
    <form onSubmit={guardar} className="grid gap-4">
      <DialogHeader>
        <DialogTitle className="titulo-tz text-xl">Registrar avance · {buscarNino(ninoId)?.nombre}</DialogTitle>
      </DialogHeader>
      <div>
        <label htmlFor="a-habilidad" className="text-sm font-semibold">Habilidad</label>
        <select id="a-habilidad" value={habilidad} onChange={(e) => setHabilidad(e.target.value)} className="mt-1.5 h-10 w-full rounded-lg border border-input bg-card px-3">
          {HABILIDADES[materia].map((h) => <option key={h}>{h}</option>)}
        </select>
      </div>
      <fieldset>
        <legend className="text-sm font-semibold">Nivel</legend>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {NIVELES.map((nv) => (
            <label key={nv} className={cn("flex cursor-pointer items-center gap-2 rounded-lg border p-2.5 text-sm", nivel === nv && "border-primary bg-accent")}>
              <input type="radio" name="nivel" checked={nivel === nv} onChange={() => setNivel(nv)} className="accent-[var(--primary)]" />
              {nv}
            </label>
          ))}
        </div>
      </fieldset>
      <div>
        <label htmlFor="a-nota" className="text-sm font-semibold">Observación <span className="font-normal text-muted-foreground">(la verá la familia)</span></label>
        <textarea id="a-nota" rows={2} maxLength={200} value={nota} onChange={(e) => setNota(e.target.value)} className="mt-1.5 w-full rounded-lg border border-input bg-card px-3 py-2" />
      </div>
      <DialogFooter>
        <Button type="submit">Guardar avance</Button>
      </DialogFooter>
    </form>
  );
}

function Galeria({ ninoId }: { ninoId: string }) {
  const yo = useYo();
  const publicaciones = useAula((s) => s.publicaciones);
  const [visor, setVisor] = useState<number | null>(null);
  const medios = publicaciones
    .filter((p) => p.estado === "publicada" && p.ninos.includes(ninoId) && puedeVerPublicacion(yo, p))
    .sort((a, b) => b.fecha.localeCompare(a.fecha))
    .flatMap((p) => p.medios);

  if (medios.length === 0) return <Vacio>Aún no hay fotos ni videos de este niño.</Vacio>;

  return (
    <>
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
        {medios.map((m, i) => (
          <li key={m.id}>
            <button type="button" onClick={() => setVisor(i)} aria-label={m.pie || "Ver foto"} className="relative block aspect-square w-full overflow-hidden rounded-xl bg-muted focus-visible:outline-3 focus-visible:outline-tz-mostaza">
              <MedioMiniatura medio={m} sizes="(min-width: 1024px) 270px, 50vw" />
            </button>
          </li>
        ))}
      </ul>
      <Visor medios={medios} inicial={visor} titulo={`Galería de ${buscarNino(ninoId)?.nombre}`} onCerrar={() => setVisor(null)} />
    </>
  );
}

const ESTADO_ASISTENCIA = {
  presente: "bg-tz-ciencia text-tz-ciencia-texto",
  tarde: "bg-tz-arte text-tz-arte-texto",
  ausente: "bg-tz-lectura text-tz-lectura-texto",
};

function AsistenciaNino({ ninoId }: { ninoId: string }) {
  const sesiones = useAula((s) => s.sesiones);
  const a = asistenciaDe(sesiones, ninoId);
  if (a.total === 0) return <Vacio>Sin clases registradas.</Vacio>;

  return (
    <div className="grid gap-6 lg:grid-cols-[16rem_1fr]">
      <dl className="grid grid-cols-2 gap-3 self-start lg:grid-cols-1">
        <div className="col-span-2 rounded-2xl border bg-card p-5 lg:col-span-1">
          <dd className="titulo-tz text-4xl font-semibold">{a.porcentaje}%</dd>
          <dt className="text-sm text-muted-foreground">asistencia en {a.total} clases</dt>
        </div>
        {(["presente", "tarde", "ausente"] as const).map((k) => (
          <div key={k} className="flex items-center justify-between rounded-xl border bg-card px-4 py-3">
            <dt className="text-sm capitalize">{k === "presente" ? "Presente" : k === "tarde" ? "Llegó tarde" : "Ausente"}</dt>
            <dd className="font-bold tabular-nums">{a[k]}</dd>
          </div>
        ))}
      </dl>
      <ul className="divide-y rounded-2xl border bg-card">
        {a.sesiones.map((s) => {
          const g = grupo(s.grupoId)!;
          const estado = s.asistencia[ninoId];
          return (
            <li key={s.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3 text-sm">
              <span className="w-40 capitalize text-muted-foreground">{formatoDia(s.fecha)}, {formatoHora(s.fecha)}</span>
              <span className="min-w-0 flex-1">
                <span className="font-semibold">{g.nombre}</span>
                <span className="text-muted-foreground"> · {s.tema}</span>
              </span>
              <span className={cn("rounded-md px-2 py-0.5 text-xs font-semibold capitalize", ESTADO_ASISTENCIA[estado])}>{estado}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function Vacio({ children }: { children: ReactNode }) {
  return <p className="rounded-2xl border border-dashed border-input bg-card px-6 py-12 text-center text-muted-foreground">{children}</p>;
}
