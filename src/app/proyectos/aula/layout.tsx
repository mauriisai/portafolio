import type { Metadata } from "next";
import { Fraunces, Nunito_Sans } from "next/font/google";

const fraunces = Fraunces({ variable: "--font-fraunces", subsets: ["latin"], axes: ["SOFT", "opsz"] });
const nunito = Nunito_Sans({ variable: "--font-nunito", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Trazos | La bitácora de clases para familias",
  description: "Fotos, videos y avances de cada clase, compartidos con las familias de cada niño. Proyecto de demostración con datos ficticios.",
};

export default function AulaLayout({ children }: LayoutProps<"/proyectos/aula">) {
  return (
    <div data-aula className={`${fraunces.variable} ${nunito.variable} min-h-screen bg-background font-[family-name:var(--font-nunito)] text-foreground`}>
      {children}
    </div>
  );
}
