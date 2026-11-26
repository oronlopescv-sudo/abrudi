import type { Metadata } from "next";
import Link from "next/link";
import Checkout from "@/components/Checkout";
import { lerDefinicoes, textoPagamento } from "@/lib/dados/definicoes";
import { utilizadorAtual } from "@/lib/sessao";

export const instant = false;
export const metadata: Metadata = { title: "Finalizar encomenda – ABRUDI" };

export default async function Finalizar() {
  const [defs, u] = await Promise.all([lerDefinicoes(), utilizadorAtual()]);
  return (
    <div className="container pagina">
      <nav className="migalhas" aria-label="Localização">
        <Link href="/">Início</Link> / <Link href="/carrinho">Carrinho</Link> / <span aria-current="page">Finalizar</span>
      </nav>
      <h1 className="pagina__titulo">Finalizar encomenda</h1>
      {!u && (
        <p className="aviso aviso--info">
          Já tem conta? <Link href="/entrar?seguinte=/finalizar">Entre</Link> para ver esta encomenda na sua área. Também pode encomendar sem conta.
        </p>
      )}
      <Checkout
        config={{ entrega: defs.entrega_ativa, recolha: defs.recolha_ativa, custoEntrega: defs.entrega_custo_cve, pagamento: textoPagamento(defs), morada: defs.morada }}
        cliente={u?.papel === "cliente" ? { nome: u.nome, email: u.email, telefone: u.telefone ?? "", morada: u.morada ?? "" } : null}
      />
    </div>
  );
}
