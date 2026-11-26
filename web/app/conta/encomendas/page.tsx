import Link from "next/link";
import Cabecalho from "@/components/painel/Cabecalho";
import { exigirCliente } from "@/lib/sessao";
import { encomendasDoCliente } from "@/lib/dados/encomendas";
import { dataCurta, formatCve } from "@/lib/formatos";
import { ESTADOS_ENCOMENDA } from "@/lib/textos";

export const instant = false;

export default async function Encomendas() {
  const u = await exigirCliente("/conta/encomendas");
  const lista = await encomendasDoCliente(u.id);
  return (
    <>
      <Cabecalho titulo="As minhas encomendas" acoes={<Link className="btn btn--primary" href="/produtos">Nova encomenda</Link>} />
      {lista.length === 0 ? <p className="cartao vazio-pequeno">Ainda não há encomendas nesta conta.</p> : (
        <div className="tabela-rolar cartao">
          <table className="tabela tabela--cartoes">
            <thead><tr><th scope="col">Número</th><th scope="col">Data</th><th scope="col">Artigos</th><th scope="col">Total</th><th scope="col">Estado</th></tr></thead>
            <tbody>
              {lista.map((e) => (
                <tr key={e.id}>
                  <td data-rotulo="Número"><Link href={`/conta/encomendas/${e.numero}`}><strong>{e.numero}</strong></Link></td>
                  <td data-rotulo="Data">{dataCurta(e.criado)}</td>
                  <td data-rotulo="Artigos">{e.artigos}</td>
                  <td data-rotulo="Total">{formatCve(e.total_cve)}</td>
                  <td data-rotulo="Estado"><span className={`estado estado--${e.estado}`}>{ESTADOS_ENCOMENDA[e.estado]}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
