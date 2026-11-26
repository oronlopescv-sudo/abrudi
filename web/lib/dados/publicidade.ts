// Publicidade: anúncio mostrado ao abrir o site, newsletter e campanhas por email.
import "server-only";
import { q, q1 } from "../db";

export type Anuncio = {
  id: number;
  titulo: string;
  texto: string | null;
  imagem: string | null;
  url: string | null;
  botao_texto: string | null;
  ativo: boolean;
  inicio: string | null;
  fim: string | null;
  posicao: number | null;
};

const COLUNAS = `id, title AS titulo, texto, image_path AS imagem, url, botao_texto, active AS ativo, inicio, fim, position AS posicao`;

/** Anúncio em vigor hoje (o mais recente ativo dentro das datas). */
export async function anuncioAtivo(): Promise<Anuncio | null> {
  return q1<Anuncio>(
    `SELECT ${COLUNAS} FROM advertisements
      WHERE active AND (inicio IS NULL OR inicio <= CURRENT_DATE) AND (fim IS NULL OR fim >= CURRENT_DATE)
      ORDER BY COALESCE(position, 0) DESC, id DESC LIMIT 1`
  );
}

export async function todosAnuncios(): Promise<Anuncio[]> {
  return q<Anuncio>(`SELECT ${COLUNAS} FROM advertisements ORDER BY id DESC`);
}

export async function anuncioPorId(id: number) {
  return q1<Anuncio>(`SELECT ${COLUNAS} FROM advertisements WHERE id = $1`, [id]);
}

export type DadosAnuncio = {
  titulo: string;
  texto: string | null;
  url: string | null;
  botao: string | null;
  imagem: string | null;
  ativo: boolean;
  inicio: string | null;
  fim: string | null;
};

export async function gravarAnuncio(id: number | null, d: DadosAnuncio): Promise<number | null> {
  if (id) {
    const r = await q1<{ id: number }>(
      `UPDATE advertisements SET title = $2, texto = $3, url = $4, botao_texto = $5, image_path = COALESCE($6, image_path),
          active = $7, inicio = $8, fim = $9 WHERE id = $1 RETURNING id`,
      [id, d.titulo, d.texto, d.url, d.botao, d.imagem, d.ativo, d.inicio, d.fim]
    );
    return r?.id ?? null;
  }
  const r = await q1<{ id: number }>(
    `INSERT INTO advertisements (title, texto, url, botao_texto, image_path, active, inicio, fim, position)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 0) RETURNING id`,
    [d.titulo, d.texto, d.url, d.botao, d.imagem, d.ativo, d.inicio, d.fim]
  );
  return r!.id;
}

export async function apagarAnuncio(id: number) {
  await q("DELETE FROM advertisements WHERE id = $1", [id]);
}

/* ---------- Newsletter e campanhas ---------- */

export async function subscrever(email: string) {
  await q("INSERT INTO newsletter_subscribers (email) VALUES ($1) ON CONFLICT (email) DO NOTHING", [email.trim().toLowerCase()]);
}

export async function cancelarSubscricao(email: string) {
  const e = email.trim().toLowerCase();
  await q("DELETE FROM newsletter_subscribers WHERE lower(email) = $1", [e]);
  await q("UPDATE utilizadores SET aceita_marketing = false WHERE lower(email) = $1", [e]);
}

/** Quem aceitou receber publicidade: subscritores da newsletter e clientes com consentimento. */
export async function destinatariosPublicidade(): Promise<string[]> {
  const linhas = await q<{ email: string }>(
    `SELECT lower(email) AS email FROM newsletter_subscribers
     UNION
     SELECT lower(email) FROM utilizadores WHERE papel = 'cliente' AND ativo AND aceita_marketing`
  );
  return linhas.map((l) => l.email);
}

export async function listarSubscritores() {
  return q<{ email: string; subscribed_at: Date }>("SELECT email, subscribed_at FROM newsletter_subscribers ORDER BY subscribed_at DESC LIMIT 500");
}

export async function registarCampanha(c: { assunto: string; texto: string; anuncioId: number | null; destinatarios: number; enviados: number; falhas: number; porUid: number }) {
  await q(
    "INSERT INTO campanhas (assunto, texto, anuncio_id, destinatarios, enviados, falhas, criado_por) VALUES ($1, $2, $3, $4, $5, $6, $7)",
    [c.assunto, c.texto, c.anuncioId, c.destinatarios, c.enviados, c.falhas, c.porUid]
  );
}

export async function listarCampanhas() {
  return q<{ id: number; assunto: string; destinatarios: number; enviados: number; falhas: number; criado: Date; autor: string | null }>(
    `SELECT c.id, c.assunto, c.destinatarios, c.enviados, c.falhas, c.criado, u.nome AS autor
       FROM campanhas c LEFT JOIN utilizadores u ON u.id = c.criado_por ORDER BY c.id DESC LIMIT 50`
  );
}
