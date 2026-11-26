export type SP = Promise<Record<string, string | string[] | undefined>>;

export function um(v: string | string[] | undefined): string | undefined {
  const s = Array.isArray(v) ? v[0] : v;
  return s?.trim() || undefined;
}

export function pagina(v: string | string[] | undefined): number {
  const n = Number(um(v));
  return Number.isInteger(n) && n > 0 && n < 10000 ? n : 1;
}
