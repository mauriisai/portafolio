// Fotos de ejemplo (Unsplash). Las publicaciones guardan solo la clave, porque localStorage no admite imágenes.
import type { StaticImageData } from "next/image";
import arteGrupo from "@/assets/aula/arte-grupo.jpg";
import cienciaExperimento from "@/assets/aula/ciencia-experimento.jpg";
import claseEnLinea from "@/assets/aula/clase-en-linea.jpg";
import colorearMandala from "@/assets/aula/colorear-mandala.jpg";
import dibujoLapiz from "@/assets/aula/dibujo-lapiz.jpg";
import dibujoMarcadores from "@/assets/aula/dibujo-marcadores.jpg";
import escrituraCuaderno from "@/assets/aula/escritura-cuaderno.jpg";
import escrituraManos from "@/assets/aula/escritura-manos.jpg";
import lecturaBiblioteca from "@/assets/aula/lectura-biblioteca.jpg";
import lecturaCuento from "@/assets/aula/lectura-cuento.jpg";
import legosConstruccion from "@/assets/aula/legos-construccion.jpg";
import legosPiezas from "@/assets/aula/legos-piezas.jpg";
import marcadorTrazos from "@/assets/aula/marcador-trazos.jpg";
import mariposaColorear from "@/assets/aula/mariposa-colorear.jpg";
import pinturasBandejas from "@/assets/aula/pinturas-bandejas.jpg";
import tareaEscritorio from "@/assets/aula/tarea-escritorio.jpg";

export const FOTOS: Record<string, StaticImageData> = {
  "arte-grupo": arteGrupo,
  "ciencia-experimento": cienciaExperimento,
  "clase-en-linea": claseEnLinea,
  "colorear-mandala": colorearMandala,
  "dibujo-lapiz": dibujoLapiz,
  "dibujo-marcadores": dibujoMarcadores,
  "escritura-cuaderno": escrituraCuaderno,
  "escritura-manos": escrituraManos,
  "lectura-biblioteca": lecturaBiblioteca,
  "lectura-cuento": lecturaCuento,
  "legos-construccion": legosConstruccion,
  "legos-piezas": legosPiezas,
  "marcador-trazos": marcadorTrazos,
  "mariposa-colorear": mariposaColorear,
  "pinturas-bandejas": pinturasBandejas,
  "tarea-escritorio": tareaEscritorio,
};
