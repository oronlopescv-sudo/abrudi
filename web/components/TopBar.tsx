import { Icon } from "./Icons";

export default function TopBar() {
  return (
    <div className="topbar">
      <div className="container topbar__inner">
        <ul className="topbar__contacts">
          <li><Icon name="phone" /><span>Telefone a confirmar</span></li>
          <li><Icon name="mail" /><span>Email a confirmar</span></li>
          <li><Icon name="pin" /><span>Vila Nova, Mindelo, São Vicente – Cabo Verde</span></li>
        </ul>
        <div className="topbar__right">
          <div className="langs" role="group" aria-label="Idioma">
            <button type="button" className="lang" aria-label="Francês" data-lang="fr">
              <svg viewBox="0 0 22 16" aria-hidden="true">
                <rect width="7.33" height="16" fill="#0055A4" />
                <rect x="7.33" width="7.34" height="16" fill="#FFFFFF" />
                <rect x="14.67" width="7.33" height="16" fill="#EF4135" />
              </svg>
            </button>
            <button type="button" className="lang is-active" aria-label="Português" aria-pressed="true" data-lang="pt">
              <svg viewBox="0 0 22 16" aria-hidden="true">
                <rect width="8.8" height="16" fill="#046A38" />
                <rect x="8.8" width="13.2" height="16" fill="#DA291C" />
                <circle cx="8.8" cy="8" r="3" fill="#FFCC00" stroke="#FFFFFF" strokeWidth="0.8" />
              </svg>
            </button>
          </div>
          <a className="topbar__link" href="#">Entrar</a>
          <span className="topbar__sep" aria-hidden="true">|</span>
          <a className="topbar__link" href="#">Registar</a>
        </div>
      </div>
    </div>
  );
}
