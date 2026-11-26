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

export default function Home() {

  return (
    <>
      <a className="skip-link" href="#conteudo">Saltar para o conteúdo</a>
      <TopBar />
      <Header />
      <main id="conteudo">
        <Hero />
        <Categories />
        <Benefits />
        <About />
        <Products />
        <NewsletterBand />
      </main>
      <Footer />
      <a className="fab" href="#contactos" aria-label="Fale connosco">
        <Icon name="headset" />
      </a>
    </>
  );
}
