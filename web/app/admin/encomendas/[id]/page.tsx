import Link from "next/link";
import { notFound } from "next/navigation";
import Cabecalho from "@/components/painel/Cabecalho";
import EncomendaDetalhe from "@/components/EncomendaDetalhe";
import Formulario from "@/components/ui/Formulario";
import BotaoImprimir from "@/components/ui/BotaoImprimir";
import { alterarEstadoEncomenda } from "@/app/acoes/admin-gestao";
import { exigirModulo } from "@/lib/sessao";
import { encomendaCompleta } from "@/lib/dados/encomendas";
import { ESTADOS_ENCOMENDA, LISTA_ESTADOS } from "@/lib/textos";

export const instant = false;

export default async function Encomenda({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  await exigirModulo("encomendas", `/admin/encomendas/${id}`);
  const e = Number.isInteger(id) ? await encomendaCompleta({ id }) : null;
  if (!e) notFound();
  return (
    <>
      <Cabecalho titulo={`Encomenda ${e.numero}`} acoes={<><BotaoImprimir /><Link className="btn btn--contorno" href="/admin/encomendas">← Voltar</Link></>} />
      <div className="grelha-painel grelha-painel--detalhe">
        <section className="cartao">
          <EncomendaDetalhe e={e} />
        </section>
        <section className="cartao nao-imprimir" aria-labelledby="t-estado">
          <h2 id="t-estado">Atualizar estado</h2>
          <Formulario key={e.estado} acao={alterarEstadoEncomenda} botao="Guardar estado">
            <input type="hidden" name="id" value={e.id} />
            <div className="campo">
              <label htmlFor="ee-estado">Novo estado</label>
              <select id="ee-estado" name="estado" defaultValue={e.estado}>
                {LISTA_ESTADOS.map((s) => (<option key={s} value={s}>{ESTADOS_ENCOMENDA[s]}</option>))}
              </select>
            </div>
            <div className="campo">
              <label htmlFor="ee-nota">Nota (opcional, visível ao cliente)</label>
              <textarea id="ee-nota" name="nota" rows={3} />
            </div>
            {e.email ? (
              <label className="caixa"><input type="checkbox" name="notificar" defaultChecked /> Avisar o cliente por email ({e.email})</label>
            ) : (
              <p className="campo__ajuda">Sem email: contacte o cliente pelo telefone {e.telefone}.</p>
            )}
          </Formulario>
        </section>
      </div>
    </>
  );
}
