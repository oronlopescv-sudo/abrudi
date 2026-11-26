import Link from "next/link";
import { Icon } from "./Icons";
import { sair } from "@/app/acoes/sessao";
import { linkTelefone, type Definicoes } from "@/lib/dados/definicoes";

type Props = { defs: Definicoes; utilizador: { nome: string; area: string } | null };

export default function TopBar({ defs, utilizador }: Props) {
  const tel = linkTelefone(defs.telefone);
  return (
    <div className="topbar">
      <div className="container topbar__inner">
        <ul className="topbar__contacts">
          {defs.telefone && (
            <li>
              <Icon name="phone" />
              {tel ? <a href={tel}>{defs.telefone}</a> : <span>{defs.telefone}</span>}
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
              <span>{defs.morada}</span>
            </li>
          )}
        </ul>
        <div className="topbar__right">
          {utilizador ? (
            <>
              <Link className="topbar__link" href={utilizador.area}>
                Olá, {utilizador.nome.split(" ")[0]}
              </Link>
              <span className="topbar__sep" aria-hidden="true">|</span>
              <form action={sair}>
                <button className="topbar__link topbar__botao" type="submit">Sair</button>
              </form>
            </>
          ) : (
            <>
              <Link className="topbar__link" href="/entrar">Entrar</Link>
              <span className="topbar__sep" aria-hidden="true">|</span>
              <Link className="topbar__link" href="/registar">Registar</Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
