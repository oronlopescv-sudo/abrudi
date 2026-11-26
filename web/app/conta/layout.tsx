import type { Metadata } from "next";
import { connection } from "next/server";
import Painel from "@/components/painel/Painel";
import { exigirCliente } from "@/lib/sessao";

export const instant = false;
export const metadata: Metadata = { title: "A minha conta – ABRUDI", robots: { index: false, follow: false } };

const MENU = [
  { href: "/conta", texto: "Início", icone: "house" },
  { href: "/conta/encomendas", texto: "As minhas encomendas", icone: "cart" },
  { href: "/conta/documentos", texto: "Os meus documentos", icone: "file" },
  { href: "/conta/perfil", texto: "Perfil", icone: "user" },
  { href: "/conta/suporte", texto: "Suporte e mensagens", icone: "help" },
];

export default async function ContaLayout({ children }: { children: React.ReactNode }) {
  await connection();
  const u = await exigirCliente("/conta");
  return (
    <Painel area="Área do cliente" raiz="/conta" itens={MENU} utilizador={{ nome: u.nome, papel: u.papel }} outras={[{ href: "/produtos", texto: "Catálogo" }]}>
      {children}
    </Painel>
  );
}
