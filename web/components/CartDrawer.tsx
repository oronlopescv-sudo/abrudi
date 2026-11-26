"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "./Icons";
import { useCarrinho } from "./SiteProvider";
import { formatCve } from "@/lib/formatos";

/* Painel lateral do carrinho (diálogo nativo: foco preso, Escape fecha). */
export default function CartDrawer() {
  const { itens, total, quantidade, aberto, fechar, definirQtd, remover } = useCarrinho();
  const ref = useRef<HTMLDialogElement>(null);
  const caminho = usePathname();

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (aberto && !d.open) d.showModal();
    if (!aberto && d.open) d.close();
  }, [aberto]);

  useEffect(() => {
    fechar();
    // fechar é estável; só reage à mudança de página
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [caminho]);

  return (
    <dialog
      ref={ref}
      className="gaveta"
      aria-labelledby="gaveta-titulo"
      onClose={fechar}
      onClick={(e) => {
        if (e.target === ref.current) fechar();
      }}
    >
      <div className="gaveta__caixa">
        <div className="gaveta__topo">
          <h2 id="gaveta-titulo">O seu carrinho ({quantidade})</h2>
          <button type="button" className="icone-botao" onClick={fechar} aria-label="Fechar carrinho">
            <Icon name="close" />
          </button>
        </div>

        {itens.length === 0 ? (
          <div className="gaveta__vazio">
            <p>O carrinho está vazio.</p>
            <Link className="btn btn--primary" href="/produtos">Ver o catálogo</Link>
          </div>
        ) : (
          <>
            <ul className="gaveta__lista">
              {itens.map((i) => (
                <li key={i.id} className="linha-carrinho">
                  <div className="linha-carrinho__img">
                    {i.imagem ? <Image src={i.imagem} alt="" width={64} height={64} /> : <Icon name="box" />}
                  </div>
                  <div className="linha-carrinho__info">
                    <strong>{i.nome}</strong>
                    <span>
                      {formatCve(i.preco)}
                      {i.unidade ? ` / ${i.unidade}` : ""}
                    </span>
                    <div className="qtd" role="group" aria-label={`Quantidade de ${i.nome}`}>
                      <button type="button" onClick={() => definirQtd(i.id, i.qtd - 1)} aria-label="Diminuir quantidade">
                        <Icon name="minus" />
                      </button>
                      <span aria-live="polite">{i.qtd}</span>
                      <button type="button" onClick={() => definirQtd(i.id, i.qtd + 1)} aria-label="Aumentar quantidade">
                        <Icon name="plus" />
                      </button>
                    </div>
                  </div>
                  <div className="linha-carrinho__fim">
                    <strong>{formatCve(i.preco * i.qtd)}</strong>
                    <button type="button" className="link-risco" onClick={() => remover(i.id)}>
                      Remover
                    </button>
                  </div>
                </li>
              ))}
            </ul>
            <div className="gaveta__fim">
              <p className="gaveta__total">
                <span>Subtotal</span>
                <strong>{formatCve(total)}</strong>
              </p>
              <p className="gaveta__nota">Os preços são confirmados no momento da encomenda.</p>
              <Link className="btn btn--primary btn--block" href="/finalizar">Finalizar encomenda</Link>
              <Link className="btn btn--contorno btn--block" href="/carrinho">Ver carrinho</Link>
            </div>
          </>
        )}
      </div>
    </dialog>
  );
}
