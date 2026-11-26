import Image from "next/image";
import Link from "next/link";
import Cabecalho from "@/components/painel/Cabecalho";
import { Icon } from "@/components/Icons";
import { exigirModulo } from "@/lib/sessao";
import { listarProdutosAdmin, todasCategorias } from "@/lib/dados/catalogo";
import { formatCve } from "@/lib/formatos";
import { pagina, um, type SP } from "@/lib/params";

export const instant = false;

export default async function Produtos({ searchParams }: { searchParams: SP }) {
  await exigirModulo("produtos", "/admin/produtos");
  const sp = await searchParams;
  const q = um(sp.q);
  const categoria = Number(um(sp.categoria)) || undefined;
  const estadoPedido = um(sp.estado);
  const estado = estadoPedido === "ativos" || estadoPedido === "inativos" || estadoPedido === "stock" ? estadoPedido : undefined;
  const pag = pagina(sp.pagina);
  const [cats, r] = await Promise.all([todasCategorias(), listarProdutosAdmin({ q, categoria, estado, pagina: pag })]);
  const cat = cats.find((c) => c.id === categoria);
  const paginas = Math.max(1, Math.ceil(r.total / 25));
  const base = (p: number) => `/admin/produtos?${new URLSearchParams({ ...(q ? { q } : {}), ...(categoria ? { categoria: String(categoria) } : {}), ...(estado ? { estado } : {}), pagina: String(p) })}`;

  return (
    <>
      <Cabecalho
        titulo={cat ? `Produtos em "${cat.nome}"` : "Produtos"}
        sub={`${r.total} produto(s)`}
        acoes={<Link className="btn btn--primary" href={`/admin/produtos/novo${categoria ? `?categoria=${categoria}` : ""}`}><Icon name="plus" /> {cat ? "Adicionar produto nesta categoria" : "Adicionar produto"}</Link>}
      />
      {um(sp.apagado) === "1" && <p className="aviso aviso--ok" role="status">Produto apagado.</p>}
      <form className="filtros-linha" method="get" action="/admin/produtos">
        <label className="sr-only" htmlFor="ap-q">Pesquisar</label>
        <input id="ap-q" name="q" type="search" defaultValue={q} placeholder="Nome ou referência" />
        <label className="sr-only" htmlFor="ap-cat">Categoria</label>
        <select id="ap-cat" name="categoria" defaultValue={categoria ?? ""}>
          <option value="">Todas as categorias</option>
          {cats.map((c) => (<option key={c.id} value={c.id}>{c.nome}</option>))}
        </select>
        <label className="sr-only" htmlFor="ap-estado">Estado</label>
        <select id="ap-estado" name="estado" defaultValue={estado ?? ""}>
          <option value="">Todos</option>
          <option value="ativos">Ativos</option>
          <option value="inativos">Arquivados</option>
          <option value="stock">Stock baixo</option>
        </select>
        <button className="btn btn--pequeno btn--primary" type="submit">Filtrar</button>
      </form>

      {r.itens.length === 0 ? (
        <div className="cartao vazio-pequeno">
          <p>Nenhum produto {cat ? "nesta categoria" : "encontrado"}.</p>
          <Link className="btn btn--primary" href={`/admin/produtos/novo${categoria ? `?categoria=${categoria}` : ""}`}>Adicionar produto</Link>
        </div>
      ) : (
        <div className="tabela-rolar cartao">
          <table className="tabela tabela--cartoes">
            <thead>
              <tr><th scope="col">Foto</th><th scope="col">Produto</th><th scope="col">Categoria</th><th scope="col">Preço</th><th scope="col">Stock</th><th scope="col">Estado</th><th scope="col"><span className="sr-only">Ações</span></th></tr>
            </thead>
            <tbody>
              {r.itens.map((p) => (
                <tr key={p.id}>
                  <td data-rotulo="Foto">{p.imagem ? <Image src={p.imagem} alt="" width={48} height={48} className="miniatura" /> : <Icon name="box" />}</td>
                  <td data-rotulo="Produto"><strong>{p.nome}</strong>{p.sku && <small className="sku"> {p.sku}</small>}{p.demo && <span className="tag tag--demo">DEMO</span>}</td>
                  <td data-rotulo="Categoria">{p.categoriaNome ?? "—"}</td>
                  <td data-rotulo="Preço">{formatCve(p.preco)}</td>
                  <td data-rotulo="Stock">{p.stock === null ? "sem controlo" : p.stock}</td>
                  <td data-rotulo="Estado">{p.ativo ? "Ativo" : "Arquivado"}{p.destaque ? " · destaque" : ""}</td>
                  <td><Link className="btn btn--pequeno btn--neutro" href={`/admin/produtos/${p.id}`}><Icon name="edit" /> Editar</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {paginas > 1 && (
        <nav className="paginacao" aria-label="Páginas">
          {pag > 1 && <Link href={base(pag - 1)}>‹ Anterior</Link>}
          <span>Página {pag} de {paginas}</span>
          {pag < paginas && <Link href={base(pag + 1)}>Seguinte ›</Link>}
        </nav>
      )}
    </>
  );
}
