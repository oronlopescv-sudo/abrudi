import { Icon } from "./Icons";
import BackToTop from "./BackToTop";

const SOCIAL = [
  { icon: "facebook", label: "Facebook" },
  { icon: "instagram", label: "Instagram" },
  { icon: "youtube", label: "YouTube" },
  { icon: "linkedin", label: "LinkedIn" },
];

export default function Footer() {
  return (
    <footer className="site-footer" id="contactos">
      <div className="container footer__inner">
        <nav className="footer__nav" aria-label="Rodapé">
          <a href="#inicio">Início</a>
          <a href="#empresa">Empresa</a>
          <a href="#produtos">Produtos</a>
          <a href="#empresa">Serviços</a>
          <a href="#produtos">Encomendas</a>
          <a href="#">Área do Cliente</a>
          <a href="#contactos">Contactos</a>
        </nav>

        <div className="footer__social">
          {SOCIAL.map((s) => (
            <a key={s.icon} href="#" aria-label={`${s.label} (ligação a confirmar)`}>
              <Icon name={s.icon} />
            </a>
          ))}
        </div>

        <p className="footer__copy">© 2026 ABRUDI. Todos os direitos reservados.</p>
        <BackToTop />
      </div>
    </footer>
  );
}
