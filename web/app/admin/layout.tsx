import type { Metadata } from "next";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import Painel from "@/components/painel/Painel";
import { utilizadorAtual } from "@/lib/sessao";
import { areaDe, eColaborador, pode, temPainel, type Modulo } from "@/lib/permissoes";
import { contadoresMenu } from "@/lib/dados/painel";

export const instant = false;
export const metadata: Metadata = { title: "Painel – ABRUDI", robots: { index: false, follow: false } };

const MENU: { href: string; texto: string; icone: string; modulo: Modulo }[] = [
  { href: "/admin", texto: "Painel principal", icone: "house", modulo: "dashboard" },
  { href: "/admin/produtos", texto: "Produtos", icone: "box", modulo: "produtos" },
  { href: "/admin/categorias", texto: "Categorias", icone: "tag", modulo: "categorias" },
  { href: "/admin/encomendas", texto: "Encomendas", icone: "cart", modulo: "encomendas" },
  { href: "/admin/clientes", texto: "Clientes", icone: "people", modulo: "clientes" },
  { href: "/admin/funcionarios", texto: "Funcionários", icone: "user", modulo: "funcionarios" },
  { href: "/admin/documentos", texto: "Documentos", icone: "file", modulo: "documentos" },
  { href: "/admin/recibos", texto: "Folhas de salário", icone: "money", modulo: "recibos" },
  { href: "/admin/faltas", texto: "Presenças e faltas", icone: "calendar", modulo: "faltas" },
  { href: "/admin/comunicados", texto: "Comunicados", icone: "bell", modulo: "comunicados" },
  { href: "/admin/publicidade", texto: "Publicidade", icone: "megaphone", modulo: "publicidade" },
  { href: "/admin/mensagens", texto: "Mensagens", icone: "inbox", modulo: "mensagens" },
  { href: "/admin/relatorios", texto: "Relatórios", icone: "chart", modulo: "relatorios" },
  { href: "/admin/configuracoes", texto: "Configurações", icone: "settings", modulo: "configuracoes" },
  { href: "/admin/auditoria", texto: "Registo de auditoria", icone: "list", modulo: "auditoria" },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await connection();
  const u = await utilizadorAtual();
  if (!u) redirect("/entrar?seguinte=/admin");
  if (!temPainel(u.papel)) redirect(areaDe(u.papel));
  const contadores = await contadoresMenu();
  const itens = MENU.filter((m) => pode(u.papel, m.modulo)).map((m) => ({
    href: m.href,
    texto: m.texto,
    icone: m.icone,
    badge: m.modulo === "encomendas" ? contadores?.pendentes : m.modulo === "mensagens" ? contadores?.mensagens : undefined,
  }));
  return (
    <Painel area="Painel de administração" raiz="/admin" itens={itens} utilizador={{ nome: u.nome, papel: u.papel }} outras={eColaborador(u.papel) ? [{ href: "/funcionario", texto: "Portal do funcionário" }] : undefined}>
      {children}
    </Painel>
  );
}
