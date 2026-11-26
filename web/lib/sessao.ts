// Camada de acesso à sessão: lê o cookie, valida-o e confirma o utilizador na base de dados.
// O perfil vem sempre da base (não do cookie), por isso mudanças de perfil ou desativações
// aplicam-se no pedido seguinte.
import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { q, q1 } from "./db";
import { lerToken, NOME_COOKIE, versaoSenha } from "./auth";
import { areaDe, eColaborador, pode, type Modulo, type Papel } from "./permissoes";

export type Utilizador = {
  id: number;
  nome: string;
  email: string;
  papel: Papel;
  telefone: string | null;
  morada: string | null;
  cargo: string | null;
  aceita_marketing: boolean;
};

type Linha = Utilizador & { senha_hash: string; ativo: boolean };

export const utilizadorAtual = cache(async (): Promise<Utilizador | null> => {
  const t = lerToken((await cookies()).get(NOME_COOKIE)?.value);
  if (!t) return null;
  try {
    const u = await q1<Linha>(
      `SELECT id, nome, email, papel, telefone, morada, cargo, aceita_marketing, senha_hash, ativo
         FROM utilizadores WHERE id = $1`,
      [t.uid]
    );
    if (!u || !u.ativo || versaoSenha(u.senha_hash) !== t.sv) return null;
    return {
      id: u.id,
      nome: u.nome,
      email: u.email,
      papel: u.papel,
      telefone: u.telefone,
      morada: u.morada,
      cargo: u.cargo,
      aceita_marketing: u.aceita_marketing,
    };
  } catch (e) {
    console.error("[sessão]", (e as Error).message);
    return null;
  }
});

export async function marcarAcesso(id: number) {
  await q("UPDATE utilizadores SET ultimo_acesso = now() WHERE id = $1", [id]).catch(() => {});
}

function entrar(seguinte: string): never {
  redirect(`/entrar?seguinte=${encodeURIComponent(seguinte)}`);
}

/** Páginas do painel: exige sessão e permissão para o módulo. */
export async function exigirModulo(modulo: Modulo, seguinte: string): Promise<Utilizador> {
  const u = await utilizadorAtual();
  if (!u) entrar(seguinte);
  if (!pode(u.papel, modulo)) {
    const area = areaDe(u.papel);
    redirect(area === "/admin" && modulo !== "dashboard" ? "/admin?aviso=sem-permissao" : area);
  }
  return u;
}

/** Portal do funcionário: qualquer colaborador. */
export async function exigirColaborador(seguinte: string): Promise<Utilizador> {
  const u = await utilizadorAtual();
  if (!u) entrar(seguinte);
  if (!eColaborador(u.papel)) redirect(areaDe(u.papel));
  return u;
}

/** Portal do cliente. */
export async function exigirCliente(seguinte: string): Promise<Utilizador> {
  const u = await utilizadorAtual();
  if (!u) entrar(seguinte);
  if (u.papel !== "cliente") redirect(areaDe(u.papel));
  return u;
}

/** Server Actions: devolve o utilizador só se tiver permissão (as ações respondem com erro). */
export async function autorizado(modulo: Modulo): Promise<Utilizador | null> {
  const u = await utilizadorAtual();
  return u && pode(u.papel, modulo) ? u : null;
}
