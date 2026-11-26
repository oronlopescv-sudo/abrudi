import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Galeria from "@/components/Galeria";
import AdicionarProduto from "@/components/AdicionarProduto";
import { produtoPublico } from "@/lib/dados/catalogo";
import { formatCve } from "@/lib/formatos";

export const instant = false;

async function ler(params: Promise<{ id: string }>) {
  const id = Number((await params).id);
  return Number.isInteger(id) && id > 0 ? produtoPublico(id) : null;
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const p = await ler(params).catch(() => null);
  return { title: p ? `${p.nome} – ABRUDI` : "Produto – ABRUDI" };
}

export default async function PaginaProduto({ params }: { params: Promise<{ id: string }> }) {
  const p = await ler(params);
  if (!p) notFound();
  const fotos = [
    ...(p.imagem ? [{ caminho: p.imagem, alt: p.imagemAlt ?? p.nome }] : []),
    ...p.fotos.filter((f) => f.caminho !== p.imagem).map((f) => ({ caminho: f.caminho, alt: f.alt ?? p.nome })),
  ];
  const caracteristicas = (p.descricao ?? "").split("\n").map((l) => l.trim()).filter(Boolean);
  const stock = p.stock === null ? null : p.stock <= 0 ? "Esgotado" : p.stock <= (p.stockMinimo ?? 0) ? `Últimas unidades (${p.stock})` : "Em stock";

  return (
    <div className="container pagina">
      <nav className="migalhas" aria-label="Localização">
        <Link href="/">Início</Link> / <Link href="/produtos">Produtos</Link>
        {p.categoriaSlug && (
          <>
            {" "}/ <Link href={`/produtos?categoria=${p.categoriaSlug}`}>{p.categoriaNome}</Link>
          </>
        )}{" "}
        / <span aria-current="page">{p.nome}</span>
      </nav>
      <div className="produto">
        <Galeria fotos={fotos} />
        <div className="produto__info">
          {p.demo && <span className="tag tag--demo">Produto de demonstração</span>}
          <h1>{p.nome}</h1>
          {p.meta && <p className="produto__meta">{p.meta}</p>}
          <p className="produto__preco">
            {formatCve(p.preco)}
            {p.unidade && <span> / {p.unidade}</span>}
          </p>
          <dl className="produto__dados">
            {p.sku && (
              <>
                <dt>Referência</dt>
                <dd>{p.sku}</dd>
              </>
            )}
            {p.categoriaNome && (
              <>
                <dt>Categoria</dt>
                <dd>{p.categoriaNome}</dd>
              </>
            )}
            {stock && (
              <>
                <dt>Disponibilidade</dt>
                <dd>{stock}</dd>
              </>
            )}
            {p.entregaInfo && (
              <>
                <dt>Entrega / recolha</dt>
                <dd>{p.entregaInfo}</dd>
              </>
            )}
          </dl>
          <AdicionarProduto produto={{ id: p.id, nome: p.nome, preco: p.preco, imagem: p.imagem, unidade: p.unidade }} maximo={p.stock ?? 999} />
          {caracteristicas.length > 0 && (
            <section className="produto__descricao" aria-labelledby="t-carac">
              <h2 id="t-carac">Características</h2>
              {caracteristicas.length > 1 ? (
                <ul>
                  {caracteristicas.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
              ) : (
                <p>{caracteristicas[0]}</p>
              )}
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
