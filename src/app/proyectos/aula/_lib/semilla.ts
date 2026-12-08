// Genera datos ficticios relativos a la fecha actual, para que la demo siempre tenga clases y publicaciones recientes.
import { destinatarios } from "./acceso";
import { HABILIDADES } from "./catalogo";
import { GRUPOS_BASE as GRUPOS, NINOS_BASE as NINOS } from "./datos";
import { clasesEntre, DIA, idSesion } from "./fechas";
import { NIVELES, type Asistencia, type Avance, type Materia, type Publicacion, type Reaccion, type Sesion } from "./tipos";

// Generador pseudoaleatorio con semilla fija: los mismos datos en cada reinicio de la demo.
function mulberry32(semilla: number) {
  return () => {
    semilla |= 0;
    semilla = (semilla + 0x6d2b79f5) | 0;
    let t = Math.imul(semilla ^ (semilla >>> 15), 1 | semilla);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const TEMAS: Record<string, string[]> = {
  "g-lectura": ["El final del cuento", "Personajes y emociones", "Cuentos en voz alta", "Visita a la biblioteca", "Rimas y adivinanzas"],
  "g-letras": ["Las letras m y p", "Sílabas con l", "Mi palabra favorita", "Las vocales en canciones", "Oraciones cortas"],
  "g-mate": ["Fracciones con pizza de papel", "Tablas del 6 y del 7", "Problemas de la tiendita", "Medimos la casa", "Sumas con llevada"],
  "g-ciencia": ["¿Qué se disuelve en agua?", "Puentes que resisten", "Plantas y luz", "Imanes en casa"],
  "g-ingles": ["Colors and shapes", "My family", "Animals sounds", "Numbers 1 to 20"],
  "g-arte": ["Mariposas simétricas", "Colores primarios", "Mandalas", "Collage de otoño"],
};

const NOTAS = [
  "El grupo trabajó con mucha energía.",
  "Repasaremos el tema la próxima clase.",
  "Se cumplió el objetivo de la sesión.",
  "",
];

type Plantilla = {
  grupo: string;
  hace: number; // 0 = la sesión más reciente del grupo
  titulo: string;
  descripcion: string;
  aprendizajes: string[];
  fotos: [clave: string, pie: string][];
  borrador?: boolean;
};

const PLANTILLAS: Plantilla[] = [
  {
    grupo: "g-lectura", hace: 0, titulo: "Cuentos en voz alta",
    descripcion: "Cada niño eligió un cuento corto y lo leyó al grupo. Practicamos la entonación en las preguntas y exclamaciones, y al final cada quien contó con sus palabras de qué trataba su historia.",
    aprendizajes: ["Lectura en voz alta", "Comprensión lectora"],
    fotos: [["lectura-cuento", "Lectura individual antes de compartir"], ["lectura-biblioteca", "Elegimos los cuentos en la biblioteca del aula"]],
  },
  {
    grupo: "g-mate", hace: 0, titulo: "Fracciones con pizza de papel",
    descripcion: "En la clase en línea recortamos una pizza de papel en mitades, cuartos y octavos. Con las piezas comparamos qué fracción es mayor y resolvimos tres problemas de repartir entre amigos.",
    aprendizajes: ["Fracciones", "Resolución de problemas"],
    fotos: [["clase-en-linea", "Clase en línea: compartimos pantalla con la pizarra"], ["tarea-escritorio", "Ejercicios de práctica en el cuaderno"]],
  },
  {
    grupo: "g-letras", hace: 0, titulo: "Trazamos las letras m y p",
    descripcion: "Repasamos el sonido de la m y la p con canciones y luego practicamos el trazo con marcadores gruesos. Formamos palabras como mamá, papá y mapa.",
    aprendizajes: ["Escritura de oraciones", "Lectura en voz alta"],
    fotos: [["marcador-trazos", "Trazo libre para soltar la mano"], ["escritura-manos", "Copiamos las palabras nuevas"]],
  },
  {
    grupo: "g-arte", hace: 0, titulo: "Mariposas simétricas",
    descripcion: "Aprendimos qué es la simetría doblando papel y pintando solo una mitad de la mariposa. Después cada quien completó la otra mitad copiando los colores.",
    aprendizajes: ["Motricidad fina", "Uso del color"],
    fotos: [["mariposa-colorear", "Coloreamos las alas respetando la simetría"], ["colorear-mandala", "Para terminar, un mandala libre"]],
  },
  {
    grupo: "g-ciencia", hace: 0, titulo: "¿Qué se disuelve en agua?",
    descripcion: "Probamos con sal, azúcar, arena y aceite. Antes de mezclar, cada niño escribió su predicción; luego comparamos lo que pasó con lo que esperábamos.",
    aprendizajes: ["Preguntas e hipótesis", "Observación y registro"],
    fotos: [["ciencia-experimento", "Medimos el agua con la pipeta"]],
  },
  {
    grupo: "g-ingles", hace: 0, titulo: "Colors and shapes",
    descripcion: "Jugamos a 'I spy' con objetos de la casa para practicar colores y figuras. Cerramos dibujando un monstruo y describiéndolo en inglés.",
    aprendizajes: ["Vocabulario", "Comprensión oral"],
    fotos: [["dibujo-marcadores", "Our colorful monsters"]],
  },
  {
    grupo: "g-lectura", hace: 1, titulo: "Escribimos un final distinto",
    descripcion: "Después de leer 'El león y el ratón', cada niño inventó y escribió un final diferente. Revisamos juntos mayúsculas y puntos.",
    aprendizajes: ["Escritura de oraciones", "Ortografía"],
    fotos: [["escritura-cuaderno", "Concentración total escribiendo el final"], ["dibujo-lapiz", "Algunos ilustraron su final"]],
  },
  {
    grupo: "g-ciencia", hace: 1, titulo: "Puentes que resisten",
    descripcion: "Con bloques diseñamos puentes y probamos cuántos carritos aguantaban. Hablamos de por qué las bases anchas son más estables.",
    aprendizajes: ["Preguntas e hipótesis"],
    fotos: [["legos-construccion", "El puente ganador: aguantó 12 carritos"], ["legos-piezas", "Material de la estación de construcción"]],
  },
  {
    grupo: "g-mate", hace: 1, titulo: "Tablas del 6 y del 7",
    descripcion: "Practicamos con un juego de memoria y una carrera de preguntas rápidas. Les dejé una hoja de repaso de 10 minutos para esta semana.",
    aprendizajes: ["Tablas de multiplicar"],
    fotos: [["tarea-escritorio", "Hoja de repaso"]],
  },
  {
    grupo: "g-arte", hace: 1, titulo: "Colores primarios",
    descripcion: "Mezclamos rojo, amarillo y azul para descubrir los colores secundarios. Cada niño armó su propia rueda de color.",
    aprendizajes: ["Uso del color"],
    fotos: [["pinturas-bandejas", "Estaciones de mezcla"], ["arte-grupo", "Trabajo en equipo en el taller"]],
  },
  {
    grupo: "g-letras", hace: 2, titulo: "Mi palabra favorita",
    descripcion: "Cada niño eligió su palabra favorita, la escribió y la ilustró. Las pegamos en el mural del aula.",
    aprendizajes: ["Escritura de oraciones"],
    fotos: [["dibujo-lapiz", "Ilustrando la palabra"]],
  },
  {
    grupo: "g-mate", hace: 0, titulo: "Problemas de la tiendita (borrador)",
    descripcion: "Simulamos una tienda con precios en dólares y practicamos dar vuelto.",
    aprendizajes: ["Sumas y restas", "Resolución de problemas"],
    fotos: [],
    borrador: true,
  },
];

const COMENTARIOS = [
  "¡Qué bonito! En casa nos contó todo lo que hicieron.",
  "Gracias, maestra, se nota cuánto le gusta la clase.",
  "Nos encantó ver las fotos, gracias por compartir.",
  "Llegó feliz a contarnos del experimento.",
  "Vamos a practicar eso el fin de semana.",
];

const REACCIONES: Reaccion[] = ["corazon", "corazon", "aplauso", "estrella"];

export function generarSemilla(ahora: number) {
  const azar = mulberry32(20261207);
  const elegir = <T,>(xs: T[]) => xs[Math.floor(azar() * xs.length)];

  // Sesiones de las últimas nueve semanas que ya terminaron.
  const sesiones: Sesion[] = [];
  const porGrupo = new Map<string, Sesion[]>();
  for (const { grupo, inicio } of clasesEntre(GRUPOS, ahora - 63 * DIA, ahora)) {
    if (inicio + grupo.minutos * 60_000 > ahora) continue;
    const previas = porGrupo.get(grupo.id) ?? [];
    const temas = TEMAS[grupo.id];
    const asistencia: Record<string, Asistencia> = {};
    for (const n of grupo.ninos) {
      const r = azar();
      asistencia[n] = r < 0.08 ? "ausente" : r < 0.15 ? "tarde" : "presente";
    }
    const s: Sesion = {
      id: idSesion(grupo.id, inicio),
      grupoId: grupo.id,
      fecha: new Date(inicio).toISOString(),
      tema: temas[previas.length % temas.length],
      asistencia,
      nota: elegir(NOTAS),
    };
    previas.push(s);
    porGrupo.set(grupo.id, previas);
    sesiones.push(s);
  }

  // Las plantillas cuentan desde la sesión más reciente; el tema de esa sesión se alinea con la publicación.
  const publicaciones: Publicacion[] = [];
  for (const [i, p] of PLANTILLAS.entries()) {
    const lista = porGrupo.get(p.grupo) ?? [];
    const sesion = lista[lista.length - 1 - p.hace];
    if (!sesion) continue;
    // El borrador no se liga a la sesión, para no pisar el tema de la publicación ya enviada.
    if (!p.borrador) sesion.tema = p.titulo;
    const grupo = GRUPOS.find((g) => g.id === p.grupo)!;
    const fecha = Date.parse(sesion.fecha) + (grupo.minutos + 30 + Math.floor(azar() * 120)) * 60_000;
    const ninos = grupo.ninos.filter((n) => sesion.asistencia[n] !== "ausente");
    const pub: Publicacion = {
      id: `p-${i + 1}`,
      autorId: grupo.maestraId,
      grupoId: grupo.id,
      sesionId: p.borrador ? null : sesion.id,
      fecha: new Date(Math.min(fecha, ahora - 5 * 60_000)).toISOString(),
      titulo: p.titulo.replace(" (borrador)", ""),
      descripcion: p.descripcion,
      aprendizajes: p.aprendizajes,
      medios: p.fotos.map(([clave, pie], j) => ({
        id: `m-${i + 1}-${j + 1}`, tipo: "foto", origen: { tipo: "demo", clave }, ancho: 0, alto: 0, pie,
      })),
      ninos,
      estado: p.borrador ? "borrador" : "publicada",
      reacciones: {},
      comentarios: [],
      vistas: {},
    };

    if (!p.borrador) {
      const reciente = p.hace === 0;
      for (const encargado of destinatarios(pub)) {
        // Laura no ha visto las publicaciones más recientes: así la demo muestra avisos pendientes.
        if (reciente && (encargado === "u-laura" || azar() < 0.35)) continue;
        const visto = Date.parse(pub.fecha) + Math.floor(azar() * 6 * 3_600_000);
        pub.vistas[encargado] = new Date(Math.min(visto, ahora)).toISOString();
        if (azar() < 0.6) pub.reacciones[encargado] = { tipo: elegir(REACCIONES), fecha: pub.vistas[encargado] };
        if (azar() < 0.22) {
          pub.comentarios.push({ id: `c-${pub.id}-${encargado}`, autorId: encargado, texto: elegir(COMENTARIOS), fecha: pub.vistas[encargado] });
        }
      }
      if (pub.comentarios.length > 0 && azar() < 0.7) {
        const ultimo = pub.comentarios[pub.comentarios.length - 1];
        pub.comentarios.push({
          id: `c-${pub.id}-resp`, autorId: pub.autorId, texto: "¡Gracias a ustedes por el apoyo en casa!",
          fecha: new Date(Math.min(Date.parse(ultimo.fecha) + 3_600_000, ahora)).toISOString(),
        });
      }
    }
    publicaciones.push(pub);
  }

  return { sesiones, publicaciones, avances: generarAvances(ahora, azar) };
}

// Historial de avances: cada habilidad progresa (o se mantiene) en dos o tres registros durante el trimestre.
function generarAvances(ahora: number, azar: () => number): Avance[] {
  const avances: Avance[] = [];
  for (const n of NINOS) {
    const grupos = GRUPOS.filter((g) => g.ninos.includes(n.id));
    const materias = [...new Set(grupos.map((g) => g.materia))] as Materia[];
    for (const materia of materias) {
      const autorId = grupos.find((g) => g.materia === materia)!.maestraId;
      for (const habilidad of HABILIDADES[materia]) {
        let nivel = Math.floor(azar() * 2);
        const registros = 2 + Math.floor(azar() * 2);
        for (let r = 0; r < registros; r++) {
          const dias = 80 - r * 30 - Math.floor(azar() * 10);
          avances.push({
            id: `a-${n.id}-${habilidad}-${r}`.replace(/\s+/g, "-"),
            ninoId: n.id,
            materia,
            habilidad,
            nivel: NIVELES[nivel],
            fecha: new Date(ahora - dias * DIA).toISOString(),
            nota: r === registros - 1 && nivel >= 2 ? "Lo demuestra sin ayuda en clase." : "",
            autorId,
          });
          if (azar() < 0.7) nivel = Math.min(NIVELES.length - 1, nivel + 1);
        }
      }
    }
  }
  return avances;
}
