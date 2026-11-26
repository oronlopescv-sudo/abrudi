// Encomendas (PROMPT §5): numeração sequencial, preços calculados no servidor,
// histórico de estados e controlo de stock quando o produto o usa.
import "server-only";
import { padraoLike, q, q1, tx } from "../db";
import { tokenAleatorio, iguais } from "../auth";
import type { EstadoEncomenda } from "../textos";

export type ItemEncomenda = {
  id: number;
  produto_id: number | null;
  nome: string;
  sku: string | null;
  unidade: string | null;
  preco_cve: number;
  quantidade: number;
  total_cve: number;
};

export type Historico = {
  id: number;
  estado_anterior: EstadoEncomenda | null;
  estado_novo: EstadoEncomenda;
  nota: string | null;
  criado: Date;
  autor: string | null;
};

export type Encomenda = {
  id: number;
  numero: string;
  cliente_id: number | null;
  nome: string;
  telefone: string;
  email: string | null;
  metodo: "entrega" | "recolha";
  morada: string | null;
  notas: string | null;
  subtotal_cve: number;
  entrega_cve: number;
  total_cve: number;
  estado: EstadoEncomenda;
  token: string;
  criado: Date;
  atualizado: Date;
};

export type EncomendaCompleta = Encomenda & { itens: ItemEncomenda[]; historico: Historico[] };

export type NovaEncomenda = {
  clienteId: number | null;
  nome: string;
  telefone: string;
  email: string | null;
  metodo: "entrega" | "recolha";
  morada: string | null;
  notas: string | null;
  itens: { produtoId: number; quantidade: number }[];
  custoEntrega: number;
};

export type ResultadoCriacao = { ok: true; encomenda: EncomendaCompleta } | { ok: false; erro: string };

export async function criarEncomenda(n: NovaEncomenda): Promise<ResultadoCriacao> {
  const ids = [...new Set(n.itens.map((i) => i.produtoId))];
  try {
    return await tx(async (c) => {
      const produtos = await q<{ id: number; name: string; sku: string | null; unidade: string | null; price_cve: number; stock: number | null }>(
        `SELECT p.id, p.name, p.sku, p.unidade, p.price_cve, p.stock
           FROM products p LEFT JOIN categories cat ON cat.id = p.category_id
          WHERE p.id = ANY($1::int[]) AND p.ativo AND (cat.id IS NULL OR cat.ativo)
          FOR UPDATE OF p`,
        [ids],
        c
      );
      const porId = new Map(produtos.map((p) => [p.id, p]));
      const linhas: Omit<ItemEncomenda, "id">[] = [];
      for (const item of n.itens) {
        const p = porId.get(item.produtoId);
        if (!p) throw new ErroEncomenda("Um dos produtos já não está disponível. Reveja o carrinho.");
        if (p.stock !== null && p.stock < item.quantidade) {
          throw new ErroEncomenda(`Stock insuficiente para "${p.name}" (disponível: ${Math.max(p.stock, 0)}).`);
        }
        linhas.push({
          produto_id: p.id,
          nome: p.name,
          sku: p.sku,
          unidade: p.unidade,
          preco_cve: p.price_cve,
          quantidade: item.quantidade,
          total_cve: p.price_cve * item.quantidade,
        });
      }
      const subtotal = linhas.reduce((s, l) => s + l.total_cve, 0);
      const entrega = n.metodo === "entrega" ? n.custoEntrega : 0;
      const ano = new Date().getFullYear();
      const seq = await q1<{ valor: number }>(
        `INSERT INTO contadores (chave, valor) VALUES ($1, 1)
         ON CONFLICT (chave) DO UPDATE SET valor = contadores.valor + 1 RETURNING valor`,
        [`encomenda-${ano}`],
        c
      );
      const numero = `ENQ-${ano}-${String(seq!.valor).padStart(4, "0")}`;
      const enc = await q1<Encomenda>(
        `INSERT INTO encomendas (numero, cliente_id, nome, telefone, email, metodo, morada, notas, subtotal_cve, entrega_cve, total_cve, token)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12) RETURNING *`,
        [numero, n.clienteId, n.nome, n.telefone, n.email, n.metodo, n.metodo === "entrega" ? n.morada : null, n.notas, subtotal, entrega, subtotal + entrega, tokenAleatorio()],
        c
      );
      const itens: ItemEncomenda[] = [];
      for (const l of linhas) {
        const it = await q1<ItemEncomenda>(
          `INSERT INTO encomenda_itens (encomenda_id, produto_id, nome, sku, unidade, preco_cve, quantidade, total_cve)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
          [enc!.id, l.produto_id, l.nome, l.sku, l.unidade, l.preco_cve, l.quantidade, l.total_cve],
          c
        );
        itens.push(it!);
        await q("UPDATE products SET stock = stock - $2 WHERE id = $1 AND stock IS NOT NULL", [l.produto_id, l.quantidade], c);
      }
      await q(
        "INSERT INTO encomenda_historico (encomenda_id, estado_anterior, estado_novo, utilizador_id, nota) VALUES ($1, NULL, 'pendente', $2, $3)",
        [enc!.id, n.clienteId, "Encomenda submetida no site"],
        c
      );
      return { ok: true as const, encomenda: { ...enc!, itens, historico: [] } };
    });
  } catch (e) {
    if (e instanceof ErroEncomenda) return { ok: false, erro: e.message };
    throw e;
  }
}

class ErroEncomenda extends Error {}

export async function encomendaCompleta(where: { id?: number; numero?: string }): Promise<EncomendaCompleta | null> {
  const enc = where.id
    ? await q1<Encomenda>("SELECT * FROM encomendas WHERE id = $1", [where.id])
    : await q1<Encomenda>("SELECT * FROM encomendas WHERE numero = $1", [where.numero]);
  if (!enc) return null;
  const [itens, historico] = await Promise.all([
    q<ItemEncomenda>("SELECT * FROM encomenda_itens WHERE encomenda_id = $1 ORDER BY id", [enc.id]),
    q<Historico>(
      `SELECT h.id, h.estado_anterior, h.estado_novo, h.nota, h.criado, u.nome AS autor
         FROM encomenda_historico h LEFT JOIN utilizadores u ON u.id = h.utilizador_id
        WHERE h.encomenda_id = $1 ORDER BY h.id`,
      [enc.id]
    ),
  ]);
  return { ...enc, itens, historico };
}

/** Acesso de convidado: número + token do link, ou número + email/telefone usados na encomenda. */
export function tokenCorreto(enc: Encomenda, token: string | undefined): boolean {
  return Boolean(token) && iguais(token!, enc.token);
}

export async function procurarParaAcompanhar(numero: string, contacto: string): Promise<Encomenda | null> {
  const enc = await q1<Encomenda>("SELECT * FROM encomendas WHERE numero = $1", [numero.trim().toUpperCase()]);
  if (!enc) return null;
  const c = contacto.trim().toLowerCase();
  const digitos = (s: string) => s.replace(/\D/g, "");
  const porEmail = enc.email && enc.email.toLowerCase() === c;
  const porTelefone = digitos(c).length >= 7 && digitos(enc.telefone).endsWith(digitos(c).slice(-7));
  return porEmail || porTelefone ? enc : null;
}

export async function encomendasDoCliente(clienteId: number) {
  return q<Encomenda & { artigos: number }>(
    `SELECT e.*, (SELECT COALESCE(SUM(quantidade), 0) FROM encomenda_itens i WHERE i.encomenda_id = e.id) AS artigos
       FROM encomendas e WHERE e.cliente_id = $1 ORDER BY e.id DESC`,
    [clienteId]
  );
}

export type FiltroEncomendas = { estado?: string; q?: string; de?: string; ate?: string; pagina: number };

export async function listarEncomendas(f: FiltroEncomendas) {
  const cond: string[] = [];
  const params: unknown[] = [];
  if (f.estado) {
    params.push(f.estado);
    cond.push(`e.estado = $${params.length}`);
  }
  if (f.q) {
    params.push(padraoLike(f.q));
    const i = params.length;
    cond.push(`(e.numero ILIKE $${i} OR e.nome ILIKE $${i} OR e.telefone ILIKE $${i} OR e.email ILIKE $${i})`);
  }
  if (f.de) {
    params.push(f.de);
    cond.push(`e.criado >= $${params.length}::date`);
  }
  if (f.ate) {
    params.push(f.ate);
    cond.push(`e.criado < ($${params.length}::date + 1)`);
  }
  params.push(25, (f.pagina - 1) * 25);
  const linhas = await q<Encomenda & { total: number }>(
    `SELECT e.*, COUNT(*) OVER() AS total FROM encomendas e
      ${cond.length ? `WHERE ${cond.join(" AND ")}` : ""}
      ORDER BY e.id DESC LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params
  );
  return { itens: linhas, total: linhas[0]?.total ?? 0 };
}

/** Muda o estado, regista o histórico e repõe o stock ao cancelar (ou retira ao reativar). */
export async function mudarEstado(id: number, novo: EstadoEncomenda, uid: number, nota: string | null) {
  return tx(async (c) => {
    const atual = await q1<Encomenda>("SELECT * FROM encomendas WHERE id = $1 FOR UPDATE", [id], c);
    if (!atual) return { ok: false as const, erro: "A encomenda já não existe." };
    if (atual.estado === novo) return { ok: false as const, erro: "A encomenda já está nesse estado." };
    const itens = await q<{ produto_id: number | null; quantidade: number }>(
      "SELECT produto_id, quantidade FROM encomenda_itens WHERE encomenda_id = $1",
      [id],
      c
    );
    const sinal = novo === "cancelada" ? 1 : atual.estado === "cancelada" ? -1 : 0;
    if (sinal !== 0) {
      for (const it of itens) {
        if (it.produto_id) {
          await q("UPDATE products SET stock = stock + $2 WHERE id = $1 AND stock IS NOT NULL", [it.produto_id, sinal * it.quantidade], c);
        }
      }
    }
    await q("UPDATE encomendas SET estado = $2, atualizado = now() WHERE id = $1", [id, novo], c);
    await q(
      "INSERT INTO encomenda_historico (encomenda_id, estado_anterior, estado_novo, utilizador_id, nota) VALUES ($1, $2, $3, $4, $5)",
      [id, atual.estado, novo, uid, nota],
      c
    );
    return { ok: true as const, encomenda: { ...atual, estado: novo } };
  });
}

/** Marca uma encomenda como pago e regista no cálculo mensal. */
export async function marcarComoPago(id: number, uid: number, metodo_pagamento: string = "dinheiro") {
  return tx(async (c) => {
    const e = await q1<{ cliente_id: number | null; total_cve: number; pago_em: Date | null }>(
      "SELECT cliente_id, total_cve, pago_em FROM encomendas WHERE id = $1 FOR UPDATE",
      [id],
      c
    );
    if (!e) return { ok: false as const, erro: "A encomenda já não existe." };
    if (e.pago_em) return { ok: false as const, erro: "Esta encomenda já foi marcada como paga." };

    // Registar pagamento
    const agora = new Date();
    await q(
      "UPDATE encomendas SET estado = $2, pago_em = $3, pago_por = $4, metodo_pagamento = $5, atualizado = now() WHERE id = $1",
      [id, "pago", agora, uid, metodo_pagamento],
      c
    );

    // Atualizar cálculo mensal (se houver cliente associado)
    if (e.cliente_id) {
      const mes = new Date(agora.getFullYear(), agora.getMonth(), 1);
      await q(
        `INSERT INTO calculo_mensal (cliente_id, mes, total_cve, num_pedidos)
         VALUES ($1, $2, $3, 1)
         ON CONFLICT (cliente_id, mes) DO UPDATE
         SET total_cve = calculo_mensal.total_cve + $3, num_pedidos = calculo_mensal.num_pedidos + 1,
             atualizado = now()`,
        [e.cliente_id, mes, e.total_cve],
        c
      );
    }

    // Registar no histórico
    await q(
      "INSERT INTO encomenda_historico (encomenda_id, estado_anterior, estado_novo, utilizador_id, nota) VALUES ($1, 'confirmada', 'pago', $2, 'Marcar como pago')",
      [id, uid],
      c
    );

    return { ok: true as const };
  });
}

/** Registar reembolso de uma encomenda paga. */
export async function registarReembolso(id: number, valor_cve: number, motivo: string | null, uid: number) {
  return tx(async (c) => {
    const e = await q1<{ cliente_id: number | null; total_cve: number; pago_em: Date | null; estado: string }>(
      "SELECT cliente_id, total_cve, pago_em, estado FROM encomendas WHERE id = $1 FOR UPDATE",
      [id],
      c
    );
    if (!e) return { ok: false as const, erro: "A encomenda já não existe." };
    if (!e.pago_em) return { ok: false as const, erro: "Apenas encomendas pagas podem ser reembolsadas." };
    if (valor_cve > e.total_cve) return { ok: false as const, erro: "Valor de reembolso não pode exceder o total da encomenda." };

    // Registar reembolso
    await q(
      "INSERT INTO reembolsos (encomenda_id, valor_cve, motivo, registado_por) VALUES ($1, $2, $3, $4)",
      [id, valor_cve, motivo, uid],
      c
    );

    // Atualizar cálculo mensal (deduzir o valor reembolsado)
    if (e.cliente_id) {
      const mes = new Date(e.pago_em);
      mes.setDate(1);
      await q(
        `UPDATE calculo_mensal SET total_cve = total_cve - $2, atualizado = now()
         WHERE cliente_id = $1 AND mes = $3`,
        [e.cliente_id, valor_cve, mes],
        c
      );
    }

    // Se for reembolso total, marcar como reembolsado
    if (valor_cve === e.total_cve) {
      await q("UPDATE encomendas SET estado = 'reembolsado' WHERE id = $1", [id], c);
    }

    return { ok: true as const };
  });
}

/** Obter cálculo mensal de um cliente. */
export async function calculoMensalCliente(clienteId: number, mes: string): Promise<{ total_cve: number; num_pedidos: number }> {
  const resultado = await q1<{ total_cve: number; num_pedidos: number }>(
    "SELECT total_cve, num_pedidos FROM calculo_mensal WHERE cliente_id = $1 AND mes = $2::date",
    [clienteId, `${mes}-01`]
  );
  return resultado ?? { total_cve: 0, num_pedidos: 0 };
}

/** Listar todos os cálculos mensais de um cliente (últimos 12 meses). */
export async function historicoCálculosCliente(clienteId: number) {
  return q<{ mes: string; total_cve: number; num_pedidos: number }>(
    `SELECT to_char(mes, 'YYYY-MM') AS mes, total_cve, num_pedidos
     FROM calculo_mensal WHERE cliente_id = $1
     ORDER BY mes DESC LIMIT 12`,
    [clienteId]
  );
}
