import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/Icons";
import FormContacto from "@/components/FormContacto";
import { lerDefinicoes, linkTelefone, linkWhatsapp } from "@/lib/dados/definicoes";
import { utilizadorAtual } from "@/lib/sessao";

export const instant = false;
export const metadata: Metadata = { title: "Contactos – ABRUDI" };

export default async function Contactos() {
  const [d, u] = await Promise.all([lerDefinicoes(), utilizadorAtual()]);
  const tel = linkTelefone(d.telefone);
  const wa = linkWhatsapp(d.whatsapp);
  return (
    <div className="container pagina">
      <nav className="migalhas" aria-label="Localização">
        <Link href="/">Início</Link> / <span aria-current="page">Contactos</span>
      </nav>
      <h1 className="pagina__titulo">Contactos</h1>
      <div className="contactos">
        <aside className="cartao" aria-label="Dados de contacto">
          <h2 className="subtitulo">{d.empresa_nome}</h2>
          <ul className="lista-icones">
            {d.morada && <li><Icon name="pin" />{d.morada}</li>}
            {d.telefone && <li><Icon name="phone" />{tel ? <a href={tel}>{d.telefone}</a> : d.telefone}</li>}
            {wa && <li><Icon name="whatsapp" /><a href={wa} target="_blank" rel="noopener noreferrer">Falar por WhatsApp</a></li>}
            {d.email && <li><Icon name="mail" /><a href={`mailto:${d.email}`}>{d.email}</a></li>}
            {d.horario && <li><Icon name="clock" />{d.horario}</li>}
            {d.facebook && <li><Icon name="facebook" /><a href={d.facebook} target="_blank" rel="noopener noreferrer">Facebook</a></li>}
          </ul>
        </aside>
        <section className="cartao" aria-labelledby="t-form">
          <h2 id="t-form">Envie-nos uma mensagem</h2>
          <FormContacto tipo="contacto" utilizador={u} />
        </section>
      </div>
    </div>
  );
}
