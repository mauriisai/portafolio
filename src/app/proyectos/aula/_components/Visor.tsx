"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import type { Medio } from "../_lib/tipos";
import { MedioCompleto } from "./Medio";

type Props = { medios: Medio[]; inicial: number | null; titulo: string; onCerrar: () => void };

// Visor a pantalla completa con navegación por flechas (botones y teclado).
export function Visor({ medios, inicial, titulo, onCerrar }: Props) {
  return (
    <Dialog open={inicial !== null} onOpenChange={(v) => !v && onCerrar()}>
      <DialogContent className="h-[calc(100svh-2rem)] max-w-[calc(100%-2rem)] grid-rows-[auto_1fr_auto] bg-tz-tinta p-3 text-white ring-0 sm:max-w-6xl sm:p-5 [&_[data-slot=dialog-close]]:text-white [&_[data-slot=dialog-close]]:hover:bg-white/15">
        {inicial !== null && <Contenido key={inicial} medios={medios} inicial={inicial} titulo={titulo} />}
      </DialogContent>
    </Dialog>
  );
}

function Contenido({ medios, inicial, titulo }: { medios: Medio[]; inicial: number; titulo: string }) {
  const [i, setI] = useState(inicial);
  const medio = medios[i];
  const total = medios.length;
  const mover = (d: number) => setI((x) => (x + d + total) % total);

  // Flechas del teclado mientras el visor está abierto, sin importar qué control tenga el foco.
  useEffect(() => {
    const teclas = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") setI((x) => (x + 1) % total);
      if (e.key === "ArrowLeft") setI((x) => (x - 1 + total) % total);
    };
    window.addEventListener("keydown", teclas);
    return () => window.removeEventListener("keydown", teclas);
  }, [total]);

  return (
    <>
      <DialogTitle className="pr-10 text-base text-white">
        {titulo}
        {medios.length > 1 && <span className="ml-2 font-normal text-white/60">{i + 1} de {medios.length}</span>}
      </DialogTitle>
      <div className="relative flex min-h-0 items-center justify-center">
        <MedioCompleto key={medio.id} medio={medio} className="rounded-lg" />
        {medios.length > 1 && (
          <>
            <button type="button" onClick={() => mover(-1)} aria-label="Anterior" className="absolute left-0 grid size-11 place-items-center rounded-full bg-black/50 hover:bg-black/70">
              <ChevronLeft className="size-6" />
            </button>
            <button type="button" onClick={() => mover(1)} aria-label="Siguiente" className="absolute right-0 grid size-11 place-items-center rounded-full bg-black/50 hover:bg-black/70">
              <ChevronRight className="size-6" />
            </button>
          </>
        )}
      </div>
      <p className="min-h-5 text-center text-sm text-white/80">{medio.pie}</p>
    </>
  );
}
