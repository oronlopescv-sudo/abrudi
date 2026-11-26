import Link from "next/link";
import { notFound } from "next/navigation";
import Cabecalho from "@/components/painel/Cabecalho";
import EncomendaDetalhe from "@/components/EncomendaDetalhe";
import { exigirCliente } from "@/lib/sessao";
import { encomendaCompleta } from "@/lib/dados/encomendas";

export const instant = false;

export default async function Encomenda({ params }: { params: Promise<{ numero: string }> }) {
  const { numero } = await params;
  const u = await exigirCliente(`/conta/encomendas/${numero}`);
  const e = await encomendaCompleta({ numero: decodeURIComponent(numero).toUpperCase() });
  // Só as encomendas da própria conta.
  if (!e || e.cliente_id !== u.id) notFound();
  return (
    <>
      <Cabecalho titulo={`Encomenda ${e.numero}`} acoes={<Link className="btn btn--contorno" href="/conta/encomendas">← Voltar</Link>} />
      <section className="cartao"><EncomendaDetalhe e={e} /></section>
    </>
  );
}
