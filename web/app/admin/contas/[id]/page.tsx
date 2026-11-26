import Link from "next/link";
import { notFound } from "next/navigation";
import Cabecalho from "@/components/painel/Cabecalho";
import Formulario from "@/components/ui/Formulario";
import BotaoAcao from "@/components/ui/BotaoAcao";
import { apagarContaAdmin, editarConta, reporSenha } from "@/app/acoes/admin-gestao";
import { utilizadorAtual } from "@/lib/sessao";
import { contaPorId } from "@/lib/dados/utilizadores";
import { encomendasDoCliente } from "@/lib/dados/encomendas";
import { PAPEIS_VALIDOS, pode, podeAtribuir } from "@/lib/permissoes";
import { dataCurta, dataHora, formatCve } from "@/lib/formatos";
import { ESTADOS_ENCOMENDA, PAPEIS } from "@/lib/textos";
import { redirect } from "next/navigation";

export const instant = false;

export default async function Conta({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  const u = await utilizadorAtual();
  if (!u) redirect(`/entrar?seguinte=/admin/contas/${id}`);
  const c = Number.isInteger(id) ? await contaPorId(id) : null;
  if (!c) notFound();
  const modulo = c.papel === "cliente" ? "clientes" : "funcionarios";
  if (!pode(u.papel, modulo) || (c.papel !== "cliente" && !podeAtribuir(u.papel, c.papel))) redirect("/admin?aviso=sem-permissao");
  const encomendas = c.papel === "cliente" ? await encomendasDoCliente(c.id) : [];
  const papeis = PAPEIS_VALIDOS.filter((p) => podeAtribuir(u.papel, p));
  const voltar = c.papel === "cliente" ? "/admin/clientes" : "/admin/funcionarios";
  return (
    <>
      <Cabecalho titulo={c.nome} sub={`${PAPEIS[c.papel]} · ${c.email} · desde ${dataCurta(c.criado)}`} acoes={<Link className="btn btn--contorno" href={voltar}>← Voltar</Link>} />
      <div className="grelha-painel">
        <section className="cartao" aria-labelledby="t-dados-conta">
          <h2 id="t-dados-conta">Dados e acesso</h2>
          <Formulario acao={editarConta} botao="Guardar">
            <input type="hidden" name="id" value={c.id} />
            <div className="campo"><label htmlFor="c-nome">Nome</label><input id="c-nome" name="nome" defaultValue={c.nome} required /></div>
            <div className="campo"><label htmlFor="c-tel">Telefone</label><input id="c-tel" name="telefone" type="tel" defaultValue={c.telefone ?? ""} /></div>
            {c.papel !== "cliente" && (
              <>
                <div className="campo"><label htmlFor="c-cargo">Cargo</label><input id="c-cargo" name="cargo" defaultValue={c.cargo ?? ""} /></div>
                <div className="campo">
                  <label htmlFor="c-papel">Perfil</label>
                  <select id="c-papel" name="papel" defaultValue={c.papel}>
                    {papeis.map((p) => (<option key={p} value={p}>{PAPEIS[p]}</option>))}
                  </select>
                </div>
              </>
            )}
            <label className="caixa"><input type="checkbox" name="ativo" defaultChecked={c.ativo} /> Conta ativa (desmarque para bloquear o acesso)</label>
          </Formulario>
        </section>
        <section className="cartao" aria-labelledby="t-seg">
          <h2 id="t-seg">Segurança</h2>
          <p>Último acesso: {dataHora(c.ultimo_acesso)}</p>
          <p className="campo__ajuda">Gera uma nova palavra-passe e envia-a por email. As sessões abertas terminam.</p>
          <BotaoAcao acao={reporSenha.bind(null, c.id)} confirmar={`Repor a palavra-passe de ${c.nome}?`}>Repor palavra-passe</BotaoAcao>
          <h3 className="subtitulo">Apagar conta</h3>
          <p className="campo__ajuda">Contas com folhas de salário ou outros registos não podem ser apagadas: desative-as.</p>
          <BotaoAcao acao={apagarContaAdmin.bind(null, c.id)} confirmar={`Apagar definitivamente a conta de ${c.nome}?`} risco>Apagar conta</BotaoAcao>
        </section>
      </div>
      {c.papel === "cliente" && (
        <section className="cartao" aria-labelledby="t-enc-cli">
          <h2 id="t-enc-cli">Encomendas ({encomendas.length})</h2>
          {encomendas.length === 0 ? <p className="vazio-pequeno">Sem encomendas com sessão iniciada.</p> : (
            <ul className="lista-simples">
              {encomendas.map((e) => (
                <li key={e.id}>
                  <Link href={`/admin/encomendas/${e.id}`}>{e.numero}</Link>
                  <span>{dataCurta(e.criado)}</span>
                  <span>{formatCve(e.total_cve)}</span>
                  <span className={`estado estado--${e.estado}`}>{ESTADOS_ENCOMENDA[e.estado]}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </>
  );
}
