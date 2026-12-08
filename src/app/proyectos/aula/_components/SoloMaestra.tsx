"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { Lock } from "lucide-react";
import { BASE } from "../_lib/catalogo";
import { useYo } from "../_lib/store";

// Protege las secciones exclusivas de las maestras si un encargado llega por URL.
export function SoloMaestra({ children }: { children: ReactNode }) {
  if (useYo().rol === "Maestra") return children;
  return (
    <div className="mx-auto max-w-md py-16 text-center">
      <Lock className="mx-auto size-8 text-muted-foreground" aria-hidden />
      <h1 className="titulo-tz mt-4 text-2xl font-semibold">Sección para maestras</h1>
      <p className="mt-2 text-muted-foreground">Desde tu perfil puedes ver las actividades, clases y avances de tus hijos.</p>
      <Link href={`${BASE}/panel`} className="mt-6 inline-block font-semibold text-primary hover:underline">Ir a mis actividades</Link>
    </div>
  );
}
