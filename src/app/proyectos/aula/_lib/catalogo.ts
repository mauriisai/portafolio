// Constantes de la demo y consultas al padrón. El padrón es editable (registro.ts); en producción vendría de la API.
import { ENTRADA_BASE, USUARIOS_BASE } from "./datos";
import { useRegistro } from "./registro";
import type { Grupo, Materia, Nino } from "./tipos";

export const MARCA = "Trazos";
export const BASE = "/proyectos/aula";

// Perfiles de la pantalla de entrada: los destacados y los encargados creados en la demo.
export function perfilesEntrada() {
  const extra = usuarios().filter((u) => u.rol === "Encargado" && !USUARIOS_BASE.some((b) => b.id === u.id));
  return { destacados: ENTRADA_BASE.map((id) => usuario(id)!), extra };
}

export const HABILIDADES: Record<Materia, string[]> = {
  "Lectura y escritura": ["Comprensión lectora", "Lectura en voz alta", "Escritura de oraciones", "Ortografía"],
  Matemática: ["Sumas y restas", "Tablas de multiplicar", "Resolución de problemas", "Fracciones"],
  Ciencias: ["Observación y registro", "Preguntas e hipótesis"],
  Inglés: ["Vocabulario", "Comprensión oral"],
  Arte: ["Motricidad fina", "Uso del color"],
};

export const DIAS = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];

// Lectura directa del padrón: las vistas se vuelven a pintar cuando cambia (ver la versión en el panel).
export const usuarios = () => useRegistro.getState().usuarios;
export const ninos = () => useRegistro.getState().ninos;
export const vinculos = () => useRegistro.getState().vinculos;
export const grupos = () => useRegistro.getState().grupos;

export function usuario(id: string) {
  return usuarios().find((u) => u.id === id);
}

export function nino(id: string) {
  return ninos().find((n) => n.id === id);
}

export function grupo(id: string) {
  return grupos().find((g) => g.id === id);
}

// "Lun y Mié · 15:00 · 60 min"
export function horario(g: Pick<Grupo, "dias" | "hora" | "minutos">) {
  const dias = g.dias.map((d) => DIAS[d].slice(0, 3));
  const texto = dias.length > 1 ? `${dias.slice(0, -1).join(", ")} y ${dias.at(-1)}` : dias[0];
  return `${texto} · ${g.hora} · ${g.minutos} min`;
}

export function nombreCompleto(n: Nino) {
  return `${n.nombre} ${n.apellido}`;
}

export function edad(n: Nino, ahora: number) {
  const nac = new Date(n.nacimiento);
  const hoy = new Date(ahora);
  let anios = hoy.getFullYear() - nac.getFullYear();
  if (hoy.getMonth() < nac.getMonth() || (hoy.getMonth() === nac.getMonth() && hoy.getDate() < nac.getDate())) anios -= 1;
  return anios;
}

export function iniciales(nombre: string) {
  return nombre
    .split(" ")
    .slice(0, 2)
    .map((p) => p[0])
    .join("");
}
