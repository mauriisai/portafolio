export type Rol = "Administradora" | "Supervisor" | "Analista";

export type Usuario = { id: string; nombre: string; rol: Rol; area: Area };

export const AREAS = ["TI", "RRHH", "Compras", "Finanzas", "Legal"] as const;
export type Area = (typeof AREAS)[number];

export const PRIORIDADES = ["Urgente", "Alta", "Media", "Baja"] as const;
export type Prioridad = (typeof PRIORIDADES)[number];

export const ESTADOS = ["Nueva", "En proceso", "En espera", "Resuelta", "Cancelada"] as const;
export type Estado = (typeof ESTADOS)[number];

export const ESTADOS_ABIERTOS: readonly Estado[] = ["Nueva", "En proceso", "En espera"];

// Días hábiles de atención comprometidos por prioridad (SLA).
export const SLA_DIAS: Record<Prioridad, number> = { Urgente: 1, Alta: 2, Media: 5, Baja: 10 };

export type TipoEvento = "creada" | "estado" | "asignacion" | "comentario" | "edicion";
export type Evento = { id: string; fecha: string; autor: string; tipo: TipoEvento; texto: string };

export type Solicitud = {
  id: string;
  titulo: string;
  descripcion: string;
  area: Area;
  prioridad: Prioridad;
  estado: Estado;
  solicitante: string;
  asignadoA: string | null;
  creada: string;
  vence: string;
  resuelta: string | null;
  historial: Evento[];
};

export type DatosSolicitud = Pick<Solicitud, "titulo" | "descripcion" | "area" | "prioridad" | "solicitante">;
