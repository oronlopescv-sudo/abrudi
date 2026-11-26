import Link from "next/link";
import Cabecalho from "@/components/painel/Cabecalho";
import { Icon } from "@/components/Icons";
import { exigirCliente } from "@/lib/sessao";
import { encomendasDoCliente } from "@/lib/dados/encomendas";
import { documentosVisiveis } from "@/lib/dados/rh";
import { mensagensDoUtilizador } from "@/lib/dados/mensagens";
import { dataCurta, formatCve } from "@/lib/formatos";
import { ESTADOS_ENCOMENDA } from "@/lib/textos";
import { um, type SP } from "@/lib/params";

export const instant = false;

export default async function Conta({ searchParams }: { searchParams: SP }) {
  const u = await exigirCliente("/conta");
  const sp = await searchParams;
  const [encomendas, docs, msgs] = await Promise.all([encomendasDoCliente(u.id), documentosVisiveis(u.id, false), mensagensDoUtilizador(u.id)]);
  const abertas = encomendas.filter((e) => !["entregue", "cancelada"].includes(e.estado)).length;
  return (
    <>
      <Cabecalho titulo={`Bem-vindo, ${u.nome.split(" ")[0]}!`} sub="Aqui pode gerir as suas encomendas e documentos." />
      {um(sp.bemvindo) === "1" && <p className="aviso aviso--ok" role="status">Conta criada com sucesso.</p>}
      <ul className="indicadores">
        <li><Link href="/conta/encomendas" className="indicador"><span className="indicador__icone"><Icon name="cart" /></span><span><small>As minhas encomendas</small><strong>{encomendas.length}</strong></span></Link></li>
        <li><Link href="/conta/encomendas" className="indicador"><span className="indicador__icone"><Icon name="clock" /></span><span><small>Em curso</small><strong>{abertas}</strong></span></Link></li>
        <li><Link href="/conta/documentos" className="indicador"><span className="indicador__icone"><Icon name="file" /></span><span><small>Documentos</small><strong>{docs.length}</strong></span></Link></li>
        <li><Link href="/conta/suporte" className="indicador"><span className="indicador__icone"><Icon name="help" /></span><span><small>Pedidos de suporte</small><strong>{msgs.length}</strong></span></Link></li>
      </ul>
      <section className="cartao" aria-labelledby="t-ult-enc">
        <div className="cartao__topo"><h2 id="t-ult-enc">Últimas encomendas</h2><Link className="link-mais" href="/conta/encomendas">Ver todas →</Link></div>
        {encomendas.length === 0 ? (
          <div className="vazio-pequeno"><p>Ainda não fez encomendas com esta conta.</p><Link className="btn btn--primary" href="/produtos">Ver o catálogo</Link></div>
        ) : (
          <ul className="lista-simples">
            {encomendas.slice(0, 5).map((e) => (
              <li key={e.id}><Link href={`/conta/encomendas/${e.numero}`}>{e.numero}</Link><span>{dataCurta(e.criado)}</span><span>{formatCve(e.total_cve)}</span><span className={`estado estado--${e.estado}`}>{ESTADOS_ENCOMENDA[e.estado]}</span></li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
