"use client";

import Link from "next/link";
import { X } from "lucide-react";
import { useAvisos } from "../_lib/avisos";

export function Avisos() {
  const { avisos, quitar } = useAvisos();
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-4 bottom-4 z-50 flex flex-col items-end gap-2 sm:left-auto">
      {avisos.map((a) => (
        <div
          key={a.id}
          className="pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-lg bg-foreground px-4 py-3 text-sm text-background shadow-lg data-open:animate-in"
        >
          <p className="flex-1">
            {a.texto}
            {a.enlace && (
              <Link href={a.enlace.href} className="ml-2 font-medium underline underline-offset-2">
                {a.enlace.texto}
              </Link>
            )}
          </p>
          <button type="button" onClick={() => quitar(a.id)} className="rounded p-1 hover:bg-background/15" aria-label="Cerrar aviso">
            <X className="size-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
