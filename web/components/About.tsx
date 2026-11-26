import Image from "next/image";
import { Icon } from "./Icons";

const HIGHLIGHTS = [
  { icon: "building", text: "+10 Anos de Experiência" },
  { icon: "people", text: "Clientes Satisfeitos" },
  { icon: "award", text: "Parceria de Confiança" },
];

export default function About() {
  return (
    <section className="sobre" id="empresa">
      <Image
        className="sobre__photo"
        src="/img/sobre-obra.jpg"
        alt="Trabalhador de colete refletor numa obra, com tablet na mão"
        width={390}
        height={218}
      />
      <div className="sobre__text">
        <p className="sobre__kicker">Sobre a ABRUDI</p>
        <h2>Construção com confiança</h2>
        <p>
          A ABRUDI é uma empresa especializada na comercialização de materiais de construção, oferecendo soluções
          completas para profissionais e particulares.
        </p>
        <ul className="sobre__list">
          <li><Icon name="check" />Produtos de alta qualidade</li>
          <li><Icon name="check" />Atendimento personalizado</li>
          <li><Icon name="check" />Compromisso com os nossos clientes</li>
        </ul>
        <a className="btn btn--primary" href="#empresa">
          Saber mais <Icon name="arrow" />
        </a>
      </div>
      <aside className="sobre__panel" aria-label="Pontos fortes">
        <ul>
          {HIGHLIGHTS.map((h) => (
            <li key={h.text}>
              <Icon name={h.icon} />
              {h.text}
            </li>
          ))}
        </ul>
      </aside>
    </section>
  );
}
