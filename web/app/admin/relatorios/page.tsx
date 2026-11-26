import Cabecalho from "@/components/painel/Cabecalho";
import BotaoImprimir from "@/components/ui/BotaoImprimir";
import { Icon } from "@/components/Icons";
import { exigirModulo } from "@/lib/sessao";
import { encomendasPorMes, indicadores } from "@/lib/dados/painel";
import { formatCve, mesAno } from "@/lib/formatos";

export const instant = false;

export default async function Relatorios() {
  await exigirModulo("relatorios", "/admin/relatorios");
  const [ind, serie] = await Promise.all([indicadores(), encomendasPorMes(12)]);
  const exportacoes = [
    { tipo: "encomendas", texto: "Encomendas", desc: "Número, data, cliente, estado e total." },
    { tipo: "produtos", texto: "Produtos", desc: "Catálogo com preços, stock e estado." },
    { tipo: "clientes", texto: "Clientes", desc: "Contas de clientes e consentimento de publicidade." },
    { tipo: "newsletter", texto: "Subscritores", desc: "Emails da newsletter." },
  ];
  return (
    <>
      <Cabecalho titulo="Relatórios" sub="Exportação em CSV (Excel) e impressão em PDF." acoes={<BotaoImprimir />} />
      <section className="cartao nao-imprimir" aria-labelledby="t-exp">
        <h2 id="t-exp">Exportar CSV</h2>
        <ul className="rapidas">
          {exportacoes.map((e) => (
            <li key={e.tipo}><a href={`/api/exportar/${e.tipo}`} download><Icon name="download" /><span><strong>{e.texto}</strong><small>{e.desc}</small></span></a></li>
          ))}
        </ul>
      </section>
      <section className="cartao" aria-labelledby="t-res">
        <h2 id="t-res">Resumo dos últimos 12 meses</h2>
        <p>Encomendas: {ind.encomendas} · Pendentes: {ind.pendentes} · Clientes: {ind.clientes} · Produtos ativos: {ind.produtosAtivos}</p>
        <table className="tabela">
          <thead><tr><th scope="col">Mês</th><th scope="col">Encomendas (sem canceladas)</th><th scope="col">Volume</th></tr></thead>
          <tbody>{serie.map((s) => (<tr key={s.mes}><td>{mesAno(s.mes)}</td><td>{s.encomendas}</td><td>{formatCve(s.volume)}</td></tr>))}</tbody>
          <tfoot><tr><th scope="row">Total</th><td>{serie.reduce((a, s) => a + s.encomendas, 0)}</td><td>{formatCve(serie.reduce((a, s) => a + s.volume, 0))}</td></tr></tfoot>
        </table>
      </section>
    </>
  );
}
