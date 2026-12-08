// Insignias reutilizables. El color nunca va solo: siempre lo acompaña un ícono o un texto.
import { Camera, CameraOff, EyeOff, MapPin, MonitorPlay } from "lucide-react";
import { cn } from "@/lib/utils";
import { iniciales } from "../_lib/catalogo";
import { NIVELES, type Consentimiento, type Materia, type Modalidad, type Nivel } from "../_lib/tipos";

export const COLOR_MATERIA: Record<Materia, string> = {
  "Lectura y escritura": "bg-tz-lectura text-tz-lectura-texto",
  Matemática: "bg-tz-mate text-tz-mate-texto",
  Ciencias: "bg-tz-ciencia text-tz-ciencia-texto",
  Inglés: "bg-tz-ingles text-tz-ingles-texto",
  Arte: "bg-tz-arte text-tz-arte-texto",
};

// Clases literales (no construidas en tiempo de ejecución) para que Tailwind las genere.
export const BORDE_MATERIA: Record<Materia, string> = {
  "Lectura y escritura": "border-tz-lectura-texto",
  Matemática: "border-tz-mate-texto",
  Ciencias: "border-tz-ciencia-texto",
  Inglés: "border-tz-ingles-texto",
  Arte: "border-tz-arte-texto",
};

export function MateriaChip({ materia, className }: { materia: Materia; className?: string }) {
  return <span className={cn("inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold", COLOR_MATERIA[materia], className)}>{materia}</span>;
}

export function ModalidadTexto({ modalidad }: { modalidad: Modalidad }) {
  const Icono = modalidad === "En línea" ? MonitorPlay : MapPin;
  return (
    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
      <Icono className="size-3.5" aria-hidden />
      {modalidad}
    </span>
  );
}

const CONSENTIMIENTO: Record<Consentimiento, { texto: string; icono: typeof Camera; clase: string }> = {
  completo: { texto: "Fotos autorizadas", icono: Camera, clase: "bg-tz-ciencia text-tz-ciencia-texto" },
  "sin-rostro": { texto: "Fotos sin rostro", icono: EyeOff, clase: "bg-tz-arte text-tz-arte-texto" },
  ninguno: { texto: "Sin fotos", icono: CameraOff, clase: "bg-tz-lectura text-tz-lectura-texto" },
};

export const TEXTO_CONSENTIMIENTO: Record<Consentimiento, string> = {
  completo: "La familia autoriza publicar fotos y videos donde aparezca.",
  "sin-rostro": "Solo se publican imágenes donde no se vea su rostro (manos, trabajos, espalda).",
  ninguno: "La familia no autoriza imágenes: etiquétalo solo si no aparece en las fotos ni videos.",
};

export function ConsentimientoChip({ valor }: { valor: Consentimiento }) {
  const c = CONSENTIMIENTO[valor];
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold", c.clase)}>
      <c.icono className="size-3.5" aria-hidden />
      {c.texto}
    </span>
  );
}

// Escala de cuatro segmentos; el nombre del nivel siempre está visible.
export function NivelBarra({ nivel, className }: { nivel: Nivel; className?: string }) {
  const valor = NIVELES.indexOf(nivel) + 1;
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <span className="flex gap-0.5" aria-hidden>
        {NIVELES.map((n, i) => (
          <span key={n} className={cn("h-2 w-5 rounded-full", i < valor ? (valor === 4 ? "bg-tz-mostaza" : "bg-primary") : "bg-muted ring-1 ring-inset ring-border")} />
        ))}
      </span>
      <span className="text-xs font-semibold">{nivel}</span>
    </span>
  );
}

const TONOS = ["bg-tz-lectura text-tz-lectura-texto", "bg-tz-mate text-tz-mate-texto", "bg-tz-ciencia text-tz-ciencia-texto", "bg-tz-ingles text-tz-ingles-texto", "bg-tz-arte text-tz-arte-texto"];

// Color estable a partir del id, para reconocer a cada persona de un vistazo.
function tono(id: string) {
  let h = 0;
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) | 0;
  return TONOS[Math.abs(h) % TONOS.length];
}

export function Avatar({ id, nombre, className }: { id: string; nombre: string; className?: string }) {
  return (
    <span aria-hidden className={cn("inline-grid size-8 shrink-0 place-items-center rounded-full text-xs font-bold", tono(id), className)}>
      {iniciales(nombre)}
    </span>
  );
}
