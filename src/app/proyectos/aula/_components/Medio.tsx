"use client";

import Image from "next/image";
import { ImageOff, LoaderCircle, Play } from "lucide-react";
import { cn } from "@/lib/utils";
import { duracion } from "../_lib/fechas";
import { FOTOS } from "../_lib/fotos";
import { useArchivo } from "../_lib/medios";
import type { Medio } from "../_lib/tipos";

function NoDisponible({ cargando }: { cargando: boolean }) {
  return (
    <span className="absolute inset-0 grid place-items-center bg-muted p-3 text-center text-xs text-muted-foreground">
      {cargando ? (
        <LoaderCircle className="size-5 animate-spin motion-reduce:animate-none" aria-label="Cargando" />
      ) : (
        <span className="flex flex-col items-center gap-1">
          <ImageOff className="size-5" aria-hidden />
          Archivo no disponible en este navegador
        </span>
      )}
    </span>
  );
}

// Miniatura que llena su contenedor (el contenedor define tamaño y proporción).
export function MedioMiniatura({ medio, sizes, prioridad }: { medio: Medio; sizes: string; prioridad?: boolean }) {
  const local = medio.origen.tipo === "local" ? medio.origen : undefined;
  const url = useArchivo(local ? (medio.tipo === "video" ? local.posterId : local.blobId) : undefined);
  const alt = medio.pie || (medio.tipo === "video" ? "Video de la actividad" : "Foto de la actividad");

  let imagen;
  if (medio.origen.tipo === "demo") {
    const foto = FOTOS[medio.origen.clave];
    imagen = foto ? <Image src={foto} alt={alt} fill sizes={sizes} placeholder="blur" priority={prioridad} className="object-cover" /> : <NoDisponible cargando={false} />;
  } else if (url) {
    // eslint-disable-next-line @next/next/no-img-element -- archivo local (blob:), no pasa por el optimizador de Next
    imagen = <img src={url} alt={alt} className="absolute inset-0 size-full object-cover" />;
  } else {
    imagen = <NoDisponible cargando={url === undefined} />;
  }

  return (
    <>
      {imagen}
      {medio.tipo === "video" && (
        <span className="pointer-events-none absolute inset-0 grid place-items-center bg-black/15">
          <span className="grid size-12 place-items-center rounded-full bg-white/90 text-tz-tinta shadow-lg">
            <Play className="ml-0.5 size-5 fill-current" aria-hidden />
          </span>
          {medio.duracion ? (
            <span className="absolute bottom-2 right-2 rounded bg-black/70 px-1.5 py-0.5 text-[11px] font-semibold tabular-nums text-white">
              {duracion(medio.duracion)}
            </span>
          ) : null}
        </span>
      )}
    </>
  );
}

// Versión completa para el visor: la foto se ajusta sin recortes y el video se reproduce con controles.
export function MedioCompleto({ medio, className }: { medio: Medio; className?: string }) {
  const local = medio.origen.tipo === "local" ? medio.origen : undefined;
  const url = useArchivo(local?.blobId);
  const poster = useArchivo(local?.posterId);
  const alt = medio.pie || "Foto de la actividad";

  if (medio.origen.tipo === "demo") {
    const foto = FOTOS[medio.origen.clave];
    if (!foto) return null;
    return <Image src={foto} alt={alt} sizes="100vw" className={cn("h-full w-auto max-w-full object-contain", className)} />;
  }
  if (!url) {
    return (
      <span className="relative block aspect-video w-full max-w-xl">
        <NoDisponible cargando={url === undefined} />
      </span>
    );
  }
  if (medio.tipo === "video") {
    return <video src={url} poster={poster || undefined} controls playsInline className={cn("max-h-full max-w-full", className)} />;
  }
  // eslint-disable-next-line @next/next/no-img-element -- archivo local (blob:)
  return <img src={url} alt={alt} className={cn("max-h-full max-w-full object-contain", className)} />;
}
