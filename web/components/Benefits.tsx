import { Icon } from "./Icons";
import type { Linha } from "@/lib/dados/definicoes";

const ICONES = ["truck", "shield", "headset", "check-circle"];

/* Vantagens confirmadas pela empresa (painel → Configurações → Conteúdos). */
export default function Benefits({ vantagens }: { vantagens: Linha[] }) {
  if (vantagens.length === 0) return null;
  return (
    <section className="beneficios" aria-label="Vantagens">
      <div className="container">
        <ul className="beneficios__list">
          {vantagens.slice(0, 4).map((b, i) => (
            <li key={b.titulo}>
              <Icon name={ICONES[i % ICONES.length]} />
              <div>
                <strong>{b.titulo}</strong>
                {b.texto && <span>{b.texto}</span>}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
