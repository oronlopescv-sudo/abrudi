"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Icon } from "./Icons";
import { useCarrinho } from "./SiteProvider";
import { formatCve } from "@/lib/formatos";

export type ProdutoCartaoDados = {
  id: number;
  nome: string;
  meta: string | null;
  preco: number;
  unidade: string | null;
  imagem: string | null;
  imagemAlt: string | null;
  demo: boolean;
  esgotado: boolean;
};

export default function ProdutoCartao({ p }: { p: ProdutoCartaoDados }) {
  const { adicionar } = useCarrinho();
  const [adicionado, setAdicionado] = useState(false);

  useEffect(() => {
    if (!adicionado) return;
    const t = window.setTimeout(() => setAdicionado(false), 1400);
    return () => window.clearTimeout(t);
  }, [adicionado]);

  return (
    <li className="prod">
      <Link className="prod__img" href={`/produtos/${p.id}`} aria-hidden="true" tabIndex={-1}>
        {p.imagem ? <Image src={p.imagem} alt={p.imagemAlt ?? p.nome} width={220} height={150} /> : <Icon name="box" />}
      </Link>
      <div className="prod__body">
        {p.demo && <span className="tag tag--demo">Demonstração</span>}
        <h3 className="prod__name">
          <Link href={`/produtos/${p.id}`}>{p.nome}</Link>
        </h3>
        {p.meta && <p className="prod__meta">{p.meta}</p>}
        <p className="prod__price">
          {formatCve(p.preco)}
          {p.unidade && <span className="prod__unidade"> / {p.unidade}</span>}
        </p>
        <button
          className="btn btn--primary btn--block"
          type="button"
          data-add
          disabled={p.esgotado}
          onClick={() => {
            adicionar({ id: p.id, nome: p.nome, preco: p.preco, imagem: p.imagem, unidade: p.unidade });
            setAdicionado(true);
          }}
        >
          <Icon name="cart" />
          <span aria-live="polite">{p.esgotado ? "Esgotado" : adicionado ? "Adicionado" : "Adicionar ao carrinho"}</span>
        </button>
      </div>
    </li>
  );
}
