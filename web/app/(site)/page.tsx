import Hero from "@/components/Hero";
import Categories from "@/components/Categories";
import Benefits from "@/components/Benefits";
import About from "@/components/About";
import Products from "@/components/Products";
import NewsletterBand from "@/components/NewsletterBand";
import { lerDefinicoes } from "@/lib/dados/definicoes";
import { categoriasAtivas, produtosDestaque } from "@/lib/dados/catalogo";

export const instant = false;

export default async function Inicio() {
  const [defs, categorias, destaques] = await Promise.all([
    lerDefinicoes(),
    categoriasAtivas().catch(() => null),
    produtosDestaque().catch(() => null),
  ]);
  return (
    <>
      <Hero vantagens={defs.vantagens.slice(0, 3).map((v) => v.titulo)} />
      <Categories categorias={categorias} />
      <Benefits vantagens={defs.vantagens} />
      <About texto={defs.sobre_texto} destaques={defs.sobre_destaques} />
      <Products produtos={destaques} />
      <NewsletterBand />
    </>
  );
}
