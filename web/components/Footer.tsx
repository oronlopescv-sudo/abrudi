import Link from "next/link";
import Image from "next/image";
import { Icon } from "./Icons";
import BackToTop from "./BackToTop";
import { linkTelefone, linkWhatsapp, type Definicoes } from "@/lib/dados/definicoes";

export default function Footer({ defs }: { defs: Definicoes }) {
  const tel = linkTelefone(defs.telefone);
  const wa = linkWhatsapp(defs.whatsapp);
  const sociais = [
    { url: defs.facebook, icone: "facebook", nome: "Facebook" },
    { url: defs.instagram, icone: "instagram", nome: "Instagram" },
  ].filter((s) => s.url);
  const ano = new Date().getFullYear();

  return (
    <footer className="site-footer" id="contactos">
      <div className="container footer__topo">
        <Link href="/" className="footer__logo" aria-label="ABRUDI, página inicial">
          <Image src="/logo/logo-negativa.png" alt="ABRUDI – Materiais de Construção" width={441} height={263} />
        </Link>
        <ul className="footer__contactos">
          {defs.telefone && (
            <li>
              <Icon name="phone" />
              {tel ? <a href={tel}>{defs.telefone}</a> : defs.telefone}
            </li>
          )}
          {wa && (
            <li>
              <Icon name="whatsapp" />
              <a href={wa} target="_blank" rel="noopener noreferrer">WhatsApp</a>
            </li>
          )}
          {defs.email && (
            <li>
              <Icon name="mail" />
              <a href={`mailto:${defs.email}`}>{defs.email}</a>
            </li>
          )}
          {defs.morada && (
            <li>
              <Icon name="pin" />
              {defs.morada}
            </li>
          )}
          {defs.horario && (
            <li>
              <Icon name="clock" />
              {defs.horario}
            </li>
          )}
        </ul>
      </div>
      <div className="container footer__inner">
        <nav className="footer__nav" aria-label="Rodapé">
          <Link href="/">Início</Link>
          <Link href="/empresa">Empresa</Link>
          <Link href="/produtos">Produtos</Link>
          <Link href="/servicos">Serviços</Link>
          <Link href="/encomendas">Encomendas</Link>
          <Link href="/conta">Área do Cliente</Link>
          <Link href="/contactos">Contactos</Link>
          <Link href="/privacidade">Privacidade</Link>
        </nav>

        {sociais.length > 0 && (
          <div className="footer__social">
            {sociais.map((s) => (
              <a key={s.icone} href={s.url} target="_blank" rel="noopener noreferrer" aria-label={`${s.nome} da ABRUDI (abre noutra janela)`}>
                <Icon name={s.icone} />
              </a>
            ))}
          </div>
        )}

        <p className="footer__copy">© {ano} {defs.empresa_nome}. Todos os direitos reservados.</p>
        <BackToTop />
      </div>
    </footer>
  );
}
