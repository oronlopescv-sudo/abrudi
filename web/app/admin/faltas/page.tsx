import Link from "next/link";
import Cabecalho from "@/components/painel/Cabecalho";
import Formulario from "@/components/ui/Formulario";
import BotaoAcao from "@/components/ui/BotaoAcao";
import CalendarioFaltas from "@/components/CalendarioFaltas";
import { apagarFalta, ativarTipoFalta, novoTipoFalta, registarFalta } from "@/app/acoes/admin-rh";
import { exigirModulo } from "@/lib/sessao";
import { colaboradoresAtivos } from "@/lib/dados/utilizadores";
import { registosDoMes, tiposFalta } from "@/lib/dados/rh";
import { linkTemporario, descricaoUpload } from "@/lib/ficheiros";
import { mesAno, mesValido, somarMeses } from "@/lib/formatos";
import { um, type SP } from "@/lib/params";

export const instant = false;

export default async function Faltas({ searchParams }: { searchParams: SP }) {
  const u = await exigirModulo("faltas", "/admin/faltas");
  const sp = await searchParams;
  const mes = mesValido(um(sp.mes));
  const [pessoas, tipos] = await Promise.all([colaboradoresAtivos(), tiposFalta()]);
  const escolhido = pessoas.find((p) => p.id === Number(um(sp.funcionario))) ?? null;
  const registos = escolhido ? await registosDoMes(escolhido.id, mes) : [];
  const ativos = tipos.filter((t) => t.ativo);
  const url = (m: string) => `/admin/faltas?${new URLSearchParams({ mes: m, ...(escolhido ? { funcionario: String(escolhido.id) } : {}) })}`;

  return (
    <>
      <Cabecalho titulo="Presenças e faltas" sub="Os registos aparecem no calendário do funcionário e no quadro de faltas da folha de salário." acoes={<Link className="btn btn--contorno" href={`/api/exportar/faltas?mes=${mes}`}>Exportar CSV do mês</Link>} />
      <form className="filtros-linha" method="get" action="/admin/faltas">
        <label htmlFor="fa-func">Funcionário</label>
        <select id="fa-func" name="funcionario" defaultValue={escolhido?.id ?? ""}>
          <option value="">Escolher…</option>
          {pessoas.map((p) => (<option key={p.id} value={p.id}>{p.nome}</option>))}
        </select>
        <label htmlFor="fa-mes">Mês</label>
        <input id="fa-mes" name="mes" type="month" defaultValue={mes} />
        <button className="btn btn--pequeno btn--primary" type="submit">Ver</button>
      </form>

      {pessoas.length === 0 && <p className="aviso aviso--info">Ainda não há funcionários. <Link href="/admin/funcionarios">Crie as contas da equipa</Link>.</p>}

      {escolhido && (
        <div className="grelha-painel grelha-painel--detalhe">
          <section className="cartao" aria-labelledby="t-cal">
            <div className="cartao__topo">
              <h2 id="t-cal">{escolhido.nome} — {mesAno(mes)}</h2>
              <nav className="segmentos" aria-label="Mudar de mês">
                <Link href={url(somarMeses(mes, -1))}>‹ Anterior</Link>
                <Link href={url(somarMeses(mes, 1))}>Seguinte ›</Link>
              </nav>
            </div>
            <CalendarioFaltas mes={mes} registos={registos.map((r) => ({ id: r.id, data: r.data, codigo: r.tipo_codigo, tipo: r.tipo_nome, justificacao: r.justificacao, anexo: r.anexo_id ? linkTemporario(r.anexo_id, u.id) : null }))} />
            {registos.length > 0 && (
              <details className="detalhes">
                <summary>Corrigir ou apagar registos</summary>
                <ul className="lista-simples">
                  {registos.map((r) => (
                    <li key={r.id}>
                      <span>{r.data.split("-").reverse().join("/")}</span>
                      <span>{r.tipo_nome}</span>
                      <BotaoAcao acao={apagarFalta.bind(null, r.id)} confirmar="Apagar este registo?" risco>Apagar</BotaoAcao>
                    </li>
                  ))}
                </ul>
              </details>
            )}
          </section>
          <section className="cartao" aria-labelledby="t-reg">
            <h2 id="t-reg">Registar</h2>
            <Formulario acao={registarFalta} botao="Registar">
              <input type="hidden" name="utilizador" value={escolhido.id} />
              <div className="campo"><label htmlFor="rf-de">De</label><input id="rf-de" name="de" type="date" required defaultValue={`${mes}-01`} /></div>
              <div className="campo"><label htmlFor="rf-ate">Até (vazio = só um dia)</label><input id="rf-ate" name="ate" type="date" /></div>
              <div className="campo">
                <label htmlFor="rf-tipo">Tipo</label>
                <select id="rf-tipo" name="tipo">{ativos.map((t) => (<option key={t.id} value={t.id}>{t.nome}</option>))}</select>
              </div>
              <div className="campo"><label htmlFor="rf-just">Justificação</label><textarea id="rf-just" name="justificacao" rows={2} /></div>
              <div className="campo">
                <label htmlFor="rf-anexo">Anexo privado (ex.: atestado)</label>
                <input id="rf-anexo" name="anexo" type="file" accept="application/pdf,image/jpeg,image/png" />
                <small className="campo__ajuda">{descricaoUpload("anexo")}. Só o RH autorizado e o funcionário o podem abrir.</small>
              </div>
              <label className="caixa"><input type="checkbox" name="fins_de_semana" /> Incluir sábados e domingos no intervalo</label>
            </Formulario>
          </section>
        </div>
      )}

      <section className="cartao" aria-labelledby="t-tipos">
        <h2 id="t-tipos">Tipos de registo</h2>
        <p className="campo__ajuda">Confirme com a empresa os tipos e as regras (PROMPT §17, ponto 12). Desative os que não usar.</p>
        <ul className="lista-simples">
          {tipos.map((t) => (
            <li key={t.id}>
              <span>{t.nome}</span>
              <span>{t.ativo ? "ativo" : "inativo"}</span>
              <BotaoAcao acao={ativarTipoFalta.bind(null, t.id)}>{t.ativo ? "Desativar" : "Ativar"}</BotaoAcao>
            </li>
          ))}
        </ul>
        <Formulario acao={novoTipoFalta} botao="Acrescentar tipo" limparAoGuardar>
          <div className="campo"><label htmlFor="tf-nome">Novo tipo</label><input id="tf-nome" name="nome" placeholder="Ex.: Licença parental" /></div>
        </Formulario>
      </section>
    </>
  );
}
