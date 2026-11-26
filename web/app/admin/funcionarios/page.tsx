import Cabecalho from "@/components/painel/Cabecalho";
import ListaContas from "@/components/painel/ListaContas";
import Formulario from "@/components/ui/Formulario";
import { criarColaborador } from "@/app/acoes/admin-gestao";
import { exigirModulo } from "@/lib/sessao";
import { listarContas } from "@/lib/dados/utilizadores";
import { PAPEIS_VALIDOS, podeAtribuir } from "@/lib/permissoes";
import { PAPEIS } from "@/lib/textos";
import { pagina, um, type SP } from "@/lib/params";

export const instant = false;

export default async function Funcionarios({ searchParams }: { searchParams: SP }) {
  const u = await exigirModulo("funcionarios", "/admin/funcionarios");
  const sp = await searchParams;
  const q = um(sp.q);
  const r = await listarContas({ tipo: "colaboradores", q, pagina: pagina(sp.pagina) });
  const papeis = PAPEIS_VALIDOS.filter((p) => podeAtribuir(u.papel, p));
  return (
    <>
      <Cabecalho titulo="Funcionários e acessos" sub="Crie contas para a equipa. As credenciais seguem por email." />
      {um(sp.apagado) === "1" && <p className="aviso aviso--ok" role="status">Conta apagada.</p>}
      <section className="cartao" aria-labelledby="t-novo-func">
        <h2 id="t-novo-func">Nova conta</h2>
        <Formulario acao={criarColaborador} botao="Criar conta e enviar credenciais" limparAoGuardar>
          <div className="grelha-campos">
            <div className="campo"><label htmlFor="f-nome">Nome *</label><input id="f-nome" name="nome" required /></div>
            <div className="campo"><label htmlFor="f-email">Email *</label><input id="f-email" name="email" type="email" required /></div>
            <div className="campo"><label htmlFor="f-tel">Telefone</label><input id="f-tel" name="telefone" type="tel" inputMode="tel" /></div>
            <div className="campo"><label htmlFor="f-cargo">Cargo</label><input id="f-cargo" name="cargo" placeholder="Ex.: Vendedor" /></div>
            <div className="campo">
              <label htmlFor="f-papel">Perfil de acesso *</label>
              <select id="f-papel" name="papel" defaultValue="funcionario">
                {papeis.map((p) => (<option key={p} value={p}>{PAPEIS[p]}</option>))}
              </select>
            </div>
            <div className="campo">
              <label htmlFor="f-senha">Palavra-passe (vazio = gerar)</label>
              <input id="f-senha" name="senha" type="text" autoComplete="new-password" placeholder="mínimo 8 caracteres" />
            </div>
          </div>
        </Formulario>
      </section>
      <form className="filtros-linha" method="get" action="/admin/funcionarios">
        <label className="sr-only" htmlFor="fu-q">Pesquisar</label>
        <input id="fu-q" name="q" type="search" defaultValue={q} placeholder="Nome, email ou telefone" />
        <button className="btn btn--pequeno btn--primary" type="submit">Pesquisar</button>
      </form>
      <ListaContas contas={r.itens} clientes={false} />
    </>
  );
}
