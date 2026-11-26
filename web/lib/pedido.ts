import "server-only";
import { headers } from "next/headers";

/** URL pública do site para links em emails. Defina SITE_URL em produção. */
export async function urlBase(): Promise<string> {
  const env = process.env.SITE_URL?.trim().replace(/\/+$/, "");
  if (env) return env;
  const h = await headers();
  const host = h.get("x-forwarded-host") || h.get("host") || "localhost:3000";
  const local = /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host);
  const proto = h.get("x-forwarded-proto") || (local ? "http" : "https");
  return `${proto}://${host}`;
}

export async function ipDoPedido(): Promise<string> {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "local";
}

/* Limitador de tentativas em memória (uma instância). */
const registos = new Map<string, number[]>();

export function excedeuLimite(chave: string, maximo: number, janelaMs: number): boolean {
  const agora = Date.now();
  const lista = (registos.get(chave) ?? []).filter((t) => agora - t < janelaMs);
  registos.set(chave, lista);
  if (registos.size > 5000) registos.clear();
  return lista.length >= maximo;
}

export function contarTentativa(chave: string) {
  const lista = registos.get(chave) ?? [];
  lista.push(Date.now());
  registos.set(chave, lista);
}

export function limparTentativas(chave: string) {
  registos.delete(chave);
}
