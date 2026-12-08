// Reglas de visibilidad y autorización. En producción se aplican en la API; aquí la interfaz las usa para filtrar.
import { grupos, nino, vinculos } from "./catalogo";
import type { Grupo, Nino, Publicacion, Usuario } from "./tipos";

export function gruposDe(u: Usuario): Grupo[] {
  if (u.rol === "Maestra") return grupos().filter((g) => g.maestraId === u.id);
  const mios = new Set(ninosDe(u).map((n) => n.id));
  return grupos().filter((g) => g.ninos.some((id) => mios.has(id)));
}

// Maestra: los niños de sus grupos. Encargado: los niños con los que tiene vínculo.
export function ninosDe(u: Usuario): Nino[] {
  const ids =
    u.rol === "Maestra"
      ? new Set(grupos().filter((g) => g.maestraId === u.id).flatMap((g) => g.ninos))
      : new Set(vinculos().filter((v) => v.encargadoId === u.id).map((v) => v.ninoId));
  return [...ids].map((id) => nino(id)!).sort((a, b) => a.nombre.localeCompare(b.nombre));
}

export function puedeVerNino(u: Usuario, ninoId: string) {
  return ninosDe(u).some((n) => n.id === ninoId);
}

// Un encargado ve una publicación solo si en ella aparece alguno de sus niños.
export function puedeVerPublicacion(u: Usuario, p: Publicacion) {
  if (u.rol === "Maestra") return p.autorId === u.id;
  if (p.estado !== "publicada") return false;
  const mios = new Set(ninosDe(u).map((n) => n.id));
  return p.ninos.some((id) => mios.has(id));
}

// Privacidad entre familias: el encargado solo ve los nombres de sus propios niños en una publicación.
export function ninosVisibles(u: Usuario, p: Publicacion) {
  if (u.rol === "Maestra") return { nombrados: p.ninos, otros: 0 };
  const mios = new Set(ninosDe(u).map((n) => n.id));
  const nombrados = p.ninos.filter((id) => mios.has(id));
  return { nombrados, otros: p.ninos.length - nombrados.length };
}

// Encargados que reciben aviso de una publicación: los vinculados a cualquiera de los niños etiquetados.
export function destinatarios(p: Pick<Publicacion, "ninos">) {
  const ninos = new Set(p.ninos);
  return [...new Set(vinculos().filter((v) => ninos.has(v.ninoId)).map((v) => v.encargadoId))];
}

export function encargadosDe(ninoId: string) {
  return vinculos().filter((v) => v.ninoId === ninoId);
}

export function maestrasDe(ninoId: string) {
  return grupos().filter((g) => g.ninos.includes(ninoId));
}

export const permisos = {
  publicar: (u: Usuario) => u.rol === "Maestra",
  editarPublicacion: (u: Usuario, p: Publicacion) => p.autorId === u.id,
  registrarSesion: (u: Usuario, g: Grupo) => g.maestraId === u.id,
  registrarAvance: (u: Usuario, ninoId: string) => u.rol === "Maestra" && puedeVerNino(u, ninoId),
  gestionarPadron: (u: Usuario) => u.rol === "Maestra",
  editarNino: (u: Usuario, ninoId: string) => u.rol === "Maestra" && puedeVerNino(u, ninoId),
  reaccionar: (u: Usuario) => u.rol === "Encargado",
  verConsentimiento: (u: Usuario) => u.rol === "Maestra",
};
