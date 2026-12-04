import type { Metadata } from "next";
import { Hanken_Grotesk, Newsreader } from "next/font/google";

const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
});

const hanken = Hanken_Grotesk({
  variable: "--font-hanken",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Costa Alta Residences | Villas y lotes frente al Pacífico",
  description:
    "Dieciocho villas y veinticuatro lotes sobre un acantilado del Pacífico, a cinco minutos de la mejor ola de la costa. Proyecto conceptual.",
};

export default function MarcaLayout({ children }: LayoutProps<"/proyectos/marca">) {
  return <div className={`${newsreader.variable} ${hanken.variable}`}>{children}</div>;
}
