"use client";

import { useSyncExternalStore } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { usuario } from "./catalogo";
import { nuevoId, useRegistro } from "./registro";
import { generarSemilla } from "./semilla";
import type { Avance, DatosPublicacion, Publicacion, Reaccion, Sesion } from "./tipos";

// Estado de la demo guardado en el navegador (localStorage). Sustituye a la API con base de datos.
type AulaState = {
  sesionId: string | null;
  inicializada: boolean;
  publicaciones: Publicacion[];
  sesiones: Sesion[];
  avances: Avance[];
  avisosLeidos: Record<string, string>;
  entrar: (usuarioId: string) => void;
  salir: () => void;
  asegurarDatos: () => void;
  restablecer: () => void;
  guardarPublicacion: (datos: DatosPublicacion, estado: Publicacion["estado"], id?: string) => string;
  eliminarPublicacion: (id: string) => void;
  marcarVista: (id: string) => void;
  reaccionar: (id: string, tipo: Reaccion | null) => void;
  comentar: (id: string, texto: string) => void;
  registrarSesion: (s: Sesion) => void;
  registrarAvance: (a: Omit<Avance, "id" | "fecha" | "autorId">) => void;
  leerAvisos: () => void;
};

const ahoraIso = () => new Date().toISOString();

export const useAula = create<AulaState>()(
  persist(
    (set, get) => {
      const yo = () => get().sesionId ?? "";
      const modificar = (id: string, cambio: (p: Publicacion) => Partial<Publicacion>) =>
        set((st) => ({ publicaciones: st.publicaciones.map((p) => (p.id === id ? { ...p, ...cambio(p) } : p)) }));
      const sembrar = () => ({ ...generarSemilla(Date.now()), inicializada: true, avisosLeidos: {} });

      return {
        sesionId: null,
        inicializada: false,
        publicaciones: [],
        sesiones: [],
        avances: [],
        avisosLeidos: {},

        entrar: (usuarioId) => set({ sesionId: usuarioId }),
        salir: () => set({ sesionId: null }),
        asegurarDatos: () => {
          if (!get().inicializada) set(sembrar());
        },
        // El padrón vuelve a su estado inicial antes de sembrar, porque la semilla depende de él.
        restablecer: () => {
          useRegistro.getState().restablecer();
          set(sembrar());
        },

        guardarPublicacion: (datos, estado, id) => {
          const existente = id ? get().publicaciones.find((p) => p.id === id) : undefined;
          // La fecha visible es la del envío: al publicar un borrador se actualiza.
          const fecha = !existente || (existente.estado === "borrador" && estado === "publicada") ? ahoraIso() : existente.fecha;
          if (existente) {
            modificar(existente.id, () => ({ ...datos, estado, fecha }));
            return existente.id;
          }
          const nueva: Publicacion = {
            ...datos, id: nuevoId("p"), autorId: yo(), fecha, estado, reacciones: {}, comentarios: [], vistas: {},
          };
          set((st) => ({ publicaciones: [...st.publicaciones, nueva] }));
          return nueva.id;
        },

        eliminarPublicacion: (id) => set((st) => ({ publicaciones: st.publicaciones.filter((p) => p.id !== id) })),

        marcarVista: (id) => {
          const u = yo();
          const p = get().publicaciones.find((x) => x.id === id);
          if (!p || p.vistas[u] || usuario(u)?.rol !== "Encargado") return;
          modificar(id, (x) => ({ vistas: { ...x.vistas, [u]: ahoraIso() } }));
        },

        reaccionar: (id, tipo) =>
          modificar(id, (p) => {
            const reacciones = { ...p.reacciones };
            if (tipo) reacciones[yo()] = { tipo, fecha: ahoraIso() };
            else delete reacciones[yo()];
            return { reacciones };
          }),

        comentar: (id, texto) =>
          modificar(id, (p) => ({ comentarios: [...p.comentarios, { id: nuevoId("c"), autorId: yo(), texto, fecha: ahoraIso() }] })),

        registrarSesion: (s) =>
          set((st) => ({ sesiones: [...st.sesiones.filter((x) => x.id !== s.id), s] })),

        registrarAvance: (a) =>
          set((st) => ({ avances: [...st.avances, { ...a, id: nuevoId("a"), fecha: ahoraIso(), autorId: yo() }] })),

        leerAvisos: () => set((st) => ({ avisosLeidos: { ...st.avisosLeidos, [yo()]: ahoraIso() } })),
      };
    },
    {
      name: "trazos-demo-v1",
      partialize: ({ sesionId, inicializada, publicaciones, sesiones, avances, avisosLeidos }) => ({
        sesionId, inicializada, publicaciones, sesiones, avances, avisosLeidos,
      }),
    },
  ),
);

// Usuario con sesión iniciada. Solo se usa dentro del panel, que garantiza que existe.
export function useYo() {
  const id = useAula((s) => s.sesionId);
  return usuario(id ?? "")!;
}

// true cuando el estado guardado ya se leyó del navegador; en el servidor siempre es false.
export function useHidratado() {
  return useSyncExternalStore(
    (aviso) => {
      const quitar = [useAula.persist.onFinishHydration(aviso), useRegistro.persist.onFinishHydration(aviso)];
      return () => quitar.forEach((q) => q());
    },
    () => useAula.persist.hasHydrated() && useRegistro.persist.hasHydrated(),
    () => false,
  );
}
