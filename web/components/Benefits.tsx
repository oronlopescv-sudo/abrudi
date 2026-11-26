import { Icon } from "./Icons";

const BENEFITS = [
  { icon: "truck", title: "Entrega em Todo o País", text: "Com total confiança" },
  { icon: "shield", title: "Pagamento Seguro", text: "Compras protegidas" },
  { icon: "headset", title: "Suporte 24/7", text: "Estamos sempre consigo" },
  { icon: "check-circle", title: "Qualidade Garantida", text: "Produtos certificados" },
];

export default function Benefits() {
  return (
    <section className="beneficios" aria-label="Vantagens">
      <div className="container">
        <ul className="beneficios__list">
          {BENEFITS.map((b) => (
            <li key={b.title}>
              <Icon name={b.icon} />
              <div>
                <strong>{b.title}</strong>
                <span>{b.text}</span>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
