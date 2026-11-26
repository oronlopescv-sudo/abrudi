"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "../Icons";

export type ItemMenu = { href: string; texto: string; icone: string; badge?: number };

export default function MenuLateral({ itens, raiz }: { itens: ItemMenu[]; raiz: string }) {
  const caminho = usePathname();
  const [aberto, setAberto] = useState(false);
  const [caminhoVisto, setCaminhoVisto] = useState(caminho);
  if (caminhoVisto !== caminho) {
    setCaminhoVisto(caminho);
    setAberto(false);
  }
  const ativo = (href: string) => (href === raiz ? caminho === raiz : caminho.startsWith(href));
  return (
    <>
      <button type="button" className="painel__toggle" aria-controls="painel-menu" aria-expanded={aberto} onClick={() => setAberto((v) => !v)} aria-label={aberto ? "Fechar menu" : "Abrir menu"}>
        <Icon name={aberto ? "close" : "menu"} />
      </button>
      <nav id="painel-menu" className={aberto ? "painel__nav is-open" : "painel__nav"} aria-label="Menu da área">
        <ul>
          {itens.map((i) => (
            <li key={i.href}>
              <Link href={i.href} className={ativo(i.href) ? "is-active" : undefined} aria-current={ativo(i.href) ? "page" : undefined}>
                <Icon name={i.icone} />
                <span>{i.texto}</span>
                {i.badge ? <span className="painel__badge" aria-label={`${i.badge} por tratar`}>{i.badge}</span> : null}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}
