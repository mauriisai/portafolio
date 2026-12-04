"use client";

import { useSyncExternalStore } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { cafePorSlug, ENVIO_GRATIS_DESDE, ENVIOS, precioDe, type Envio, type Molienda, type Tamano } from "./catalogo";

export type Item = { slug: string; tamano: Tamano; molienda: Molienda; cantidad: number };
export type Pedido = {
  numero: string;
  fecha: string;
  items: (Item & { nombre: string; precio: number })[];
  subtotal: number;
  envio: number;
  total: number;
  metodoEnvio: Envio;
  nombre: string;
  correo: string;
  direccion: string;
  tarjeta: string;
};

const clave = (i: Pick<Item, "slug" | "tamano" | "molienda">) => `${i.slug}|${i.tamano}|${i.molienda}`;

type CarritoState = {
  items: Item[];
  panelAbierto: boolean;
  ultimoPedido: Pedido | null;
  agregar: (i: Item) => void;
  cambiarCantidad: (k: string, cantidad: number) => void;
  quitar: (k: string) => void;
  abrirPanel: (v: boolean) => void;
  confirmarPedido: (p: Pedido) => void;
};

// Carrito guardado en el navegador para que sobreviva a recargas.
export const useCarrito = create<CarritoState>()(
  persist(
    (set) => ({
      items: [],
      panelAbierto: false,
      ultimoPedido: null,
      agregar: (nuevo) =>
        set((st) => {
          const existe = st.items.find((i) => clave(i) === clave(nuevo));
          const items = existe
            ? st.items.map((i) => (clave(i) === clave(nuevo) ? { ...i, cantidad: Math.min(10, i.cantidad + nuevo.cantidad) } : i))
            : [...st.items, nuevo];
          return { items, panelAbierto: true };
        }),
      cambiarCantidad: (k, cantidad) =>
        set((st) => ({ items: st.items.map((i) => (clave(i) === k ? { ...i, cantidad: Math.max(1, Math.min(10, cantidad)) } : i)) })),
      quitar: (k) => set((st) => ({ items: st.items.filter((i) => clave(i) !== k) })),
      abrirPanel: (v) => set({ panelAbierto: v }),
      confirmarPedido: (p) => set({ ultimoPedido: p, items: [], panelAbierto: false }),
    }),
    { name: "tierra-roja-carrito-v1", partialize: ({ items, ultimoPedido }) => ({ items, ultimoPedido }) },
  ),
);

export { clave };

export function lineas(items: Item[]) {
  return items.flatMap((i) => {
    const cafe = cafePorSlug(i.slug);
    return cafe ? [{ ...i, cafe, unitario: precioDe(cafe, i.tamano), total: precioDe(cafe, i.tamano) * i.cantidad }] : [];
  });
}

export function totales(items: Item[], envio: Envio = "estandar") {
  const subtotal = lineas(items).reduce((s, l) => s + l.total, 0);
  const metodo = ENVIOS.find((e) => e.id === envio)!;
  const costoEnvio = items.length === 0 ? 0 : envio === "estandar" && subtotal >= ENVIO_GRATIS_DESDE ? 0 : metodo.precio;
  return { subtotal, envio: costoEnvio, total: subtotal + costoEnvio, faltaParaGratis: Math.max(0, ENVIO_GRATIS_DESDE - subtotal) };
}

export function useHidratado() {
  return useSyncExternalStore(
    (aviso) => useCarrito.persist.onFinishHydration(aviso),
    () => useCarrito.persist.hasHydrated(),
    () => false,
  );
}
