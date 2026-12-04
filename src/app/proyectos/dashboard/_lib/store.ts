"use client";

import { useSyncExternalStore } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { calcularVence } from "./fechas";
import { generarSemilla } from "./semilla";
import type { DatosSolicitud, Estado, Evento, Solicitud, Usuario } from "./tipos";
import { nombreDe } from "./usuarios";

// Estado de la demo guardado en el navegador (localStorage). Sustituye a una API con base de datos.
type FolioState = {
  solicitudes: Solicitud[];
  sesion: Usuario | null;
  inicializada: boolean;
  iniciarSesion: (u: Usuario) => void;
  cerrarSesion: () => void;
  asegurarDatos: () => void;
  restablecer: () => void;
  crear: (datos: DatosSolicitud) => string;
  editar: (id: string, datos: DatosSolicitud) => void;
  cambiarEstado: (id: string, estado: Estado) => void;
  asignar: (id: string, usuarioId: string | null) => void;
  comentar: (id: string, texto: string) => void;
  eliminar: (id: string) => void;
};

let contadorEventos = 0;
function nuevoEvento(autor: string, tipo: Evento["tipo"], texto: string): Evento {
  contadorEventos += 1;
  return { id: `e-${Date.now()}-${contadorEventos}`, fecha: new Date().toISOString(), autor, tipo, texto };
}

export const useFolio = create<FolioState>()(
  persist(
    (set, get) => {
      const autor = () => get().sesion?.nombre ?? "Sistema";
      const modificar = (id: string, cambio: (s: Solicitud) => Partial<Solicitud>, evento: Evento) =>
        set((st) => ({
          solicitudes: st.solicitudes.map((s) =>
            s.id === id ? { ...s, ...cambio(s), historial: [...s.historial, evento] } : s,
          ),
        }));

      return {
        solicitudes: [],
        sesion: null,
        inicializada: false,

        iniciarSesion: (u) => set({ sesion: u }),
        cerrarSesion: () => set({ sesion: null }),

        asegurarDatos: () => {
          if (!get().inicializada) set({ solicitudes: generarSemilla(Date.now()), inicializada: true });
        },
        restablecer: () => set({ solicitudes: generarSemilla(Date.now()), inicializada: true }),

        crear: (datos) => {
          const ultimo = Math.max(1000, ...get().solicitudes.map((s) => Number(s.id.slice(4))));
          const id = `SOL-${ultimo + 1}`;
          const ahora = Date.now();
          const nueva: Solicitud = {
            ...datos,
            id,
            estado: "Nueva",
            asignadoA: null,
            creada: new Date(ahora).toISOString(),
            vence: calcularVence(ahora, datos.prioridad),
            resuelta: null,
            historial: [nuevoEvento(autor(), "creada", "Creó la solicitud")],
          };
          set((st) => ({ solicitudes: [...st.solicitudes, nueva] }));
          return id;
        },

        editar: (id, datos) =>
          modificar(
            id,
            (s) => ({ ...datos, vence: s.prioridad === datos.prioridad ? s.vence : calcularVence(Date.parse(s.creada), datos.prioridad) }),
            nuevoEvento(autor(), "edicion", "Editó los datos de la solicitud"),
          ),

        cambiarEstado: (id, estado) =>
          modificar(
            id,
            () => ({ estado, resuelta: estado === "Resuelta" ? new Date().toISOString() : null }),
            nuevoEvento(autor(), "estado", `Cambió el estado a ${estado}`),
          ),

        asignar: (id, usuarioId) =>
          modificar(
            id,
            () => ({ asignadoA: usuarioId }),
            nuevoEvento(autor(), "asignacion", usuarioId ? `Asignó la solicitud a ${nombreDe(usuarioId)}` : "Quitó la asignación"),
          ),

        comentar: (id, texto) => modificar(id, () => ({}), nuevoEvento(autor(), "comentario", texto)),

        eliminar: (id) => set((st) => ({ solicitudes: st.solicitudes.filter((s) => s.id !== id) })),
      };
    },
    {
      name: "folio-demo-v1",
      partialize: ({ solicitudes, sesion, inicializada }) => ({ solicitudes, sesion, inicializada }),
    },
  ),
);

// true cuando el estado guardado ya se leyó del navegador; en el servidor siempre es false.
export function useHidratado() {
  return useSyncExternalStore(
    (aviso) => useFolio.persist.onFinishHydration(aviso),
    () => useFolio.persist.hasHydrated(),
    () => false,
  );
}
