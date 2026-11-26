// Contas: clientes, colaboradores e administradores.
import "server-only";
import { padraoLike, q, q1 } from "../db";
import type { Papel } from "../permissoes";

export type Conta = {
  id: number;
  nome: string;
  email: string;
  papel: Papel;
  telefone: string | null;
  morada: string | null;
  cargo: string | null;
  aceita_marketing: boolean;
  ativo: boolean;
  criado: Date;
  ultimo_acesso: Date | null;
};

const COLUNAS = "id, nome, email, papel, telefone, morada, cargo, aceita_marketing, ativo, criado, ultimo_acesso";

export const EMAIL_RE = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/;
export const TELEFONE_RE = /^\+?[\d\s]{7,20}$/;

export async function contaPorEmail(email: string) {
  return q1<Conta & { senha_hash: string }>(`SELECT ${COLUNAS}, senha_hash FROM utilizadores WHERE email = $1`, [email.trim().toLowerCase()]);
}

export async function contaPorId(id: number) {
  return q1<Conta & { senha_hash: string }>(`SELECT ${COLUNAS}, senha_hash FROM utilizadores WHERE id = $1`, [id]);
}

export async function existeAdmin(): Promise<boolean> {
  const r = await q1<{ n: number }>("SELECT COUNT(*) AS n FROM utilizadores WHERE papel = 'admin' AND ativo");
  return (r?.n ?? 0) > 0;
}

export async function contarAdminsAtivos(): Promise<number> {
  const r = await q1<{ n: number }>("SELECT COUNT(*) AS n FROM utilizadores WHERE papel = 'admin' AND ativo");
  return r?.n ?? 0;
}

export type NovaConta = {
  nome: string;
  email: string;
  papel: Papel;
  senhaHash: string;
  telefone?: string | null;
  morada?: string | null;
  cargo?: string | null;
  aceitaMarketing?: boolean;
};

export async function criarConta(n: NovaConta): Promise<{ ok: true; id: number } | { ok: false; erro: string }> {
  try {
    const r = await q1<{ id: number }>(
      `INSERT INTO utilizadores (nome, email, papel, senha_hash, telefone, morada, cargo, aceita_marketing)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id`,
      [n.nome, n.email.trim().toLowerCase(), n.papel, n.senhaHash, n.telefone ?? null, n.morada ?? null, n.cargo ?? null, n.aceitaMarketing ?? false]
    );
    return { ok: true, id: r!.id };
  } catch (e) {
    if ((e as { code?: string }).code === "23505") return { ok: false, erro: "Já existe uma conta com esse email." };
    throw e;
  }
}

export async function atualizarConta(
  id: number,
  d: { nome?: string; telefone?: string | null; morada?: string | null; cargo?: string | null; papel?: Papel; ativo?: boolean; aceitaMarketing?: boolean }
) {
  await q(
    `UPDATE utilizadores SET
       nome = COALESCE($2, nome),
       telefone = CASE WHEN $3::boolean THEN $4 ELSE telefone END,
       morada = CASE WHEN $5::boolean THEN $6 ELSE morada END,
       cargo = CASE WHEN $7::boolean THEN $8 ELSE cargo END,
       papel = COALESCE($9, papel),
       ativo = COALESCE($10, ativo),
       aceita_marketing = COALESCE($11, aceita_marketing),
       atualizado = now()
     WHERE id = $1`,
    [
      id,
      d.nome ?? null,
      d.telefone !== undefined,
      d.telefone ?? null,
      d.morada !== undefined,
      d.morada ?? null,
      d.cargo !== undefined,
      d.cargo ?? null,
      d.papel ?? null,
      d.ativo ?? null,
      d.aceitaMarketing ?? null,
    ]
  );
}

export async function definirSenha(id: number, senhaHash: string) {
  await q("UPDATE utilizadores SET senha_hash = $2, atualizado = now() WHERE id = $1", [id, senhaHash]);
}

export async function apagarConta(id: number): Promise<{ ok: boolean; erro?: string }> {
  try {
    await q("DELETE FROM utilizadores WHERE id = $1", [id]);
    return { ok: true };
  } catch (e) {
    if ((e as { code?: string }).code === "23503") {
      return { ok: false, erro: "A conta tem registos associados (por exemplo, folhas de salário). Desative-a em vez de apagar." };
    }
    throw e;
  }
}

export type FiltroContas = { tipo: "clientes" | "colaboradores"; q?: string; pagina: number };

export async function listarContas(f: FiltroContas) {
  const params: unknown[] = [];
  const cond = [f.tipo === "clientes" ? "u.papel = 'cliente'" : "u.papel <> 'cliente'"];
  if (f.q) {
    params.push(padraoLike(f.q));
    cond.push(`(u.nome ILIKE $${params.length} OR u.email ILIKE $${params.length} OR u.telefone ILIKE $${params.length})`);
  }
  params.push(30, (f.pagina - 1) * 30);
  const linhas = await q<Conta & { total: number; encomendas: number }>(
    `SELECT ${COLUNAS.split(", ").map((c) => `u.${c}`).join(", ")},
            (SELECT COUNT(*) FROM encomendas e WHERE e.cliente_id = u.id) AS encomendas,
            COUNT(*) OVER() AS total
       FROM utilizadores u WHERE ${cond.join(" AND ")}
      ORDER BY u.ativo DESC, u.nome LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params
  );
  return { itens: linhas, total: linhas[0]?.total ?? 0 };
}

/** Colaboradores ativos (destinatários de comunicados, recibos e faltas). */
export async function colaboradoresAtivos() {
  return q<{ id: number; nome: string; email: string; papel: Papel; cargo: string | null }>(
    "SELECT id, nome, email, papel, cargo FROM utilizadores WHERE papel <> 'cliente' AND ativo ORDER BY nome"
  );
}

export async function clientesAtivos() {
  return q<{ id: number; nome: string; email: string }>("SELECT id, nome, email FROM utilizadores WHERE papel = 'cliente' AND ativo ORDER BY nome");
}
