// Genera datos ficticios realistas relativos a la fecha actual, para que siempre haya vencimientos y actividad reciente.
import { calcularVence, DIA } from "./fechas";
import { SLA_DIAS, type Area, type Estado, type Evento, type Prioridad, type Solicitud } from "./tipos";
import { USUARIOS } from "./usuarios";

const PLANTILLAS: Record<Area, [string, string][]> = {
  TI: [
    ["Acceso a la VPN desde casa", "Necesito conectarme a la VPN para trabajar de forma remota los viernes. El cliente instalado marca error de certificado."],
    ["Reemplazo de laptop con batería dañada", "La batería dura menos de 30 minutos y el equipo se apaga durante las reuniones."],
    ["Alta de usuario en el ERP", "Ingresa una nueva colaboradora al área contable el lunes y requiere acceso al módulo de cuentas por pagar."],
    ["Impresora del tercer piso sin conexión", "La impresora compartida no aparece en la red desde ayer por la tarde."],
    ["Licencia de software de diseño", "El equipo de comunicaciones necesita una licencia adicional para la campaña de enero."],
    ["Configurar segundo monitor", "Recibí un monitor nuevo pero la estación de trabajo no lo detecta."],
  ],
  RRHH: [
    ["Constancia de salario para banco", "El banco solicita una constancia firmada con salario y antigüedad para un trámite de crédito."],
    ["Vacaciones fuera de periodo", "Solicito autorización para tomar cinco días en enero por un viaje familiar."],
    ["Actualizar cuenta para planilla", "Cambié de banco y necesito que el pago de planilla se deposite en la nueva cuenta."],
    ["Corrección de marcaje de asistencia", "El 14 olvidé marcar la salida; adjunto el visto bueno de mi jefatura."],
  ],
  Compras: [
    ["Cotización de sillas ergonómicas", "Se requieren tres cotizaciones de sillas ergonómicas para doce puestos del área de atención."],
    ["Alta de proveedor nuevo", "Registrar a un proveedor local de insumos de limpieza; ya entregó la documentación fiscal."],
    ["Renovación de contrato de limpieza", "El contrato actual vence a fin de mes y hay que decidir si se renueva o se licita."],
    ["Compra de tóner para impresoras", "Quedan dos tóner de reserva; el consumo mensual promedio es de seis."],
  ],
  Finanzas: [
    ["Reembolso de viáticos de noviembre", "Adjunto facturas de transporte y alimentación de la visita a la sucursal de occidente."],
    ["Anticipo para viaje a congreso", "Solicito anticipo para inscripción y hospedaje del congreso regional de auditoría."],
    ["Corrección de factura duplicada", "El proveedor de telefonía emitió dos facturas por el mismo periodo."],
  ],
  Legal: [
    ["Revisión de contrato con proveedor", "Revisar las cláusulas de penalización y confidencialidad antes de la firma del viernes."],
    ["Acuerdo de confidencialidad para consultor", "Un consultor externo comenzará a revisar procesos internos la próxima semana."],
  ],
};

const SOLICITANTES = [
  "Mario López", "Karla Pineda", "Jorge Alvarado", "Valeria Cruz",
  "Ernesto Molina", "Gabriela Flores", "Ricardo Menjívar", "Daniela Orellana",
];

const RESPONSABLE: Record<Area, string[]> = {
  TI: ["u-laura", "u-diego"],
  RRHH: ["u-paola"],
  Compras: ["u-andres"],
  Finanzas: ["u-andres", "u-laura"],
  Legal: ["u-paola"],
};

const COMENTARIOS = [
  "Revisé el caso y solicité información adicional al solicitante.",
  "Se coordinó con el proveedor; esperamos respuesta mañana.",
  "Queda pendiente la firma de la jefatura del área.",
  "Se validó la documentación, todo en orden.",
];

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

function ponderado<T>(r: number, opciones: [T, number][]): T {
  let acumulado = 0;
  for (const [valor, peso] of opciones) {
    acumulado += peso;
    if (r < acumulado) return valor;
  }
  return opciones[opciones.length - 1][0];
}

export function generarSemilla(ahora: number, total = 72): Solicitud[] {
  const r = mulberry32(20261203);
  const pick = <T,>(lista: T[]) => lista[Math.floor(r() * lista.length)];
  const nombre = (id: string) => USUARIOS.find((u) => u.id === id)!.nombre;

  const creaciones = Array.from({ length: total }, () => ahora - Math.pow(r(), 1.3) * 56 * DIA).sort((a, b) => a - b);

  return creaciones.map((creada, i) => {
    const area = ponderado<Area>(r(), [["TI", 0.4], ["RRHH", 0.18], ["Compras", 0.18], ["Finanzas", 0.14], ["Legal", 0.1]]);
    const prioridad = ponderado<Prioridad>(r(), [["Urgente", 0.1], ["Alta", 0.25], ["Media", 0.45], ["Baja", 0.2]]);
    const [titulo, descripcion] = pick(PLANTILLAS[area]);
    const solicitante = pick(SOLICITANTES);
    const sla = SLA_DIAS[prioridad] * DIA;
    const edad = ahora - creada;

    let estado: Estado;
    // Las antiguas casi siempre están cerradas; solo unas pocas quedan atrasadas, como en un equipo real.
    if (edad > sla * 1.6) estado = ponderado<Estado>(r(), [["Resuelta", 0.92], ["Cancelada", 0.05], ["En espera", 0.03]]);
    else estado = ponderado<Estado>(r(), [["Nueva", 0.35], ["En proceso", 0.4], ["En espera", 0.1], ["Resuelta", 0.15]]);

    const asignadoA = estado === "Nueva" && r() < 0.5 ? null : pick(RESPONSABLE[area]);
    const resuelta = estado === "Resuelta" ? Math.min(ahora - 3_600_000, creada + sla * (0.25 + r() * 1.1)) : null;

    const historial: Evento[] = [];
    const evento = (fecha: number, autor: string, tipo: Evento["tipo"], texto: string) =>
      historial.push({ id: `e-${i}-${historial.length}`, fecha: new Date(fecha).toISOString(), autor, tipo, texto });

    evento(creada, solicitante, "creada", "Creó la solicitud");
    if (asignadoA) evento(creada + 0.1 * sla, "Diego Ramírez", "asignacion", `Asignó la solicitud a ${nombre(asignadoA)}`);
    if (estado !== "Nueva" && asignadoA) {
      const autor = nombre(asignadoA);
      const inicio = creada + 0.2 * sla;
      if (inicio < ahora) evento(inicio, autor, "estado", "Cambió el estado a En proceso");
      if (r() < 0.45 && creada + 0.4 * sla < ahora) evento(creada + 0.4 * sla, autor, "comentario", pick(COMENTARIOS));
      if (estado === "En espera") evento(Math.min(ahora - 1_800_000, creada + 0.5 * sla), autor, "estado", "Cambió el estado a En espera");
      if (resuelta) evento(resuelta, autor, "estado", "Cambió el estado a Resuelta");
    }
    if (estado === "Cancelada") evento(creada + 0.3 * sla, solicitante, "estado", "Cambió el estado a Cancelada");

    return {
      id: `SOL-${1001 + i}`,
      titulo,
      descripcion,
      area,
      prioridad,
      estado,
      solicitante,
      asignadoA,
      creada: new Date(creada).toISOString(),
      vence: calcularVence(creada, prioridad),
      resuelta: resuelta ? new Date(resuelta).toISOString() : null,
      historial,
    };
  });
}
