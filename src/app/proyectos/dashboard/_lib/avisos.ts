"use client";

import { create } from "zustand";

// Notificaciones breves (toasts) que confirman una acción; desaparecen solas.
export type Aviso = { id: number; texto: string; enlace?: { href: string; texto: string } };

type AvisosState = { avisos: Aviso[]; avisar: (texto: string, enlace?: Aviso["enlace"]) => void; quitar: (id: number) => void };

let siguiente = 1;

export const useAvisos = create<AvisosState>()((set, get) => ({
  avisos: [],
  avisar: (texto, enlace) => {
    const id = siguiente++;
    set((st) => ({ avisos: [...st.avisos, { id, texto, enlace }] }));
    setTimeout(() => get().quitar(id), 5000);
  },
  quitar: (id) => set((st) => ({ avisos: st.avisos.filter((a) => a.id !== id) })),
}));
