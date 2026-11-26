import { q } from "@/lib/db";
import { utilizadorAtual } from "@/lib/sessao";
import { pode, type Modulo } from "@/lib/permissoes";
import { auditar } from "@/lib/dados/auditoria";
import { ESTADOS_ENCOMENDA, PAPEIS, type EstadoEncomenda } from "@/lib/textos";
import { diasDoMes, mesValido } from "@/lib/formatos";

type Linha = (string | number | null)[];

function csv(cabecalho: string[], linhas: Linha[]): string {
  const cel = (v: string | number | null) => {
    const s = v === null ? "" : String(v);
    // Evita fórmulas maliciosas ao abrir no Excel.
    const seguro = /^[=+\-@]/.test(s) ? `'${s}` : s;
    return /[";\n]/.test(seguro) ? `"${seguro.replace(/"/g, '""')}"` : seguro;
  };
  return "﻿" + [cabecalho, ...linhas].map((l) => l.map(cel).join(";")).join("\r\n");
}

const MODULOS: Record<string, Modulo> = { encomendas: "relatorios", produtos: "relatorios", clientes: "relatorios", newsletter: "relatorios", faltas: "faltas" };

export async function GET(req: Request, ctx: RouteContext<"/api/exportar/[tipo]">) {
  const { tipo } = await ctx.params;
  const u = await utilizadorAtual();
  const modulo = MODULOS[tipo];
  if (!u || !modulo || !pode(u.papel, modulo)) return new Response("Sem permissão", { status: 403 });
  const url = new URL(req.url);
  let conteudo: string;

  if (tipo === "encomendas") {
    const de = url.searchParams.get("de") || "2000-01-01";
    const ate = url.searchParams.get("ate") || "2999-12-31";
    const r = await q<{ numero: string; criado: Date; nome: string; telefone: string; email: string | null; metodo: string; estado: EstadoEncomenda; total_cve: number }>(
      "SELECT numero, criado, nome, telefone, email, metodo, estado, total_cve FROM encomendas WHERE criado >= $1::date AND criado < $2::date + 1 ORDER BY id",
      [de, ate]
    );
    conteudo = csv(["Número", "Data", "Cliente", "Telefone", "Email", "Método", "Estado", "Total (CVE)"],
      r.map((e) => [e.numero, e.criado.toISOString().slice(0, 16).replace("T", " "), e.nome, e.telefone, e.email, e.metodo, ESTADOS_ENCOMENDA[e.estado], e.total_cve]));
  } else if (tipo === "produtos") {
    const r = await q<{ id: number; name: string; sku: string | null; categoria: string | null; price_cve: number; unidade: string | null; stock: number | null; ativo: boolean }>(
      "SELECT p.id, p.name, p.sku, c.label AS categoria, p.price_cve, p.unidade, p.stock, p.ativo FROM products p LEFT JOIN categories c ON c.id = p.category_id ORDER BY p.id"
    );
    conteudo = csv(["ID", "Nome", "SKU", "Categoria", "Preço (CVE)", "Unidade", "Stock", "Ativo"],
      r.map((p) => [p.id, p.name, p.sku, p.categoria, p.price_cve, p.unidade, p.stock, p.ativo ? "sim" : "não"]));
  } else if (tipo === "clientes") {
    const r = await q<{ nome: string; email: string; telefone: string | null; papel: keyof typeof PAPEIS; ativo: boolean; aceita_marketing: boolean; criado: Date }>(
      "SELECT nome, email, telefone, papel, ativo, aceita_marketing, criado FROM utilizadores WHERE papel = 'cliente' ORDER BY nome"
    );
    conteudo = csv(["Nome", "Email", "Telefone", "Ativo", "Aceita publicidade", "Registo"],
      r.map((c) => [c.nome, c.email, c.telefone, c.ativo ? "sim" : "não", c.aceita_marketing ? "sim" : "não", c.criado.toISOString().slice(0, 10)]));
  } else if (tipo === "newsletter") {
    const r = await q<{ email: string; subscribed_at: Date }>("SELECT email, subscribed_at FROM newsletter_subscribers ORDER BY subscribed_at");
    conteudo = csv(["Email", "Subscrição"], r.map((s) => [s.email, s.subscribed_at.toISOString().slice(0, 10)]));
  } else {
    const mes = mesValido(url.searchParams.get("mes"));
    const r = await q<{ nome: string; data: string; tipo: string; justificacao: string | null }>(
      `SELECT u.nome, p.data, t.nome AS tipo, p.justificacao FROM presencas p JOIN utilizadores u ON u.id = p.utilizador_id
         JOIN tipos_falta t ON t.id = p.tipo_id WHERE p.data BETWEEN $1::date AND $2::date ORDER BY u.nome, p.data`,
      [`${mes}-01`, `${mes}-${diasDoMes(mes)}`]
    );
    conteudo = csv(["Funcionário", "Data", "Tipo", "Justificação"], r.map((f) => [f.nome, f.data, f.tipo, f.justificacao]));
  }

  await auditar(u.id, "relatorio.exportar", "relatorio", tipo, null, req.headers.get("x-forwarded-for"));
  return new Response(conteudo, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="abrudi-${tipo}-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "private, no-store",
    },
  });
}
