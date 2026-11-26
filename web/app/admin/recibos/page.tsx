import Cabecalho from "@/components/painel/Cabecalho";
import Formulario from "@/components/ui/Formulario";
import BotaoAcao from "@/components/ui/BotaoAcao";
import { apagarRecibo, publicarRecibo } from "@/app/acoes/admin-rh";
import { exigirModulo } from "@/lib/sessao";
import { colaboradoresAtivos } from "@/lib/dados/utilizadores";
import { todosRecibos } from "@/lib/dados/rh";
import { descricaoUpload, linkTemporario } from "@/lib/ficheiros";
import { dataHora, mesAno, mesAtual, somarMeses } from "@/lib/formatos";

export const instant = false;

export default async function Recibos() {
  const u = await exigirModulo("recibos", "/admin/recibos");
  const [pessoas, recibos] = await Promise.all([colaboradoresAtivos(), todosRecibos()]);
  return (
    <>
      <Cabecalho titulo="Folhas de salário" sub="O PDF fica privado: só o funcionário e o RH autorizado o abrem, com link temporário. O quadro de faltas do mês é guardado com a folha." />
      <section className="cartao" aria-labelledby="t-pub">
        <h2 id="t-pub">Publicar folha de salário</h2>
        <Formulario acao={publicarRecibo} botao="Publicar" botaoPendente="A publicar…" limparAoGuardar>
          <div className="grelha-campos">
            <div className="campo">
              <label htmlFor="rc-func">Funcionário *</label>
              <select id="rc-func" name="utilizador" required defaultValue="">
                <option value="" disabled>Escolher…</option>
                {pessoas.map((p) => (<option key={p.id} value={p.id}>{p.nome}</option>))}
              </select>
            </div>
            <div className="campo"><label htmlFor="rc-mes">Período *</label><input id="rc-mes" name="mes" type="month" required defaultValue={somarMeses(mesAtual(), -1)} /></div>
            <div className="campo campo--largo">
              <label htmlFor="rc-pdf">Ficheiro PDF *</label>
              <input id="rc-pdf" name="ficheiro" type="file" accept="application/pdf" required />
              <small className="campo__ajuda">{descricaoUpload("pdf")}.</small>
            </div>
            <div className="campo campo--largo">
              <label htmlFor="rc-notas">Notas do RH (ex.: descontos por falta indicados pelo RH)</label>
              <textarea id="rc-notas" name="notas" rows={2} />
            </div>
            <label className="caixa"><input type="checkbox" name="notificar" defaultChecked /> Avisar o funcionário por email (sem anexo)</label>
          </div>
        </Formulario>
      </section>
      <section className="cartao" aria-labelledby="t-hist">
        <h2 id="t-hist">Histórico de publicação e envio</h2>
        {recibos.length === 0 ? <p className="vazio-pequeno">Nenhuma folha publicada.</p> : (
          <div className="tabela-rolar">
            <table className="tabela tabela--cartoes">
              <thead><tr><th scope="col">Funcionário</th><th scope="col">Período</th><th scope="col">Faltas</th><th scope="col">Publicada</th><th scope="col">Email</th><th scope="col"><span className="sr-only">Ações</span></th></tr></thead>
              <tbody>
                {recibos.map((r) => (
                  <tr key={r.id}>
                    <td data-rotulo="Funcionário">{r.nome}</td>
                    <td data-rotulo="Período">{mesAno(r.periodo)}</td>
                    <td data-rotulo="Faltas">{r.faltas.length}</td>
                    <td data-rotulo="Publicada">{dataHora(r.publicado_em)}{r.publicado_por_nome ? ` · ${r.publicado_por_nome}` : ""}</td>
                    <td data-rotulo="Email">{r.email_estado === "aceite" ? "Aceite" : r.email_estado === "falhado" ? "Falhou" : "Não enviado"}</td>
                    <td>
                      <a className="btn btn--pequeno btn--neutro" href={linkTemporario(r.ficheiro_id, u.id)} target="_blank" rel="noopener noreferrer">Abrir PDF</a>
                      <BotaoAcao acao={apagarRecibo.bind(null, r.id)} confirmar="Apagar esta folha de salário? O funcionário deixa de a ver." risco>Apagar</BotaoAcao>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
