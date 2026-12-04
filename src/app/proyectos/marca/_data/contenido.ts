// Contenido del sitio. Simula la respuesta de un CMS headless: cambiarlo aquí actualiza la página.
import type { StaticImageData } from "next/image";

import amanecer from "@/assets/costa-alta/amanecer.jpg";
import aereaSelva from "@/assets/costa-alta/aerea-selva.jpg";
import beachClub from "@/assets/costa-alta/beach-club.jpg";
import costaAerea from "@/assets/costa-alta/costa-aerea.jpg";
import interior from "@/assets/costa-alta/interior.jpg";
import lote from "@/assets/costa-alta/lote.jpg";
import olaAtardecer from "@/assets/costa-alta/ola-atardecer.jpg";
import orillaAtardecer from "@/assets/costa-alta/orilla-atardecer.jpg";
import restaurante from "@/assets/costa-alta/restaurante.jpg";
import spa from "@/assets/costa-alta/spa.jpg";
import surf from "@/assets/costa-alta/surf.jpg";
import surfPies from "@/assets/costa-alta/surf-pies.jpg";
import tabla from "@/assets/costa-alta/tabla.jpg";
import tubo from "@/assets/costa-alta/tubo.jpg";
import villa from "@/assets/costa-alta/villa.jpg";
import villaVidrio from "@/assets/costa-alta/villa-vidrio.jpg";
import yoga from "@/assets/costa-alta/yoga.jpg";

export type Foto = { src: StaticImageData; alt: string };

// Color de fondo y de texto de cada momento del día; SkyController los interpola al hacer scroll.
export const cielo = {
  noche: { sky: "#262B2E", ink: "#F1F3F0" },
  amanecer: { sky: "#F4DCE5", ink: "#262B2E" },
  manana: { sky: "#F1F3F0", ink: "#262B2E" },
  mediodia: { sky: "#E1E9E3", ink: "#262B2E" },
  atardecer: { sky: "#123F4F", ink: "#F1F3F0" },
  ocaso: { sky: "#0D3140", ink: "#F1F3F0" },
} as const;

export const intro = {
  hora: "05:48",
  momento: "Amanecer",
  titulo: "El día empieza con el mar a tus pies",
  texto: [
    "Costa Alta ocupa 32 hectáreas sobre un acantilado bajo del Pacífico, entre la selva seca y una playa de arena volcánica. Las casas se asoman al mar sin tocar la línea de árboles.",
    "Lo pensamos para quien quiere vivir la costa todo el año: surf por la mañana, trabajo a la sombra y cena cuando el sol se esconde.",
  ],
  datos: [
    { valor: "32 ha", etiqueta: "de terreno, 60 % reservado como bosque" },
    { valor: "1.2 km", etiqueta: "de playa con acceso directo" },
    { valor: "42", etiqueta: "residencias en todo el desarrollo" },
  ],
  fotos: [
    { src: amanecer, alt: "Sol saliendo sobre la orilla con espuma de ola" },
    { src: aereaSelva, alt: "Vista aérea del mar turquesa junto a la selva" },
  ] satisfies Foto[],
};

export const residencias = {
  hora: "10:00",
  momento: "Mañana",
  titulo: "Dos formas de vivir frente al mar",
  opciones: [
    {
      id: "villa",
      nombre: "Villas",
      resumen:
        "Dieciocho casas terminadas, con terraza volada, alberca de borde infinito y un estudio separado para trabajar.",
      ficha: [
        ["Recámaras", "3 a 5"],
        ["Construcción", "420 a 560 m²"],
        ["Entrega", "Diciembre 2027"],
        ["Desde", "US$ 1.2 millones"],
      ],
      fotos: [
        { src: villa, alt: "Villa moderna blanca con alberca rectangular" },
        { src: interior, alt: "Sala amplia con muro de madera y ventanales" },
      ] satisfies Foto[],
    },
    {
      id: "lote",
      nombre: "Lotes",
      resumen:
        "Veinticuatro terrenos para construir con tu arquitecto, siguiendo una guía de diseño que protege las vistas de todos.",
      ficha: [
        ["Superficie", "1,800 a 4,000 m²"],
        ["Servicios", "Agua, luz y fibra óptica"],
        ["Construcción", "Hasta 35 % del lote"],
        ["Desde", "US$ 380 mil"],
      ],
      fotos: [
        { src: lote, alt: "Playa de arena clara bordeada de palmeras" },
        { src: costaAerea, alt: "Ola rompiendo sobre la arena vista desde el aire" },
      ] satisfies Foto[],
    },
  ],
};

export type Estado = "Disponible" | "Reservada" | "Vendida";
export type Unidad = {
  codigo: string;
  tipo: "villa" | "lote";
  superficie: number;
  vista: string;
  precio: number;
  estado: Estado;
};

export const unidades: Unidad[] = [
  { codigo: "V-01", tipo: "villa", superficie: 420, vista: "Frente al mar", precio: 1_200_000, estado: "Vendida" },
  { codigo: "V-02", tipo: "villa", superficie: 450, vista: "Frente al mar", precio: 1_290_000, estado: "Disponible" },
  { codigo: "V-03", tipo: "villa", superficie: 480, vista: "Punta y ola", precio: 1_380_000, estado: "Reservada" },
  { codigo: "V-04", tipo: "villa", superficie: 510, vista: "Punta y ola", precio: 1_460_000, estado: "Disponible" },
  { codigo: "V-05", tipo: "villa", superficie: 535, vista: "Bosque y mar", precio: 1_390_000, estado: "Disponible" },
  { codigo: "V-06", tipo: "villa", superficie: 560, vista: "Frente al mar", precio: 1_720_000, estado: "Vendida" },
  { codigo: "L-03", tipo: "lote", superficie: 1_800, vista: "Bosque", precio: 380_000, estado: "Disponible" },
  { codigo: "L-07", tipo: "lote", superficie: 2_250, vista: "Bosque y mar", precio: 460_000, estado: "Disponible" },
  { codigo: "L-11", tipo: "lote", superficie: 2_600, vista: "Frente al mar", precio: 690_000, estado: "Reservada" },
  { codigo: "L-14", tipo: "lote", superficie: 3_100, vista: "Punta y ola", precio: 780_000, estado: "Disponible" },
  { codigo: "L-18", tipo: "lote", superficie: 3_500, vista: "Frente al mar", precio: 910_000, estado: "Vendida" },
  { codigo: "L-22", tipo: "lote", superficie: 4_000, vista: "Bosque y mar", precio: 820_000, estado: "Disponible" },
];

export const amenidades = {
  hora: "12:30",
  momento: "Mediodía",
  titulo: "Todo queda a una caminata descalzo",
  lista: [
    {
      nombre: "Beach club",
      texto: "Palapa de madera, regaderas al aire libre y camastros sobre la arena. Abre de 7:00 a 19:00.",
      foto: { src: beachClub, alt: "Palapa de madera con vista a la playa entre palmeras" },
    },
    {
      nombre: "Escuela de surf",
      texto: "Clases para todos los niveles en la ola de izquierda de la punta. Guardatablas incluido para residentes.",
      foto: { src: surf, alt: "Surfista girando sobre una ola azul" },
    },
    {
      nombre: "Spa",
      texto: "Cuatro cabinas abiertas al jardín, con tratamientos de aceites de coco y café de altura.",
      foto: { src: spa, alt: "Terapeuta aplicando aceite durante un masaje" },
    },
    {
      nombre: "Restaurante Marea",
      texto: "Cocina de mar con pesca del día de la cooperativa local. Mesa reservada para residentes.",
      foto: { src: restaurante, alt: "Platos servidos en una mesa iluminada con velas" },
    },
    {
      nombre: "Shala de yoga",
      texto: "Plataforma de madera frente al mar. Clases al amanecer y al atardecer, todos los días.",
      foto: { src: yoga, alt: "Persona en postura de yoga frente al atardecer" },
    },
  ],
};

export const galeria = {
  hora: "17:52",
  momento: "Atardecer",
  titulo: "La última ola del día",
  fotos: [
    { src: tubo, alt: "Surfista dentro del tubo de una ola", pie: "La punta, marea media" },
    { src: orillaAtardecer, alt: "Orilla del mar con el sol bajo", pie: "Caminata de regreso" },
    { src: tabla, alt: "Tabla de surf amarilla clavada en la arena", pie: "Tablas de la escuela" },
    { src: villaVidrio, alt: "Villa con fachada de vidrio y alberca", pie: "Villa tipo B, terraza poniente" },
    { src: surfPies, alt: "Pies de un surfista sobre la tabla", pie: "Sesión de la tarde" },
    { src: olaAtardecer, alt: "Ola oscura con nubes rosadas al fondo", pie: "Marejada de octubre" },
  ],
};

export const cita = {
  texto: "Pocas veces la arquitectura se hace a un lado para dejar que la ola sea la protagonista. Aquí lo hace.",
  fuente: "Revista Litoral",
  detalle: "Edición de verano",
};

export const contacto = {
  hora: "20:15",
  momento: "Noche",
  titulo: "Ven a conocer la costa",
  texto: "Agenda una visita guiada. Te recogemos en el aeropuerto y recorres las villas y los lotes con un asesor.",
  telefono: "+503 2200 0000",
  correo: "ventas@costaalta.example",
  direccion: "Km 48, Carretera del Litoral, Punta Sal",
};
