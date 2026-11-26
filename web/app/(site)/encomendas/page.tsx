import type { Metadata } from "next";
import Link from "next/link";
import Formulario from "@/components/ui/Formulario";
import { acompanharEncomenda } from "@/app/acoes/loja";
import { utilizadorAtual } from "@/lib/sessao";

export const instant = false;
export const metadata: Metadata = { title: "Encomendas – ABRUDI" };

export default async function Encomendas() {
  const u = await utilizadorAtual();
  return (
    <div className="container pagina pagina--estreita">
      <nav className="migalhas" aria-label="Localização">
        <Link href="/">Início</Link> / <span aria-current="page">Encomendas</span>
      </nav>
      <h1 className="pagina__titulo">Encomendas</h1>
      <div className="cartoes-2">
        <section className="cartao" aria-labelledby="t-como">
          <h2 id="t-como">Como encomendar</h2>
          <ol className="passos">
            <li>Escolha os produtos no <Link href="/produtos">catálogo</Link> e adicione-os ao carrinho.</li>
            <li>Indique os seus dados e escolha entrega ou recolha.</li>
            <li>Reveja e confirme. Recebe o número da encomenda (ENQ-…).</li>
            <li>A ABRUDI confirma por telefone e acompanha aqui o estado.</li>
          </ol>
          <Link className="btn btn--primary" href="/produtos">Começar a encomendar</Link>
        </section>
        <section className="cartao" aria-labelledby="t-acomp">
          <h2 id="t-acomp">Acompanhar uma encomenda</h2>
          {u?.papel === "cliente" && (
            <p>
              Tem sessão iniciada: veja todas em <Link href="/conta/encomendas">As minhas encomendas</Link>.
            </p>
          )}
          <Formulario acao={acompanharEncomenda} botao="Acompanhar" botaoPendente="A procurar…">
            <div className="campo">
              <label htmlFor="ac-numero">Número da encomenda</label>
              <input id="ac-numero" name="numero" placeholder="ENQ-2026-0001" autoCapitalize="characters" required />
            </div>
            <div className="campo">
              <label htmlFor="ac-contacto">Email ou telefone usados na encomenda</label>
              <input id="ac-contacto" name="contacto" autoComplete="email" required />
            </div>
          </Formulario>
        </section>
      </div>
    </div>
  );
}
