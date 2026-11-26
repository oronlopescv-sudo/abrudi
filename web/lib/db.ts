import "server-only";
import pg from "pg";

// COUNT/SUM chegam como número; DATE fica "AAAA-MM-DD" (sem deslocações de fuso).
pg.types.setTypeParser(20, (v) => Number(v));
pg.types.setTypeParser(1082, (v) => v);

const global = globalThis as unknown as { __abrudiPool?: pg.Pool };

function configuracao(): pg.PoolConfig {
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  const base: pg.PoolConfig = url
    ? { connectionString: url }
    : {
        host: process.env.PGHOST || "localhost",
        port: Number(process.env.PGPORT || 5432),
        user: process.env.PGUSER || "postgres",
        password: process.env.PGPASSWORD ?? "",
        database: process.env.PGDATABASE || "abrudi",
      };
  return { ...base, max: 10, connectionTimeoutMillis: 5000, idleTimeoutMillis: 30000, statement_timeout: 15000 };
}

export function pool(): pg.Pool {
  if (!global.__abrudiPool) {
    const p = new pg.Pool(configuracao());
    p.on("error", (e) => console.error("[bd] ligação perdida:", e.message));
    global.__abrudiPool = p;
  }
  return global.__abrudiPool;
}

export type Ligacao = pg.Pool | pg.PoolClient;

export async function q<T>(sql: string, params: unknown[] = [], ligacao: Ligacao = pool()): Promise<T[]> {
  const r = await ligacao.query(sql, params);
  return r.rows as T[];
}

export async function q1<T>(sql: string, params: unknown[] = [], ligacao: Ligacao = pool()): Promise<T | null> {
  const linhas = await q<T>(sql, params, ligacao);
  return linhas[0] ?? null;
}

/** Executa várias operações numa transação; reverte tudo se alguma falhar. */
export async function tx<T>(fn: (c: pg.PoolClient) => Promise<T>): Promise<T> {
  const c = await pool().connect();
  try {
    await c.query("BEGIN");
    const r = await fn(c);
    await c.query("COMMIT");
    return r;
  } catch (e) {
    await c.query("ROLLBACK").catch(() => {});
    throw e;
  } finally {
    c.release();
  }
}

/** Escapa % e _ para pesquisas com ILIKE. */
export function padraoLike(texto: string): string {
  return `%${texto.replace(/[\\%_]/g, (m) => `\\${m}`)}%`;
}
