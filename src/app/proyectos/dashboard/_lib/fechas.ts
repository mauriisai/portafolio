import { useSyncExternalStore } from "react";
import { ESTADOS_ABIERTOS, SLA_DIAS, type Prioridad, type Solicitud } from "./tipos";

export const DIA = 86_400_000;

// Hora actual redondeada al minuto, compartida por los componentes y actualizada cada minuto.
let minutoActual = 0;
function suscribir(aviso: () => void) {
  const id = setInterval(aviso, 60_000);
  return () => clearInterval(id);
}
function leerMinuto() {
  const m = Math.floor(Date.now() / 60_000) * 60_000;
  if (m !== minutoActual) minutoActual = m;
  return minutoActual;
}
export function useAhora() {
  return useSyncExternalStore(suscribir, leerMinuto, () => 0);
}

export function calcularVence(creada: number, prioridad: Prioridad) {
  return new Date(creada + SLA_DIAS[prioridad] * DIA).toISOString();
}

export type Vencimiento = "vencida" | "hoy" | "a-tiempo" | "cerrada";

export function vencimiento(s: Solicitud, ahora: number): Vencimiento {
  if (!ESTADOS_ABIERTOS.includes(s.estado)) return "cerrada";
  const vence = Date.parse(s.vence);
  if (vence < ahora) return "vencida";
  if (vence - ahora < DIA) return "hoy";
  return "a-tiempo";
}

const relativo = new Intl.RelativeTimeFormat("es", { numeric: "auto" });

export function haceCuanto(iso: string, ahora: number) {
  const diff = Date.parse(iso) - ahora;
  const horas = Math.round(diff / 3_600_000);
  if (Math.abs(horas) < 24) return relativo.format(horas, "hour");
  return relativo.format(Math.round(diff / DIA), "day");
}

const fechaCorta = new Intl.DateTimeFormat("es-SV", { day: "numeric", month: "short" });
const fechaLarga = new Intl.DateTimeFormat("es-SV", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });

export const formatoCorto = (iso: string | number) => fechaCorta.format(new Date(iso));
export const formatoLargo = (iso: string) => fechaLarga.format(new Date(iso));
