import type { Solicitud, Usuario } from "./tipos";

// Reglas de autorización por rol. La interfaz las usa para mostrar u ocultar acciones.
export const permisos = {
  crear: () => true,
  comentar: () => true,
  editar: (u: Usuario, s: Solicitud) => u.rol !== "Analista" || s.asignadoA === u.id,
  cambiarEstado: (u: Usuario, s: Solicitud) => u.rol !== "Analista" || s.asignadoA === u.id,
  asignar: (u: Usuario) => u.rol !== "Analista",
  eliminar: (u: Usuario) => u.rol === "Administradora",
};

export const DESCRIPCION_ROL: Record<Usuario["rol"], string> = {
  Administradora: "Ve y gestiona todo, incluida la eliminación de solicitudes.",
  Supervisor: "Asigna solicitudes al equipo y cambia su estado.",
  Analista: "Atiende las solicitudes que tiene asignadas.",
};
