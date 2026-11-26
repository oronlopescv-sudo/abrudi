import Link from "next/link";
import type { Metadata } from "next";
import ProdutoCartao from "@/components/ProdutoCartao";
import { paraCartao } from "@/components/Products";
import { Icon } from "@/components/Icons";
import { categoriasAtivas, ORDENS, pesquisarProdutos, POR_PAGINA, type Ordem } from "@/lib/dados/catalogo";
import { pagina, um, type SP } from "@/lib/params";

export const instant = false;
export const metadata: Metadata = { title: "Produtos – ABRUDI" };

function inteiroOuNada(v: string | undefined) {
  if (!v || !/^\d+$/.test(v)) return undefined;
  return Number(v);
}

export default async function Catalogo({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const q = um(sp.q)?.slice(0, 100);
  const categoria = um(sp.categoria);
  const min = inteiroOuNada(um(sp.min));
  const max = inteiroOuNada(um(sp.max));
  const ordemPedida = um(sp.ordem) as Ordem | undefined;
  const ordem: Ordem = ordemPedida && ordemPedida in ORDENS ? ordemPedida : "nome";
  const pag = pagina(sp.pagina);

  const [categorias, resultado] = await Promise.all([categoriasAtivas(), pesquisarProdutos({ q, categoria, min, max, ordem, pagina: pag })]);
  const atual = categorias.find((c) => c.slug === categoria);
  const paginas = Math.max(1, Math.ceil(resultado.total / POR_PAGINA));

  const link = (mudar: Record<string, string | number | undefined>) => {
    const p = new URLSearchParams();
    const base = { q, categoria, min, max, ordem: ordem === "nome" ? undefined : ordem, pagina: undefined as number | undefined, ...mudar };
    for (const [k, v] of Object.entries(base)) if (v !== undefined && v !== "") p.set(k, String(v));
    const s = p.toString();
    return s ? `/produtos?${s}` : "/produtos";
  };

  return (
    <div className="container pagina">
      <nav className="migalhas" aria-label="Localização">
        <Link href="/">Início</Link> / <span aria-current="page">Produtos</span>
      </nav>
      <h1 className="pagina__titulo">{atual ? atual.nome : q ? `Pesquisa: “${q}”` : "Catálogo de produtos"}</h1>

      <div className="catalogo">
        <aside className="filtros" aria-label="Filtros">
          <h2 className="filtros__titulo">Categorias</h2>
          <ul className="filtros__cats">
            <li>
              <Link href={link({ categoria: undefined })} aria-current={!categoria ? "page" : undefined}>Todas</Link>
            </li>
            {categorias.map((c) => (
              <li key={c.id}>
                <Link href={link({ categoria: c.slug })} aria-current={c.slug === categoria ? "page" : undefined}>{c.nome}</Link>
              </li>
            ))}
          </ul>

          <form className="filtros__form" action="/produtos" method="get">
            {categoria && <input type="hidden" name="categoria" value={categoria} />}
            <label htmlFor="f-q">Pesquisar</label>
            <input id="f-q" name="q" type="search" defaultValue={q} placeholder="Nome, referência…" />
            <fieldset>
              <legend>Preço (CVE)</legend>
              <div className="filtros__precos">
                <label className="sr-only" htmlFor="f-min">Preço mínimo</label>
                <input id="f-min" name="min" type="number" inputMode="numeric" min={0} placeholder="Mín." defaultValue={min} />
                <span aria-hidden="true">–</span>
                <label className="sr-only" htmlFor="f-max">Preço máximo</label>
                <input id="f-max" name="max" type="number" inputMode="numeric" min={0} placeholder="Máx." defaultValue={max} />
              </div>
            </fieldset>
            <label htmlFor="f-ordem">Ordenar por</label>
            <select id="f-ordem" name="ordem" defaultValue={ordem}>
              {Object.entries(ORDENS).map(([v, t]) => (
                <option key={v} value={v}>{t}</option>
              ))}
            </select>
            <button className="btn btn--primary btn--block" type="submit">Aplicar filtros</button>
            {(q || min !== undefined || max !== undefined || ordem !== "nome") && (
              <Link className="filtros__limpar" href={categoria ? `/produtos?categoria=${categoria}` : "/produtos"}>Limpar filtros</Link>
            )}
          </form>
        </aside>

        <section aria-labelledby="resultados">
          <p id="resultados" className="resultados" role="status">
            {resultado.total === 0 ? "Nenhum produto encontrado." : `${resultado.total} ${resultado.total === 1 ? "produto" : "produtos"}`}
          </p>
          {resultado.total === 0 ? (
            <div className="vazio">
              <Icon name="search" />
              <p>Experimente outra pesquisa ou veja todas as categorias.</p>
              <Link className="btn btn--primary" href="/produtos">Ver todos os produtos</Link>
            </div>
          ) : (
            <ul className="prod-grid prod-grid--catalogo">
              {resultado.itens.map((p) => (
                <ProdutoCartao key={p.id} p={paraCartao(p)} />
              ))}
            </ul>
          )}
          {paginas > 1 && (
            <nav className="paginacao" aria-label="Páginas">
              {pag > 1 && <Link href={link({ pagina: pag - 1 })}>‹ Anterior</Link>}
              <span>Página {pag} de {paginas}</span>
              {pag < paginas && <Link href={link({ pagina: pag + 1 })}>Seguinte ›</Link>}
            </nav>
          )}
        </section>
      </div>
    </div>
  );
}
