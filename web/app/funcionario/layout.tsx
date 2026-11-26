import type { Metadata } from "next";
import { connection } from "next/server";
import Painel from "@/components/painel/Painel";
import { exigirColaborador } from "@/lib/sessao";
import { temPainel } from "@/lib/permissoes";

export const instant = false;
export const metadata: Metadata = { title: "Portal do funcionário – ABRUDI", robots: { index: false, follow: false } };

const MENU = [
  { href: "/funcionario", texto: "Início", icone: "house" },
  { href: "/funcionario/recibos", texto: "Folhas de salário", icone: "money" },
  { href: "/funcionario/faltas", texto: "Faltas e presenças", icone: "calendar" },
  { href: "/funcionario/documentos", texto: "Os meus documentos", icone: "file" },
  { href: "/funcionario/comunicados", texto: "Comunicados", icone: "bell" },
  { href: "/funcionario/perfil", texto: "Perfil", icone: "user" },
  { href: "/funcionario/suporte", texto: "Suporte", icone: "help" },
];

export default async function FuncionarioLayout({ children }: { children: React.ReactNode }) {
  await connection();
  const u = await exigirColaborador("/funcionario");
  return (
    <Painel area="Portal do funcionário" raiz="/funcionario" itens={MENU} utilizador={{ nome: u.nome, papel: u.papel }} outras={temPainel(u.papel) ? [{ href: "/admin", texto: "Painel de administração" }] : undefined}>
      {children}
    </Painel>
  );
}
