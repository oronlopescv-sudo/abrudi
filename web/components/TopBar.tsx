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
          <a className="topbar__link" href="#">Entrar</a>
          <span className="topbar__sep" aria-hidden="true">|</span>
          <a className="topbar__link" href="#">Registar</a>
        </div>
      </div>
    </div>
  );
}
