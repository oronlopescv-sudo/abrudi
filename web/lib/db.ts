import pg from 'pg';

const { Client } = pg;

// Ligação em produção vem do painel (DATABASE_URL); sem URL, cai para PG_* e
// depois para os valores de desenvolvimento local (localhost vazio).
function createClient() {
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (url) return new Client({ connectionString: url });
  return new Client({
    host: process.env.PGHOST || 'localhost',
    port: Number(process.env.PGPORT || 5432),
    user: process.env.PGUSER || 'postgres',
    password: process.env.PGPASSWORD ?? '',
    database: process.env.PGDATABASE || 'abrudi',
    connectionTimeoutMillis: 2000,
    statement_timeout: 2000,
  });
}

export async function getCategories() {
  const client = createClient();
  try {
    await client.connect();
    const result = await client.query(
      'SELECT id, slug, label, icon, image_path FROM categories ORDER BY id'
    );
    return result.rows;
  } catch (error) {
    console.error('Error fetching categories:', error);
    return [];
  } finally {
    try {
      await client.end();
    } catch {
      // ignore
    }
  }
}

export async function getProducts() {
  const client = createClient();
  try {
    await client.connect();
    const result = await client.query(`
      SELECT id, name, meta, price_cve as "priceCve", image_path as "imagePath" FROM products ORDER BY id
    `);
    return result.rows;
  } catch (error) {
    console.error('Error fetching products:', error);
    return [];
  } finally {
    try {
      await client.end();
    } catch {
      // ignore
    }
  }
}

export async function getAdvertisements() {
  const client = createClient();
  try {
    await client.connect();
    const result = await client.query(
      'SELECT id, title, image_path as "imagePath", url FROM advertisements WHERE active = true ORDER BY position'
    );
    return result.rows;
  } catch (error) {
    console.error('Error fetching advertisements:', error);
    return [];
  } finally {
    try {
      await client.end();
    } catch {
      // ignore
    }
  }
}

export async function addNewsletterSubscriber(email: string) {
  const client = createClient();
  try {
    await client.connect();
    await client.query(
      'INSERT INTO newsletter_subscribers (email) VALUES ($1) ON CONFLICT DO NOTHING',
      [email]
    );
    return true;
  } catch (error) {
    console.error('Error adding subscriber:', error);
    return false;
  } finally {
    try {
      await client.end();
    } catch {
      // ignore
    }
  }
}

/* ---------- Admin: categorias + utilizadores ---------- */

export type CategoriaLinha = {
  id: number;
  slug: string;
  label: string;
  icon: string | null;
  image_path: string | null;
};

export async function listarCategorias(): Promise<CategoriaLinha[] | undefined> {
  const client = createClient();
  try {
    await client.connect();
    const r = await client.query(
      'SELECT id, slug, label, icon, image_path FROM categories ORDER BY id'
    );
    return r.rows;
  } catch (error) {
    console.error('listarCategorias:', error);
    return undefined;
  } finally {
    try { await client.end(); } catch { /* ignore */ }
  }
}

export type Resultado = { ok: boolean; erro?: string };

export async function criarCategoria(c: { slug: string; label: string; icon?: string; imagePath?: string }): Promise<Resultado> {
  const client = createClient();
  try {
    await client.connect();
    await client.query(
      'INSERT INTO categories (slug, label, icon, image_path) VALUES ($1, $2, $3, $4)',
      [c.slug, c.label, c.icon || null, c.imagePath || null]
    );
    return { ok: true };
  } catch (error) {
    const msg = String((error as Error).message || '');
    return { ok: false, erro: msg.includes('unique') ? 'slug-existe' : msg.slice(0, 120) };
  } finally {
    try { await client.end(); } catch { /* ignore */ }
  }
}

export async function atualizarCategoria(
  id: number,
  c: { slug?: string; label?: string; icon?: string; imagePath?: string }
): Promise<Resultado> {
  const client = createClient();
  try {
    await client.connect();
    const r = await client.query(
      `UPDATE categories SET
         slug = COALESCE($2, slug),
         label = COALESCE($3, label),
         icon = COALESCE($4, icon),
         image_path = COALESCE($5, image_path)
       WHERE id = $1`,
      [id, c.slug ?? null, c.label ?? null, c.icon ?? null, c.imagePath ?? null]
    );
    if (r.rowCount === 0) return { ok: false, erro: 'nao-existe' };
    return { ok: true };
  } catch (error) {
    const msg = String((error as Error).message || '');
    return { ok: false, erro: msg.includes('unique') ? 'slug-existe' : msg.slice(0, 120) };
  } finally {
    try { await client.end(); } catch { /* ignore */ }
  }
}

export async function apagarCategoria(id: number): Promise<Resultado> {
  const client = createClient();
  try {
    await client.connect();
    const tem = await client.query('SELECT COUNT(*) AS n FROM products WHERE category_id = $1', [id]);
    if (Number(tem.rows[0].n) > 0) return { ok: false, erro: 'tem-produtos' };
    const r = await client.query('DELETE FROM categories WHERE id = $1', [id]);
    if (r.rowCount === 0) return { ok: false, erro: 'nao-existe' };
    return { ok: true };
  } catch (error) {
    return { ok: false, erro: String((error as Error).message || '').slice(0, 120) };
  } finally {
    try { await client.end(); } catch { /* ignore */ }
  }
}

/* ---------- Utilizadores (admins e funcionários) ---------- */

export type Utilizador = {
  id: number;
  nome: string;
  email: string;
  papel: 'admin' | 'funcionario';
  ativo: boolean;
  criado: string;
};

export async function listarUtilizadores(): Promise<Utilizador[] | undefined> {
  const client = createClient();
  try {
    await client.connect();
    const r = await client.query(
      'SELECT id, nome, email, papel, ativo, criado FROM utilizadores ORDER BY id'
    );
    return r.rows;
  } catch (error) {
    console.error('listarUtilizadores:', error);
    return undefined;
  } finally {
    try { await client.end(); } catch { /* ignore */ }
  }
}

export async function utilizadorPorEmail(email: string) {
  const client = createClient();
  try {
    await client.connect();
    const r = await client.query(
      'SELECT id, nome, email, papel, ativo, senha_hash FROM utilizadores WHERE email = $1',
      [email.toLowerCase()]
    );
    return r.rows[0] || null;
  } catch (error) {
    console.error('utilizadorPorEmail:', error);
    return null;
  } finally {
    try { await client.end(); } catch { /* ignore */ }
  }
}

export async function totalUtilizadores(): Promise<number> {
  const client = createClient();
  try {
    await client.connect();
    const r = await client.query('SELECT COUNT(*) AS n FROM utilizadores');
    return Number(r.rows[0].n);
  } catch {
    return -1;
  } finally {
    try { await client.end(); } catch { /* ignore */ }
  }
}

export async function criarUtilizador(u: { nome: string; email: string; papel: 'admin' | 'funcionario'; senhaHash: string }): Promise<Resultado> {
  const client = createClient();
  try {
    await client.connect();
    await client.query(
      'INSERT INTO utilizadores (nome, email, papel, senha_hash) VALUES ($1, $2, $3, $4)',
      [u.nome, u.email.toLowerCase(), u.papel, u.senhaHash]
    );
    return { ok: true };
  } catch (error) {
    const msg = String((error as Error).message || '');
    return { ok: false, erro: msg.includes('unique') ? 'email-existe' : msg.slice(0, 120) };
  } finally {
    try { await client.end(); } catch { /* ignore */ }
  }
}

export async function apagarUtilizador(id: number): Promise<Resultado> {
  const client = createClient();
  try {
    await client.connect();
    const r = await client.query('DELETE FROM utilizadores WHERE id = $1', [id]);
    if (r.rowCount === 0) return { ok: false, erro: 'nao-existe' };
    return { ok: true };
  } catch (error) {
    return { ok: false, erro: String((error as Error).message || '').slice(0, 120) };
  } finally {
    try { await client.end(); } catch { /* ignore */ }
  }
}

export async function contagemAdmins(): Promise<number> {
  const client = createClient();
  try {
    await client.connect();
    const r = await client.query("SELECT COUNT(*) AS n FROM utilizadores WHERE papel = 'admin' AND ativo");
    return Number(r.rows[0].n);
  } catch {
    return 0;
  } finally {
    try { await client.end(); } catch { /* ignore */ }
  }
}

/* ---------- Comunicados ---------- */

export type Comunicado = {
  id: number;
  titulo: string;
  enviados: number;
  falhas: number;
  criado: string;
};

export async function listarComunicados(): Promise<Comunicado[] | undefined> {
  const client = createClient();
  try {
    await client.connect();
    const r = await client.query(
      'SELECT id, titulo, enviados, falhas, criado FROM comunicados ORDER BY id DESC LIMIT 30'
    );
    return r.rows;
  } catch (error) {
    console.error('listarComunicados:', error);
    return undefined;
  } finally {
    try { await client.end(); } catch { /* ignore */ }
  }
}

export async function emailsFuncionarios(): Promise<string[] | undefined> {
  const client = createClient();
  try {
    await client.connect();
    const r = await client.query(
      "SELECT email FROM utilizadores WHERE papel = 'funcionario' AND ativo"
    );
    return r.rows.map((row) => row.email);
  } catch (error) {
    console.error('emailsFuncionarios:', error);
    return undefined;
  } finally {
    try { await client.end(); } catch { /* ignore */ }
  }
}

export async function registarComunicado(c: {
  titulo: string;
  texto: string;
  criadoPor: number;
  enviados: number;
  falhas: number;
}): Promise<Resultado> {
  const client = createClient();
  try {
    await client.connect();
    await client.query(
      'INSERT INTO comunicados (titulo, texto, criado_por, destinatarios, enviados, falhas) VALUES ($1, $2, $3, $4, $5, $6)',
      [c.titulo, c.texto, c.criadoPor, JSON.stringify([]), c.enviados, c.falhas]
    );
    return { ok: true };
  } catch (error) {
    return { ok: false, erro: String((error as Error).message || '').slice(0, 120) };
  } finally {
    try { await client.end(); } catch { /* ignore */ }
  }
}

export async function utilizadorPorId(id: number) {
  const client = createClient();
  try {
    await client.connect();
    const r = await client.query(
      'SELECT id, nome, email, papel, ativo FROM utilizadores WHERE id = $1',
      [id]
    );
    return r.rows[0] || null;
  } catch (error) {
    console.error('utilizadorPorId:', error);
    return null;
  } finally {
    try { await client.end(); } catch { /* ignore */ }
  }
}
