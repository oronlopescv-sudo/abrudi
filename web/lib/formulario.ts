/* Leitura segura de campos de formulário (tudo o que vem do cliente é validado). */

export type EstadoAcao = { ok: boolean; mensagem: string } | null;

export function texto(fd: FormData, nome: string, max = 500): string {
  return String(fd.get(nome) ?? "").trim().slice(0, max);
}

export function textoOuNull(fd: FormData, nome: string, max = 500): string | null {
  const v = texto(fd, nome, max);
  return v === "" ? null : v;
}

export function inteiro(fd: FormData, nome: string): number | null {
  const v = String(fd.get(nome) ?? "").trim().replace(/\s/g, "");
  if (!/^-?\d+$/.test(v)) return null;
  const n = Number(v);
  return Number.isSafeInteger(n) ? n : null;
}

export function marcado(fd: FormData, nome: string): boolean {
  const v = fd.get(nome);
  return v === "on" || v === "1" || v === "true";
}

export function dataValida(v: string | null): string | null {
  if (!v || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return null;
  const d = new Date(`${v}T12:00:00Z`);
  return Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== v ? null : v;
}

/** Aceita apenas caminhos internos ("/conta"), nunca outro domínio. */
export function caminhoSeguro(v: string | null | undefined, padrao: string): string {
  if (!v || !v.startsWith("/") || v.startsWith("//") || v.includes("\\")) return padrao;
  return v;
}

/** URL externo https ou caminho interno. */
export function urlSegura(v: string | null): string | null {
  if (!v) return null;
  if (v.startsWith("/") && !v.startsWith("//")) return v;
  try {
    const u = new URL(v);
    return u.protocol === "https:" || u.protocol === "http:" ? u.toString() : null;
  } catch {
    return null;
  }
}
