"use client";

// Archivos subidos en la demo: se optimizan en el navegador y se guardan en IndexedDB (sustituye al almacenamiento S3/R2).
import { useEffect, useSyncExternalStore } from "react";
import type { Medio } from "./tipos";

const BD = "trazos-medios";
const ALMACEN = "archivos";
const LADO_MAXIMO = 1600;
export const MB = 1024 * 1024;
export const LIMITE_VIDEO = 80 * MB;
export const LIMITE_FOTO = 25 * MB;

function abrir(): Promise<IDBDatabase> {
  return new Promise((ok, error) => {
    const req = indexedDB.open(BD, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(ALMACEN);
    req.onsuccess = () => ok(req.result);
    req.onerror = () => error(req.error);
  });
}

async function operar<T>(modo: IDBTransactionMode, accion: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const bd = await abrir();
  try {
    return await new Promise<T>((ok, error) => {
      const req = accion(bd.transaction(ALMACEN, modo).objectStore(ALMACEN));
      req.onsuccess = () => ok(req.result);
      req.onerror = () => error(req.error);
    });
  } finally {
    bd.close();
  }
}

let contador = 0;
const nuevoId = (prefijo: string) => `${prefijo}-${Date.now().toString(36)}-${(contador++).toString(36)}`;

async function guardarBlob(blob: Blob) {
  const id = nuevoId("b");
  await operar("readwrite", (s) => s.put(blob, id));
  return id;
}

export async function borrarArchivos() {
  await operar("readwrite", (s) => s.clear());
  urls.forEach((u) => URL.revokeObjectURL(u));
  urls.clear();
  pendientes.clear();
  avisar();
}

// ---- Optimización ----

function aBlob(canvas: HTMLCanvasElement, tipo: string, calidad: number) {
  return new Promise<Blob>((ok, error) => canvas.toBlob((b) => (b ? ok(b) : error(new Error("No se pudo procesar la imagen."))), tipo, calidad));
}

async function optimizarFoto(archivo: File) {
  const imagen = await createImageBitmap(archivo).catch(() => {
    throw new Error("El archivo no es una imagen válida.");
  });
  const escala = Math.min(1, LADO_MAXIMO / Math.max(imagen.width, imagen.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(imagen.width * escala);
  canvas.height = Math.round(imagen.height * escala);
  canvas.getContext("2d")!.drawImage(imagen, 0, 0, canvas.width, canvas.height);
  imagen.close();
  const blob = await aBlob(canvas, "image/webp", 0.82);
  // Si la foto ya venía optimizada, se conserva el original.
  return { blob: blob.size < archivo.size ? blob : archivo, ancho: canvas.width, alto: canvas.height };
}

// Lee duración y dimensiones del video y extrae un fotograma como portada.
function analizarVideo(archivo: File) {
  return new Promise<{ poster: Blob; ancho: number; alto: number; duracion: number }>((ok, error) => {
    const url = URL.createObjectURL(archivo);
    const video = document.createElement("video");
    video.muted = true;
    video.playsInline = true;
    video.preload = "metadata";
    const fallo = () => {
      URL.revokeObjectURL(url);
      error(new Error("No se pudo leer el video. Prueba con un MP4 o WebM."));
    };
    video.onerror = fallo;
    video.onloadedmetadata = () => {
      // Un valor distinto de cero garantiza que se dispare "seeked".
      video.currentTime = Math.min(1, video.duration / 2) || 0.01;
    };
    video.onseeked = async () => {
      try {
        const escala = Math.min(1, 960 / Math.max(video.videoWidth, video.videoHeight));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(video.videoWidth * escala);
        canvas.height = Math.round(video.videoHeight * escala);
        canvas.getContext("2d")!.drawImage(video, 0, 0, canvas.width, canvas.height);
        const poster = await aBlob(canvas, "image/jpeg", 0.8);
        ok({ poster, ancho: video.videoWidth, alto: video.videoHeight, duracion: Number.isFinite(video.duration) ? video.duration : 0 });
      } catch {
        fallo();
        return;
      }
      URL.revokeObjectURL(url);
    };
    video.src = url;
  });
}

export type Resultado = { medio: Medio; original: number; final: number };

export async function procesarArchivo(archivo: File): Promise<Resultado> {
  if (archivo.type.startsWith("image/")) {
    if (archivo.size > LIMITE_FOTO) throw new Error("La foto supera 25 MB.");
    const { blob, ancho, alto } = await optimizarFoto(archivo);
    const blobId = await guardarBlob(blob);
    return {
      medio: { id: nuevoId("m"), tipo: "foto", origen: { tipo: "local", blobId }, ancho, alto, pie: "" },
      original: archivo.size,
      final: blob.size,
    };
  }
  if (archivo.type.startsWith("video/")) {
    if (archivo.size > LIMITE_VIDEO) throw new Error("El video supera 80 MB. En producción se comprimiría en el servidor.");
    const { poster, ancho, alto, duracion } = await analizarVideo(archivo);
    const [blobId, posterId] = await Promise.all([guardarBlob(archivo), guardarBlob(poster)]);
    return {
      medio: { id: nuevoId("m"), tipo: "video", origen: { tipo: "local", blobId, posterId }, ancho, alto, pie: "", duracion },
      original: archivo.size,
      final: archivo.size,
    };
  }
  throw new Error("Formato no admitido. Sube fotos (JPG, PNG, WebP) o videos (MP4, WebM).");
}

export function tamano(bytes: number) {
  return bytes >= MB ? `${(bytes / MB).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

// ---- URLs de los archivos guardados, compartidas entre componentes ----

const urls = new Map<string, string>();
const pendientes = new Set<string>();
const oyentes = new Set<() => void>();
const avisar = () => oyentes.forEach((o) => o());

function suscribir(o: () => void) {
  oyentes.add(o);
  return () => oyentes.delete(o);
}

async function cargar(blobId: string) {
  if (urls.has(blobId) || pendientes.has(blobId)) return;
  pendientes.add(blobId);
  const blob = await operar<Blob | undefined>("readonly", (s) => s.get(blobId)).catch(() => undefined);
  urls.set(blobId, blob ? URL.createObjectURL(blob) : "");
  pendientes.delete(blobId);
  avisar();
}

// Devuelve la URL del archivo, "" si ya no existe en este navegador o undefined mientras carga.
export function useArchivo(blobId: string | undefined) {
  useEffect(() => {
    if (blobId) void cargar(blobId);
  }, [blobId]);
  return useSyncExternalStore(
    suscribir,
    () => (blobId ? urls.get(blobId) : undefined),
    () => undefined,
  );
}
