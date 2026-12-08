import { useSyncExternalStore } from "react";
import type { Grupo } from "./tipos";

export const DIA = 86_400_000;

// Hora actual redondeada al minuto, compartida por los componentes. En el servidor vale 0 (sin fecha).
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

export function inicioDelDia(t: number) {
  const d = new Date(t);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

// Lunes de la semana de la fecha dada, a las 00:00.
export function inicioSemana(t: number) {
  const d = new Date(inicioDelDia(t));
  const dia = d.getDay() === 0 ? 7 : d.getDay();
  d.setDate(d.getDate() - (dia - 1));
  return d.getTime();
}

export function mismoDia(a: number | string, b: number | string) {
  return inicioDelDia(new Date(a).getTime()) === inicioDelDia(new Date(b).getTime());
}

// Fecha y hora de inicio de la clase de un grupo en un día concreto.
export function horaDeClase(g: Grupo, dia: number) {
  const [h, m] = g.hora.split(":").map(Number);
  const d = new Date(inicioDelDia(dia));
  d.setHours(h, m, 0, 0);
  return d.getTime();
}

// Clases programadas de los grupos dados entre dos fechas (horario recurrente semanal).
export function clasesEntre(grupos: Grupo[], desde: number, hasta: number) {
  const clases: { grupo: Grupo; inicio: number }[] = [];
  for (let dia = inicioDelDia(desde); dia < hasta; dia = sumarDias(dia, 1)) {
    const semana = new Date(dia).getDay();
    for (const g of grupos) {
      if (!g.dias.includes(semana) || (g.desde && dia < inicioDelDia(Date.parse(g.desde)))) continue;
      clases.push({ grupo: g, inicio: horaDeClase(g, dia) });
    }
  }
  return clases.sort((a, b) => a.inicio - b.inicio);
}

// Id estable de la sesión de un grupo en un día: permite cruzar el horario con lo registrado.
export function idSesion(grupoId: string, t: number) {
  const d = new Date(t);
  return `s-${grupoId}-${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
}

// Suma días de calendario respetando cambios de horario.
export function sumarDias(t: number, dias: number) {
  const d = new Date(t);
  d.setDate(d.getDate() + dias);
  return d.getTime();
}

const relativo = new Intl.RelativeTimeFormat("es", { numeric: "auto" });

export function haceCuanto(iso: string, ahora: number) {
  const diff = Date.parse(iso) - ahora;
  const minutos = Math.round(diff / 60_000);
  if (Math.abs(minutos) < 60) return relativo.format(minutos, "minute");
  const horas = Math.round(diff / 3_600_000);
  if (Math.abs(horas) < 24) return relativo.format(horas, "hour");
  return relativo.format(Math.round(diff / DIA), "day");
}

const fCorta = new Intl.DateTimeFormat("es-SV", { day: "numeric", month: "short" });
const fDia = new Intl.DateTimeFormat("es-SV", { weekday: "long", day: "numeric", month: "long" });
const fHora = new Intl.DateTimeFormat("es-SV", { hour: "numeric", minute: "2-digit" });
const fMes = new Intl.DateTimeFormat("es-SV", { month: "long", year: "numeric" });

export const formatoCorto = (t: string | number) => fCorta.format(new Date(t));
export const formatoDia = (t: string | number) => fDia.format(new Date(t));
export const formatoHora = (t: string | number) => fHora.format(new Date(t));
export const formatoMes = (t: string | number) => fMes.format(new Date(t));

export function duracion(segundos: number) {
  const s = Math.round(segundos);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}
