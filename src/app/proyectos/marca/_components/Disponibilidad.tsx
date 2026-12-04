"use client";

import { useMemo, useState } from "react";
import { unidades, type Estado, type Unidad } from "../_data/contenido";
import { irA } from "./SmoothScroll";

type Filtro = "todas" | Unidad["tipo"];

const filtros: { valor: Filtro; texto: string }[] = [
  { valor: "todas", texto: "Todas" },
  { valor: "villa", texto: "Villas" },
  { valor: "lote", texto: "Lotes" },
];

const estiloEstado: Record<Estado, string> = {
  Disponible: "bg-salvia/35",
  Reservada: "bg-maquilishuat/45",
  Vendida: "opacity-55",
};

const moneda = new Intl.NumberFormat("es-SV", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const numero = new Intl.NumberFormat("es-SV");

// Evento que escucha el formulario de contacto para precargar la unidad elegida.
export const EVENTO_INTERES = "costa:interes";

export function Disponibilidad() {
  const [filtro, setFiltro] = useState<Filtro>("todas");
  const [soloDisponibles, setSoloDisponibles] = useState(false);

  const visibles = useMemo(
    () =>
      unidades.filter(
        (u) => (filtro === "todas" || u.tipo === filtro) && (!soloDisponibles || u.estado === "Disponible"),
      ),
    [filtro, soloDisponibles],
  );

  const meInteresa = (codigo: string) => {
    window.dispatchEvent(new CustomEvent(EVENTO_INTERES, { detail: codigo }));
    irA("contacto");
  };

  return (
    <div className="mt-36">
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <h3 className="font-display text-4xl font-light tracking-tight">Disponibilidad</h3>
          <p className="mt-2 opacity-70">Actualizada el 1 de diciembre</p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <div role="group" aria-label="Tipo de residencia" className="flex rounded-full border border-current/25 p-1">
            {filtros.map((f) => (
              <button
                key={f.valor}
                type="button"
                aria-pressed={filtro === f.valor}
                onClick={() => setFiltro(f.valor)}
                className={`rounded-full px-4 py-1.5 transition-colors ${
                  filtro === f.valor ? "bg-basalto text-sal" : "hover:bg-current/10"
                }`}
              >
                {f.texto}
              </button>
            ))}
          </div>
          <label className="flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={soloDisponibles}
              onChange={(e) => setSoloDisponibles(e.target.checked)}
              className="size-4 accent-pacifico"
            />
            Solo disponibles
          </label>
        </div>
      </div>

      <p className="mt-8 text-sm opacity-70" aria-live="polite">
        Mostrando {visibles.length} de {unidades.length} unidades
      </p>

      {/* relative: contiene el texto sr-only (absoluto) para que no ensanche la página en móvil */}
      <div className="relative mt-3 overflow-x-auto">
        <table className="w-full min-w-[720px] border-collapse text-left">
          <thead>
            <tr className="border-b border-current/30 text-sm">
              <th scope="col" className="py-3 pr-4 font-medium">Unidad</th>
              <th scope="col" className="py-3 pr-4 font-medium">Superficie</th>
              <th scope="col" className="py-3 pr-4 font-medium">Vista</th>
              <th scope="col" className="py-3 pr-4 text-right font-medium">Precio</th>
              <th scope="col" className="py-3 pr-4 font-medium">Estado</th>
              <th scope="col" className="py-3"><span className="sr-only">Acción</span></th>
            </tr>
          </thead>
          <tbody>
            {visibles.map((u) => (
              <tr key={u.codigo} className="border-b border-current/12">
                <th scope="row" className="py-4 pr-4 font-display text-xl font-normal">
                  {u.codigo}
                  <span className="ml-2 font-body text-sm opacity-60">{u.tipo === "villa" ? "Villa" : "Lote"}</span>
                </th>
                <td className="py-4 pr-4 tabular-nums">{numero.format(u.superficie)} m²</td>
                <td className="py-4 pr-4">{u.vista}</td>
                <td className="py-4 pr-4 text-right tabular-nums">{moneda.format(u.precio)}</td>
                <td className="py-4 pr-4">
                  <span className={`rounded-full px-3 py-1 text-sm ${estiloEstado[u.estado]}`}>{u.estado}</span>
                </td>
                <td className="py-4 text-right">
                  {u.estado !== "Vendida" && (
                    <button
                      type="button"
                      onClick={() => meInteresa(u.codigo)}
                      className="underline decoration-current/40 underline-offset-4 hover:decoration-current"
                    >
                      Me interesa
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {visibles.length === 0 && (
          <p className="py-10">
            No hay unidades disponibles de este tipo.{" "}
            <button type="button" className="underline underline-offset-4" onClick={() => setSoloDisponibles(false)}>
              Ver también las reservadas
            </button>
          </p>
        )}
      </div>
    </div>
  );
}
