import Link from "next/link";
import Cabecalho from "@/components/painel/Cabecalho";
import { exigirModulo } from "@/lib/sessao";
import { listarEncomendas } from "@/lib/dados/encomendas";
import { dataHora, formatCve } from "@/lib/formatos";
import { ESTADOS_ENCOMENDA, LISTA_ESTADOS, METODOS_ENTREGA } from "@/lib/textos";
import { dataValida } from "@/lib/formulario";
import { pagina, um, type SP } from "@/lib/params";

export const instant = false;

export default async function Encomendas({ searchParams }: { searchParams: SP }) {
  await exigirModulo("encomendas", "/admin/encomendas");
  const sp = await searchParams;
  const estadoPedido = um(sp.estado);
  const estado = estadoPedido && (LISTA_ESTADOS as string[]).includes(estadoPedido) ? estadoPedido : undefined;
  const q = um(sp.q);
  const de = dataValida(um(sp.de) ?? null) ?? undefined;
  const ate = dataValida(um(sp.ate) ?? null) ?? undefined;
  const pag = pagina(sp.pagina);
  const r = await listarEncomendas({ estado, q, de, ate, pagina: pag });
  const paginas = Math.max(1, Math.ceil(r.total / 25));
  const link = (p: number) => `/admin/encomendas?${new URLSearchParams({ ...(estado ? { estado } : {}), ...(q ? { q } : {}), ...(de ? { de } : {}), ...(ate ? { ate } : {}), pagina: String(p) })}`;
  return (
    <>
      <Cabecalho titulo="Encomendas" sub={`${r.total} encomenda(s)`} />
      <form className="filtros-linha" method="get" action="/admin/encomendas">
        <label className="sr-only" htmlFor="ae-q">Pesquisar</label>
        <input id="ae-q" name="q" type="search" defaultValue={q} placeholder="Número, cliente, telefone" />
        <label className="sr-only" htmlFor="ae-estado">Estado</label>
        <select id="ae-estado" name="estado" defaultValue={estado ?? ""}>
          <option value="">Todos os estados</option>
          {LISTA_ESTADOS.map((s) => (<option key={s} value={s}>{ESTADOS_ENCOMENDA[s]}</option>))}
        </select>
        <label htmlFor="ae-de">De</label>
        <input id="ae-de" name="de" type="date" defaultValue={de} />
        <label htmlFor="ae-ate">Até</label>
        <input id="ae-ate" name="ate" type="date" defaultValue={ate} />
        <button className="btn btn--pequeno btn--primary" type="submit">Filtrar</button>
      </form>
      {r.itens.length === 0 ? (
        <p className="cartao vazio-pequeno">Nenhuma encomenda encontrada.</p>
      ) : (
        <div className="tabela-rolar cartao">
          <table className="tabela tabela--cartoes">
            <thead><tr><th scope="col">Número</th><th scope="col">Data</th><th scope="col">Cliente</th><th scope="col">Método</th><th scope="col">Total</th><th scope="col">Estado</th></tr></thead>
            <tbody>
              {r.itens.map((e) => (
                <tr key={e.id}>
                  <td data-rotulo="Número"><Link href={`/admin/encomendas/${e.id}`}><strong>{e.numero}</strong></Link></td>
                  <td data-rotulo="Data">{dataHora(e.criado)}</td>
                  <td data-rotulo="Cliente">{e.nome}<br /><small>{e.telefone}</small></td>
                  <td data-rotulo="Método">{METODOS_ENTREGA[e.metodo]}</td>
                  <td data-rotulo="Total">{formatCve(e.total_cve)}</td>
                  <td data-rotulo="Estado"><span className={`estado estado--${e.estado}`}>{ESTADOS_ENCOMENDA[e.estado]}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {paginas > 1 && (
        <nav className="paginacao" aria-label="Páginas">
          {pag > 1 && <Link href={link(pag - 1)}>‹ Anterior</Link>}
          <span>Página {pag} de {paginas}</span>
          {pag < paginas && <Link href={link(pag + 1)}>Seguinte ›</Link>}
        </nav>
      )}
    </>
  );
}
