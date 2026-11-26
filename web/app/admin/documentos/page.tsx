import Cabecalho from "@/components/painel/Cabecalho";
import Formulario from "@/components/ui/Formulario";
import BotaoAcao from "@/components/ui/BotaoAcao";
import { apagarDocumento, publicarDocumento } from "@/app/acoes/admin-rh";
import { exigirModulo } from "@/lib/sessao";
import { clientesAtivos, colaboradoresAtivos } from "@/lib/dados/utilizadores";
import { todosDocumentos } from "@/lib/dados/rh";
import { descricaoUpload, linkTemporario } from "@/lib/ficheiros";
import { dataCurta } from "@/lib/formatos";

export const instant = false;

export default async function Documentos() {
  const u = await exigirModulo("documentos", "/admin/documentos");
  const [colaboradores, clientes, docs] = await Promise.all([colaboradoresAtivos(), clientesAtivos(), todosDocumentos()]);
  return (
    <>
      <Cabecalho titulo="Documentos" sub="Contratos, regulamentos e outros documentos privados para funcionários ou clientes." />
      <section className="cartao" aria-labelledby="t-doc">
        <h2 id="t-doc">Carregar documento</h2>
        <Formulario acao={publicarDocumento} botao="Publicar documento" botaoPendente="A publicar…" limparAoGuardar>
          <div className="grelha-campos">
            <div className="campo"><label htmlFor="d-titulo">Título *</label><input id="d-titulo" name="titulo" required placeholder="Ex.: Regulamento interno" /></div>
            <div className="campo">
              <label htmlFor="d-cat">Classificação</label>
              <select id="d-cat" name="categoria">
                <option>Contrato</option><option>Regulamento</option><option>Fatura</option><option>Orçamento</option><option>Outro</option>
              </select>
            </div>
            <div className="campo campo--largo">
              <label htmlFor="d-dest">Destinatário *</label>
              <select id="d-dest" name="destino" defaultValue="todos">
                <option value="todos">Todos os colaboradores</option>
                <optgroup label="Colaboradores">{colaboradores.map((p) => (<option key={p.id} value={p.id}>{p.nome}</option>))}</optgroup>
                <optgroup label="Clientes">{clientes.map((p) => (<option key={p.id} value={p.id}>{p.nome} ({p.email})</option>))}</optgroup>
              </select>
            </div>
            <div className="campo campo--largo">
              <label htmlFor="d-fich">Ficheiro *</label>
              <input id="d-fich" name="ficheiro" type="file" accept="application/pdf,image/jpeg,image/png" required />
              <small className="campo__ajuda">{descricaoUpload("anexo")}.</small>
            </div>
            <label className="caixa"><input type="checkbox" name="notificar" /> Avisar por email (sem anexo)</label>
          </div>
        </Formulario>
      </section>
      <section className="cartao" aria-labelledby="t-docs">
        <h2 id="t-docs">Documentos publicados ({docs.length})</h2>
        {docs.length === 0 ? <p className="vazio-pequeno">Nenhum documento.</p> : (
          <ul className="lista-simples">
            {docs.map((d) => (
              <li key={d.id}>
                <strong>{d.titulo}</strong>
                <span>{d.categoria ?? "—"}</span>
                <span>{d.destinatario ?? "Todos os colaboradores"}</span>
                <span>{dataCurta(d.criado)}</span>
                <a href={linkTemporario(d.ficheiro_id, u.id)} target="_blank" rel="noopener noreferrer">Abrir</a>
                <BotaoAcao acao={apagarDocumento.bind(null, d.id)} confirmar={`Apagar "${d.titulo}"?`} risco>Apagar</BotaoAcao>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
