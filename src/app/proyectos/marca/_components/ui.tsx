// Piezas visuales compartidas por las secciones del sitio.

export const contenedor = "mx-auto w-full max-w-[88rem] px-5 md:px-10";

export const botonPrimario =
  "inline-flex items-center justify-center rounded-full bg-maquilishuat px-6 py-3 font-medium text-basalto transition-colors hover:bg-[#efbfd0] disabled:cursor-wait disabled:opacity-70";

export const botonSecundario =
  "inline-flex items-center justify-center rounded-full border border-current/40 px-6 py-3 font-medium transition-colors hover:border-current";

// Hora y momento del día que abre cada sección; marca la secuencia del recorrido.
export function Marcador({ hora, momento }: { hora: string; momento: string }) {
  return (
    <p className="flex items-baseline gap-3">
      <span className="font-display text-2xl tabular-nums">{hora}</span>
      <span className="text-sm opacity-70">{momento}</span>
    </p>
  );
}
