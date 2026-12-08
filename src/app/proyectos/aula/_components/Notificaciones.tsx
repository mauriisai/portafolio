"use client";

import { useRouter } from "next/navigation";
import { Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { haceCuanto, useAhora } from "../_lib/fechas";
import { notificacionesDe } from "../_lib/metricas";
import { useAula, useYo } from "../_lib/store";

// Campana de avisos. Simula las notificaciones push o por correo que enviaría la versión en producción.
export function Notificaciones() {
  const router = useRouter();
  const yo = useYo();
  const ahora = useAhora();
  const publicaciones = useAula((s) => s.publicaciones);
  const leidas = useAula((s) => s.avisosLeidos[yo.id]);
  const leerAvisos = useAula((s) => s.leerAvisos);

  const lista = ahora ? notificacionesDe(yo, publicaciones, leidas, ahora) : [];
  const nuevas = lista.filter((n) => n.nueva).length;

  return (
    <DropdownMenu onOpenChange={(abierto) => !abierto && nuevas > 0 && leerAvisos()}>
      <DropdownMenuTrigger
        render={<Button variant="ghost" size="icon-lg" className="relative rounded-full" aria-label={nuevas ? `Notificaciones, ${nuevas} nuevas` : "Notificaciones"} />}
      >
        <Bell className="size-5" />
        {nuevas > 0 && (
          <span aria-hidden className="absolute -right-0.5 -top-0.5 grid min-w-5 place-items-center rounded-full bg-tz-coral px-1 text-[11px] font-bold leading-5 text-white">
            {nuevas}
          </span>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80 max-w-[calc(100vw-2rem)]">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="text-sm font-bold text-foreground">
            {yo.rol === "Encargado" ? "Actividades sin ver" : "Actividad de las familias"}
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          {lista.length === 0 ? (
            <p className="px-2 py-6 text-center text-sm text-muted-foreground">Estás al día.</p>
          ) : (
            <div className="max-h-96 overflow-y-auto">
              {lista.map((n) => (
                <DropdownMenuItem key={n.id} onClick={() => router.push(n.href)} className="items-start gap-2.5 py-2">
                  <span aria-hidden className={cn("mt-1.5 size-2 shrink-0 rounded-full", n.nueva ? "bg-tz-coral" : "bg-transparent")} />
                  <span className="min-w-0 flex-1 whitespace-normal">
                    <span className="block text-sm leading-snug">{n.texto}</span>
                    <span className="mt-0.5 block text-xs text-muted-foreground">{haceCuanto(n.fecha, ahora)}</span>
                  </span>
                </DropdownMenuItem>
              ))}
            </div>
          )}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
