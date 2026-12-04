// Catálogo de la tienda. Simula la respuesta de una API de productos: fincas y lotes ficticios.

export const PROCESOS = ["Lavado", "Honey", "Natural"] as const;
export const TUESTES = ["Claro", "Medio", "Oscuro"] as const;
export type Proceso = (typeof PROCESOS)[number];
export type Tueste = (typeof TUESTES)[number];

export const TAMANOS = [
  { id: "250g", nombre: "250 g", factor: 1 },
  { id: "500g", nombre: "500 g", factor: 1.9 },
  { id: "1kg", nombre: "1 kg", factor: 3.6 },
] as const;
export type Tamano = (typeof TAMANOS)[number]["id"];

export const MOLIENDAS = ["Grano entero", "Espresso", "Filtro (V60, Chemex)", "Prensa francesa"] as const;
export type Molienda = (typeof MOLIENDAS)[number];

export type Cafe = {
  slug: string;
  nombre: string;
  finca: string;
  region: string;
  altitud: string;
  variedad: string;
  proceso: Proceso;
  tueste: Tueste;
  notas: string[];
  perfil: { acidez: number; cuerpo: number; dulzor: number };
  puntaje: number;
  precio: number; // precio de 250 g en USD
  color: string; // color de la bolsa
  tinta: string; // color del texto sobre la bolsa
  descripcion: string;
  agotado?: boolean;
};

export const CAFES: Cafe[] = [
  {
    slug: "pacamara-el-mirador",
    nombre: "Pacamara El Mirador",
    finca: "Finca El Mirador",
    region: "Apaneca-Ilamatepec",
    altitud: "1,650 m",
    variedad: "Pacamara",
    proceso: "Lavado",
    tueste: "Claro",
    notas: ["Mandarina", "Jazmín", "Panela"],
    perfil: { acidez: 5, cuerpo: 3, dulzor: 4 },
    puntaje: 88.5,
    precio: 16,
    color: "#b3262e",
    tinta: "#ffffff",
    descripcion:
      "El Pacamara es una variedad nacida en El Salvador, de grano enorme y taza brillante. Este lote se cosechó a mano en la parte alta de la finca y se lavó con agua de manantial.",
  },
  {
    slug: "bourbon-la-ceiba",
    nombre: "Bourbon La Ceiba",
    finca: "Finca La Ceiba",
    region: "Alotepec-Metapán",
    altitud: "1,400 m",
    variedad: "Bourbon rojo",
    proceso: "Honey",
    tueste: "Medio",
    notas: ["Caramelo", "Manzana roja", "Cacao"],
    perfil: { acidez: 3, cuerpo: 4, dulzor: 5 },
    puntaje: 86,
    precio: 13,
    color: "#c98b2b",
    tinta: "#1c1c1a",
    descripcion:
      "Secado con parte del mucílago, que le deja un dulzor de caramelo muy redondo. Es el café de la casa: funciona igual en filtro que en espresso.",
  },
  {
    slug: "natural-los-naranjos",
    nombre: "Natural Los Naranjos",
    finca: "Finca Los Naranjos",
    region: "Chalatenango",
    altitud: "1,720 m",
    variedad: "Pacas",
    proceso: "Natural",
    tueste: "Claro",
    notas: ["Fresa", "Vino tinto", "Chocolate de leche"],
    perfil: { acidez: 4, cuerpo: 4, dulzor: 5 },
    puntaje: 87.25,
    precio: 15,
    color: "#6b3e5e",
    tinta: "#ffffff",
    descripcion:
      "Las cerezas se secaron enteras durante 24 días en camas africanas. El resultado es una taza frutal e intensa, para quien busca algo distinto.",
  },
  {
    slug: "anil-santa-rita",
    nombre: "Añil Santa Rita",
    finca: "Cooperativa Santa Rita",
    region: "Volcán de Santa Ana",
    altitud: "1,550 m",
    variedad: "Bourbon y Pacas",
    proceso: "Lavado",
    tueste: "Medio",
    notas: ["Nuez", "Durazno", "Miel"],
    perfil: { acidez: 3, cuerpo: 3, dulzor: 4 },
    puntaje: 85.5,
    precio: 12,
    color: "#2f4a7a",
    tinta: "#ffffff",
    descripcion:
      "Un lote de doce pequeños productores de la cooperativa. Balanceado y amable: el café para todos los días.",
  },
  {
    slug: "geisha-cumbre-alta",
    nombre: "Geisha Cumbre Alta",
    finca: "Finca Cumbre Alta",
    region: "Apaneca-Ilamatepec",
    altitud: "1,800 m",
    variedad: "Geisha",
    proceso: "Lavado",
    tueste: "Claro",
    notas: ["Bergamota", "Flor de azahar", "Té negro"],
    perfil: { acidez: 5, cuerpo: 2, dulzor: 4 },
    puntaje: 89.5,
    precio: 28,
    color: "#1e3a2b",
    tinta: "#ffffff",
    descripcion: "Microlote de 180 kg. Delicado y floral, se luce en métodos de filtro con agua a 92 °C.",
    agotado: true,
  },
  {
    slug: "espresso-volcan",
    nombre: "Espresso Volcán",
    finca: "Mezcla de la casa",
    region: "Santa Ana y Chalatenango",
    altitud: "1,300 a 1,600 m",
    variedad: "Bourbon y Pacamara",
    proceso: "Honey",
    tueste: "Oscuro",
    notas: ["Chocolate amargo", "Avellana", "Melaza"],
    perfil: { acidez: 2, cuerpo: 5, dulzor: 4 },
    puntaje: 84.5,
    precio: 11,
    color: "#1c1c1a",
    tinta: "#ffffff",
    descripcion: "Pensado para espresso y bebidas con leche. Cuerpo denso y crema persistente.",
  },
  {
    slug: "honey-el-balsamo",
    nombre: "Honey El Bálsamo",
    finca: "Finca Las Brisas",
    region: "Cordillera del Bálsamo",
    altitud: "1,200 m",
    variedad: "Pacas",
    proceso: "Honey",
    tueste: "Medio",
    notas: ["Ciruela", "Azúcar morena", "Canela"],
    perfil: { acidez: 3, cuerpo: 4, dulzor: 4 },
    puntaje: 85.75,
    precio: 13,
    color: "#3d6b5a",
    tinta: "#ffffff",
    descripcion: "Una finca a la vista del mar, con noches frescas que maduran la cereza despacio.",
  },
  {
    slug: "descafeinado-agua-clara",
    nombre: "Descafeinado Agua Clara",
    finca: "Cooperativa Santa Rita",
    region: "Volcán de Santa Ana",
    altitud: "1,500 m",
    variedad: "Bourbon",
    proceso: "Lavado",
    tueste: "Medio",
    notas: ["Cacao", "Almendra", "Vainilla"],
    perfil: { acidez: 2, cuerpo: 3, dulzor: 4 },
    puntaje: 84,
    precio: 14,
    color: "#8a4b2a",
    tinta: "#ffffff",
    descripcion: "Descafeinado con agua de montaña, sin químicos. Todo el sabor para la taza de la noche.",
  },
];

export const precioDe = (cafe: Cafe, tamano: Tamano) =>
  Math.round(cafe.precio * TAMANOS.find((t) => t.id === tamano)!.factor * 100) / 100;

export const cafePorSlug = (slug: string) => CAFES.find((c) => c.slug === slug);

export const dinero = new Intl.NumberFormat("es-SV", { style: "currency", currency: "USD" });

export const ENVIOS = [
  { id: "estandar", nombre: "Estándar", detalle: "2 a 3 días hábiles", precio: 3.5 },
  { id: "express", nombre: "Express", detalle: "Al día siguiente en San Salvador", precio: 7 },
] as const;
export type Envio = (typeof ENVIOS)[number]["id"];
export const ENVIO_GRATIS_DESDE = 40;
