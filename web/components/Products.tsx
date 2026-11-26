import Link from "next/link";
import { Icon } from "./Icons";
import ProdutoCartao from "./ProdutoCartao";
import type { Produto } from "@/lib/dados/catalogo";

export function paraCartao(p: Produto) {
  return {
    id: p.id,
    nome: p.nome,
    meta: p.meta,
    preco: p.preco,
    unidade: p.unidade,
    imagem: p.imagem,
    imagemAlt: p.imagemAlt,
    demo: p.demo,
    esgotado: p.stock !== null && p.stock <= 0,
  };
}

/* Produtos em destaque: só os marcados no painel (PROMPT §3). */
export default function Products({ produtos }: { produtos: Produto[] | null }) {
  if (!produtos || produtos.length === 0) return null;
  return (
    <section className="destaques" id="produtos">
      <div className="container">
        <div className="section-head">
          <h2 className="section-title">Produtos em destaque</h2>
          <Link className="link-btn" href="/produtos">
            Ver todos os produtos <Icon name="arrow" />
          </Link>
        </div>
        <ul className="prod-grid" data-produtos>
          {produtos.map((p) => (
            <ProdutoCartao key={p.id} p={paraCartao(p)} />
          ))}
        </ul>
      </div>
    </section>
  );
}
