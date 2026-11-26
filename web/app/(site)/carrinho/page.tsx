import type { Metadata } from "next";
import Link from "next/link";
import CarrinhoPagina from "@/components/CarrinhoPagina";

export const metadata: Metadata = { title: "Carrinho – ABRUDI" };

export default function Carrinho() {
  return (
    <div className="container pagina">
      <nav className="migalhas" aria-label="Localização">
        <Link href="/">Início</Link> / <span aria-current="page">Carrinho</span>
      </nav>
      <h1 className="pagina__titulo">O seu carrinho</h1>
      <CarrinhoPagina />
    </div>
  );
}
