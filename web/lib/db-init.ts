import pg from 'pg';
import path from 'path';
import { spawnSync } from 'child_process';
import fs from 'fs';

const { Client } = pg;

const dataDir = path.join(process.cwd(), '.data');
const binDir = path.join(process.cwd(), 'node_modules', '@embedded-postgres', 'darwin-arm64', 'native', 'bin');

async function initDatabase() {
  try {
    // Check if data directory exists and has been initialized
    const pgVersionFile = path.join(dataDir, 'PG_VERSION');

    if (!fs.existsSync(pgVersionFile)) {
      console.log('Initializing PostgreSQL data directory...');
      const initdb = path.join(binDir, 'initdb');
      const initResult = spawnSync(initdb, ['-D', dataDir, '-U', 'postgres', '-w'], {
        stdio: 'pipe',
        encoding: 'utf8',
      });

      if (initResult.status !== 0) {
        console.error('initdb failed:', initResult.stderr);
      }
    }

    // Start PostgreSQL server
    const pgCtl = path.join(binDir, 'pg_ctl');
    const startResult = spawnSync(pgCtl, ['start', '-D', dataDir, '-l', path.join(dataDir, 'server.log')], {
      stdio: 'pipe',
      encoding: 'utf8',
    });

    if (startResult.status !== 0 && !startResult.stderr?.includes('already running')) {
      console.error('pg_ctl start failed:', startResult.stderr);
    }

    // Wait for server to start
    await new Promise(resolve => setTimeout(resolve, 2000));

    const client = new Client({
      host: 'localhost',
      port: 5432,
      user: 'postgres',
      password: '',
      database: 'postgres',
    });

    await client.connect();

    // Create abrudi database
    try {
      await client.query('CREATE DATABASE abrudi');
      console.log('Database abrudi created');
    } catch (err: unknown) {
      if (err instanceof Error && err.message.includes('already exists')) {
        console.log('Database abrudi already exists');
      } else {
        throw err;
      }
    }

    await client.end();

    // Connect to abrudi database and create schema
    const abrudiClient = new Client({
      host: 'localhost',
      port: 5432,
      user: 'postgres',
      password: '',
      database: 'abrudi',
    });

    await abrudiClient.connect();

    // Create tables
    await abrudiClient.query(`
      CREATE TABLE IF NOT EXISTS categories (
        id SERIAL PRIMARY KEY,
        slug VARCHAR(50) UNIQUE NOT NULL,
        label VARCHAR(100) NOT NULL,
        image_path VARCHAR(255),
        icon VARCHAR(50),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await abrudiClient.query(`
      CREATE TABLE IF NOT EXISTS products (
        id SERIAL PRIMARY KEY,
        name VARCHAR(200) NOT NULL,
        category_id INTEGER REFERENCES categories(id),
        meta VARCHAR(100),
        price_cve INTEGER NOT NULL,
        image_path VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await abrudiClient.query(`
      CREATE TABLE IF NOT EXISTS uploads (
        id SERIAL PRIMARY KEY,
        filename VARCHAR(255) NOT NULL,
        path VARCHAR(255) NOT NULL,
        mime_type VARCHAR(100),
        size_bytes INTEGER,
        category VARCHAR(50),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await abrudiClient.query(`
      CREATE TABLE IF NOT EXISTS advertisements (
        id SERIAL PRIMARY KEY,
        title VARCHAR(200) NOT NULL,
        image_path VARCHAR(255) NOT NULL,
        url VARCHAR(500),
        active BOOLEAN DEFAULT true,
        position INTEGER,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await abrudiClient.query(`
      CREATE TABLE IF NOT EXISTS newsletter_subscribers (
        id SERIAL PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        subscribed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Seed categories if empty
    const categoriesResult = await abrudiClient.query('SELECT COUNT(*) FROM categories');
    if (parseInt(categoriesResult.rows[0].count) === 0) {
      await abrudiClient.query(`
        INSERT INTO categories (slug, label, icon, image_path) VALUES
        ('argamassas', 'Argamassas', 'cement', '/img/cat-argamassas.jpg'),
        ('blocos', 'Blocos', 'cube', '/img/cat-blocos.jpg'),
        ('tintas', 'Tintas', 'paint', '/img/cat-tintas.jpg'),
        ('ferramentas', 'Ferramentas', 'wrench', '/img/cat-ferramentas.jpg'),
        ('canalizacao', 'Canalização', 'pipe', '/img/cat-canalizacao.jpg'),
        ('eletrico', 'Elétrico', 'lightning', '/img/cat-eletrico.jpg'),
        ('revestimentos', 'Revestimentos', 'tiles', '/img/cat-revestimentos.jpg')
      `);
      console.log('Categories seeded');
    }

    // Seed products if empty
    const productsResult = await abrudiClient.query('SELECT COUNT(*) FROM products');
    if (parseInt(productsResult.rows[0].count) === 0) {
      const catResult = await abrudiClient.query('SELECT id FROM categories WHERE slug = $1', ['argamassas']);
      const argamassasId = catResult.rows[0]?.id;

      if (argamassasId) {
        await abrudiClient.query(`
          INSERT INTO products (name, category_id, meta, price_cve, image_path) VALUES
          ('Cimento Holcim 50kg', $1, 'Cimento cinzento', 651, '/img/prod-cimento.png'),
          ('Tinta Dulux 15L', (SELECT id FROM categories WHERE slug = 'tintas'), 'Tinta acrílica', 5502, '/img/prod-tinta.png'),
          ('Bloco de 11 12x20x30cm', (SELECT id FROM categories WHERE slug = 'blocos'), 'Unidade', 94, '/img/prod-bloco.png'),
          ('Berbequim Bosch 750W', (SELECT id FROM categories WHERE slug = 'ferramentas'), 'Broca, 13mm', 8810, '/img/prod-berbequim.png')
        `, [argamassasId]);
        console.log('Products seeded');
      }
    }

    await abrudiClient.end();
    console.log('Database initialized successfully');
  } catch (error) {
    console.error('Database initialization failed:', error);
    process.exit(1);
  }
}

export { initDatabase, dataDir, binDir };
