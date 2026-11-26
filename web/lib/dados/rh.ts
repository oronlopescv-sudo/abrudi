// Recursos humanos: faltas e presenças, folhas de salário, documentos e comunicados (PROMPT §7).
import "server-only";
import { q, q1, tx } from "../db";
import { diasDoMes } from "../formatos";
import { apagarFicheiro } from "../ficheiros";

/* ---------- Tipos de falta ---------- */

export type TipoFalta = { id: number; codigo: string; nome: string; ativo: boolean; ordem: number };

export async function tiposFalta(apenasAtivos = false): Promise<TipoFalta[]> {
  return q<TipoFalta>(`SELECT id, codigo, nome, ativo, ordem FROM tipos_falta ${apenasAtivos ? "WHERE ativo" : ""} ORDER BY ordem, id`);
}

export async function criarTipoFalta(nome: string): Promise<{ ok: boolean; erro?: string }> {
  const codigo = nome
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 40);
  if (!codigo) return { ok: false, erro: "Indique um nome válido." };
  try {
    await q("INSERT INTO tipos_falta (codigo, nome, ordem) VALUES ($1, $2, (SELECT COALESCE(MAX(ordem), 0) + 1 FROM tipos_falta))", [codigo, nome]);
    return { ok: true };
  } catch (e) {
    if ((e as { code?: string }).code === "23505") return { ok: false, erro: "Esse tipo de falta já existe." };
    throw e;
  }
}

export async function alternarTipoFalta(id: number) {
  await q("UPDATE tipos_falta SET ativo = NOT ativo WHERE id = $1", [id]);
}

/* ---------- Presenças e faltas ---------- */

export type Registo = {
  id: number;
  utilizador_id: number;
  data: string;
  tipo_id: number;
  tipo_codigo: string;
  tipo_nome: string;
  justificacao: string | null;
  anexo_id: number | null;
};

export async function registosDoMes(utilizadorId: number, mes: string): Promise<Registo[]> {
  return q<Registo>(
    `SELECT p.id, p.utilizador_id, p.data, p.tipo_id, t.codigo AS tipo_codigo, t.nome AS tipo_nome, p.justificacao, p.anexo_id
       FROM presencas p JOIN tipos_falta t ON t.id = p.tipo_id
      WHERE p.utilizador_id = $1 AND p.data >= $2::date AND p.data <= $3::date
      ORDER BY p.data`,
    [utilizadorId, `${mes}-01`, `${mes}-${String(diasDoMes(mes)).padStart(2, "0")}`]
  );
}

/** Regista o mesmo tipo em todos os dias do intervalo (um dia ou em lote). */
export async function registarFaltas(r: {
  utilizadorId: number;
  de: string;
  ate: string;
  tipoId: number;
  justificacao: string | null;
  anexoId: number | null;
  porUid: number;
  incluirFimDeSemana: boolean;
}): Promise<number> {
  return tx(async (c) => {
    const dias = await q<{ d: string }>(
      `SELECT d::date::text AS d FROM generate_series($1::date, $2::date, interval '1 day') AS d
        WHERE $3::boolean OR EXTRACT(ISODOW FROM d) < 6`,
      [r.de, r.ate, r.incluirFimDeSemana],
      c
    );
    for (const { d } of dias) {
      await q(
        `INSERT INTO presencas (utilizador_id, data, tipo_id, justificacao, anexo_id, registado_por)
         VALUES ($1, $2, $3, $4, $5, $6)
         ON CONFLICT (utilizador_id, data) DO UPDATE SET tipo_id = EXCLUDED.tipo_id, justificacao = EXCLUDED.justificacao,
           anexo_id = COALESCE(EXCLUDED.anexo_id, presencas.anexo_id), registado_por = EXCLUDED.registado_por, atualizado = now()`,
        [r.utilizadorId, d, r.tipoId, r.justificacao, r.anexoId, r.porUid],
        c
      );
    }
    return dias.length;
  });
}

export async function apagarRegisto(id: number) {
  return q1<{ utilizador_id: number; data: string }>("DELETE FROM presencas WHERE id = $1 RETURNING utilizador_id, data", [id]);
}

/** Quem pode ver um anexo de falta: o próprio funcionário (verificado por quem chama). */
export async function anexoDeFalta(ficheiroId: number) {
  return q1<{ utilizador_id: number }>("SELECT utilizador_id FROM presencas WHERE anexo_id = $1 LIMIT 1", [ficheiroId]);
}

/* ---------- Folhas de salário ---------- */

export type FaltaNoRecibo = { data: string; tipo: string; dias: number };

export type DadosSalario = {
  bruto_cve: number;
  horas_normais: number;
  horas_extraordinarias: number;
  premios_cve: number;
  subsidios_cve: number;
  cotizacoes_cve: number;
  retencao_fonte_cve: number;
  outro_desconto_cve: number;
  outro_desconto_descricao: string | null;
};

export type Recibo = {
  id: number;
  utilizador_id: number;
  nome: string;
  periodo: string;
  ficheiro_id: number | null;
  faltas: FaltaNoRecibo[];
  notas: string | null;
  publicado_em: Date;
  publicado_por_nome: string | null;
  email_estado: string | null;
  bruto_cve: number | null;
  horas_normais: number | null;
  horas_extraordinarias: number | null;
  premios_cve: number | null;
  subsidios_cve: number | null;
  cotizacoes_cve: number | null;
  retencao_fonte_cve: number | null;
  outro_desconto_cve: number | null;
  outro_desconto_descricao: string | null;
  liquido_cve: number | null;
  gerado_automatico: boolean;
  versao_pdf: number;
};

/** Fotografia das faltas do mês, guardada com a folha (não muda depois da publicação). */
export async function quadroDeFaltas(utilizadorId: number, mes: string): Promise<FaltaNoRecibo[]> {
  const registos = await registosDoMes(utilizadorId, mes);
  return registos.filter((r) => r.tipo_codigo !== "presente").map((r) => ({ data: r.data, tipo: r.tipo_nome, dias: 1 }));
}

export async function publicarRecibo(r: { utilizadorId: number; mes: string; ficheiroId: number; notas: string | null; porUid: number }) {
  const faltas = await quadroDeFaltas(r.utilizadorId, r.mes);
  const novo = await q1<{ id: number }>(
    `INSERT INTO recibos (utilizador_id, periodo, ficheiro_id, faltas, notas, publicado_por)
     VALUES ($1, $2::date, $3, $4, $5, $6) RETURNING id`,
    [r.utilizadorId, `${r.mes}-01`, r.ficheiroId, JSON.stringify(faltas), r.notas, r.porUid]
  );
  return { id: novo!.id, faltas };
}

export async function marcarEmailRecibo(id: number, estado: string) {
  await q("UPDATE recibos SET email_estado = $2 WHERE id = $1", [id, estado]);
}

const COLUNAS_RECIBO = `r.id, r.utilizador_id, u.nome, to_char(r.periodo, 'YYYY-MM') AS periodo, r.ficheiro_id, r.faltas, r.notas,
  r.publicado_em, p.nome AS publicado_por_nome, r.email_estado, r.bruto_cve, r.horas_normais, r.horas_extraordinarias,
  r.premios_cve, r.subsidios_cve, r.cotizacoes_cve, r.retencao_fonte_cve, r.outro_desconto_cve, r.outro_desconto_descricao,
  r.liquido_cve, r.gerado_automatico, r.versao_pdf`;

export async function recibosDe(utilizadorId: number): Promise<Recibo[]> {
  return q<Recibo>(
    `SELECT ${COLUNAS_RECIBO} FROM recibos r JOIN utilizadores u ON u.id = r.utilizador_id
       LEFT JOIN utilizadores p ON p.id = r.publicado_por
      WHERE r.utilizador_id = $1 ORDER BY r.periodo DESC, r.id DESC`,
    [utilizadorId]
  );
}

export async function todosRecibos(utilizadorId?: number): Promise<Recibo[]> {
  return q<Recibo>(
    `SELECT ${COLUNAS_RECIBO} FROM recibos r JOIN utilizadores u ON u.id = r.utilizador_id
       LEFT JOIN utilizadores p ON p.id = r.publicado_por
      ${utilizadorId ? "WHERE r.utilizador_id = $1" : ""}
      ORDER BY r.publicado_em DESC LIMIT 200`,
    utilizadorId ? [utilizadorId] : []
  );
}

export async function reciboPorFicheiro(ficheiroId: number) {
  return q1<{ id: number; utilizador_id: number }>("SELECT id, utilizador_id FROM recibos WHERE ficheiro_id = $1", [ficheiroId]);
}

/** Calcula o salário líquido a partir dos dados de entrada. */
export function calcularLiquido(dados: DadosSalario): number {
  const total_descontos = dados.cotizacoes_cve + dados.retencao_fonte_cve + dados.outro_desconto_cve;
  const liquido = dados.bruto_cve + dados.premios_cve + dados.subsidios_cve - total_descontos;
  return Math.max(0, liquido);
}

/** Gera novo recibo com cálculos automáticos. */
export async function gerarRecibo(r: {
  utilizadorId: number;
  mes: string;
  dados: DadosSalario;
  notas: string | null;
  porUid: number;
}): Promise<{ id: number; faltas: FaltaNoRecibo[] }> {
  const faltas = await quadroDeFaltas(r.utilizadorId, r.mes);
  const liquido = calcularLiquido(r.dados);

  const novo = await q1<{ id: number }>(
    `INSERT INTO recibos (utilizador_id, periodo, faltas, notas, publicado_por,
      bruto_cve, horas_normais, horas_extraordinarias, premios_cve, subsidios_cve,
      cotizacoes_cve, retencao_fonte_cve, outro_desconto_cve, outro_desconto_descricao,
      liquido_cve, gerado_automatico)
     VALUES ($1, $2::date, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, true)
     RETURNING id`,
    [
      r.utilizadorId, `${r.mes}-01`, JSON.stringify(faltas), r.notas, r.porUid,
      r.dados.bruto_cve, r.dados.horas_normais, r.dados.horas_extraordinarias,
      r.dados.premios_cve, r.dados.subsidios_cve, r.dados.cotizacoes_cve,
      r.dados.retencao_fonte_cve, r.dados.outro_desconto_cve, r.dados.outro_desconto_descricao,
      liquido
    ]
  );

  return { id: novo!.id, faltas };
}

/** Recupera um recibo específico com todos os dados. */
export async function reciboPorId(id: number): Promise<Recibo | null> {
  return q1<Recibo>(
    `SELECT ${COLUNAS_RECIBO} FROM recibos r JOIN utilizadores u ON u.id = r.utilizador_id
       LEFT JOIN utilizadores p ON p.id = r.publicado_por
      WHERE r.id = $1`,
    [id]
  );
}

export async function apagarRecibo(id: number) {
  await tx(async (c) => {
    const r = await q1<{ ficheiro_id: number | null }>("DELETE FROM recibos WHERE id = $1 RETURNING ficheiro_id", [id], c);
    if (r && r.ficheiro_id) await apagarFicheiro(r.ficheiro_id, c);
  });
}

/* ---------- Documentos ---------- */

export type Documento = {
  id: number;
  titulo: string;
  categoria: string | null;
  utilizador_id: number | null;
  destinatario: string | null;
  ficheiro_id: number;
  criado: Date;
};

export async function publicarDocumento(d: { titulo: string; categoria: string | null; utilizadorId: number | null; ficheiroId: number; porUid: number }) {
  const r = await q1<{ id: number }>(
    "INSERT INTO documentos (titulo, categoria, utilizador_id, ficheiro_id, criado_por) VALUES ($1, $2, $3, $4, $5) RETURNING id",
    [d.titulo, d.categoria, d.utilizadorId, d.ficheiroId, d.porUid]
  );
  return r!.id;
}

export async function todosDocumentos(): Promise<Documento[]> {
  return q<Documento>(
    `SELECT d.id, d.titulo, d.categoria, d.utilizador_id, u.nome AS destinatario, d.ficheiro_id, d.criado
       FROM documentos d LEFT JOIN utilizadores u ON u.id = d.utilizador_id ORDER BY d.id DESC LIMIT 300`
  );
}

/** Documentos visíveis para um utilizador: os seus e, se for colaborador, os gerais. */
export async function documentosVisiveis(utilizadorId: number, colaborador: boolean): Promise<Documento[]> {
  return q<Documento>(
    `SELECT d.id, d.titulo, d.categoria, d.utilizador_id, NULL AS destinatario, d.ficheiro_id, d.criado
       FROM documentos d
      WHERE d.utilizador_id = $1 OR ($2::boolean AND d.utilizador_id IS NULL)
      ORDER BY d.id DESC`,
    [utilizadorId, colaborador]
  );
}

export async function documentoPorFicheiro(ficheiroId: number) {
  return q1<{ id: number; utilizador_id: number | null }>("SELECT id, utilizador_id FROM documentos WHERE ficheiro_id = $1", [ficheiroId]);
}

export async function apagarDocumento(id: number) {
  await tx(async (c) => {
    const r = await q1<{ ficheiro_id: number }>("DELETE FROM documentos WHERE id = $1 RETURNING ficheiro_id", [id], c);
    if (r) await apagarFicheiro(r.ficheiro_id, c);
  });
}

/* ---------- Comunicados ---------- */

export type Comunicado = { id: number; titulo: string; texto: string; enviados: number; falhas: number; criado: Date; autor: string | null };

export async function listarComunicados(limite = 50): Promise<Comunicado[]> {
  return q<Comunicado>(
    `SELECT c.id, c.titulo, c.texto, c.enviados, c.falhas, c.criado, u.nome AS autor
       FROM comunicados c LEFT JOIN utilizadores u ON u.id = c.criado_por ORDER BY c.id DESC LIMIT $1`,
    [limite]
  );
}

export async function registarComunicado(c: { titulo: string; texto: string; porUid: number; destinatarios: number; enviados: number; falhas: number }) {
  await q(
    "INSERT INTO comunicados (titulo, texto, criado_por, destinatarios, enviados, falhas) VALUES ($1, $2, $3, $4, $5, $6)",
    [c.titulo, c.texto, c.porUid, String(c.destinatarios), c.enviados, c.falhas]
  );
}
