import Link from "next/link";
import Cabecalho from "@/components/painel/Cabecalho";
import { Icon } from "@/components/Icons";
import { exigirModulo } from "@/lib/sessao";
import { encomendasPorMes, indicadores } from "@/lib/dados/painel";
import { listarEncomendas } from "@/lib/dados/encomendas";
import { listarAuditoria, ACOES } from "@/lib/dados/auditoria";
import { pode } from "@/lib/permissoes";
import { dataHora, formatCve, mesAno } from "@/lib/formatos";
import { ESTADOS_ENCOMENDA } from "@/lib/textos";
import { um, type SP } from "@/lib/params";

export const instant = false;

export default async function Dashboard({ searchParams }: { searchParams: SP }) {
  const u = await exigirModulo("dashboard", "/admin");
  const sp = await searchParams;
  const meses = [3, 6, 12].includes(Number(um(sp.meses))) ? Number(um(sp.meses)) : 6;
  const verEncomendas = pode(u.papel, "encomendas");
  const [ind, serie, recentes, atividade] = await Promise.all([
    indicadores(),
    verEncomendas ? encomendasPorMes(meses) : Promise.resolve([]),
    verEncomendas ? listarEncomendas({ pagina: 1 }) : Promise.resolve({ itens: [], total: 0 }),
    pode(u.papel, "auditoria") ? listarAuditoria({ pagina: 1 }) : Promise.resolve([]),
  ]);
  const maxVolume = Math.max(1, ...serie.map((s) => s.volume));
  const semVendas = serie.every((s) => s.encomendas === 0);

  const cartoes = [
    { titulo: "Total de encomendas", valor: ind.encomendas, icone: "cart", href: "/admin/encomendas", ver: verEncomendas },
    { titulo: "Encomendas pendentes", valor: ind.pendentes, icone: "clock", href: "/admin/encomendas?estado=pendente", ver: verEncomendas },
    { titulo: "Clientes registados", valor: ind.clientes, icone: "people", href: "/admin/clientes", ver: pode(u.papel, "clientes") },
    { titulo: "Funcionários ativos", valor: ind.colaboradores, icone: "user", href: "/admin/funcionarios", ver: pode(u.papel, "funcionarios") },
    { titulo: "Produtos ativos", valor: ind.produtosAtivos, icone: "box", href: "/admin/produtos", ver: pode(u.papel, "produtos") },
    { titulo: "Alertas de stock", valor: ind.stockBaixo, icone: "bell", href: "/admin/produtos?estado=stock", ver: pode(u.papel, "produtos") },
    { titulo: "Mensagens novas", valor: ind.mensagensNovas, icone: "inbox", href: "/admin/mensagens?estado=nova", ver: pode(u.papel, "mensagens") },
  ].filter((c) => c.ver);

  const rapidas = [
    { href: "/admin/categorias", texto: "Nova categoria", icone: "tag", ver: pode(u.papel, "categorias") },
    { href: "/admin/produtos/novo", texto: "Adicionar produto", icone: "box", ver: pode(u.papel, "produtos") },
    { href: "/admin/encomendas", texto: "Ver encomendas", icone: "cart", ver: verEncomendas },
    { href: "/admin/funcionarios", texto: "Novo funcionário", icone: "user", ver: pode(u.papel, "funcionarios") },
    { href: "/admin/recibos", texto: "Enviar folha de salário", icone: "money", ver: pode(u.papel, "recibos") },
    { href: "/admin/publicidade", texto: "Criar publicidade", icone: "megaphone", ver: pode(u.papel, "publicidade") },
    { href: "/admin/relatorios", texto: "Ver relatórios", icone: "chart", ver: pode(u.papel, "relatorios") },
  ].filter((r) => r.ver);

  return (
    <>
      <Cabecalho titulo={`Bem-vindo, ${u.nome.split(" ")[0]}`} sub="Resumo da atividade da empresa, com dados reais da base de dados." />
      {um(sp.aviso) === "sem-permissao" && <p className="aviso aviso--erro" role="alert">O seu perfil não tem acesso a essa área.</p>}

      <ul className="indicadores">
        {cartoes.map((c) => (
          <li key={c.titulo}>
            <Link href={c.href} className="indicador">
              <span className="indicador__icone"><Icon name={c.icone} /></span>
              <span><small>{c.titulo}</small><strong>{c.valor.toLocaleString("pt-PT")}</strong></span>
            </Link>
          </li>
        ))}
      </ul>

      {verEncomendas && (
        <div className="grelha-painel">
          <section className="cartao" aria-labelledby="t-grafico">
            <div className="cartao__topo">
              <h2 id="t-grafico">Encomendas por mês</h2>
              <nav className="segmentos" aria-label="Período">
                {[3, 6, 12].map((m) => (
                  <Link key={m} href={`/admin?meses=${m}`} aria-current={m === meses ? "true" : undefined}>{m} meses</Link>
                ))}
              </nav>
            </div>
            {semVendas ? (
              <p className="vazio-pequeno">Ainda não há encomendas neste período. O gráfico enche-se à medida que chegam encomendas.</p>
            ) : (
              <div className="grafico" role="img" aria-label={`Volume de encomendas nos últimos ${meses} meses`}>
                {serie.map((s) => (
                  <div key={s.mes} className="grafico__coluna">
                    <span className="grafico__valor">{s.encomendas}</span>
                    <span className="grafico__barra" style={{ height: `${Math.max(4, (s.volume / maxVolume) * 140)}px` }} />
                    <span className="grafico__mes">{mesAno(s.mes).replace(" de ", " ").slice(0, 3)} {s.mes.slice(2, 4)}</span>
                  </div>
                ))}
              </div>
            )}
            <details className="detalhes">
              <summary>Ver os dados em tabela</summary>
              <table className="tabela">
                <thead><tr><th scope="col">Mês</th><th scope="col">Encomendas</th><th scope="col">Volume</th></tr></thead>
                <tbody>
                  {serie.map((s) => (<tr key={s.mes}><td>{mesAno(s.mes)}</td><td>{s.encomendas}</td><td>{formatCve(s.volume)}</td></tr>))}
                </tbody>
              </table>
            </details>
          </section>

          <section className="cartao" aria-labelledby="t-recentes">
            <div className="cartao__topo">
              <h2 id="t-recentes">Encomendas recentes</h2>
              <Link href="/admin/encomendas" className="link-mais">Ver todas →</Link>
            </div>
            {recentes.itens.length === 0 ? (
              <p className="vazio-pequeno">Sem encomendas ainda.</p>
            ) : (
              <ul className="lista-simples">
                {recentes.itens.slice(0, 6).map((e) => (
                  <li key={e.id}>
                    <Link href={`/admin/encomendas/${e.id}`}>{e.numero}</Link>
                    <span>{dataHora(e.criado)}</span>
                    <span className={`estado estado--${e.estado}`}>{ESTADOS_ENCOMENDA[e.estado]}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}

      <div className="grelha-painel">
        <section className="cartao" aria-labelledby="t-rapida">
          <h2 id="t-rapida">Gestão rápida</h2>
          <ul className="rapidas">
            {rapidas.map((r) => (
              <li key={r.href + r.texto}>
                <Link href={r.href}><Icon name={r.icone} />{r.texto}</Link>
              </li>
            ))}
          </ul>
        </section>
        {atividade.length > 0 && (
          <section className="cartao" aria-labelledby="t-ativ">
            <div className="cartao__topo">
              <h2 id="t-ativ">Atividade recente</h2>
              <Link href="/admin/auditoria" className="link-mais">Ver tudo →</Link>
            </div>
            <ul className="lista-simples">
              {atividade.slice(0, 6).map((a) => (
                <li key={a.id}>
                  <span>{ACOES[a.acao] ?? a.acao}</span>
                  <span>{a.nome ?? "Sistema / visitante"}</span>
                  <span>{dataHora(a.criado)}</span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </>
  );
}
