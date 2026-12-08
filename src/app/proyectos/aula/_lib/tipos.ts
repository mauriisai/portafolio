export type Rol = "Maestra" | "Encargado";

export type Usuario = { id: string; nombre: string; rol: Rol; detalle: string };

export const MATERIAS = ["Lectura y escritura", "Matemática", "Ciencias", "Inglés", "Arte"] as const;
export type Materia = (typeof MATERIAS)[number];

export type Modalidad = "Presencial" | "En línea";

export const GRADOS = ["1.er grado", "2.º grado", "3.er grado", "4.º grado", "5.º grado"] as const;
export type Grado = (typeof GRADOS)[number];

// Autorización de los encargados para publicar imágenes del niño.
export type Consentimiento = "completo" | "sin-rostro" | "ninguno";

export type Nino = {
  id: string;
  nombre: string;
  apellido: string;
  grado: Grado;
  nacimiento: string;
  consentimiento: Consentimiento;
};

export type Parentesco = "Madre" | "Padre" | "Abuela" | "Tutor";

// Vínculo encargado–niño. El vínculo maestra–niño se deriva de los grupos (una sola fuente de verdad).
export type VinculoEncargado = { encargadoId: string; ninoId: string; parentesco: Parentesco };

export type Grupo = {
  id: string;
  nombre: string;
  materia: Materia;
  modalidad: Modalidad;
  maestraId: string;
  ninos: string[];
  dias: number[]; // 1 = lunes … 6 = sábado
  hora: string; // "15:00"
  minutos: number;
  desde?: string; // ISO; los grupos creados en la demo no tienen clases antes de esta fecha
};

export type Asistencia = "presente" | "tarde" | "ausente";

export type Sesion = {
  id: string;
  grupoId: string;
  fecha: string; // ISO con la hora de inicio
  tema: string;
  asistencia: Record<string, Asistencia>;
  nota: string;
};

export type OrigenMedio = { tipo: "demo"; clave: string } | { tipo: "local"; blobId: string; posterId?: string };

export type Medio = {
  id: string;
  tipo: "foto" | "video";
  origen: OrigenMedio;
  ancho: number;
  alto: number;
  pie: string;
  duracion?: number; // segundos, solo video
};

export const REACCIONES = { corazon: "❤️", aplauso: "👏", estrella: "⭐" } as const;
export type Reaccion = keyof typeof REACCIONES;

export type Comentario = { id: string; autorId: string; texto: string; fecha: string };

export type Publicacion = {
  id: string;
  autorId: string;
  grupoId: string;
  sesionId: string | null;
  fecha: string;
  titulo: string;
  descripcion: string;
  aprendizajes: string[];
  medios: Medio[];
  ninos: string[];
  estado: "borrador" | "publicada";
  reacciones: Record<string, { tipo: Reaccion; fecha: string }>;
  comentarios: Comentario[];
  vistas: Record<string, string>;
};

export const NIVELES = ["Iniciando", "En proceso", "Logrado", "Destacado"] as const;
export type Nivel = (typeof NIVELES)[number];

// Registro de avance de una habilidad; el nivel vigente es el registro más reciente.
export type Avance = {
  id: string;
  ninoId: string;
  materia: Materia;
  habilidad: string;
  nivel: Nivel;
  fecha: string;
  nota: string;
  autorId: string;
};

export type DatosPublicacion = Pick<Publicacion, "grupoId" | "sesionId" | "titulo" | "descripcion" | "aprendizajes" | "medios" | "ninos">;
