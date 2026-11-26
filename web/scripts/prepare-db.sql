-- Esquema + seed idempotente (igual a scripts/prepare-db.mjs).
-- Correr com: psql -d <base> -f prepare-db.sql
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

INSERT INTO categories (slug, label, image_path, icon) VALUES
  ('argamassas', 'Cimento e argamassas', '/img/cat-argamassas.jpg', 'house'),
  ('blocos', 'Tijolos e blocos', '/img/cat-blocos.jpg', 'bricks'),
  ('tintas', 'Tintas e vernizes', '/img/cat-tintas.jpg', 'roller'),
  ('ferramentas', 'Ferramentas', '/img/cat-ferramentas.jpg', 'wrench'),
  ('canalizacao', 'Canalização', '/img/cat-canalizacao.jpg', 'pipe'),
  ('eletrico', 'Material elétrico', '/img/cat-eletrico.jpg', 'plug'),
  ('revestimentos', 'Revestimentos e acabamentos', '/img/cat-revestimentos.jpg', 'tiles')
ON CONFLICT (slug) DO NOTHING;

INSERT INTO products (name, category_id, meta, price_cve, image_path)
SELECT 'Cimento Holcim', c.id, '50kg', 651, '/img/prod-cimento.png'
  FROM categories c WHERE c.slug = 'argamassas'
  AND NOT EXISTS (SELECT 1 FROM products);
INSERT INTO products (name, category_id, meta, price_cve, image_path)
SELECT 'Tinta Dulux', c.id, '15L', 5502, '/img/prod-tinta.png'
  FROM categories c WHERE c.slug = 'tintas'
  AND NOT EXISTS (SELECT 1 FROM products);
INSERT INTO products (name, category_id, meta, price_cve, image_path)
SELECT 'Bloco de 11', c.id, '12x20x30cm', 94, '/img/prod-bloco.png'
  FROM categories c WHERE c.slug = 'blocos'
  AND NOT EXISTS (SELECT 1 FROM products);
INSERT INTO products (name, category_id, meta, price_cve, image_path)
SELECT 'Berbequim Bosch', c.id, '750W', 8810, '/img/prod-berbequim.png'
  FROM categories c WHERE c.slug = 'ferramentas'
  AND NOT EXISTS (SELECT 1 FROM products);
