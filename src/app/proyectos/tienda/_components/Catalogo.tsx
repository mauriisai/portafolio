"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { CAFES, dinero, PROCESOS, TUESTES, type Proceso, type Tueste } from "../_lib/catalogo";
import { Bolsa } from "./Bolsa";

type Orden = "destacados" | "precio-asc" | "precio-desc" | "puntaje";

function Chips<T extends string>({ etiqueta, opciones, valor, onCambio }: { etiqueta: string; opciones: readonly T[]; valor: T | null; onCambio: (v: T | null) => void }) {
  return (
    <div role="group" aria-label={etiqueta} className="flex flex-wrap items-center gap-2">
      <span className="mr-1 text-sm text-muted-foreground">{etiqueta}</span>
      {opciones.map((o) => (
        <button
          key={o}
          type="button"
          aria-pressed={valor === o}
          onClick={() => onCambio(valor === o ? null : o)}
          className={cn(
            "rounded-full border px-3.5 py-1.5 text-sm transition-colors",
            valor === o ? "border-hoja bg-hoja text-white" : "border-linea hover:border-grafito/40",
          )}
        >
          {o}
        </button>
      ))}
    </div>
  );
}

export function Catalogo() {
  const [proceso, setProceso] = useState<Proceso | null>(null);
  const [tueste, setTueste] = useState<Tueste | null>(null);
  const [orden, setOrden] = useState<Orden>("destacados");

  const lista = useMemo(() => {
    const filtrados = CAFES.filter((c) => (!proceso || c.proceso === proceso) && (!tueste || c.tueste === tueste));
    const ordenar: Record<Orden, (a: (typeof CAFES)[number], b: (typeof CAFES)[number]) => number> = {
      destacados: () => 0,
      "precio-asc": (a, b) => a.precio - b.precio,
      "precio-desc": (a, b) => b.precio - a.precio,
      puntaje: (a, b) => b.puntaje - a.puntaje,
    };
    return [...filtrados].sort(ordenar[orden]);
  }, [proceso, tueste, orden]);

  return (
    <div>
      <div className="flex flex-col gap-4 border-y py-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-col gap-3 sm:flex-row sm:gap-8">
          <Chips etiqueta="Proceso" opciones={PROCESOS} valor={proceso} onCambio={setProceso} />
          <Chips etiqueta="Tueste" opciones={TUESTES} valor={tueste} onCambio={setTueste} />
        </div>
        <label className="flex items-center gap-2 text-sm">
          <span className="text-muted-foreground">Ordenar por</span>
          <select value={orden} onChange={(e) => setOrden(e.target.value as Orden)} className="rounded-md border border-input bg-white px-2.5 py-1.5">
            <option value="destacados">Destacados</option>
            <option value="puntaje">Mejor puntaje</option>
            <option value="precio-asc">Precio: menor a mayor</option>
            <option value="precio-desc">Precio: mayor a menor</option>
          </select>
        </label>
      </div>

      <p className="mt-5 text-sm text-muted-foreground" aria-live="polite">
        {lista.length} {lista.length === 1 ? "café" : "cafés"}
      </p>

      {lista.length === 0 ? (
        <div className="py-16 text-center">
          <p className="font-medium">No tenemos cafés con esa combinación por ahora</p>
          <button type="button" className="mt-2 text-sm underline underline-offset-4" onClick={() => { setProceso(null); setTueste(null); }}>
            Quitar filtros
          </button>
        </div>
      ) : (
        <ul className="mt-6 grid grid-cols-2 gap-x-5 gap-y-12 md:grid-cols-3 lg:grid-cols-4">
          {lista.map((c) => (
            <li key={c.slug}>
              <Link href={`/proyectos/tienda/cafe/${c.slug}`} className="group block">
                <div className="relative rounded-md bg-papel px-[12%] pb-[8%] pt-[10%] transition-colors group-hover:bg-[#ebebe6]">
                  <Bolsa cafe={c} className={c.agotado ? "opacity-60" : ""} />
                  {c.agotado && <span className="absolute left-3 top-3 rounded bg-white px-2 py-0.5 text-xs font-medium">Agotado</span>}
                </div>
                <div className="mt-3 flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold leading-snug group-hover:underline">{c.nombre}</p>
                    <p className="mt-0.5 text-sm text-muted-foreground">
                      {c.proceso}, {c.puntaje} puntos
                    </p>
                  </div>
                  <p className="shrink-0 tabular-nums">{dinero.format(c.precio)}</p>
                </div>
                <p className="mt-1 text-sm">{c.notas.join(", ")}</p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
