import { DIA, formatoCorto, vencimiento } from "./fechas";
import { AREAS, ESTADOS_ABIERTOS, type Solicitud } from "./tipos";

export const abiertas = (lista: Solicitud[]) => lista.filter((s) => ESTADOS_ABIERTOS.includes(s.estado));

// Solicitudes abiertas vencidas o que vencen en menos de 24 horas, de la más urgente a la menos urgente.
export function requierenAtencion(lista: Solicitud[], ahora: number) {
  return abiertas(lista)
    .filter((s) => ["vencida", "hoy"].includes(vencimiento(s, ahora)))
    .sort((a, b) => Date.parse(a.vence) - Date.parse(b.vence));
}

export function indicadores(lista: Solicitud[], ahora: number) {
  const hace30 = ahora - 30 * DIA;
  const resueltas30 = lista.filter((s) => s.resuelta && Date.parse(s.resuelta) >= hace30);
  const dias = resueltas30.map((s) => (Date.parse(s.resuelta!) - Date.parse(s.creada)) / DIA);
  const dentroSla = resueltas30.filter((s) => Date.parse(s.resuelta!) <= Date.parse(s.vence)).length;
  return {
    abiertas: abiertas(lista).length,
    vencidas: abiertas(lista).filter((s) => vencimiento(s, ahora) === "vencida").length,
    resueltas30: resueltas30.length,
    promedioDias: dias.length ? dias.reduce((a, b) => a + b, 0) / dias.length : 0,
    cumplimientoSla: resueltas30.length ? Math.round((dentroSla / resueltas30.length) * 100) : 0,
  };
}

// Creadas y resueltas por semana (últimas 8 semanas, terminando hoy).
export function porSemana(lista: Solicitud[], ahora: number) {
  return Array.from({ length: 8 }, (_, i) => {
    const fin = ahora - (7 - i) * 7 * DIA;
    const inicio = fin - 7 * DIA;
    const enRango = (iso: string | null) => iso !== null && Date.parse(iso) > inicio && Date.parse(iso) <= fin;
    return {
      semana: formatoCorto(inicio + DIA),
      creadas: lista.filter((s) => enRango(s.creada)).length,
      resueltas: lista.filter((s) => enRango(s.resuelta)).length,
    };
  });
}

export function abiertasPorArea(lista: Solicitud[]) {
  const ab = abiertas(lista);
  return AREAS.map((area) => ({ area, total: ab.filter((s) => s.area === area).length })).sort((a, b) => b.total - a.total);
}
