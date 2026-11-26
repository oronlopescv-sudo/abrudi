import Link from "next/link";
import Cabecalho from "@/components/painel/Cabecalho";
import { Icon } from "@/components/Icons";
import { exigirColaborador } from "@/lib/sessao";
import { documentosVisiveis, listarComunicados, recibosDe, registosDoMes } from "@/lib/dados/rh";
import { mesAno, mesAtual } from "@/lib/formatos";

export const instant = false;

export default async function Inicio() {
  const u = await exigirColaborador("/funcionario");
  const mes = mesAtual();
  const [recibos, comunicados, docs, faltas] = await Promise.all([recibosDe(u.id), listarComunicados(5), documentosVisiveis(u.id, true), registosDoMes(u.id, mes)]);
  const cartoes = [
    { href: "/funcionario/recibos", icone: "money", titulo: "Folha de salário", valor: recibos[0] ? `Última: ${mesAno(recibos[0].periodo)}` : "Nenhuma ainda" },
    { href: "/funcionario/comunicados", icone: "bell", titulo: "Comunicados", valor: String(comunicados.length) },
    { href: "/funcionario/documentos", icone: "file", titulo: "Documentos", valor: String(docs.length) },
    { href: "/funcionario/faltas", icone: "calendar", titulo: `Registos em ${mesAno(mes)}`, valor: String(faltas.filter((f) => f.tipo_codigo !== "presente").length) },
  ];
  return (
    <>
      <Cabecalho titulo={`Olá, ${u.nome.split(" ")[0]}!`} sub="Aqui encontra os seus documentos e informações." />
      <ul className="indicadores">
        {cartoes.map((c) => (
          <li key={c.href}><Link href={c.href} className="indicador"><span className="indicador__icone"><Icon name={c.icone} /></span><span><small>{c.titulo}</small><strong className="indicador__texto">{c.valor}</strong></span></Link></li>
        ))}
      </ul>
      <section className="cartao" aria-labelledby="t-ult">
        <div className="cartao__topo"><h2 id="t-ult">Últimos comunicados</h2><Link className="link-mais" href="/funcionario/comunicados">Ver todos →</Link></div>
        {comunicados.length === 0 ? <p className="vazio-pequeno">Sem comunicados.</p> : (
          <ul className="lista-simples">{comunicados.map((c) => (<li key={c.id}><strong>{c.titulo}</strong><span>{c.criado.toLocaleDateString("pt-PT")}</span></li>))}</ul>
        )}
      </section>
    </>
  );
}
