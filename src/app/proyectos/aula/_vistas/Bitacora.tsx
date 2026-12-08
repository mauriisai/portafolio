"use client";

import Link from "next/link";
import { ImagePlus } from "lucide-react";
import { BASE } from "../_lib/catalogo";
import { Feed } from "../_components/Feed";
import { SoloMaestra } from "../_components/SoloMaestra";

export function Bitacora() {
  return (
    <SoloMaestra>
      <div className="mx-auto max-w-3xl">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="titulo-tz text-3xl font-semibold">Bitácora</h1>
            <p className="mt-1 text-muted-foreground">Todo lo que has compartido, con quién lo vio y qué respondieron.</p>
          </div>
          <Link href={`${BASE}/panel/publicar`} className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90">
            <ImagePlus className="size-4" aria-hidden />
            Publicar actividad
          </Link>
        </div>
        <div className="mt-8">
          <Feed />
        </div>
      </div>
    </SoloMaestra>
  );
}
