"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Eye, MessageCircle, MoreHorizontal, Pencil, Send, Trash2, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { destinatarios, ninosVisibles, permisos } from "../_lib/acceso";
import { BASE, grupo as buscarGrupo, nino, usuario } from "../_lib/catalogo";
import { formatoDia, haceCuanto, useAhora } from "../_lib/fechas";
import { useAula, useYo } from "../_lib/store";
import { REACCIONES, type Publicacion, type Reaccion } from "../_lib/tipos";
import { Avatar, MateriaChip, ModalidadTexto } from "./insignias";
import { MedioMiniatura } from "./Medio";
import { Visor } from "./Visor";

type Props = { publicacion: Publicacion; destacada?: boolean; onEliminar?: (p: Publicacion) => void };

export function TarjetaPublicacion({ publicacion: p, destacada, onEliminar }: Props) {
  const yo = useYo();
  const ahora = useAhora();
  const marcarVista = useAula((s) => s.marcarVista);
  const g = buscarGrupo(p.grupoId)!;
  const autor = usuario(p.autorId)!;
  const [visor, setVisor] = useState<number | null>(null);
  const ref = useRef<HTMLElement>(null);

  // Cuenta como vista cuando la tarjeta permanece al menos un segundo en pantalla.
  useEffect(() => {
    if (yo.rol !== "Encargado" || p.vistas[yo.id] || !ref.current) return;
    let espera: ReturnType<typeof setTimeout> | undefined;
    const obs = new IntersectionObserver(
      ([e]) => {
        clearTimeout(espera);
        if (e.isIntersecting) espera = setTimeout(() => marcarVista(p.id), 1000);
      },
      { threshold: 0.5 },
    );
    obs.observe(ref.current);
    return () => {
      clearTimeout(espera);
      obs.disconnect();
    };
  }, [yo, p.id, p.vistas, marcarVista]);

  useEffect(() => {
    if (destacada) ref.current?.scrollIntoView({ block: "center" });
  }, [destacada]);

  const { nombrados, otros } = ninosVisibles(yo, p);
  const nuevo = yo.rol === "Encargado" && !p.vistas[yo.id];

  return (
    <article
      ref={ref}
      aria-labelledby={`t-${p.id}`}
      className={cn("overflow-hidden rounded-2xl border bg-card shadow-xs", destacada && "ring-2 ring-tz-mostaza ring-offset-2 ring-offset-background")}
    >
      <header className="flex items-start gap-3 p-5 pb-3">
        <Avatar id={autor.id} nombre={autor.nombre} className="size-10 text-sm" />
        <div className="min-w-0 flex-1">
          <p className="text-sm">
            <span className="font-bold">{autor.nombre}</span>
            <span className="text-muted-foreground"> · {g.nombre}</span>
          </p>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
            <time dateTime={p.fecha} title={formatoDia(p.fecha)}>{ahora ? haceCuanto(p.fecha, ahora) : formatoDia(p.fecha)}</time>
            <ModalidadTexto modalidad={g.modalidad} />
          </p>
        </div>
        <div className="flex items-center gap-2">
          {nuevo && <span className="rounded-full bg-tz-coral px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-white">Nuevo</span>}
          {p.estado === "borrador" && <span className="rounded-full border border-dashed border-input px-2 py-0.5 text-xs font-semibold text-muted-foreground">Borrador</span>}
          <MateriaChip materia={g.materia} className="hidden sm:inline-flex" />
          {permisos.editarPublicacion(yo, p) && (
            <DropdownMenu>
              <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label="Opciones de la publicación" />}>
                <MoreHorizontal />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-44">
                <DropdownMenuItem render={<Link href={`${BASE}/panel/publicar?id=${p.id}`} />}>
                  <Pencil aria-hidden />
                  Editar
                </DropdownMenuItem>
                <DropdownMenuItem variant="destructive" onClick={() => onEliminar?.(p)}>
                  <Trash2 aria-hidden />
                  Eliminar
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </header>

      <div className="px-5">
        <h2 id={`t-${p.id}`} className="titulo-tz text-xl font-semibold leading-snug">{p.titulo}</h2>
        <p className="mt-2 whitespace-pre-line leading-relaxed text-foreground/85">{p.descripcion}</p>
      </div>

      {p.medios.length > 0 && <Mosaico publicacion={p} onAbrir={setVisor} />}

      <div className="space-y-3 px-5 pt-4">
        {p.aprendizajes.length > 0 && (
          <p className="flex flex-wrap items-center gap-1.5 text-sm">
            <span className="text-muted-foreground">Trabajamos:</span>
            {p.aprendizajes.map((a) => (
              <span key={a} className="rounded-full bg-accent px-2.5 py-0.5 text-xs font-semibold text-primary">{a}</span>
            ))}
          </p>
        )}
        <Participantes ids={nombrados} otros={otros} verConsentimiento={permisos.verConsentimiento(yo)} />
      </div>

      <Interaccion publicacion={p} />

      <Visor medios={p.medios} inicial={visor} titulo={p.titulo} onCerrar={() => setVisor(null)} />
    </article>
  );
}

// Una foto a lo ancho; dos en columnas; tres o más, la primera grande y un "+N" en la última visible.
function Mosaico({ publicacion: p, onAbrir }: { publicacion: Publicacion; onAbrir: (i: number) => void }) {
  const visibles = p.medios.slice(0, 3);
  const resto = p.medios.length - visibles.length;
  const n = visibles.length;
  return (
    <div className={cn("mt-4 grid gap-1 px-1", n === 2 && "grid-cols-2", n === 3 && "grid-cols-2 grid-rows-2")}>
      {visibles.map((m, i) => (
        <button
          key={m.id}
          type="button"
          onClick={() => onAbrir(i)}
          aria-label={`${m.tipo === "video" ? "Reproducir video" : "Ver foto"}${m.pie ? `: ${m.pie}` : ""}`}
          className={cn(
            "group relative overflow-hidden rounded-lg bg-muted focus-visible:outline-3 focus-visible:outline-offset-[-3px] focus-visible:outline-tz-mostaza",
            n === 1 ? "aspect-[16/10]" : n === 2 ? "aspect-square sm:aspect-[4/3]" : i === 0 ? "row-span-2" : "aspect-[4/3]",
          )}
        >
          <MedioMiniatura medio={m} sizes={n === 1 ? "(min-width: 768px) 680px, 100vw" : "(min-width: 768px) 340px, 50vw"} />
          {i === n - 1 && resto > 0 && (
            <span className="absolute inset-0 grid place-items-center bg-black/50 text-2xl font-bold text-white">+{resto}</span>
          )}
        </button>
      ))}
    </div>
  );
}

function Participantes({ ids, otros, verConsentimiento }: { ids: string[]; otros: number; verConsentimiento: boolean }) {
  if (ids.length === 0 && otros === 0) return null;
  const sinPermiso = verConsentimiento ? ids.filter((id) => nino(id)?.consentimiento === "ninguno") : [];
  return (
    <div className="flex flex-wrap items-center gap-1.5 text-sm">
      <span className="text-muted-foreground">Participaron:</span>
      {ids.map((id) => {
        const n = nino(id)!;
        return (
          <Link key={id} href={`${BASE}/panel/ninos/${id}`} className="inline-flex items-center gap-1.5 rounded-full border bg-background py-0.5 pl-0.5 pr-2.5 text-xs font-semibold hover:border-primary/50">
            <Avatar id={id} nombre={n.nombre} className="size-5 text-[9px]" />
            {n.nombre}
            {sinPermiso.includes(id) && <TriangleAlert className="size-3.5 text-tz-coral" aria-label="sin autorización de imagen" />}
          </Link>
        );
      })}
      {otros > 0 && <span className="text-xs text-muted-foreground">{ids.length ? "y " : ""}{otros} {otros === 1 ? "compañero" : "compañeros"} más</span>}
    </div>
  );
}

function Interaccion({ publicacion: p }: { publicacion: Publicacion }) {
  const yo = useYo();
  const ahora = useAhora();
  const reaccionar = useAula((s) => s.reaccionar);
  const comentar = useAula((s) => s.comentar);
  const [abierto, setAbierto] = useState(false);
  const [texto, setTexto] = useState("");

  if (p.estado === "borrador") return <div className="h-5" />;

  const mia = p.reacciones[yo.id]?.tipo;
  const conteo = Object.values(p.reacciones).reduce<Record<string, number>>((acc, r) => ({ ...acc, [r.tipo]: (acc[r.tipo] ?? 0) + 1 }), {});
  const familias = destinatarios(p);
  const vistas = familias.filter((id) => p.vistas[id]);
  const comentarios = abierto ? p.comentarios : p.comentarios.slice(-2);

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    if (!texto.trim()) return;
    comentar(p.id, texto.trim());
    setTexto("");
    setAbierto(true);
  };

  return (
    <div className="mt-4 border-t">
      <div className="flex flex-wrap items-center gap-2 px-5 py-3">
        {permisos.reaccionar(yo) ? (
          <div role="group" aria-label="Reaccionar" className="flex gap-1">
            {(Object.keys(REACCIONES) as Reaccion[]).map((r) => (
              <button
                key={r}
                type="button"
                aria-pressed={mia === r}
                onClick={() => reaccionar(p.id, mia === r ? null : r)}
                className={cn(
                  "inline-flex h-8 items-center gap-1 rounded-full border px-2.5 text-sm transition-colors hover:bg-muted",
                  mia === r && "border-primary bg-accent font-semibold",
                )}
              >
                <span aria-hidden>{REACCIONES[r]}</span>
                <span className="tabular-nums">{conteo[r] ?? 0}</span>
                <span className="sr-only">{r === "corazon" ? "Me encanta" : r === "aplauso" ? "Aplausos" : "Estrella"}</span>
              </button>
            ))}
          </div>
        ) : (
          <p className="flex items-center gap-1.5 text-sm">
            {Object.keys(conteo).length === 0 ? (
              <span className="text-muted-foreground">Sin reacciones todavía</span>
            ) : (
              (Object.keys(conteo) as Reaccion[]).map((r) => (
                <span key={r} className="rounded-full bg-muted px-2 py-0.5 tabular-nums">{REACCIONES[r]} {conteo[r]}</span>
              ))
            )}
          </p>
        )}
        <span className="ml-auto inline-flex items-center gap-1 text-sm text-muted-foreground">
          <MessageCircle className="size-4" aria-hidden />
          {p.comentarios.length}
        </span>
        {yo.rol === "Maestra" && (
          <details className="group relative">
            <summary className="flex cursor-pointer list-none items-center gap-1 rounded-md px-1.5 py-0.5 text-sm text-muted-foreground hover:bg-muted [&::-webkit-details-marker]:hidden">
              <Eye className="size-4" aria-hidden />
              Visto por {vistas.length} de {familias.length}
            </summary>
            <ul className="absolute right-0 z-10 mt-1 w-64 space-y-1.5 rounded-lg border bg-popover p-3 text-sm shadow-lg">
              {familias.map((id) => (
                <li key={id} className="flex items-center justify-between gap-2">
                  <span className="truncate">{usuario(id)?.nombre}</span>
                  <span className={cn("shrink-0 text-xs", p.vistas[id] ? "text-tz-ciencia-texto" : "text-muted-foreground")}>
                    {p.vistas[id] ? (ahora ? haceCuanto(p.vistas[id], ahora) : "Visto") : "Pendiente"}
                  </span>
                </li>
              ))}
            </ul>
          </details>
        )}
      </div>

      <div className="space-y-3 bg-muted/40 px-5 py-4">
        {p.comentarios.length > 2 && !abierto && (
          <button type="button" onClick={() => setAbierto(true)} className="text-sm font-semibold text-primary hover:underline">
            Ver los {p.comentarios.length} comentarios
          </button>
        )}
        {comentarios.map((c) => {
          const autor = usuario(c.autorId);
          return (
            <div key={c.id} className="flex gap-2.5">
              <Avatar id={c.autorId} nombre={autor?.nombre ?? "?"} className="size-7 text-[10px]" />
              <div className="min-w-0 rounded-xl bg-card px-3 py-2 text-sm shadow-xs">
                <p className="text-xs">
                  <span className="font-bold">{autor?.nombre}</span>
                  {autor?.rol === "Maestra" && <span className="ml-1.5 rounded bg-accent px-1 text-[10px] font-bold text-primary">MAESTRA</span>}
                  <span className="ml-1.5 text-muted-foreground">{ahora ? haceCuanto(c.fecha, ahora) : ""}</span>
                </p>
                <p className="mt-0.5 break-words">{c.texto}</p>
              </div>
            </div>
          );
        })}
        <form onSubmit={enviar} className="flex items-center gap-2">
          <Avatar id={yo.id} nombre={yo.nombre} className="size-7 text-[10px]" />
          <label htmlFor={`c-${p.id}`} className="sr-only">Escribe un comentario</label>
          <input
            id={`c-${p.id}`}
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            maxLength={300}
            placeholder={yo.rol === "Maestra" ? "Responde a las familias…" : "Escribe un mensaje para la maestra…"}
            className="h-9 min-w-0 flex-1 rounded-full border border-input bg-card px-4 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/20"
          />
          <Button type="submit" size="icon" className="rounded-full" aria-label="Enviar comentario" disabled={!texto.trim()}>
            <Send />
          </Button>
        </form>
      </div>
    </div>
  );
}
