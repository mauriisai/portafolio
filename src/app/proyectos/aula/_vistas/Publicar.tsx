"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useId, useRef, useState, type ChangeEvent, type DragEvent, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, Bell, Check, CircleAlert, Film, ImagePlus, LoaderCircle, Trash2, UploadCloud } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { destinatarios, gruposDe, permisos } from "../_lib/acceso";
import { BASE, HABILIDADES, grupo as buscarGrupo, nino, usuario } from "../_lib/catalogo";
import { DIA, formatoDia, useAhora } from "../_lib/fechas";
import { procesarArchivo, tamano } from "../_lib/medios";
import { useAula, useYo } from "../_lib/store";
import type { Medio, Publicacion } from "../_lib/tipos";
import { useAvisos } from "../_lib/avisos";
import { Avatar, ConsentimientoChip, MateriaChip, TEXTO_CONSENTIMIENTO } from "../_components/insignias";
import { MedioMiniatura } from "../_components/Medio";

const MAX_ARCHIVOS = 10;

type Archivo =
  | { clave: string; nombre: string; estado: "procesando" }
  | { clave: string; nombre: string; estado: "error"; error: string }
  | { clave: string; nombre: string; estado: "listo"; medio: Medio; ahorro?: string };

type Errores = Partial<Record<"grupo" | "titulo" | "descripcion" | "ninos" | "medios" | "consentimiento", string>>;

const campo = "mt-1.5 w-full rounded-lg border border-input bg-card px-3 py-2.5 outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/20 aria-invalid:border-destructive";

let claves = 0;

export function Publicar() {
  const yo = useYo();
  const ahora = useAhora();
  const router = useRouter();
  const params = useSearchParams();
  const guardar = useAula((s) => s.guardarPublicacion);
  const sesiones = useAula((s) => s.sesiones);
  const avisar = useAvisos((s) => s.avisar);
  const misGrupos = gruposDe(yo);

  // Edición (?id=) o alta desde una clase (?grupo=&sesion=). El estado ya está hidratado: lo garantiza el marco.
  const [original] = useState<Publicacion | undefined>(() => {
    const id = params.get("id");
    return id ? useAula.getState().publicaciones.find((p) => p.id === id) : undefined;
  });
  const grupoInicial = original?.grupoId ?? params.get("grupo") ?? misGrupos[0]?.id ?? "";

  const [grupoId, setGrupoId] = useState(grupoInicial);
  const [sesionId, setSesionId] = useState<string>(original?.sesionId ?? params.get("sesion") ?? "");
  const [titulo, setTitulo] = useState(original?.titulo ?? "");
  const [descripcion, setDescripcion] = useState(original?.descripcion ?? "");
  const [aprendizajes, setAprendizajes] = useState<string[]>(original?.aprendizajes ?? []);
  const [ninos, setNinos] = useState<string[]>(original?.ninos ?? buscarGrupo(grupoInicial)?.ninos ?? []);
  const [archivos, setArchivos] = useState<Archivo[]>(
    () => original?.medios.map((m) => ({ clave: m.id, nombre: m.pie, estado: "listo" as const, medio: m })) ?? [],
  );
  const [confirmaSinImagen, setConfirmaSinImagen] = useState(false);
  const [errores, setErrores] = useState<Errores>({});
  const [arrastrando, setArrastrando] = useState(false);
  const entrada = useRef<HTMLInputElement>(null);
  const idAyuda = useId();

  if (original && !permisos.editarPublicacion(yo, original)) {
    return <p className="py-16 text-center text-muted-foreground">Solo la autora puede editar esta publicación.</p>;
  }
  if (!ahora) return null;

  const g = buscarGrupo(grupoId);
  const listos = archivos.filter((a): a is Extract<Archivo, { estado: "listo" }> => a.estado === "listo");
  const procesando = archivos.some((a) => a.estado === "procesando");
  const medios = listos.map((a) => a.medio);
  const sinPermiso = ninos.map((id) => nino(id)!).filter((n) => n.consentimiento === "ninguno");
  const sinRostro = ninos.map((id) => nino(id)!).filter((n) => n.consentimiento === "sin-rostro");
  const familias = destinatarios({ ninos });

  // Sesiones del grupo de los últimos 30 días, para ligar la actividad a una clase concreta.
  const sesionesGrupo = sesiones
    .filter((s) => s.grupoId === grupoId && Date.parse(s.fecha) > ahora - 30 * DIA)
    .sort((a, b) => b.fecha.localeCompare(a.fecha));

  const cambiarGrupo = (id: string) => {
    setGrupoId(id);
    setSesionId("");
    setAprendizajes([]);
    setNinos(buscarGrupo(id)?.ninos ?? []);
    setConfirmaSinImagen(false);
  };

  const cambiarSesion = (id: string) => {
    setSesionId(id);
    // Al ligar una clase, se proponen como participantes los niños que asistieron.
    const s = sesiones.find((x) => x.id === id);
    if (s) setNinos(Object.entries(s.asistencia).filter(([, a]) => a !== "ausente").map(([n]) => n));
    if (s && !titulo) setTitulo(s.tema);
  };

  const alternar = <T,>(lista: T[], valor: T) => (lista.includes(valor) ? lista.filter((x) => x !== valor) : [...lista, valor]);

  const agregarArchivos = async (lista: FileList | File[]) => {
    const libres = MAX_ARCHIVOS - archivos.length;
    const nuevos = [...lista].slice(0, Math.max(0, libres));
    if (lista.length > nuevos.length) avisar(`Se admiten hasta ${MAX_ARCHIVOS} archivos por publicación.`);
    const entradas = nuevos.map((f) => ({ clave: `f-${claves++}`, nombre: f.name, estado: "procesando" as const }));
    setArchivos((a) => [...a, ...entradas]);
    setErrores((e) => ({ ...e, medios: undefined }));
    // Se procesan en paralelo; cada archivo actualiza su propia fila.
    await Promise.all(
      nuevos.map(async (f, i) => {
        const { clave } = entradas[i];
        try {
          const r = await procesarArchivo(f);
          const ahorro = r.final < r.original ? `${tamano(r.original)} → ${tamano(r.final)}` : tamano(r.final);
          setArchivos((a) => a.map((x) => (x.clave === clave ? { clave, nombre: f.name, estado: "listo", medio: r.medio, ahorro } : x)));
        } catch (e) {
          const error = e instanceof Error ? e.message : "No se pudo procesar el archivo.";
          setArchivos((a) => a.map((x) => (x.clave === clave ? { clave, nombre: f.name, estado: "error", error } : x)));
        }
      }),
    );
  };

  const alSoltar = (e: DragEvent) => {
    e.preventDefault();
    setArrastrando(false);
    if (e.dataTransfer.files.length) void agregarArchivos(e.dataTransfer.files);
  };

  const alElegir = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.length) void agregarArchivos(e.target.files);
    e.target.value = "";
  };

  const mover = (i: number, d: number) =>
    setArchivos((a) => {
      const copia = [...a];
      [copia[i], copia[i + d]] = [copia[i + d], copia[i]];
      return copia;
    });

  const cambiarPie = (clave: string, pie: string) =>
    setArchivos((a) => a.map((x) => (x.clave === clave && x.estado === "listo" ? { ...x, medio: { ...x.medio, pie } } : x)));

  const validar = (publicar: boolean): Errores => {
    const e: Errores = {};
    if (!g) e.grupo = "Elige el grupo.";
    if (titulo.trim().length < 4) e.titulo = "Escribe un título de al menos 4 caracteres.";
    if (publicar) {
      if (descripcion.trim().length < 20) e.descripcion = "Cuéntales a las familias qué hicieron (al menos 20 caracteres).";
      if (ninos.length === 0) e.ninos = "Marca al menos un niño: solo sus familias verán la publicación.";
      if (medios.length === 0) e.medios = "Agrega al menos una foto o un video.";
      if (sinPermiso.length > 0 && medios.length > 0 && !confirmaSinImagen) e.consentimiento = "Confirma que estos niños no aparecen en las imágenes.";
    }
    return e;
  };

  const enviar = (estado: Publicacion["estado"]) => (ev?: Pick<FormEvent, "preventDefault">) => {
    ev?.preventDefault();
    if (procesando) return;
    const e = validar(estado === "publicada");
    setErrores(e);
    const primero = Object.keys(e)[0];
    if (primero) {
      document.getElementById(`p-${primero}`)?.focus();
      return;
    }
    const id = guardar(
      { grupoId, sesionId: sesionId || null, titulo: titulo.trim(), descripcion: descripcion.trim(), aprendizajes, medios, ninos },
      estado,
      original?.id,
    );
    if (original?.estado === "publicada") {
      avisar("Cambios guardados");
      router.push(`${BASE}/panel/bitacora?publicacion=${id}`);
    } else if (estado === "publicada") {
      avisar(`Publicada. Se avisó a ${familias.length} ${familias.length === 1 ? "familia" : "familias"} (simulado).`, {
        href: `${BASE}/panel/bitacora?publicacion=${id}`,
        texto: "Ver",
      });
      router.push(`${BASE}/panel/bitacora?publicacion=${id}`);
    } else {
      avisar("Borrador guardado. Solo tú puedes verlo.");
      router.push(`${BASE}/panel/bitacora`);
    }
  };

  return (
    <form onSubmit={enviar("publicada")} noValidate className="mx-auto max-w-5xl">
      <Link href={`${BASE}/panel/bitacora`} className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" aria-hidden />
        Bitácora
      </Link>
      <h1 className="titulo-tz mt-3 text-3xl font-semibold">{original ? (original.estado === "borrador" ? "Continuar borrador" : "Editar publicación") : "Nueva actividad"}</h1>
      <p className="mt-1 text-muted-foreground">Comparte lo que hicieron en clase. Solo lo verán las familias de los niños que marques.</p>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-6">
          {/* 1. Clase */}
          <fieldset className="rounded-2xl border bg-card p-5 sm:p-6">
            <legend className="sr-only">Clase</legend>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="p-grupo" className="text-sm font-semibold">Grupo</label>
                <select id="p-grupo" value={grupoId} onChange={(e) => cambiarGrupo(e.target.value)} className={campo} aria-invalid={!!errores.grupo}>
                  {misGrupos.map((x) => <option key={x.id} value={x.id}>{x.nombre} · {x.modalidad}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="p-sesion" className="text-sm font-semibold">Clase <span className="font-normal text-muted-foreground">(opcional)</span></label>
                <select id="p-sesion" value={sesionId} onChange={(e) => cambiarSesion(e.target.value)} className={campo}>
                  <option value="">Sin ligar a una clase</option>
                  {sesionesGrupo.map((s) => (
                    <option key={s.id} value={s.id}>{formatoDia(s.fecha)} · {s.tema}</option>
                  ))}
                </select>
              </div>
            </div>
            {g && (
              <div className="mt-5">
                <p className="flex items-center gap-2 text-sm font-semibold">
                  Habilidades que trabajaron <MateriaChip materia={g.materia} />
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {HABILIDADES[g.materia].map((h) => (
                    <button
                      key={h}
                      type="button"
                      aria-pressed={aprendizajes.includes(h)}
                      onClick={() => setAprendizajes((a) => alternar(a, h))}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm font-semibold transition-colors hover:border-primary/50",
                        aprendizajes.includes(h) && "border-primary bg-accent text-primary",
                      )}
                    >
                      {aprendizajes.includes(h) && <Check className="size-3.5" aria-hidden />}
                      {h}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </fieldset>

          {/* 2. Contenido */}
          <fieldset className="space-y-4 rounded-2xl border bg-card p-5 sm:p-6">
            <legend className="sr-only">Contenido</legend>
            <div>
              <label htmlFor="p-titulo" className="text-sm font-semibold">Título</label>
              <input
                id="p-titulo"
                value={titulo}
                maxLength={80}
                onChange={(e) => setTitulo(e.target.value)}
                placeholder="Ej.: Experimento de flotación"
                className={campo}
                aria-invalid={!!errores.titulo}
                aria-describedby={errores.titulo ? "e-titulo" : undefined}
              />
              {errores.titulo && <p id="e-titulo" className="mt-1 text-sm text-destructive">{errores.titulo}</p>}
            </div>
            <div>
              <label htmlFor="p-descripcion" className="text-sm font-semibold">¿Qué hicieron y qué aprendieron?</label>
              <textarea
                id="p-descripcion"
                value={descripcion}
                maxLength={1000}
                rows={5}
                onChange={(e) => setDescripcion(e.target.value)}
                placeholder="Describe la actividad en lenguaje sencillo para las familias."
                className={cn(campo, "resize-y")}
                aria-invalid={!!errores.descripcion}
                aria-describedby={errores.descripcion ? "e-descripcion" : undefined}
              />
              <div className="mt-1 flex justify-between gap-4 text-sm">
                <span id="e-descripcion" className="text-destructive">{errores.descripcion}</span>
                <span className="text-xs text-muted-foreground tabular-nums">{descripcion.length}/1000</span>
              </div>
            </div>
          </fieldset>

          {/* 3. Fotos y videos */}
          <fieldset className="rounded-2xl border bg-card p-5 sm:p-6">
            <legend className="sr-only">Fotos y videos</legend>
            <p className="text-sm font-semibold">Fotos y videos</p>
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setArrastrando(true);
              }}
              onDragLeave={() => setArrastrando(false)}
              onDrop={alSoltar}
              className={cn(
                "mt-2 flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-input px-6 py-8 text-center transition-colors",
                arrastrando && "border-primary bg-accent",
                errores.medios && "border-destructive",
              )}
            >
              <UploadCloud className="size-8 text-primary" aria-hidden />
              <p className="mt-2 font-semibold">Arrastra aquí tus fotos o videos</p>
              <p id={idAyuda} className="mt-1 text-xs text-muted-foreground">
                JPG, PNG, WebP, MP4 o WebM · hasta {MAX_ARCHIVOS} archivos · las fotos se optimizan antes de subir
              </p>
              <Button id="p-medios" type="button" variant="outline" className="mt-4" onClick={() => entrada.current?.click()} aria-describedby={idAyuda}>
                <ImagePlus aria-hidden />
                Elegir archivos
              </Button>
              <input ref={entrada} type="file" accept="image/*,video/*" multiple onChange={alElegir} className="sr-only" tabIndex={-1} aria-hidden />
            </div>
            {errores.medios && <p className="mt-2 text-sm text-destructive">{errores.medios}</p>}

            {archivos.length > 0 && (
              <ul className="mt-4 space-y-3" aria-live="polite">
                {archivos.map((a, i) => (
                  <li key={a.clave} className="flex items-center gap-3 rounded-xl border p-2.5">
                    <span className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-muted">
                      {a.estado === "listo" ? (
                        <MedioMiniatura medio={a.medio} sizes="64px" />
                      ) : a.estado === "procesando" ? (
                        <LoaderCircle className="absolute inset-0 m-auto size-5 animate-spin text-primary motion-reduce:animate-none" aria-hidden />
                      ) : (
                        <CircleAlert className="absolute inset-0 m-auto size-5 text-destructive" aria-hidden />
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      {a.estado === "listo" ? (
                        <>
                          <label htmlFor={`pie-${a.clave}`} className="sr-only">Pie de {a.medio.tipo === "video" ? "video" : "foto"}</label>
                          <input
                            id={`pie-${a.clave}`}
                            value={a.medio.pie}
                            maxLength={120}
                            onChange={(e) => cambiarPie(a.clave, e.target.value)}
                            placeholder="Agrega un pie (opcional)"
                            className="h-9 w-full rounded-md border border-transparent bg-muted/60 px-2.5 text-sm outline-none focus-visible:border-ring"
                          />
                          <p className="mt-1 flex items-center gap-1.5 truncate text-xs text-muted-foreground">
                            {a.medio.tipo === "video" && <Film className="size-3.5" aria-hidden />}
                            {a.ahorro ? <>Optimizado · {a.ahorro}</> : a.medio.origen.tipo === "demo" ? "Foto de ejemplo" : "Guardado"}
                          </p>
                        </>
                      ) : a.estado === "procesando" ? (
                        <>
                          <p className="truncate text-sm font-semibold">{a.nombre}</p>
                          <p className="text-xs text-muted-foreground">Optimizando y guardando…</p>
                          <span className="mt-1.5 block h-1 overflow-hidden rounded-full bg-muted">
                            <span className="block h-full w-1/3 animate-[tz-carga_1.1s_ease-in-out_infinite] rounded-full bg-primary motion-reduce:w-full motion-reduce:animate-none" />
                          </span>
                        </>
                      ) : (
                        <>
                          <p className="truncate text-sm font-semibold">{a.nombre}</p>
                          <p className="text-xs text-destructive">{a.error}</p>
                        </>
                      )}
                    </div>
                    <div className="flex shrink-0 items-center">
                      {a.estado === "listo" && archivos.length > 1 && (
                        <>
                          <Button type="button" variant="ghost" size="icon-sm" disabled={i === 0} onClick={() => mover(i, -1)} aria-label="Mover antes">
                            <ArrowLeft />
                          </Button>
                          <Button type="button" variant="ghost" size="icon-sm" disabled={i === archivos.length - 1} onClick={() => mover(i, 1)} aria-label="Mover después">
                            <ArrowRight />
                          </Button>
                        </>
                      )}
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        disabled={a.estado === "procesando"}
                        onClick={() => setArchivos((x) => x.filter((y) => y.clave !== a.clave))}
                        aria-label={`Quitar ${a.nombre || "archivo"}`}
                      >
                        <Trash2 />
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </fieldset>

          {/* 4. Participantes */}
          <fieldset className="rounded-2xl border bg-card p-5 sm:p-6">
            <legend className="sr-only">Niños que participaron</legend>
            <div className="flex items-center justify-between gap-4">
              <p className="text-sm font-semibold">¿Quiénes participaron?</p>
              {g && (
                <button type="button" onClick={() => setNinos(ninos.length === g.ninos.length ? [] : g.ninos)} className="text-sm font-semibold text-primary hover:underline">
                  {ninos.length === g.ninos.length ? "Quitar todos" : "Marcar todos"}
                </button>
              )}
            </div>
            <ul id="p-ninos" tabIndex={-1} className="mt-3 grid gap-2 outline-none sm:grid-cols-2">
              {g?.ninos.map((id) => {
                const n = nino(id)!;
                const marcado = ninos.includes(id);
                return (
                  <li key={id}>
                    <label className={cn("flex cursor-pointer items-center gap-3 rounded-xl border p-3 transition-colors hover:border-primary/40", marcado && "border-primary bg-accent/60")}>
                      <input
                        type="checkbox"
                        checked={marcado}
                        onChange={() => {
                          setNinos((x) => alternar(x, id));
                          setErrores((e) => ({ ...e, ninos: undefined }));
                        }}
                        className="size-4 accent-[var(--primary)]"
                      />
                      <Avatar id={id} nombre={`${n.nombre} ${n.apellido}`} />
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold">{n.nombre} {n.apellido}</span>
                        <ConsentimientoChip valor={n.consentimiento} />
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>
            {errores.ninos && <p className="mt-2 text-sm text-destructive">{errores.ninos}</p>}

            {sinRostro.length > 0 && medios.length > 0 && (
              <p className="mt-4 rounded-xl bg-tz-arte/70 p-3 text-sm text-tz-arte-texto">
                <strong>{sinRostro.map((n) => n.nombre).join(" y ")}:</strong> {TEXTO_CONSENTIMIENTO["sin-rostro"]}
              </p>
            )}
            {sinPermiso.length > 0 && medios.length > 0 && (
              <div className={cn("mt-4 rounded-xl bg-tz-lectura/70 p-3 text-sm text-tz-lectura-texto", errores.consentimiento && "ring-2 ring-destructive")}>
                <p>
                  <strong>{sinPermiso.map((n) => n.nombre).join(" y ")}:</strong> {TEXTO_CONSENTIMIENTO.ninguno}
                </p>
                <label className="mt-2 flex items-start gap-2 font-semibold">
                  <input
                    id="p-consentimiento"
                    type="checkbox"
                    checked={confirmaSinImagen}
                    onChange={(e) => {
                      setConfirmaSinImagen(e.target.checked);
                      setErrores((x) => ({ ...x, consentimiento: undefined }));
                    }}
                    className="mt-0.5 size-4 accent-[var(--primary)]"
                  />
                  Revisé las fotos y videos: {sinPermiso.length === 1 ? "no aparece" : "no aparecen"}.
                </label>
              </div>
            )}
          </fieldset>
        </div>

        {/* Resumen lateral: a quién llegará y acciones */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl border bg-card p-5">
            <p className="flex items-center gap-2 text-sm font-semibold">
              <Bell className="size-4 text-primary" aria-hidden />
              Lo verán {familias.length} {familias.length === 1 ? "familia" : "familias"}
            </p>
            <ul className="mt-3 space-y-2">
              {familias.map((id) => (
                <li key={id} className="flex items-center gap-2 text-sm">
                  <Avatar id={id} nombre={usuario(id)!.nombre} className="size-6 text-[10px]" />
                  <span className="min-w-0">
                    <span className="block truncate">{usuario(id)!.nombre}</span>
                    <span className="block truncate text-xs text-muted-foreground">{usuario(id)!.detalle}</span>
                  </span>
                </li>
              ))}
              {familias.length === 0 && <li className="text-sm text-muted-foreground">Marca a los niños que participaron.</li>}
            </ul>
            <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
              Cada familia solo ve el nombre de su propio hijo; los demás aparecen como “compañeros”.
            </p>
            <div className="mt-5 grid gap-2">
              <Button type="submit" size="lg" className="h-10" disabled={procesando}>
                {procesando ? "Procesando archivos…" : original?.estado === "publicada" ? "Guardar cambios" : "Publicar y avisar"}
              </Button>
              {original?.estado !== "publicada" && (
                <Button type="button" variant="outline" size="lg" className="h-10" disabled={procesando} onClick={enviar("borrador")}>
                  Guardar borrador
                </Button>
              )}
            </div>
          </div>
        </aside>
      </div>
    </form>
  );
}
