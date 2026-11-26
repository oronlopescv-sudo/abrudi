import Image from "next/image";
import Link from "next/link";
import MenuLateral, { type ItemMenu } from "./MenuLateral";
import { Icon } from "../Icons";
import { sair } from "@/app/acoes/sessao";
import { PAPEIS } from "@/lib/textos";
import type { Papel } from "@/lib/permissoes";

type Props = { area: string; raiz: string; itens: ItemMenu[]; utilizador: { nome: string; papel: Papel }; children: React.ReactNode; outras?: { href: string; texto: string }[] };

export default function Painel({ area, raiz, itens, utilizador, children, outras }: Props) {
  return (
    <div className="painel">
      <aside className="painel__lado">
        <Link href={raiz} className="painel__logo" aria-label={`${area} – início`}>
          <Image src="/logo/logo-negativa.png" alt="ABRUDI – Materiais de Construção" width={441} height={263} />
        </Link>
        <p className="painel__area">{area}</p>
        <MenuLateral itens={itens} raiz={raiz} />
        <div className="painel__eu">
          <span className="painel__avatar" aria-hidden="true">{utilizador.nome.slice(0, 1).toUpperCase()}</span>
          <span>
            <strong>{utilizador.nome}</strong>
            <small>{PAPEIS[utilizador.papel]}</small>
          </span>
        </div>
      </aside>
      <div className="painel__principal">
        <header className="painel__topo">
          <p className="painel__ola">Olá, {utilizador.nome.split(" ")[0]}</p>
          <div className="painel__acoes">
            {outras?.map((o) => (
              <Link key={o.href} className="btn btn--pequeno btn--neutro" href={o.href}>{o.texto}</Link>
            ))}
            <Link className="btn btn--pequeno btn--neutro" href="/"><Icon name="house" /> Ver site</Link>
            <form action={sair}>
              <button className="btn btn--pequeno btn--neutro" type="submit"><Icon name="logout" /> Sair</button>
            </form>
          </div>
        </header>
        <main id="conteudo" className="painel__conteudo">{children}</main>
      </div>
    </div>
  );
}
