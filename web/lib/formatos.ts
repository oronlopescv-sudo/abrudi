/* Formatação para Cabo Verde: escudos (CVE) e datas na hora de Cabo Verde. */

const FUSO = "Atlantic/Cape_Verde";

/** "CVE 5 502" com espaço não separável. */
export function formatCve(valor: number): string {
  return "CVE " + String(Math.round(valor)).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

function comoData(d: Date | string): Date {
  return d instanceof Date ? d : new Date(d.length === 10 ? `${d}T12:00:00Z` : d);
}

export function dataCurta(d: Date | string | null | undefined): string {
  if (!d) return "—";
  return new Intl.DateTimeFormat("pt-PT", { timeZone: FUSO, day: "2-digit", month: "2-digit", year: "numeric" }).format(comoData(d));
}

export function dataHora(d: Date | string | null | undefined): string {
  if (!d) return "—";
  return new Intl.DateTimeFormat("pt-PT", {
    timeZone: FUSO,
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(comoData(d));
}

/** "2026-11" ou "2026-11-01" → "novembro de 2026". */
export function mesAno(periodo: string): string {
  const [a, m] = periodo.split("-").map(Number);
  return new Intl.DateTimeFormat("pt-PT", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(a, m - 1, 1)));
}

/** Mês atual em Cabo Verde, "AAAA-MM". */
export function mesAtual(): string {
  const p = new Intl.DateTimeFormat("en-CA", { timeZone: FUSO, year: "numeric", month: "2-digit" }).format(new Date());
  return p.slice(0, 7);
}

/** Valida "AAAA-MM"; devolve o mês atual se for inválido. */
export function mesValido(valor: string | undefined | null): string {
  return valor && /^\d{4}-(0[1-9]|1[0-2])$/.test(valor) ? valor : mesAtual();
}

export function somarMeses(mes: string, n: number): string {
  const [a, m] = mes.split("-").map(Number);
  const d = new Date(Date.UTC(a, m - 1 + n, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}

export function diasDoMes(mes: string): number {
  const [a, m] = mes.split("-").map(Number);
  return new Date(Date.UTC(a, m, 0)).getUTCDate();
}
