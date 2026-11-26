"use client";

import Image from "next/image";
import Link from "next/link";
import { Icon } from "./Icons";
import { useCarrinhoValidado } from "./CarrinhoValidado";
import { formatCve } from "@/lib/formatos";

export default function CarrinhoPagina() {
  const { itens, total, definirQtd, remover, limpar, aviso } = useCarrinhoValidado();
  if (itens.length === 0) {
    return (
      <div className="vazio">
        <Icon name="cart" />
        <p>O carrinho está vazio.</p>
        <Link className="btn btn--primary" href="/produtos">Ver o catálogo</Link>
      </div>
    );
  }
  return (
    <div className="carrinho">
      {aviso && <p className="aviso aviso--info" role="status">{aviso}</p>}
      <table className="tabela tabela--carrinho">
        <caption className="sr-only">Produtos no carrinho</caption>
        <thead>
          <tr>
            <th scope="col">Produto</th>
            <th scope="col">Preço</th>
            <th scope="col">Quantidade</th>
            <th scope="col">Total</th>
            <th scope="col"><span className="sr-only">Ações</span></th>
          </tr>
        </thead>
        <tbody>
          {itens.map((i) => (
            <tr key={i.id}>
              <td data-rotulo="Produto">
                <div className="carrinho__produto">
                  {i.imagem ? <Image src={i.imagem} alt="" width={56} height={56} /> : <Icon name="box" />}
                  <Link href={`/produtos/${i.id}`}>{i.nome}</Link>
                </div>
              </td>
              <td data-rotulo="Preço">{formatCve(i.preco)}{i.unidade ? ` / ${i.unidade}` : ""}</td>
              <td data-rotulo="Quantidade">
                <div className="qtd" role="group" aria-label={`Quantidade de ${i.nome}`}>
                  <button type="button" onClick={() => definirQtd(i.id, i.qtd - 1)} aria-label="Diminuir quantidade"><Icon name="minus" /></button>
                  <span>{i.qtd}</span>
                  <button type="button" onClick={() => definirQtd(i.id, i.qtd + 1)} aria-label="Aumentar quantidade"><Icon name="plus" /></button>
                </div>
              </td>
              <td data-rotulo="Total"><strong>{formatCve(i.preco * i.qtd)}</strong></td>
              <td>
                <button type="button" className="link-risco" onClick={() => remover(i.id)}>Remover</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="carrinho__resumo">
        <p className="carrinho__total"><span>Subtotal</span><strong>{formatCve(total)}</strong></p>
        <p className="gaveta__nota">Custos de entrega, se existirem, aparecem no passo seguinte.</p>
        <div className="carrinho__botoes">
          <button type="button" className="btn btn--contorno" onClick={() => window.confirm("Esvaziar o carrinho?") && limpar()}>Esvaziar carrinho</button>
          <Link className="btn btn--contorno" href="/produtos">Continuar a comprar</Link>
          <Link className="btn btn--primary" href="/finalizar">Finalizar encomenda <Icon name="arrow" /></Link>
        </div>
      </div>
    </div>
  );
}
