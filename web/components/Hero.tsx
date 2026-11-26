import Image from "next/image";
import { Icon } from "./Icons";

const CHECKS = ["Entrega Rápida", "Suporte Dedicado", "Melhor Preço"];

export default function Hero() {
  return (
    <section className="hero" id="inicio">
      <Image
        className="hero__photo"
        src="/img/hero-casa.jpg"
        alt="Casa moderna com trabalhador de colete refletor a consultar plantas"
        width={745}
        height={244}
      />
      <div className="container hero__inner">
        <div className="hero__content">
          <p className="hero__eyebrow">Construir um futuro melhor</p>
          <h1 className="hero__title">
            <span>ABRUDI</span>
            <small>Materiais de Construção</small>
          </h1>
          <p className="hero__lead">Qualidade, variedade e o melhor preço em materiais de construção.</p>
          <div className="hero__actions">
            <a className="btn btn--primary" href="#produtos">
              Ver catálogo <Icon name="arrow" />
            </a>
            <a className="btn btn--ghost" href="#contactos">
              <Icon name="headset" />
              Fale connosco
            </a>
          </div>
        </div>
      </div>
      <ul className="hero__checks">
        {CHECKS.map((text) => (
          <li key={text}>
            <Icon name="check-circle" />
            {text}
          </li>
        ))}
      </ul>
    </section>
  );
}
