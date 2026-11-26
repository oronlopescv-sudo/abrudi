import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import EncomendaDetalhe from "@/components/EncomendaDetalhe";
import { encomendaCompleta, tokenCorreto } from "@/lib/dados/encomendas";
import { utilizadorAtual } from "@/lib/sessao";
import { pode } from "@/lib/permissoes";
import { um, type SP } from "@/lib/params";

export const instant = false;
export const metadata: Metadata = { title: "Encomenda – ABRUDI", robots: { index: false } };

export default async function Encomenda({ params, searchParams }: { params: Promise<{ numero: string }>; searchParams: SP }) {
  const { numero } = await params;
  const sp = await searchParams;
  const e = await encomendaCompleta({ numero: decodeURIComponent(numero).toUpperCase() });
  const u = await utilizadorAtual();
  const autorizado = e && (tokenCorreto(e, um(sp.t)) || (u && u.papel === "cliente" && e.cliente_id === u.id) || (u && pode(u.papel, "encomendas")));
  if (!e || !autorizado) notFound();
  const nova = um(sp.nova) === "1";
  return (
    <div className="container pagina pagina--estreita">
      <nav className="migalhas" aria-label="Localização">
        <Link href="/">Início</Link> / <Link href="/encomendas">Encomendas</Link> / <span aria-current="page">{e.numero}</span>
      </nav>
      {nova && (
        <div className="aviso aviso--ok aviso--grande" role="status">
          <strong>Encomenda recebida. Obrigado!</strong>
          <p>
            Guarde o número <strong>{e.numero}</strong>. A ABRUDI vai contactá-lo pelo telefone {e.telefone} para confirmar.
            {um(sp.email) === "1" ? " Enviámos a confirmação para o seu email." : ""}
          </p>
          <p>Pode voltar a esta página com o link no seu email ou em <Link href="/encomendas">Encomendas</Link>, indicando o número e o telefone.</p>
        </div>
      )}
      <h1 className="pagina__titulo">Encomenda {e.numero}</h1>
      <EncomendaDetalhe e={e} />
      <p className="voltar"><Link href="/produtos">← Continuar a comprar</Link></p>
    </div>
  );
}
