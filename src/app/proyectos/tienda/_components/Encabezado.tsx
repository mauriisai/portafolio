"use client";

import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { useCarrito, useHidratado } from "../_lib/carrito";
import { PanelCarrito } from "./PanelCarrito";

export function Encabezado() {
  const hidratado = useHidratado();
  const cantidad = useCarrito((s) => s.items.reduce((n, i) => n + i.cantidad, 0));
  const abrirPanel = useCarrito((s) => s.abrirPanel);
  const visible = hidratado ? cantidad : 0;

  return (
    <header className="sticky top-0 z-30 border-b bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-5 md:px-8">
        <Link href="/proyectos/tienda" className="ancho text-lg font-bold tracking-tight">
          Tierra Roja
        </Link>
        <nav aria-label="Principal" className="flex items-center gap-6 text-sm">
          <Link href="/proyectos/tienda#cafes" className="hidden hover:underline sm:inline">
            Cafés
          </Link>
          <Link href="/proyectos/tienda#tostamos" className="hidden hover:underline sm:inline">
            Cómo tostamos
          </Link>
          <button
            type="button"
            onClick={() => abrirPanel(true)}
            className="relative flex items-center gap-2 rounded-md px-2 py-1.5 font-medium hover:bg-muted"
            aria-label={`Abrir carrito, ${visible} ${visible === 1 ? "producto" : "productos"}`}
          >
            <ShoppingBag className="size-5" aria-hidden />
            <span className="hidden sm:inline">Carrito</span>
            {visible > 0 && (
              <span className="grid size-5 place-items-center rounded-full bg-cereza text-[11px] font-bold text-white tabular-nums">{visible}</span>
            )}
          </button>
        </nav>
      </div>
      <PanelCarrito />
    </header>
  );
}
