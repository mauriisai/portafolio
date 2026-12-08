import type { ReactNode } from "react";

// Piezas comunes de los formularios del padrón (grupos y alumnos).
export const CAMPO =
  "mt-1.5 h-10 w-full rounded-lg border border-input bg-card px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/20";

export function Campo({ id, etiqueta, children }: { id: string; etiqueta: ReactNode; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="text-sm font-semibold">{etiqueta}</label>
      {children}
    </div>
  );
}

export function ErrorForm({ mensaje }: { mensaje: string }) {
  return (
    <p role="alert" aria-live="assertive" className="min-h-0 text-sm font-semibold text-destructive empty:hidden">
      {mensaje}
    </p>
  );
}
