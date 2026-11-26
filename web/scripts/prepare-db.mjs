// Prepara a base de dados de produção: esquema + seed (idempotente).
// Corre com DATABASE_URL definido — ex:
//   DATABASE_URL=postgres://… node scripts/prepare-db.mjs
import pg from 'pg';

const url = process.env.DATABASE_URL;
if (!url) {
  console.error('DATABASE_URL não definido');
  process.exit(1);
}

const c = new pg.Client({ connectionString: url });
await c.connect();

await c.query(`
  CREATE TABLE IF NOT EXISTS categories (
    id SERIAL PRIMARY KEY,
    slug VARCHAR(50) UNIQUE NOT NULL,
    label VARCHAR(100) NOT NULL,
    image_path VARCHAR(255),
    icon VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS products (
    id SERIAL PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    category_id INTEGER REFERENCES categories(id),
    meta VARCHAR(100),
    price_cve INTEGER NOT NULL,
    image_path VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS uploads (
    id SERIAL PRIMARY KEY,
    filename VARCHAR(255) NOT NULL,
    path VARCHAR(255) NOT NULL,
    mime_type VARCHAR(100),
    size_bytes INTEGER,
    category VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS advertisements (
    id SERIAL PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    image_path VARCHAR(255) NOT NULL,
    url VARCHAR(500),
    active BOOLEAN DEFAULT true,
    position INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS newsletter_subscribers (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    subscribed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS utilizadores (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(120) NOT NULL,
    email VARCHAR(200) UNIQUE NOT NULL,
    papel VARCHAR(20) NOT NULL CHECK (papel IN ('admin','funcionario')),
    senha_hash TEXT NOT NULL,
    ativo BOOLEAN DEFAULT true,
    criado TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS comunicados (
    id SERIAL PRIMARY KEY,
    titulo VARCHAR(200) NOT NULL,
    texto TEXT NOT NULL,
    criado_por INTEGER REFERENCES utilizadores(id),
    destinatarios TEXT,
    enviados INTEGER DEFAULT 0,
    falhas INTEGER DEFAULT 0,
    criado TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  );
`);
console.log('tabelas: ok');

// Categorias e produtos com os rótulos do desenho (igual a lib/site-data.ts).
await c.query(`
  INSERT INTO categories (slug, label, image_path, icon) VALUES
    ('argamassas', 'Cimento e argamassas', '/img/cat-argamassas.jpg', 'house'),
    ('blocos', 'Tijolos e blocos', '/img/cat-blocos.jpg', 'bricks'),
    ('tintas', 'Tintas e vernizes', '/img/cat-tintas.jpg', 'roller'),
    ('ferramentas', 'Ferramentas', '/img/cat-ferramentas.jpg', 'wrench'),
    ('canalizacao', 'Canalização', '/img/cat-canalizacao.jpg', 'pipe'),
    ('eletrico', 'Material elétrico', '/img/cat-eletrico.jpg', 'plug'),
    ('revestimentos', 'Revestimentos e acabamentos', '/img/cat-revestimentos.jpg', 'tiles')
  ON CONFLICT (slug) DO NOTHING;
`);

const produtos = await c.query('SELECT COUNT(*) AS n FROM products');
if (Number(produtos.rows[0].n) === 0) {
  await c.query(`
    INSERT INTO products (name, category_id, meta, price_cve, image_path) VALUES
      ('Cimento Holcim', (SELECT id FROM categories WHERE slug = 'argamassas'), '50kg', 651, '/img/prod-cimento.png'),
      ('Tinta Dulux', (SELECT id FROM categories WHERE slug = 'tintas'), '15L', 5502, '/img/prod-tinta.png'),
      ('Bloco de 11', (SELECT id FROM categories WHERE slug = 'blocos'), '12x20x30cm', 94, '/img/prod-bloco.png'),
      ('Berbequim Bosch', (SELECT id FROM categories WHERE slug = 'ferramentas'), '750W', 8810, '/img/prod-berbequim.png');
  `);
  console.log('produtos: semeado (4)');
} else {
  console.log('produtos: já existia, sem seed');
}

const fin = await c.query('SELECT (SELECT COUNT(*) FROM categories) AS c, (SELECT COUNT(*) FROM products) AS p');
console.log(`estado final: ${fin.rows[0].c} categorias, ${fin.rows[0].p} produtos`);

await c.end();
console.log('BD preparada');
