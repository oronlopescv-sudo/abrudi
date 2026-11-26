import Cabecalho from "@/components/painel/Cabecalho";
import ListaContas from "@/components/painel/ListaContas";
import { exigirModulo } from "@/lib/sessao";
import { listarContas } from "@/lib/dados/utilizadores";
import { pagina, um, type SP } from "@/lib/params";

export const instant = false;

export default async function Clientes({ searchParams }: { searchParams: SP }) {
  await exigirModulo("clientes", "/admin/clientes");
  const sp = await searchParams;
  const q = um(sp.q);
  const r = await listarContas({ tipo: "clientes", q, pagina: pagina(sp.pagina) });
  return (
    <>
      <Cabecalho titulo="Clientes" sub={`${r.total} cliente(s) registado(s). Os clientes criam a conta em /registar.`} />
      {um(sp.apagado) === "1" && <p className="aviso aviso--ok" role="status">Conta apagada.</p>}
      <form className="filtros-linha" method="get" action="/admin/clientes">
        <label className="sr-only" htmlFor="cl-q">Pesquisar</label>
        <input id="cl-q" name="q" type="search" defaultValue={q} placeholder="Nome, email ou telefone" />
        <button className="btn btn--pequeno btn--primary" type="submit">Pesquisar</button>
      </form>
      <ListaContas contas={r.itens} clientes />
    </>
  );
}
