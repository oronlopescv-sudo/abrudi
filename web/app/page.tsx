import About from "@/components/About";
import Benefits from "@/components/Benefits";
import Categories from "@/components/Categories";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import NewsletterBand from "@/components/NewsletterBand";
import Products from "@/components/Products";
import TopBar from "@/components/TopBar";
import { Icon } from "@/components/Icons";
import { connection } from "next/server";
import { getCategories, getProducts } from "@/lib/db";

// Página sempre dinâmica: catálogo lido da base de dados a cada pedido.
// Sem base de dados, os componentes caem para os dados de demonstração.
// instant=false: a rota é bloqueante (a home é pequena e o catálogo deve ser vivo).
export const instant = false;

export default async function Home() {
  await connection();

  let categories;
  let products;
  try {
    [categories, products] = await Promise.all([getCategories(), getProducts()]);
  } catch (e) {
    console.error("base de dados indisponível:", e);
  }
  // Array vazio também cai para o fallback (BD ligada mas sem linhas = sem
  // secção visível — prefere-se a lista de demonstração enquanto não há gestão).
  if (categories && categories.length === 0) categories = undefined;
  if (products && products.length === 0) products = undefined;

  return (
    <>
      <a className="skip-link" href="#conteudo">Saltar para o conteúdo</a>
      <TopBar />
      <Header />
      <main id="conteudo">
        <Hero />
        <Categories categories={categories} />
        <Benefits />
        <About />
        <Products products={products} />
        <NewsletterBand />
      </main>
      <Footer />
      <a className="fab" href="#contactos" aria-label="Fale connosco">
        <Icon name="headset" />
      </a>
    </>
  );
}
