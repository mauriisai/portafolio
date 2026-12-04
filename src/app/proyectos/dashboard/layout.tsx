import type { Metadata } from "next";
import { Public_Sans } from "next/font/google";

const publicSans = Public_Sans({ variable: "--font-public", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Folio | Gestión de solicitudes",
  description: "Panel para registrar, asignar y dar seguimiento a solicitudes internas. Proyecto de demostración con datos ficticios.",
};

export default function FolioLayout({ children }: LayoutProps<"/proyectos/dashboard">) {
  return (
    <div data-folio className={`${publicSans.variable} min-h-screen bg-background font-[family-name:var(--font-public)] text-foreground`}>
      {children}
    </div>
  );
}
