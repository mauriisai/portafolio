"use client";

// Insignias de estado, prioridad y vencimiento. El color nunca va solo: siempre lo acompaña un ícono y un texto.
import { ChevronsUp, ChevronUp, Circle, CircleCheck, CircleDot, CirclePause, CircleX, Clock, Minus, TriangleAlert } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { haceCuanto, vencimiento } from "../_lib/fechas";
import type { Estado, Prioridad, Solicitud } from "../_lib/tipos";
import { iniciales } from "../_lib/usuarios";

function Pastilla({ icono, children, className }: { icono: ReactNode; children: ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-2 py-0.5 text-xs font-medium", className)}>
      {icono}
      {children}
    </span>
  );
}

const ESTADO: Record<Estado, { icono: ReactNode; clase: string }> = {
  Nueva: { icono: <Circle className="size-3.5 text-primary" />, clase: "bg-accent" },
  "En proceso": { icono: <CircleDot className="size-3.5 text-[var(--serie-1)]" />, clase: "bg-[#e3eefb]" },
  "En espera": { icono: <CirclePause className="size-3.5 text-[#b07800]" />, clase: "bg-[#fdf1d6]" },
  Resuelta: { icono: <CircleCheck className="size-3.5 text-[var(--texto-bien)]" />, clase: "bg-[#e2f4e5]" },
  Cancelada: { icono: <CircleX className="size-3.5 text-muted-foreground" />, clase: "bg-muted text-muted-foreground" },
};

export function EstadoBadge({ estado }: { estado: Estado }) {
  const e = ESTADO[estado];
  return <Pastilla icono={e.icono} className={e.clase}>{estado}</Pastilla>;
}

const PRIORIDAD: Record<Prioridad, { icono: ReactNode; clase: string }> = {
  Urgente: { icono: <ChevronsUp className="size-3.5 text-[var(--estado-critico)]" />, clase: "text-[#a3191a]" },
  Alta: { icono: <ChevronUp className="size-3.5 text-[#d2642f]" />, clase: "text-[#9a3f12]" },
  Media: { icono: <Minus className="size-3.5 text-muted-foreground" />, clase: "" },
  Baja: { icono: <Minus className="size-3.5 text-muted-foreground/60" />, clase: "text-muted-foreground" },
};

export function PrioridadTexto({ prioridad }: { prioridad: Prioridad }) {
  const p = PRIORIDAD[prioridad];
  return <Pastilla icono={p.icono} className={cn("px-0", p.clase)}>{prioridad}</Pastilla>;
}

export function VenceTexto({ solicitud, ahora }: { solicitud: Solicitud; ahora: number }) {
  const v = vencimiento(solicitud, ahora);
  if (v === "cerrada") return <span className="text-sm text-muted-foreground">—</span>;
  const cuando = haceCuanto(solicitud.vence, ahora);
  if (v === "vencida")
    return (
      <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[#a3191a]">
        <TriangleAlert className="size-4 text-[var(--estado-critico)]" aria-hidden />
        Venció {cuando}
      </span>
    );
  if (v === "hoy")
    return (
      <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[#8a5a00]">
        <Clock className="size-4 text-[#d99a00]" aria-hidden />
        Vence {cuando}
      </span>
    );
  return <span className="text-sm text-muted-foreground">Vence {cuando}</span>;
}

export function Avatar({ nombre, className }: { nombre: string; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn("inline-grid size-7 shrink-0 place-items-center rounded-full bg-secondary text-[11px] font-semibold text-secondary-foreground", className)}
    >
      {iniciales(nombre)}
    </span>
  );
}
