// Mensagens e pedidos de contacto, serviço e suporte (PROMPT §3 e §8).
import "server-only";
import { q, q1 } from "../db";

export type Mensagem = {
  id: number;
  tipo: "contacto" | "servico" | "suporte";
  nome: string;
  email: string;
  telefone: string | null;
  assunto: string;
  texto: string;
  utilizador_id: number | null;
  estado: "nova" | "respondida" | "arquivada";
  resposta: string | null;
  respondido_em: Date | null;
  respondido_por_nome: string | null;
  criado: Date;
};

const COLUNAS = `m.id, m.tipo, m.nome, m.email, m.telefone, m.assunto, m.texto, m.utilizador_id, m.estado, m.resposta,
  m.respondido_em, r.nome AS respondido_por_nome, m.criado`;

export async function criarMensagem(m: {
  tipo: Mensagem["tipo"];
  nome: string;
  email: string;
  telefone: string | null;
  assunto: string;
  texto: string;
  utilizadorId: number | null;
}) {
  const r = await q1<{ id: number }>(
    "INSERT INTO mensagens (tipo, nome, email, telefone, assunto, texto, utilizador_id) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id",
    [m.tipo, m.nome, m.email, m.telefone, m.assunto, m.texto, m.utilizadorId]
  );
  return r!.id;
}

export async function listarMensagens(f: { estado?: string; tipo?: string; pagina: number }) {
  const cond: string[] = [];
  const params: unknown[] = [];
  if (f.estado) {
    params.push(f.estado);
    cond.push(`m.estado = $${params.length}`);
  }
  if (f.tipo) {
    params.push(f.tipo);
    cond.push(`m.tipo = $${params.length}`);
  }
  params.push(25, (f.pagina - 1) * 25);
  const linhas = await q<Mensagem & { total: number }>(
    `SELECT ${COLUNAS}, COUNT(*) OVER() AS total FROM mensagens m LEFT JOIN utilizadores r ON r.id = m.respondido_por
      ${cond.length ? `WHERE ${cond.join(" AND ")}` : ""}
      ORDER BY (m.estado = 'nova') DESC, m.id DESC LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params
  );
  return { itens: linhas, total: linhas[0]?.total ?? 0 };
}

export async function mensagemPorId(id: number) {
  return q1<Mensagem>(`SELECT ${COLUNAS} FROM mensagens m LEFT JOIN utilizadores r ON r.id = m.respondido_por WHERE m.id = $1`, [id]);
}

export async function mensagensDoUtilizador(uid: number) {
  return q<Mensagem>(`SELECT ${COLUNAS} FROM mensagens m LEFT JOIN utilizadores r ON r.id = m.respondido_por WHERE m.utilizador_id = $1 ORDER BY m.id DESC`, [uid]);
}

export async function responderMensagem(id: number, resposta: string, uid: number) {
  await q("UPDATE mensagens SET resposta = $2, estado = 'respondida', respondido_por = $3, respondido_em = now() WHERE id = $1", [id, resposta, uid]);
}

export async function mudarEstadoMensagem(id: number, estado: "nova" | "arquivada" | "respondida") {
  await q("UPDATE mensagens SET estado = $2 WHERE id = $1", [id, estado]);
}
