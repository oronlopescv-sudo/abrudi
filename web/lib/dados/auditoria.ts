import "server-only";
import { q, type Ligacao } from "../db";

/** Regista uma ação relevante (quem, o quê, sobre que registo). Nunca interrompe a ação. */
export async function auditar(
  uid: number | null,
  acao: string,
  entidade: string | null,
  entidadeId: string | number | null,
  detalhe?: Record<string, unknown> | null,
  ip?: string | null,
  ligacao?: Ligacao
) {
  try {
    await q(
      "INSERT INTO auditoria (utilizador_id, acao, entidade, entidade_id, detalhe, ip) VALUES ($1, $2, $3, $4, $5, $6)",
      [uid, acao, entidade, entidadeId === null ? null : String(entidadeId), detalhe ? JSON.stringify(detalhe) : null, ip ?? null],
      ligacao
    );
  } catch (e) {
    console.error("[auditoria]", (e as Error).message);
  }
}

export type LinhaAuditoria = {
  id: number;
  acao: string;
  entidade: string | null;
  entidade_id: string | null;
  detalhe: Record<string, unknown> | null;
  ip: string | null;
  criado: Date;
  nome: string | null;
};

export async function listarAuditoria(filtro: { acao?: string; pagina: number }) {
  const params: unknown[] = [];
  let where = "";
  if (filtro.acao) {
    params.push(`${filtro.acao}%`);
    where = `WHERE a.acao LIKE $${params.length}`;
  }
  params.push(50, (filtro.pagina - 1) * 50);
  return q<LinhaAuditoria & { total: number }>(
    `SELECT a.id, a.acao, a.entidade, a.entidade_id, a.detalhe, a.ip, a.criado, u.nome, COUNT(*) OVER() AS total
       FROM auditoria a LEFT JOIN utilizadores u ON u.id = a.utilizador_id
       ${where} ORDER BY a.id DESC LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params
  );
}

export async function listarEmails(pagina: number) {
  return q<{ id: number; para: string; assunto: string; tipo: string; estado: string; erro: string | null; criado: Date; total: number }>(
    `SELECT id, para, assunto, tipo, estado, erro, criado, COUNT(*) OVER() AS total
       FROM email_log ORDER BY id DESC LIMIT 50 OFFSET $1`,
    [(pagina - 1) * 50]
  );
}

export const ACOES: Record<string, string> = {
  "sessao.entrar": "Início de sessão",
  "sessao.falha": "Tentativa de sessão falhada",
  "sessao.registo": "Registo de cliente",
  "sessao.recuperar": "Palavra-passe redefinida",
  "produto.criar": "Produto criado",
  "produto.editar": "Produto editado",
  "produto.apagar": "Produto apagado",
  "produto.foto": "Fotografia de produto",
  "categoria.criar": "Categoria criada",
  "categoria.editar": "Categoria editada",
  "categoria.apagar": "Categoria apagada",
  "encomenda.criar": "Encomenda submetida",
  "encomenda.estado": "Estado de encomenda alterado",
  "utilizador.criar": "Conta criada",
  "utilizador.editar": "Conta editada",
  "utilizador.apagar": "Conta apagada",
  "utilizador.senha": "Palavra-passe reposta",
  "documento.publicar": "Documento publicado",
  "documento.apagar": "Documento apagado",
  "recibo.publicar": "Folha de salário publicada",
  "recibo.apagar": "Folha de salário apagada",
  "ficheiro.descarregar": "Documento descarregado",
  "falta.registar": "Falta registada",
  "falta.apagar": "Falta apagada",
  "comunicado.enviar": "Comunicado enviado",
  "anuncio.guardar": "Anúncio guardado",
  "anuncio.apagar": "Anúncio apagado",
  "campanha.enviar": "Campanha enviada",
  "mensagem.responder": "Mensagem respondida",
  "definicoes.guardar": "Configurações alteradas",
  "relatorio.exportar": "Relatório exportado",
};
