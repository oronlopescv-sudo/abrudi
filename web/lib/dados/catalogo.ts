// Categorias e produtos (PROMPT §4): leitura pública e gestão no painel.
import "server-only";
import { cache } from "react";
import { padraoLike, q, q1, tx } from "../db";

export type Categoria = {
  id: number;
  slug: string;
  nome: string;
  icone: string | null;
  imagem: string | null;
  ativo: boolean;
  ordem: number;
  produtos?: number;
};

export type Produto = {
  id: number;
  nome: string;
  meta: string | null;
  descricao: string | null;
  preco: number;
  unidade: string | null;
  imagem: string | null;
  imagemAlt: string | null;
  sku: string | null;
  stock: number | null;
  stockMinimo: number | null;
  ativo: boolean;
  destaque: boolean;
  demo: boolean;
  entregaInfo: string | null;
  categoriaId: number | null;
  categoriaSlug: string | null;
  categoriaNome: string | null;
};

export type Foto = { id: number; caminho: string; alt: string | null; ordem: number };

const COLUNAS_PRODUTO = `p.id, p.name AS nome, p.meta, p.descricao, p.price_cve AS preco, p.unidade, p.image_path AS imagem,
  p.imagem_alt AS "imagemAlt", p.sku, p.stock, p.stock_minimo AS "stockMinimo", p.ativo, p.destaque, p.demo,
  p.entrega_info AS "entregaInfo", p.category_id AS "categoriaId", c.slug AS "categoriaSlug", c.label AS "categoriaNome"`;

const COLUNAS_CATEGORIA = `c.id, c.slug, c.label AS nome, c.icon AS icone, c.image_path AS imagem, c.ativo, c.ordem`;

/* ---------- Público ---------- */

export const categoriasAtivas = cache(async (): Promise<Categoria[]> => {
  return q<Categoria>(`SELECT ${COLUNAS_CATEGORIA} FROM categories c WHERE c.ativo ORDER BY c.ordem, c.id`);
});

export async function produtosDestaque(limite = 8): Promise<Produto[]> {
  return q<Produto>(
    `SELECT ${COLUNAS_PRODUTO} FROM products p LEFT JOIN categories c ON c.id = p.category_id
      WHERE p.ativo AND p.destaque AND (c.id IS NULL OR c.ativo)
      ORDER BY p.demo, p.id DESC LIMIT $1`,
    [limite]
  );
}

export const ORDENS = {
  nome: "Nome (A–Z)",
  "preco-asc": "Preço: mais baixo",
  "preco-desc": "Preço: mais alto",
  recentes: "Mais recentes",
} as const;
export type Ordem = keyof typeof ORDENS;

const SQL_ORDEM: Record<Ordem, string> = {
  nome: "p.name ASC, p.id",
  "preco-asc": "p.price_cve ASC, p.name",
  "preco-desc": "p.price_cve DESC, p.name",
  recentes: "p.created_at DESC, p.id DESC",
};

export type Pesquisa = { q?: string; categoria?: string; min?: number; max?: number; ordem: Ordem; pagina: number };

export const POR_PAGINA = 12;

export async function pesquisarProdutos(f: Pesquisa): Promise<{ itens: Produto[]; total: number }> {
  const cond = ["p.ativo", "(c.id IS NULL OR c.ativo)"];
  const params: unknown[] = [];
  if (f.q) {
    params.push(padraoLike(f.q));
    const i = params.length;
    cond.push(`(p.name ILIKE $${i} OR p.meta ILIKE $${i} OR p.descricao ILIKE $${i} OR p.sku ILIKE $${i} OR c.label ILIKE $${i})`);
  }
  if (f.categoria) {
    params.push(f.categoria);
    cond.push(`c.slug = $${params.length}`);
  }
  if (f.min !== undefined) {
    params.push(f.min);
    cond.push(`p.price_cve >= $${params.length}`);
  }
  if (f.max !== undefined) {
    params.push(f.max);
    cond.push(`p.price_cve <= $${params.length}`);
  }
  params.push(POR_PAGINA, (f.pagina - 1) * POR_PAGINA);
  const linhas = await q<Produto & { total: number }>(
    `SELECT ${COLUNAS_PRODUTO}, COUNT(*) OVER() AS total
       FROM products p LEFT JOIN categories c ON c.id = p.category_id
      WHERE ${cond.join(" AND ")}
      ORDER BY ${SQL_ORDEM[f.ordem]}
      LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params
  );
  return { itens: linhas, total: linhas[0]?.total ?? 0 };
}

export async function produtoPublico(id: number): Promise<(Produto & { fotos: Foto[] }) | null> {
  const p = await q1<Produto>(
    `SELECT ${COLUNAS_PRODUTO} FROM products p LEFT JOIN categories c ON c.id = p.category_id
      WHERE p.id = $1 AND p.ativo AND (c.id IS NULL OR c.ativo)`,
    [id]
  );
  if (!p) return null;
  return { ...p, fotos: await fotosDoProduto(id) };
}

/** Dados atuais para validar o carrinho (preço e disponibilidade vêm sempre do servidor). */
export async function produtosParaCarrinho(ids: number[]): Promise<Produto[]> {
  if (ids.length === 0) return [];
  return q<Produto>(
    `SELECT ${COLUNAS_PRODUTO} FROM products p LEFT JOIN categories c ON c.id = p.category_id
      WHERE p.id = ANY($1::int[]) AND p.ativo AND (c.id IS NULL OR c.ativo)`,
    [ids]
  );
}

export async function fotosDoProduto(id: number): Promise<Foto[]> {
  return q<Foto>("SELECT id, caminho, alt, ordem FROM produto_fotos WHERE produto_id = $1 ORDER BY ordem, id", [id]);
}

/* ---------- Painel: categorias ---------- */

export async function todasCategorias(): Promise<Categoria[]> {
  return q<Categoria>(
    `SELECT ${COLUNAS_CATEGORIA}, (SELECT COUNT(*) FROM products p WHERE p.category_id = c.id) AS produtos
       FROM categories c ORDER BY c.ordem, c.id`
  );
}

export async function categoriaPorId(id: number): Promise<Categoria | null> {
  return q1<Categoria>(`SELECT ${COLUNAS_CATEGORIA} FROM categories c WHERE c.id = $1`, [id]);
}

export function slugDe(texto: string): string {
  return texto
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 50);
}

export type DadosCategoria = { nome: string; slug: string; icone: string | null; imagem: string | null; ordem: number; ativo: boolean };

export async function gravarCategoria(id: number | null, d: DadosCategoria): Promise<{ ok: true; id: number } | { ok: false; erro: string }> {
  try {
    if (id) {
      const r = await q1<{ id: number }>(
        `UPDATE categories SET label = $2, slug = $3, icon = $4, image_path = COALESCE($5, image_path), ordem = $6, ativo = $7
          WHERE id = $1 RETURNING id`,
        [id, d.nome, d.slug, d.icone, d.imagem, d.ordem, d.ativo]
      );
      return r ? { ok: true, id: r.id } : { ok: false, erro: "A categoria já não existe." };
    }
    const r = await q1<{ id: number }>(
      "INSERT INTO categories (label, slug, icon, image_path, ordem, ativo) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id",
      [d.nome, d.slug, d.icone, d.imagem, d.ordem, d.ativo]
    );
    return { ok: true, id: r!.id };
  } catch (e) {
    if ((e as { code?: string }).code === "23505") return { ok: false, erro: "Já existe uma categoria com esse identificador." };
    throw e;
  }
}

export async function apagarCategoria(id: number): Promise<{ ok: boolean; erro?: string }> {
  const n = await q1<{ n: number }>("SELECT COUNT(*) AS n FROM products WHERE category_id = $1", [id]);
  if ((n?.n ?? 0) > 0) return { ok: false, erro: "A categoria tem produtos. Mova-os ou desative a categoria." };
  await q("DELETE FROM categories WHERE id = $1", [id]);
  return { ok: true };
}

/* ---------- Painel: produtos ---------- */

export type FiltroProdutosAdmin = { q?: string; categoria?: number; estado?: "ativos" | "inativos" | "stock"; pagina: number };

export async function listarProdutosAdmin(f: FiltroProdutosAdmin): Promise<{ itens: Produto[]; total: number }> {
  const cond: string[] = [];
  const params: unknown[] = [];
  if (f.q) {
    params.push(padraoLike(f.q));
    cond.push(`(p.name ILIKE $${params.length} OR p.sku ILIKE $${params.length})`);
  }
  if (f.categoria) {
    params.push(f.categoria);
    cond.push(`p.category_id = $${params.length}`);
  }
  if (f.estado === "ativos") cond.push("p.ativo");
  if (f.estado === "inativos") cond.push("NOT p.ativo");
  if (f.estado === "stock") cond.push("p.stock IS NOT NULL AND p.stock <= COALESCE(p.stock_minimo, 0)");
  params.push(25, (f.pagina - 1) * 25);
  const linhas = await q<Produto & { total: number }>(
    `SELECT ${COLUNAS_PRODUTO}, COUNT(*) OVER() AS total
       FROM products p LEFT JOIN categories c ON c.id = p.category_id
      ${cond.length ? `WHERE ${cond.join(" AND ")}` : ""}
      ORDER BY p.id DESC LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params
  );
  return { itens: linhas, total: linhas[0]?.total ?? 0 };
}

export async function produtoAdmin(id: number): Promise<(Produto & { fotos: Foto[] }) | null> {
  const p = await q1<Produto>(
    `SELECT ${COLUNAS_PRODUTO} FROM products p LEFT JOIN categories c ON c.id = p.category_id WHERE p.id = $1`,
    [id]
  );
  return p ? { ...p, fotos: await fotosDoProduto(id) } : null;
}

export type DadosProduto = {
  nome: string;
  descricao: string | null;
  meta: string | null;
  categoriaId: number | null;
  sku: string | null;
  preco: number;
  unidade: string | null;
  stock: number | null;
  stockMinimo: number | null;
  ativo: boolean;
  destaque: boolean;
  entregaInfo: string | null;
  imagemAlt: string | null;
};

export async function gravarProduto(id: number | null, d: DadosProduto): Promise<{ ok: true; id: number } | { ok: false; erro: string }> {
  const valores = [d.nome, d.descricao, d.meta, d.categoriaId, d.sku, d.preco, d.unidade, d.stock, d.stockMinimo, d.ativo, d.destaque, d.entregaInfo, d.imagemAlt];
  try {
    if (id) {
      const r = await q1<{ id: number }>(
        `UPDATE products SET name = $2, descricao = $3, meta = $4, category_id = $5, sku = $6, price_cve = $7, unidade = $8,
            stock = $9, stock_minimo = $10, ativo = $11, destaque = $12, entrega_info = $13, imagem_alt = $14, atualizado = now()
          WHERE id = $1 RETURNING id`,
        [id, ...valores]
      );
      return r ? { ok: true, id: r.id } : { ok: false, erro: "O produto já não existe." };
    }
    const r = await q1<{ id: number }>(
      `INSERT INTO products (name, descricao, meta, category_id, sku, price_cve, unidade, stock, stock_minimo, ativo, destaque, entrega_info, imagem_alt)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13) RETURNING id`,
      valores
    );
    return { ok: true, id: r!.id };
  } catch (e) {
    if ((e as { code?: string }).code === "23505") return { ok: false, erro: "Já existe um produto com essa referência (SKU)." };
    throw e;
  }
}

export async function apagarProduto(id: number) {
  await q("DELETE FROM products WHERE id = $1", [id]);
}

/** Acrescenta uma fotografia; a primeira passa a ser a principal. */
export async function adicionarFoto(produtoId: number, caminho: string, alt: string | null) {
  await tx(async (c) => {
    const ordem = await q1<{ m: number }>("SELECT COALESCE(MAX(ordem), 0) + 1 AS m FROM produto_fotos WHERE produto_id = $1", [produtoId], c);
    await q("INSERT INTO produto_fotos (produto_id, caminho, alt, ordem) VALUES ($1, $2, $3, $4)", [produtoId, caminho, alt, ordem!.m], c);
    await q("UPDATE products SET image_path = COALESCE(image_path, $2) WHERE id = $1", [produtoId, caminho], c);
  });
}

export async function definirFotoPrincipal(produtoId: number, fotoId: number) {
  await q(
    "UPDATE products SET image_path = (SELECT caminho FROM produto_fotos WHERE id = $2 AND produto_id = $1) WHERE id = $1 AND EXISTS (SELECT 1 FROM produto_fotos WHERE id = $2 AND produto_id = $1)",
    [produtoId, fotoId]
  );
}

export async function removerFoto(produtoId: number, fotoId: number) {
  await tx(async (c) => {
    const f = await q1<{ caminho: string }>("DELETE FROM produto_fotos WHERE id = $1 AND produto_id = $2 RETURNING caminho", [fotoId, produtoId], c);
    if (!f) return;
    // Se era a principal, passa a principal a fotografia seguinte (ou nenhuma).
    await q(
      `UPDATE products SET image_path = (SELECT caminho FROM produto_fotos WHERE produto_id = $1 ORDER BY ordem, id LIMIT 1)
        WHERE id = $1 AND image_path = $2`,
      [produtoId, f.caminho],
      c
    );
  });
}
