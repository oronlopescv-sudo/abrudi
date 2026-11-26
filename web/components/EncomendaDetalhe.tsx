import { formatCve, dataHora } from "@/lib/formatos";
import { ESTADOS_ENCOMENDA, LISTA_ESTADOS, METODOS_ENTREGA } from "@/lib/textos";
import type { EncomendaCompleta } from "@/lib/dados/encomendas";

/* Detalhe de uma encomenda (usado pelo cliente, pelo convidado e no painel). */
export default function EncomendaDetalhe({ e, mostrarContacto = true }: { e: EncomendaCompleta; mostrarContacto?: boolean }) {
  const passos = LISTA_ESTADOS.filter((s) => s !== "cancelada" && (e.metodo === "recolha" ? s !== "enviada" : s !== "pronta_recolha"));
  const atual = passos.indexOf(e.estado);
  return (
    <div className="encomenda">
      <p className={`estado estado--${e.estado}`}>{ESTADOS_ENCOMENDA[e.estado]}</p>
      {e.estado !== "cancelada" && (
        <ol className="progresso" aria-label="Progresso da encomenda">
          {passos.map((s, i) => (
            <li key={s} className={i <= atual ? "feito" : ""} aria-current={i === atual ? "step" : undefined}>
              {ESTADOS_ENCOMENDA[s]}
            </li>
          ))}
        </ol>
      )}
      <div className="tabela-rolar">
        <table className="tabela">
          <caption className="sr-only">Produtos da encomenda {e.numero}</caption>
          <thead>
            <tr><th scope="col">Produto</th><th scope="col">Preço</th><th scope="col">Qtd.</th><th scope="col">Total</th></tr>
          </thead>
          <tbody>
            {e.itens.map((i) => (
              <tr key={i.id}>
                <td>{i.nome}{i.sku ? <small className="sku"> ({i.sku})</small> : null}</td>
                <td>{formatCve(i.preco_cve)}{i.unidade ? ` / ${i.unidade}` : ""}</td>
                <td>{i.quantidade}</td>
                <td>{formatCve(i.total_cve)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            {e.entrega_cve > 0 && (<tr><td colSpan={3}>Entrega</td><td>{formatCve(e.entrega_cve)}</td></tr>)}
            <tr><th scope="row" colSpan={3}>Total</th><td><strong>{formatCve(e.total_cve)}</strong></td></tr>
          </tfoot>
        </table>
      </div>
      <dl className="lista-dados">
        <dt>Data</dt><dd>{dataHora(e.criado)}</dd>
        <dt>Método</dt><dd>{METODOS_ENTREGA[e.metodo]}</dd>
        {e.morada && (<><dt>Morada</dt><dd>{e.morada}</dd></>)}
        {mostrarContacto && (<><dt>Nome</dt><dd>{e.nome}</dd><dt>Telefone</dt><dd>{e.telefone}</dd>{e.email && (<><dt>Email</dt><dd>{e.email}</dd></>)}</>)}
        {e.notas && (<><dt>Notas</dt><dd>{e.notas}</dd></>)}
      </dl>
      {e.historico.length > 0 && (
        <section aria-labelledby={`hist-${e.id}`}>
          <h2 id={`hist-${e.id}`} className="subtitulo">Histórico</h2>
          <ul className="historico">
            {e.historico.map((h) => (
              <li key={h.id}>
                <time>{dataHora(h.criado)}</time> — {h.estado_anterior ? `${ESTADOS_ENCOMENDA[h.estado_anterior]} → ` : ""}<strong>{ESTADOS_ENCOMENDA[h.estado_novo]}</strong>
                {h.nota && <span className="historico__nota"> · {h.nota}</span>}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
