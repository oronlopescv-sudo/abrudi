"use client";

import { useState, type ChangeEvent, type FormEvent, type MouseEvent } from "react";
import Image from "next/image";
import { Icon } from "./Icons";
import { useSite } from "./SiteProvider";

const DROPDOWNS = ["Empresa", "Produtos", "Serviços", "Encomendas", "Área do Cliente"];

export default function Header() {
  const { cartCount, setQuery } = useSite();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");

  function onSearch(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setQuery(draft);
    document.getElementById("produtos")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function onDraftChange(e: ChangeEvent<HTMLInputElement>) {
    setDraft(e.target.value);
    // Apagar o texto repõe a lista completa.
    if (e.target.value === "") setQuery("");
  }

  // Escolher uma ligação fecha o menu móvel.
  function closeOnLink(e: MouseEvent<HTMLElement>) {
    if ((e.target as HTMLElement).closest("a")) setOpen(false);
  }

  const cartLabel = `Carrinho, ${cartCount} ${cartCount === 1 ? "artigo" : "artigos"}`;

  return (
    <header className="site-header">
      <div className="container header__inner">
        <a className="brand" href="#inicio" aria-label="ABRUDI – Materiais de Construção, início">
          <Image
            src="/logo/logo-positiva.png"
            alt="ABRUDI – Materiais de Construção"
            width={441}
            height={263}
            preload
          />
        </a>

        <nav className={open ? "nav is-open" : "nav"} id="menu" aria-label="Principal" onClick={closeOnLink}>
          <ul className="nav__list">
            <li>
              <a className="nav__link is-active" href="#inicio" aria-current="page">Início</a>
            </li>
            {DROPDOWNS.map((label) => (
              <li key={label}>
                <button className="nav__link" type="button">
                  {label} <Icon name="chevron-down" />
                </button>
              </li>
            ))}
            <li>
              <a className="nav__link" href="#contactos">Contactos</a>
            </li>
          </ul>
        </nav>

        <div className="header__tools">
          <form className="search" role="search" action="#produtos" onSubmit={onSearch} data-search>
            <label className="sr-only" htmlFor="pesquisa">Pesquisar produtos</label>
            <input
              id="pesquisa"
              type="search"
              placeholder="Pesquisar produtos…"
              value={draft}
              onChange={onDraftChange}
            />
            <button type="submit" aria-label="Pesquisar">
              <Icon name="search" />
            </button>
          </form>

          <button className="cart" type="button" data-cart aria-label={cartLabel}>
            <Icon name="cart" />
            <span className="cart__count" data-cart-count hidden={cartCount === 0}>
              {cartCount}
            </span>
          </button>

          <button
            className="menu-toggle"
            type="button"
            aria-controls="menu"
            aria-expanded={open}
            aria-label={open ? "Fechar menu" : "Abrir menu"}
            onClick={() => setOpen((v) => !v)}
          >
            <Icon name="menu" />
          </button>
        </div>
      </div>
    </header>
  );
}
