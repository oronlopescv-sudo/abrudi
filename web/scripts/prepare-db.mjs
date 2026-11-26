// Aplica as migrações de db/migracoes por ordem, uma única vez cada (idempotente).
// Corre no arranque do contentor (Dockerfile) e localmente:
//   DATABASE_URL=postgres://… node scripts/prepare-db.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';

const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
const config = url
  ? { connectionString: url }
  : {
      host: process.env.PGHOST || 'localhost',
      port: Number(process.env.PGPORT || 5432),
      user: process.env.PGUSER || 'postgres',
      password: process.env.PGPASSWORD ?? '',
      database: process.env.PGDATABASE || 'abrudi',
    };

const pasta = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'db', 'migracoes');
const ficheiros = fs.readdirSync(pasta).filter((f) => /^\d+_.+\.sql$/.test(f)).sort();

const c = new pg.Client({ ...config, connectionTimeoutMillis: 5000 });
await c.connect();
try {
  // Impede duas instâncias de migrarem ao mesmo tempo.
  await c.query('SELECT pg_advisory_lock(727001)');
  await c.query(`CREATE TABLE IF NOT EXISTS schema_migrations (
    versao VARCHAR(100) PRIMARY KEY,
    aplicada TIMESTAMPTZ NOT NULL DEFAULT now()
  )`);
  const feitas = new Set((await c.query('SELECT versao FROM schema_migrations')).rows.map((r) => r.versao));

  for (const f of ficheiros) {
    if (feitas.has(f)) continue;
    const sql = fs.readFileSync(path.join(pasta, f), 'utf8');
    try {
      await c.query('BEGIN');
      await c.query(sql);
      await c.query('INSERT INTO schema_migrations (versao) VALUES ($1)', [f]);
      await c.query('COMMIT');
      console.log(`migração aplicada: ${f}`);
    } catch (e) {
      await c.query('ROLLBACK').catch(() => {});
      console.error(`migração falhou: ${f}: ${e.message}`);
      process.exitCode = 1;
      break;
    }
  }

  const fim = await c.query(
    'SELECT (SELECT COUNT(*) FROM categories) AS c, (SELECT COUNT(*) FROM products) AS p, (SELECT COUNT(*) FROM schema_migrations) AS m'
  );
  console.log(`estado: ${fim.rows[0].c} categorias, ${fim.rows[0].p} produtos, ${fim.rows[0].m} migrações`);
} finally {
  await c.query('SELECT pg_advisory_unlock(727001)').catch(() => {});
  await c.end();
}
