// Cálculos derivados del estado (funciones puras, sin dependencias de React).
import { puedeVerPublicacion } from "./acceso";
import { BASE, grupo, usuario } from "./catalogo";
import { DIA } from "./fechas";
import { NIVELES, REACCIONES, type Avance, type Publicacion, type Sesion, type Usuario } from "./tipos";

// Nivel vigente de cada habilidad del niño (último registro) con su historial completo.
export function progresoDe(avances: Avance[], ninoId: string) {
  const porHabilidad = new Map<string, Avance[]>();
  for (const a of avances.filter((x) => x.ninoId === ninoId).sort((x, y) => x.fecha.localeCompare(y.fecha))) {
    porHabilidad.set(a.habilidad, [...(porHabilidad.get(a.habilidad) ?? []), a]);
  }
  return [...porHabilidad.values()].map((historial) => ({ actual: historial[historial.length - 1], historial }));
}

export const valorNivel = (n: Avance["nivel"]) => NIVELES.indexOf(n) + 1;

export function asistenciaDe(sesiones: Sesion[], ninoId: string, desde = 0, hasta = Infinity) {
  const propias = sesiones
    .filter((s) => ninoId in s.asistencia)
    .filter((s) => {
      const t = Date.parse(s.fecha);
      return t >= desde && t < hasta;
    })
    .sort((a, b) => b.fecha.localeCompare(a.fecha));
  const cuenta = { presente: 0, tarde: 0, ausente: 0 };
  for (const s of propias) cuenta[s.asistencia[ninoId]] += 1;
  const total = propias.length;
  // "Tarde" cuenta como asistencia.
  const porcentaje = total === 0 ? null : Math.round(((cuenta.presente + cuenta.tarde) / total) * 100);
  return { ...cuenta, total, porcentaje, sesiones: propias };
}

export type Notificacion = { id: string; texto: string; fecha: string; href: string; nueva: boolean };

// Encargado: actividades de sus niños que aún no ha visto. Maestra: reacciones y comentarios recientes de las familias.
export function notificacionesDe(u: Usuario, publicaciones: Publicacion[], leidas: string | undefined, ahora: number): Notificacion[] {
  const corte = leidas ?? "";
  if (u.rol === "Encargado") {
    return publicaciones
      .filter((p) => puedeVerPublicacion(u, p) && !p.vistas[u.id])
      .map((p) => ({
        id: `n-${p.id}`,
        texto: `Nueva actividad en ${grupo(p.grupoId)?.nombre}: ${p.titulo}`,
        fecha: p.fecha,
        href: `${BASE}/panel?publicacion=${p.id}`,
        nueva: p.fecha > corte,
      }))
      .sort((a, b) => b.fecha.localeCompare(a.fecha));
  }
  const desde = new Date(ahora - 14 * DIA).toISOString();
  const lista: Notificacion[] = [];
  for (const p of publicaciones.filter((x) => x.autorId === u.id && x.estado === "publicada")) {
    const href = `${BASE}/panel/bitacora?publicacion=${p.id}`;
    for (const [autor, r] of Object.entries(p.reacciones)) {
      if (r.fecha >= desde) {
        lista.push({ id: `r-${p.id}-${autor}`, texto: `${usuario(autor)?.nombre} reaccionó ${REACCIONES[r.tipo]} a “${p.titulo}”`, fecha: r.fecha, href, nueva: r.fecha > corte });
      }
    }
    for (const c of p.comentarios) {
      if (c.autorId !== u.id && c.fecha >= desde) {
        lista.push({ id: c.id, texto: `${usuario(c.autorId)?.nombre} comentó en “${p.titulo}”`, fecha: c.fecha, href, nueva: c.fecha > corte });
      }
    }
  }
  return lista.sort((a, b) => b.fecha.localeCompare(a.fecha)).slice(0, 20);
}
