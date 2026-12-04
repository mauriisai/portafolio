import type { Usuario } from "./tipos";

// Usuarios ficticios de la demo. Los tres primeros aparecen en el inicio de sesión.
export const USUARIOS: Usuario[] = [
  { id: "u-sofia", nombre: "Sofía Herrera", rol: "Administradora", area: "TI" },
  { id: "u-diego", nombre: "Diego Ramírez", rol: "Supervisor", area: "TI" },
  { id: "u-laura", nombre: "Laura Méndez", rol: "Analista", area: "TI" },
  { id: "u-andres", nombre: "Andrés Castillo", rol: "Analista", area: "Compras" },
  { id: "u-paola", nombre: "Paola Rivas", rol: "Analista", area: "RRHH" },
];

export const USUARIOS_LOGIN = USUARIOS.slice(0, 3);
export const ASIGNABLES = USUARIOS.filter((u) => u.rol !== "Administradora");

export function nombreDe(id: string | null) {
  return USUARIOS.find((u) => u.id === id)?.nombre ?? "Sin asignar";
}

export function iniciales(nombre: string) {
  return nombre
    .split(" ")
    .slice(0, 2)
    .map((p) => p[0])
    .join("");
}
