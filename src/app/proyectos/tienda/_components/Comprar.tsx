"use client";

import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { dinero, MOLIENDAS, precioDe, TAMANOS, type Cafe, type Molienda, type Tamano } from "../_lib/catalogo";
import { useCarrito } from "../_lib/carrito";

// Selector de tamaño, molienda y cantidad; al agregar se abre el panel del carrito.
export function Comprar({ cafe }: { cafe: Cafe }) {
  const agregar = useCarrito((s) => s.agregar);
  const [tamano, setTamano] = useState<Tamano>("250g");
  const [molienda, setMolienda] = useState<Molienda>("Grano entero");
  const [cantidad, setCantidad] = useState(1);

  if (cafe.agotado) {
    return (
      <div className="rounded-md border border-dashed p-5">
        <p className="font-semibold">Agotado por esta temporada</p>
        <p className="mt-1 text-sm text-muted-foreground">Volverá con la próxima cosecha, en marzo.</p>
      </div>
    );
  }

  const total = precioDe(cafe, tamano) * cantidad;

  return (
    <div className="space-y-6">
      <fieldset>
        <legend className="text-sm font-medium">Tamaño</legend>
        <div className="mt-2 grid grid-cols-3 gap-2">
          {TAMANOS.map((t) => (
            <label
              key={t.id}
              className={cn(
                "cursor-pointer rounded-md border px-3 py-2.5 text-center transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-hoja",
                tamano === t.id ? "border-hoja bg-hoja text-white" : "border-linea hover:border-grafito/40",
              )}
            >
              <input type="radio" name="tamano" value={t.id} checked={tamano === t.id} onChange={() => setTamano(t.id)} className="sr-only" />
              <span className="block font-medium">{t.nombre}</span>
              <span className={cn("block text-sm tabular-nums", tamano === t.id ? "text-white/80" : "text-muted-foreground")}>{dinero.format(precioDe(cafe, t.id))}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div>
        <label htmlFor="molienda" className="text-sm font-medium">
          Molienda
        </label>
        <select
          id="molienda"
          value={molienda}
          onChange={(e) => setMolienda(e.target.value as Molienda)}
          className="mt-2 w-full rounded-md border border-input bg-white px-3 py-2.5"
        >
          {MOLIENDAS.map((m) => (
            <option key={m}>{m}</option>
          ))}
        </select>
      </div>

      <div className="flex gap-3">
        <div className="flex items-center rounded-md border" role="group" aria-label="Cantidad">
          <button type="button" className="p-3 disabled:opacity-40" disabled={cantidad <= 1} onClick={() => setCantidad((c) => c - 1)} aria-label="Quitar una unidad">
            <Minus className="size-4" />
          </button>
          <span className="w-8 text-center tabular-nums" aria-live="polite">{cantidad}</span>
          <button type="button" className="p-3 disabled:opacity-40" disabled={cantidad >= 10} onClick={() => setCantidad((c) => c + 1)} aria-label="Agregar una unidad">
            <Plus className="size-4" />
          </button>
        </div>
        <button
          type="button"
          onClick={() => agregar({ slug: cafe.slug, tamano, molienda, cantidad })}
          className="flex flex-1 items-center justify-between gap-4 rounded-md bg-hoja px-5 py-3 font-medium text-white hover:bg-hoja/90"
        >
          <span>Agregar al carrito</span>
          <span className="tabular-nums">{dinero.format(total)}</span>
        </button>
      </div>
    </div>
  );
}
