import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/Icons";
import { lerDefinicoes, linkTelefone } from "@/lib/dados/definicoes";

export const instant = false;
export const metadata: Metadata = { title: "Empresa – ABRUDI" };

export default async function Empresa() {
  const d = await lerDefinicoes();
  const paragrafos = (d.empresa_texto || d.sobre_texto).split("\n").map((p) => p.trim()).filter(Boolean);
  const tel = linkTelefone(d.telefone);
  return (
    <div className="container pagina">
      <nav className="migalhas" aria-label="Localização">
        <Link href="/">Início</Link> / <span aria-current="page">Empresa</span>
      </nav>
      <h1 className="pagina__titulo">Sobre a ABRUDI</h1>
      <div className="empresa">
        <div className="texto-corrido">
          {paragrafos.length > 0 ? paragrafos.map((p, i) => <p key={i}>{p}</p>) : <p>A ABRUDI comercializa materiais de construção em Mindelo, São Vicente.</p>}
          {d.sobre_destaques.length > 0 && (
            <ul className="lista-check">
              {d.sobre_destaques.map((l) => (
                <li key={l.titulo}>
                  <Icon name="check" />
                  <span><strong>{l.titulo}</strong>{l.texto && ` — ${l.texto}`}</span>
                </li>
              ))}
            </ul>
          )}
          <div className="form__acoes">
            <Link className="btn btn--primary" href="/produtos">Ver produtos</Link>
            <Link className="btn btn--contorno" href="/contactos">Contactar</Link>
          </div>
        </div>
        <aside className="cartao">
          <Image src="/img/sobre-obra.jpg" alt="Trabalhador de colete refletor numa obra" width={390} height={218} />
          <h2 className="subtitulo">{d.empresa_nome}</h2>
          <ul className="lista-icones">
            {d.morada && <li><Icon name="pin" />{d.morada}</li>}
            {d.telefone && <li><Icon name="phone" />{tel ? <a href={tel}>{d.telefone}</a> : d.telefone}</li>}
            {d.email && <li><Icon name="mail" /><a href={`mailto:${d.email}`}>{d.email}</a></li>}
            {d.horario && <li><Icon name="clock" />{d.horario}</li>}
            {d.facebook && <li><Icon name="facebook" /><a href={d.facebook} target="_blank" rel="noopener noreferrer">Página de Facebook</a></li>}
          </ul>
        </aside>
      </div>
    </div>
  );
}
