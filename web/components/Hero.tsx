import Image from "next/image";
import Link from "next/link";
import { Icon } from "./Icons";

/* As vantagens só aparecem depois de confirmadas pela empresa no painel (PROMPT §3). */
export default function Hero({ vantagens }: { vantagens: string[] }) {
  return (
    <section className="hero" id="inicio">
      <Image className="hero__photo" src="/img/hero-casa.jpg" alt="Casa moderna com trabalhador de colete refletor a consultar plantas" width={745} height={244} preload />
      <div className="container hero__inner">
        <div className="hero__content">
          <p className="hero__eyebrow">Construir um futuro melhor</p>
          <h1 className="hero__title">
            <span>ABRUDI</span>
            <small>Materiais de Construção</small>
          </h1>
          <p className="hero__lead">Qualidade, variedade e o melhor preço em materiais de construção.</p>
          <div className="hero__actions">
            <Link className="btn btn--primary" href="/produtos">
              Ver catálogo <Icon name="arrow" />
            </Link>
            <Link className="btn btn--ghost" href="/contactos">
              <Icon name="headset" />
              Fale connosco
            </Link>
          </div>
        </div>
      </div>
      {vantagens.length > 0 && (
        <ul className="hero__checks">
          {vantagens.map((t) => (
            <li key={t}>
              <Icon name="check-circle" />
              {t}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
