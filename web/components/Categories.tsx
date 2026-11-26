import Image from "next/image";
import Link from "next/link";
import { Icon } from "./Icons";
import type { Categoria } from "@/lib/dados/catalogo";

export default function Categories({ categorias }: { categorias: Categoria[] | null }) {
  if (!categorias || categorias.length === 0) return null;
  return (
    <section className="categorias" aria-label="Categorias de produtos">
      <div className="container">
        <ul className="cat-grid">
          {categorias.map((c) => (
            <li key={c.id}>
              <Link className="cat" href={`/produtos?categoria=${encodeURIComponent(c.slug)}`}>
                {c.imagem ? <Image src={c.imagem} alt="" width={300} height={248} /> : <span className="cat__sem-foto" aria-hidden="true" />}
                {c.icone && (
                  <span className="cat__icon">
                    <Icon name={c.icone} />
                  </span>
                )}
                <span className="cat__label">{c.nome}</span>
                <span className="cat__go">
                  <Icon name="circle-arrow" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
