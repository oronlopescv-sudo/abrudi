import Image from "next/image";
import Link from "next/link";
import { Icon } from "./Icons";
import type { Linha } from "@/lib/dados/definicoes";

const ICONES = ["building", "people", "award"];

export default function About({ texto, destaques }: { texto: string; destaques: Linha[] }) {
  return (
    <section className="sobre" id="empresa">
      <Image className="sobre__photo" src="/img/sobre-obra.jpg" alt="Trabalhador de colete refletor numa obra, com tablet na mão" width={390} height={218} />
      <div className="sobre__text">
        <p className="sobre__kicker">Sobre a ABRUDI</p>
        <h2>Construção com confiança</h2>
        <p>{texto || "A ABRUDI comercializa materiais de construção para profissionais e particulares, em Mindelo, São Vicente."}</p>
        <ul className="sobre__list">
          <li><Icon name="check" />Materiais de construção e acabamentos</li>
          <li><Icon name="check" />Atendimento na loja e por telefone</li>
          <li><Icon name="check" />Encomendas pelo site, com acompanhamento</li>
        </ul>
        <Link className="btn btn--primary" href="/empresa">
          Saber mais <Icon name="arrow" />
        </Link>
      </div>
      {destaques.length > 0 && (
        <aside className="sobre__panel" aria-label="Pontos fortes">
          <ul>
            {destaques.slice(0, 3).map((d, i) => (
              <li key={d.titulo}>
                <Icon name={ICONES[i % ICONES.length]} />
                {d.titulo}
              </li>
            ))}
          </ul>
        </aside>
      )}
    </section>
  );
}
