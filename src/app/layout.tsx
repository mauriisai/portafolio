import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Mauricio Valdez | Desarrollador web",
  description: "Portafolio de proyectos web: sitios de marca, aplicaciones y comercio electrónico.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${geistSans.variable} antialiased`}>
      <body className="min-h-full">{children}</body>
    </html>
  );
}
