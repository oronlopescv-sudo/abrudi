import { connection } from "next/server";
import TopBar from "@/components/TopBar";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import AnuncioPopup from "@/components/AnuncioPopup";
import { Icon } from "@/components/Icons";
import { lerDefinicoes, linkTelefone, linkWhatsapp } from "@/lib/dados/definicoes";
import { categoriasAtivas } from "@/lib/dados/catalogo";
import { anuncioAtivo } from "@/lib/dados/publicidade";
import { utilizadorAtual } from "@/lib/sessao";
import { areaDe } from "@/lib/permissoes";

// Conteúdo vivo (catálogo, sessão, anúncio): a página é gerada a cada pedido.
export const instant = false;

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  await connection();
  const [defs, categorias, u, anuncio] = await Promise.all([
    lerDefinicoes(),
    categoriasAtivas().catch(() => []),
    utilizadorAtual(),
    anuncioAtivo().catch(() => null),
  ]);
  const utilizador = u ? { nome: u.nome, area: areaDe(u.papel) } : null;
  const contacto = linkWhatsapp(defs.whatsapp) ?? linkTelefone(defs.telefone) ?? "/contactos";

  return (
    <>
      <a className="skip-link" href="#conteudo">Saltar para o conteúdo</a>
      <TopBar defs={defs} utilizador={utilizador} />
      <Header categorias={categorias.map((c) => ({ slug: c.slug, nome: c.nome }))} utilizador={utilizador} />
      <main id="conteudo">{children}</main>
      <Footer defs={defs} />
      <a className="fab" href={contacto} aria-label="Fale connosco" {...(contacto.startsWith("https") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
        <Icon name={contacto.includes("wa.me") ? "whatsapp" : "headset"} />
      </a>
      <AnuncioPopup anuncio={anuncio ? { id: anuncio.id, titulo: anuncio.titulo, texto: anuncio.texto, imagem: anuncio.imagem, url: anuncio.url, botao_texto: anuncio.botao_texto } : null} />
    </>
  );
}
