// Indicadores reais do dashboard (PROMPT §8): nada é inventado; sem dados mostra-se o estado vazio.
import "server-only";
import { q, q1 } from "../db";
import { somarMeses, mesAtual } from "../formatos";

export type Indicadores = {
  encomendas: number;
  pendentes: number;
  clientes: number;
  colaboradores: number;
  produtosAtivos: number;
  stockBaixo: number;
  mensagensNovas: number;
};

export async function indicadores(): Promise<Indicadores> {
  const r = await q1<Indicadores>(
    `SELECT
       (SELECT COUNT(*) FROM encomendas) AS encomendas,
       (SELECT COUNT(*) FROM encomendas WHERE estado = 'pendente') AS pendentes,
       (SELECT COUNT(*) FROM utilizadores WHERE papel = 'cliente' AND ativo) AS clientes,
       (SELECT COUNT(*) FROM utilizadores WHERE papel <> 'cliente' AND ativo) AS colaboradores,
       (SELECT COUNT(*) FROM products WHERE ativo) AS "produtosAtivos",
       (SELECT COUNT(*) FROM products WHERE ativo AND stock IS NOT NULL AND stock <= COALESCE(stock_minimo, 0)) AS "stockBaixo",
       (SELECT COUNT(*) FROM mensagens WHERE estado = 'nova') AS "mensagensNovas"`
  );
  return r!;
}

export type Mes = { mes: string; encomendas: number; volume: number };

/** Encomendas e volume (CVE) por mês, sem contar as canceladas. */
export async function encomendasPorMes(meses: number): Promise<Mes[]> {
  const fim = mesAtual();
  const inicio = somarMeses(fim, -(meses - 1));
  const linhas = await q<Mes>(
    `SELECT to_char(date_trunc('month', criado AT TIME ZONE 'Atlantic/Cape_Verde'), 'YYYY-MM') AS mes,
            COUNT(*) AS encomendas, COALESCE(SUM(total_cve), 0) AS volume
       FROM encomendas
      WHERE estado <> 'cancelada' AND criado AT TIME ZONE 'Atlantic/Cape_Verde' >= $1::date
      GROUP BY 1 ORDER BY 1`,
    [`${inicio}-01`]
  );
  const porMes = new Map(linhas.map((l) => [l.mes, l]));
  return Array.from({ length: meses }, (_, i) => {
    const m = somarMeses(inicio, i);
    return porMes.get(m) ?? { mes: m, encomendas: 0, volume: 0 };
  });
}

export async function contadoresMenu() {
  try {
    return await q1<{ pendentes: number; mensagens: number }>(
      `SELECT (SELECT COUNT(*) FROM encomendas WHERE estado = 'pendente') AS pendentes,
              (SELECT COUNT(*) FROM mensagens WHERE estado = 'nova') AS mensagens`
    );
  } catch {
    return null;
  }
}
