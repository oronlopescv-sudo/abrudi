import type { Metadata } from "next";
import { Archivo, Inter } from "next/font/google";
import "./globals.css";
import "./plataforma.css";
import { Sprite } from "@/components/Icons";
import { SiteProvider } from "@/components/SiteProvider";

const archivo = Archivo({
  subsets: ["latin"],
  variable: "--font-archivo",
  weight: "variable",
  axes: ["wdth"],
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "ABRUDI – Materiais de Construção",
  description:
    "ABRUDI – Materiais de Construção, Mindelo, São Vicente, Cabo Verde: catálogo de produtos, encomendas e apoio a profissionais e particulares.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-PT" className={`${archivo.variable} ${inter.variable}`}>
      <body>
        <Sprite />
        <SiteProvider>{children}</SiteProvider>
      </body>
    </html>
  );
}
