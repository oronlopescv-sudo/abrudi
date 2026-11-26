import Link from "next/link";
import Cabecalho from "@/components/painel/Cabecalho";
import CalendarioFaltas from "@/components/CalendarioFaltas";
import { exigirColaborador } from "@/lib/sessao";
import { registosDoMes } from "@/lib/dados/rh";
import { linkTemporario } from "@/lib/ficheiros";
import { mesAno, mesValido, somarMeses } from "@/lib/formatos";
import { um, type SP } from "@/lib/params";

export const instant = false;

export default async function Faltas({ searchParams }: { searchParams: SP }) {
  const u = await exigirColaborador("/funcionario/faltas");
  const mes = mesValido(um((await searchParams).mes));
  const registos = await registosDoMes(u.id, mes);
  return (
    <>
      <Cabecalho titulo="Faltas e presenças" sub="Os seus registos, tal como aparecem na folha de salário." />
      <section className="cartao">
        <div className="cartao__topo">
          <h2>{mesAno(mes)}</h2>
          <nav className="segmentos" aria-label="Mudar de mês">
            <Link href={`/funcionario/faltas?mes=${somarMeses(mes, -1)}`}>‹ Mês anterior</Link>
            <Link href={`/funcionario/faltas?mes=${somarMeses(mes, 1)}`}>Mês seguinte ›</Link>
          </nav>
        </div>
        <CalendarioFaltas mes={mes} registos={registos.map((r) => ({ id: r.id, data: r.data, codigo: r.tipo_codigo, tipo: r.tipo_nome, justificacao: r.justificacao, anexo: r.anexo_id ? linkTemporario(r.anexo_id, u.id) : null }))} />
      </section>
    </>
  );
}
