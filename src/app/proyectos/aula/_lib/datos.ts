// Datos iniciales ficticios de la demo. Restablecer la demo vuelve a este estado; en producción vendrían de la API.
import type { Grupo, Nino, Usuario, VinculoEncargado } from "./tipos";

export const USUARIOS_BASE: Usuario[] = [
  { id: "u-ana", nombre: "Ana Lucía Rivas", rol: "Maestra", detalle: "Lectura, matemática y ciencias" },
  { id: "u-marcela", nombre: "Marcela Guevara", rol: "Maestra", detalle: "Inglés y arte" },
  { id: "u-laura", nombre: "Laura Martínez", rol: "Encargado", detalle: "Mamá de Sofía y Mateo" },
  { id: "u-carlos", nombre: "Carlos Hernández", rol: "Encargado", detalle: "Papá de Diego" },
  { id: "u-roberto", nombre: "Roberto Martínez", rol: "Encargado", detalle: "Papá de Sofía y Mateo" },
  { id: "u-patricia", nombre: "Patricia López", rol: "Encargado", detalle: "Mamá de Valentina" },
  { id: "u-jorge", nombre: "Jorge Flores", rol: "Encargado", detalle: "Papá de Camila" },
  { id: "u-gabriela", nombre: "Gabriela Ramos", rol: "Encargado", detalle: "Mamá de Santiago" },
  { id: "u-monica", nombre: "Mónica Cruz", rol: "Encargado", detalle: "Mamá de Isabella" },
  { id: "u-rosa", nombre: "Rosa Portillo", rol: "Encargado", detalle: "Abuela de Emilio" },
];

export const NINOS_BASE: Nino[] = [
  { id: "n-sofia", nombre: "Sofía", apellido: "Martínez", grado: "4.º grado", nacimiento: "2017-03-14", consentimiento: "completo" },
  { id: "n-mateo", nombre: "Mateo", apellido: "Martínez", grado: "1.er grado", nacimiento: "2020-01-22", consentimiento: "sin-rostro" },
  { id: "n-diego", nombre: "Diego", apellido: "Hernández", grado: "3.er grado", nacimiento: "2018-06-09", consentimiento: "completo" },
  { id: "n-valentina", nombre: "Valentina", apellido: "López", grado: "2.º grado", nacimiento: "2019-04-30", consentimiento: "completo" },
  { id: "n-camila", nombre: "Camila", apellido: "Flores", grado: "5.º grado", nacimiento: "2016-02-11", consentimiento: "ninguno" },
  { id: "n-santiago", nombre: "Santiago", apellido: "Ramos", grado: "3.er grado", nacimiento: "2018-09-17", consentimiento: "completo" },
  { id: "n-isabella", nombre: "Isabella", apellido: "Cruz", grado: "4.º grado", nacimiento: "2017-07-03", consentimiento: "completo" },
  { id: "n-emilio", nombre: "Emilio", apellido: "Portillo", grado: "2.º grado", nacimiento: "2019-11-25", consentimiento: "sin-rostro" },
];

export const VINCULOS_BASE: VinculoEncargado[] = [
  { encargadoId: "u-laura", ninoId: "n-sofia", parentesco: "Madre" },
  { encargadoId: "u-laura", ninoId: "n-mateo", parentesco: "Madre" },
  { encargadoId: "u-roberto", ninoId: "n-sofia", parentesco: "Padre" },
  { encargadoId: "u-roberto", ninoId: "n-mateo", parentesco: "Padre" },
  { encargadoId: "u-carlos", ninoId: "n-diego", parentesco: "Padre" },
  { encargadoId: "u-patricia", ninoId: "n-valentina", parentesco: "Madre" },
  { encargadoId: "u-jorge", ninoId: "n-camila", parentesco: "Padre" },
  { encargadoId: "u-gabriela", ninoId: "n-santiago", parentesco: "Madre" },
  { encargadoId: "u-monica", ninoId: "n-isabella", parentesco: "Madre" },
  { encargadoId: "u-rosa", ninoId: "n-emilio", parentesco: "Abuela" },
];

export const GRUPOS_BASE: Grupo[] = [
  {
    id: "g-lectura", nombre: "Club de lectura", materia: "Lectura y escritura", modalidad: "Presencial", maestraId: "u-ana",
    ninos: ["n-sofia", "n-diego", "n-santiago", "n-isabella"], dias: [1, 3], hora: "15:00", minutos: 60,
  },
  {
    id: "g-letras", nombre: "Primeras letras", materia: "Lectura y escritura", modalidad: "Presencial", maestraId: "u-ana",
    ninos: ["n-mateo", "n-valentina", "n-emilio"], dias: [1, 3, 5], hora: "13:30", minutos: 45,
  },
  {
    id: "g-mate", nombre: "Matemática en casa", materia: "Matemática", modalidad: "En línea", maestraId: "u-ana",
    ninos: ["n-sofia", "n-diego", "n-camila", "n-isabella"], dias: [2, 4], hora: "16:00", minutos: 50,
  },
  {
    id: "g-ciencia", nombre: "Pequeños científicos", materia: "Ciencias", modalidad: "Presencial", maestraId: "u-ana",
    ninos: ["n-diego", "n-santiago", "n-valentina", "n-mateo"], dias: [6], hora: "09:00", minutos: 90,
  },
  {
    id: "g-ingles", nombre: "English Club", materia: "Inglés", modalidad: "En línea", maestraId: "u-marcela",
    ninos: ["n-sofia", "n-camila", "n-isabella", "n-santiago"], dias: [5], hora: "16:00", minutos: 50,
  },
  {
    id: "g-arte", nombre: "Taller de arte", materia: "Arte", modalidad: "Presencial", maestraId: "u-marcela",
    ninos: ["n-mateo", "n-emilio", "n-valentina", "n-sofia"], dias: [6], hora: "11:00", minutos: 75,
  },
];

// Perfiles destacados en la pantalla de entrada.
export const ENTRADA_BASE = ["u-ana", "u-marcela", "u-laura", "u-carlos"];
