import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/Icons";
import FormContacto from "@/components/FormContacto";
import { lerDefinicoes } from "@/lib/dados/definicoes";
import { utilizadorAtual } from "@/lib/sessao";

export const instant = false;
export const metadata: Metadata = { title: "Serviços – ABRUDI" };

export default async function Servicos() {
  const [d, u] = await Promise.all([lerDefinicoes(), utilizadorAtual()]);
  return (
    <div className="container pagina">
      <nav className="migalhas" aria-label="Localização">
        <Link href="/">Início</Link> / <span aria-current="page">Serviços</span>
      </nav>
      <h1 className="pagina__titulo">Serviços</h1>
      {d.servicos.length > 0 ? (
        <ul className="grelha-servicos">
          {d.servicos.map((s) => (
            <li key={s.titulo} className="cartao">
              <Icon name="check-circle" />
              <h2>{s.titulo}</h2>
              {s.texto && <p>{s.texto}</p>}
            </li>
          ))}
        </ul>
      ) : (
        <p className="texto-corrido">Peça informações ou um orçamento: a ABRUDI responde para o email indicado.</p>
      )}
      <section className="cartao seccao" aria-labelledby="t-pedido">
        <h2 id="t-pedido">Pedido de informação</h2>
        <FormContacto tipo="servico" servicos={d.servicos.map((s) => s.titulo)} utilizador={u} />
      </section>
    </div>
  );
}
