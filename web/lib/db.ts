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
