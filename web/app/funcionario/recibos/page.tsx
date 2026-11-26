import Cabecalho from "@/components/painel/Cabecalho";
import { Icon } from "@/components/Icons";
import { exigirColaborador } from "@/lib/sessao";
import { recibosDe } from "@/lib/dados/rh";
import { linkTemporario } from "@/lib/ficheiros";
import { dataHora, mesAno } from "@/lib/formatos";

export const instant = false;

export default async function Recibos() {
  const u = await exigirColaborador("/funcionario/recibos");
  const recibos = await recibosDe(u.id);
  return (
    <>
      <Cabecalho titulo="As minhas folhas de salário" sub="Documentos confidenciais: só a sua conta os pode abrir. Os links expiram ao fim de 15 minutos." />
      {recibos.length === 0 ? <p className="cartao vazio-pequeno">Ainda não há folhas de salário publicadas.</p> : (
        <ul className="recibos">
          {recibos.map((r) => (
            <li key={r.id} className="cartao recibo" data-recibo={r.periodo}>
              <div className="cartao__topo">
                <h2>{mesAno(r.periodo)}</h2>
                {r.ficheiro_id ? (
                  <a className="btn btn--primary btn--pequeno" href={linkTemporario(r.ficheiro_id, u.id)} target="_blank" rel="noopener noreferrer"><Icon name="download" /> Abrir PDF</a>
                ) : (
                  <span className="btn btn--pequeno" style={{ cursor: "not-allowed", opacity: "0.5" }}>PDF não disponível</span>
                )}
              </div>
              <p className="campo__ajuda">Disponibilizada em {dataHora(r.publicado_em)}.</p>
              <h3 className="subtitulo">Quadro de faltas do período</h3>
              {r.faltas.length === 0 ? <p>Sem faltas registadas neste período.</p> : (
                <table className="tabela">
                  <thead><tr><th scope="col">Data</th><th scope="col">Tipo</th><th scope="col">Dias</th></tr></thead>
                  <tbody>{r.faltas.map((f) => (<tr key={f.data}><td>{f.data.split("-").reverse().join("/")}</td><td>{f.tipo}</td><td>{f.dias}</td></tr>))}</tbody>
                  <tfoot><tr><th scope="row" colSpan={2}>Total</th><td>{r.faltas.reduce((s, f) => s + f.dias, 0)}</td></tr></tfoot>
                </table>
              )}
              {r.notas && <p><strong>Notas do RH:</strong> {r.notas}</p>}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
