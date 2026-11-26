import Cabecalho from "@/components/painel/Cabecalho";
import Formulario from "@/components/ui/Formulario";
import BotaoAcao from "@/components/ui/BotaoAcao";
import { apagarRecibo, publicarRecibo } from "@/app/acoes/admin-rh";
import { exigirModulo } from "@/lib/sessao";
import { colaboradoresAtivos } from "@/lib/dados/utilizadores";
import { todosRecibos } from "@/lib/dados/rh";
import { linkTemporario } from "@/lib/ficheiros";
import { dataHora, mesAno, mesAtual, somarMeses } from "@/lib/formatos";

export const instant = false;

export default async function Recibos() {
  const u = await exigirModulo("recibos", "/admin/recibos");
  const [pessoas, recibos] = await Promise.all([colaboradoresAtivos(), todosRecibos()]);
  return (
    <>
      <Cabecalho titulo="Fichas de Salário" sub="Gerar automaticamente fichas de salário com cálculos de remuneração, descontos e contribuições. O documento é guardado de forma privada." />
      <section className="cartao" aria-labelledby="t-pub">
        <h2 id="t-pub">Gerar Ficha de Salário</h2>
        <Formulario acao={publicarRecibo} botao="Gerar Ficha" botaoPendente="A gerar…" limparAoGuardar>
          <div className="grelha-campos">
            <div className="campo">
              <label htmlFor="rc-func">Funcionário *</label>
              <select id="rc-func" name="utilizador" required defaultValue="">
                <option value="" disabled>Escolher…</option>
                {pessoas.map((p) => (<option key={p.id} value={p.id}>{p.nome}</option>))}
              </select>
            </div>
            <div className="campo">
              <label htmlFor="rc-mes">Período *</label>
              <input id="rc-mes" name="mes" type="month" required defaultValue={somarMeses(mesAtual(), -1)} />
            </div>

            <fieldset className="campo campo--largo" style={{ border: "1px solid #ddd", padding: "12px", borderRadius: "4px" }}>
              <legend style={{ fontSize: "11px", fontWeight: "bold", color: "#666", textTransform: "uppercase" }}>Remuneração</legend>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                <div className="campo">
                  <label htmlFor="rc-bruto">Salário Bruto (CVE) *</label>
                  <input id="rc-bruto" name="bruto" type="number" step="0.01" min="0" required placeholder="0.00" />
                </div>
                <div className="campo">
                  <label htmlFor="rc-horas">Horas Normais</label>
                  <input id="rc-horas" name="horas_normais" type="number" step="0.5" min="0" defaultValue={160} placeholder="160" />
                </div>
                <div className="campo">
                  <label htmlFor="rc-extra">Horas Extraordinárias</label>
                  <input id="rc-extra" name="horas_extraordinarias" type="number" step="0.5" min="0" placeholder="0" />
                </div>
                <div className="campo">
                  <label htmlFor="rc-premios">Prémios (CVE)</label>
                  <input id="rc-premios" name="premios" type="number" step="0.01" min="0" placeholder="0.00" />
                </div>
                <div className="campo">
                  <label htmlFor="rc-subsidios">Subsídios (CVE)</label>
                  <input id="rc-subsidios" name="subsidios" type="number" step="0.01" min="0" placeholder="0.00" />
                </div>
              </div>
            </fieldset>

            <fieldset className="campo campo--largo" style={{ border: "1px solid #ddd", padding: "12px", borderRadius: "4px" }}>
              <legend style={{ fontSize: "11px", fontWeight: "bold", color: "#666", textTransform: "uppercase" }}>Descontos e Contribuições</legend>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                <div className="campo">
                  <label htmlFor="rc-cotiz">Cotizações Sociais (CVE)</label>
                  <input id="rc-cotiz" name="cotizacoes" type="number" step="0.01" min="0" placeholder="0.00" />
                </div>
                <div className="campo">
                  <label htmlFor="rc-retencao">Retenção na Fonte / IRS (CVE)</label>
                  <input id="rc-retencao" name="retencao_fonte" type="number" step="0.01" min="0" placeholder="0.00" />
                </div>
                <div className="campo">
                  <label htmlFor="rc-outro">Outro Desconto (CVE)</label>
                  <input id="rc-outro" name="outro_desconto" type="number" step="0.01" min="0" placeholder="0.00" />
                </div>
                <div className="campo">
                  <label htmlFor="rc-outro-desc">Descrição do Desconto</label>
                  <input id="rc-outro-desc" name="outro_desconto_descricao" type="text" placeholder="ex.: Adiantamento" maxLength={100} />
                </div>
              </div>
            </fieldset>

            <div className="campo campo--largo">
              <label htmlFor="rc-notas">Notas (opcional)</label>
              <textarea id="rc-notas" name="notas" rows={2} placeholder="Observações adicionais para a ficha (máx. 2000 caracteres)" />
            </div>
            <label className="caixa"><input type="checkbox" name="notificar" defaultChecked /> Avisar o funcionário por email</label>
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
                      {r.ficheiro_id ? (
                        <a className="btn btn--pequeno btn--neutro" href={linkTemporario(r.ficheiro_id, u.id)} target="_blank" rel="noopener noreferrer">Abrir PDF</a>
                      ) : (
                        <span className="texto-cinzento">PDF não gerado</span>
                      )}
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
