"use client";

import { useState } from "react";
import Link from "next/link";
import { Icon } from "./Icons";
import { useCarrinho, type ItemCarrinho } from "./SiteProvider";

export default function AdicionarProduto({ produto, maximo }: { produto: Omit<ItemCarrinho, "qtd">; maximo: number }) {
  const { adicionar, abrir } = useCarrinho();
  const [qtd, setQtd] = useState(1);
  const [feito, setFeito] = useState(false);
  const limite = Math.max(0, Math.min(maximo, 999));
  if (limite === 0) return <p className="aviso aviso--erro">Produto esgotado neste momento.</p>;
  return (
    <div className="adicionar">
      <label htmlFor="qtd">Quantidade</label>
      <div className="adicionar__linha">
        <input id="qtd" type="number" inputMode="numeric" min={1} max={limite} value={qtd} onChange={(e) => setQtd(Math.max(1, Math.min(limite, Number(e.target.value) || 1)))} />
        <button
          type="button"
          className="btn btn--primary"
          data-add
          onClick={() => {
            adicionar(produto, qtd);
            setFeito(true);
          }}
        >
          <Icon name="cart" /> Adicionar ao carrinho
        </button>
      </div>
      {feito && (
        <p className="aviso aviso--ok" role="status">
          Adicionado ao carrinho.{" "}
          <button type="button" className="link-simples" onClick={abrir}>Ver carrinho</button> ou <Link href="/finalizar">finalizar encomenda</Link>.
        </p>
      )}
    </div>
  );
}
