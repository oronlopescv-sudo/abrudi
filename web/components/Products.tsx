"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Icon } from "./Icons";
import { useSite } from "./SiteProvider";
import { PRODUCTS, formatCve, type Product } from "@/lib/site-data";

const DEFAULT_LABEL = "Adicionar ao carrinho";

type DBProduct = {
  id: number;
  name: string;
  meta?: string;
  priceCve: number;
  imagePath?: string;
  image?: string;
  imageAlt?: string;
  width?: number;
  height?: number;
};

interface ProductDisplay extends Product {
  imagePath?: string;
  priceCve: number;
}

function ProductCard({ product, hidden, onAdd }: { product: Product | DBProduct; hidden: boolean; onAdd: () => void }) {
  const [label, setLabel] = useState(DEFAULT_LABEL);

  // Volta ao texto original 1,4 s depois de adicionar.
  useEffect(() => {
    if (label === DEFAULT_LABEL) return undefined;
    const timer = window.setTimeout(() => setLabel(DEFAULT_LABEL), 1400);
    return () => window.clearTimeout(timer);
  }, [label]);

  const p = product as ProductDisplay;
  const imagePath = p.imagePath || p.image || "/img/prod-placeholder.jpg";
  const imageAlt = p.imageAlt || p.name;
  const imageWidth = p.width || 300;
  const imageHeight = p.height || 240;

  return (
    <li className="prod" hidden={hidden}>
      <div className="prod__img">
        <Image src={imagePath} alt={imageAlt} width={imageWidth} height={imageHeight} />
      </div>
      <div className="prod__body">
        <h3 className="prod__name">{product.name}</h3>
        <p className="prod__meta">{product.meta || ""}</p>
        <p className="prod__price">{formatCve(product.priceCve)}</p>
        <button
          className="btn btn--primary btn--block"
          type="button"
          data-add
          onClick={() => {
            onAdd();
            setLabel("Adicionado");
          }}
        >
          <Icon name="cart" />
          <span>{label}</span>
        </button>
      </div>
    </li>
  );
}

export default function Products({ products }: { products?: DBProduct[] }) {
  const { query, addToCart } = useSite();
  const clean = query.trim();
  const term = clean.toLowerCase();

  const data = products || PRODUCTS;

  const items = data.map((product) => ({
    product,
    match: term === "" || `${product.name} ${product.meta || ""}`.toLowerCase().includes(term),
  }));
  const count = items.filter((item) => item.match).length;

  let message = "";
  if (term !== "") {
    message =
      count === 0
        ? `Nenhum produto encontrado para “${clean}”.`
        : `${count} ${count === 1 ? "produto encontrado" : "produtos encontrados"} para “${clean}”.`;
  }

  return (
    <section className="destaques" id="produtos">
      <div className="container">
        <div className="section-head">
          <h2 className="section-title">Produtos em destaque</h2>
          <span className="tag">Demonstração</span>
          <a className="link-btn" href="#produtos">
            Ver todos os produtos <Icon name="arrow" />
          </a>
        </div>

        <p className="pesquisa-msg" role="status" aria-live="polite" hidden={term === ""}>
          {message}
        </p>

        <ul className="prod-grid" data-produtos>
          {items.map(({ product, match }) => (
            <ProductCard key={product.id} product={product} hidden={!match} onAdd={addToCart} />
          ))}
        </ul>
      </div>
    </section>
  );
}
