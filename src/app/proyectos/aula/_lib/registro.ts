"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { GRUPOS_BASE, NINOS_BASE, USUARIOS_BASE, VINCULOS_BASE } from "./datos";
import type { Grupo, Nino, Parentesco, Usuario, VinculoEncargado } from "./tipos";

// Padrón de la academia (personas, niños, vínculos y grupos) editable desde la demo y guardado en el navegador.
// En producción son tablas propias; se separa del estado de actividades para no mezclar catálogos con contenido.

export type DatosGrupo = Omit<Grupo, "id" | "desde">;

// Encargado del formulario: uno existente (encargadoId) o uno nuevo (nombre), con su parentesco.
export type EncargadoForm = { encargadoId: string | null; nombre: string; parentesco: Parentesco };

export type DatosNino = {
  nino: Omit<Nino, "id">;
  encargados: EncargadoForm[];
  grupos: string[]; // grupos elegidos dentro del ámbito de la maestra
  ambito: string[]; // grupos que la maestra puede modificar (los suyos)
};

type RegistroState = {
  usuarios: Usuario[];
  ninos: Nino[];
  vinculos: VinculoEncargado[];
  grupos: Grupo[];
  version: number; // cambia en cada edición; el panel lo usa para volver a pintar las vistas
  guardarGrupo: (datos: DatosGrupo, id?: string) => string;
  eliminarGrupo: (id: string) => void;
  guardarNino: (datos: DatosNino, id?: string) => { id: string; nuevosEncargados: Usuario[] };
  restablecer: () => void;
};

let contador = 0;
export const nuevoId = (prefijo: string) => `${prefijo}-${Date.now().toString(36)}${(contador++).toString(36)}`;

const TRATO: Record<Parentesco, string> = { Madre: "Mamá", Padre: "Papá", Abuela: "Abuela", Tutor: "Tutor" };

// "Mamá de Sofía y Mateo": se recalcula cuando cambian los vínculos del encargado.
function detalleEncargado(id: string, vinculos: VinculoEncargado[], ninos: Nino[]) {
  const propios = vinculos.filter((v) => v.encargadoId === id);
  if (propios.length === 0) return "Sin niños vinculados";
  const nombres = propios.map((v) => ninos.find((n) => n.id === v.ninoId)?.nombre ?? "");
  const lista = nombres.length > 1 ? `${nombres.slice(0, -1).join(", ")} y ${nombres.at(-1)}` : nombres[0];
  return `${TRATO[propios[0].parentesco]} de ${lista}`;
}

const inicial = () => ({ usuarios: USUARIOS_BASE, ninos: NINOS_BASE, vinculos: VINCULOS_BASE, grupos: GRUPOS_BASE });

export const useRegistro = create<RegistroState>()(
  persist(
    (set, get) => ({
      ...inicial(),
      version: 0,

      guardarGrupo: (datos, id) => {
        const grupoId = id ?? nuevoId("g");
        set((st) => ({
          grupos: id
            ? st.grupos.map((g) => (g.id === id ? { ...g, ...datos } : g))
            : [...st.grupos, { ...datos, id: grupoId, desde: new Date().toISOString() }],
          version: st.version + 1,
        }));
        return grupoId;
      },

      eliminarGrupo: (id) => set((st) => ({ grupos: st.grupos.filter((g) => g.id !== id), version: st.version + 1 })),

      guardarNino: ({ nino, encargados, grupos, ambito }, id) => {
        const st = get();
        const ninoId = id ?? nuevoId("n");
        const nuevosEncargados: Usuario[] = encargados
          .filter((e) => !e.encargadoId)
          .map((e) => ({ id: nuevoId("u"), nombre: e.nombre.trim(), rol: "Encargado", detalle: "" }));

        const porAsignar = [...nuevosEncargados];
        const propios: VinculoEncargado[] = encargados.map((e) => ({
          encargadoId: e.encargadoId ?? porAsignar.shift()!.id,
          ninoId,
          parentesco: e.parentesco,
        }));

        const ninos = id ? st.ninos.map((n) => (n.id === id ? { ...nino, id } : n)) : [...st.ninos, { ...nino, id: ninoId }];
        const vinculos = [...st.vinculos.filter((v) => v.ninoId !== ninoId), ...propios];
        // Solo se tocan los grupos de la maestra que edita; los de otras maestras se conservan.
        const enAmbito = new Set(ambito);
        const elegidos = new Set(grupos);
        const gruposAct = st.grupos.map((g) => {
          if (!enAmbito.has(g.id)) return g;
          const resto = g.ninos.filter((x) => x !== ninoId);
          return { ...g, ninos: elegidos.has(g.id) ? [...resto, ninoId] : resto };
        });

        const afectados = new Set([...st.vinculos.filter((v) => v.ninoId === ninoId), ...propios].map((v) => v.encargadoId));
        const usuarios = [...st.usuarios, ...nuevosEncargados].map((u) =>
          afectados.has(u.id) ? { ...u, detalle: detalleEncargado(u.id, vinculos, ninos) } : u,
        );

        set({ ninos, vinculos, grupos: gruposAct, usuarios, version: st.version + 1 });
        return { id: ninoId, nuevosEncargados };
      },

      restablecer: () => set((st) => ({ ...inicial(), version: st.version + 1 })),
    }),
    {
      name: "trazos-registro-v1",
      partialize: ({ usuarios, ninos, vinculos, grupos }) => ({ usuarios, ninos, vinculos, grupos }),
    },
  ),
);
