"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Icon } from "./Icons";
import { useCarrinho } from "./SiteProvider";
import CartDrawer from "./CartDrawer";

type Props = {
  categorias: { slug: string; nome: string }[];
  utilizador: { nome: string; area: string } | null;
};

const LIGACOES = [
  { href: "/", texto: "Início" },
  { href: "/empresa", texto: "Empresa" },
  { href: "/produtos", texto: "Produtos", menu: true },
  { href: "/servicos", texto: "Serviços" },
  { href: "/encomendas", texto: "Encomendas" },
  { href: "/contactos", texto: "Contactos" },
];

export default function Header({ categorias, utilizador }: Props) {
  const { quantidade, abrir } = useCarrinho();
  const caminho = usePathname();
  const router = useRouter();
  const [menuAberto, setMenuAberto] = useState(false);
  const [produtosAberto, setProdutosAberto] = useState(false);
  const [pesquisa, setPesquisa] = useState("");
  const produtosRef = useRef<HTMLLIElement>(null);

  // Fecha menus ao mudar de página (ajuste de estado durante a renderização).
  const [caminhoVisto, setCaminhoVisto] = useState(caminho);
  if (caminhoVisto !== caminho) {
    setCaminhoVisto(caminho);
    setMenuAberto(false);
    setProdutosAberto(false);
  }

  // Fecha o submenu com Escape ou clique fora.
  useEffect(() => {
    if (!produtosAberto) return;
    function fora(e: MouseEvent) {
      if (!produtosRef.current?.contains(e.target as Node)) setProdutosAberto(false);
    }
    function tecla(e: KeyboardEvent) {
      if (e.key === "Escape") setProdutosAberto(false);
    }
    document.addEventListener("mousedown", fora);
    document.addEventListener("keydown", tecla);
    return () => {
      document.removeEventListener("mousedown", fora);
      document.removeEventListener("keydown", tecla);
    };
  }, [produtosAberto]);

  function pesquisar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const termo = pesquisa.trim();
    router.push(termo ? `/produtos?q=${encodeURIComponent(termo)}` : "/produtos");
  }

  const ativo = (href: string) => (href === "/" ? caminho === "/" : caminho.startsWith(href));
  const rotuloCarrinho = `Carrinho, ${quantidade} ${quantidade === 1 ? "artigo" : "artigos"}`;

  return (
    <header className="site-header">
      <div className="container header__inner">
        <Link className="brand" href="/" aria-label="ABRUDI – Materiais de Construção, página inicial">
          <Image src="/logo/logo-positiva.png" alt="ABRUDI – Materiais de Construção" width={441} height={263} preload />
        </Link>

        <nav className={menuAberto ? "nav is-open" : "nav"} id="menu" aria-label="Principal">
          <ul className="nav__list">
            {LIGACOES.map((l) =>
              l.menu ? (
                <li key={l.href} className="nav__item nav__item--menu" ref={produtosRef}>
                  <div className="nav__duplo">
                    <Link className={ativo(l.href) ? "nav__link is-active" : "nav__link"} href={l.href} aria-current={ativo(l.href) ? "page" : undefined}>
                      {l.texto}
                    </Link>
                    <button
                      type="button"
                      className="nav__abrir"
                      aria-expanded={produtosAberto}
                      aria-controls="submenu-produtos"
                      aria-label="Mostrar categorias de produtos"
                      onClick={() => setProdutosAberto((v) => !v)}
                    >
                      <Icon name="chevron-down" />
                    </button>
                  </div>
                  <ul className="submenu" id="submenu-produtos" hidden={!produtosAberto}>
                    <li>
                      <Link href="/produtos">Todos os produtos</Link>
                    </li>
                    {categorias.map((c) => (
                      <li key={c.slug}>
                        <Link href={`/produtos?categoria=${encodeURIComponent(c.slug)}`}>{c.nome}</Link>
                      </li>
                    ))}
                  </ul>
                </li>
              ) : (
                <li key={l.href} className="nav__item">
                  <Link className={ativo(l.href) ? "nav__link is-active" : "nav__link"} href={l.href} aria-current={ativo(l.href) ? "page" : undefined}>
                    {l.texto}
                  </Link>
                </li>
              )
            )}
            <li className="nav__item nav__item--conta">
              <Link className="nav__link" href={utilizador ? utilizador.area : "/entrar"}>
                {utilizador ? "A minha área" : "Entrar / Registar"}
              </Link>
            </li>
          </ul>
        </nav>

        <div className="header__tools">
          <form className="search" role="search" onSubmit={pesquisar}>
            <label className="sr-only" htmlFor="pesquisa">Pesquisar produtos</label>
            <input id="pesquisa" type="search" placeholder="Pesquisar produtos…" value={pesquisa} onChange={(e) => setPesquisa(e.target.value)} />
            <button type="submit" aria-label="Pesquisar">
              <Icon name="search" />
            </button>
          </form>

          <button className="cart" type="button" data-cart aria-label={rotuloCarrinho} aria-haspopup="dialog" onClick={abrir}>
            <Icon name="cart" />
            <span className="cart__count" data-cart-count hidden={quantidade === 0}>
              {quantidade}
            </span>
          </button>

          <Link className="btn btn--primary btn--entrar" href={utilizador ? utilizador.area : "/entrar"}>
            <Icon name="user" />
            <span>{utilizador ? "A minha área" : "Entrar"}</span>
          </Link>

          <button
            className="menu-toggle"
            type="button"
            aria-controls="menu"
            aria-expanded={menuAberto}
            aria-label={menuAberto ? "Fechar menu" : "Abrir menu"}
            onClick={() => setMenuAberto((v) => !v)}
          >
            <Icon name={menuAberto ? "close" : "menu"} />
          </button>
        </div>
      </div>
      <CartDrawer />
    </header>
  );
}
