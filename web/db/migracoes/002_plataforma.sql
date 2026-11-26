-- 002: plataforma completa — perfis, catálogo alargado, ficheiros, encomendas,
-- mensagens, conteúdos, publicidade, recursos humanos e auditoria.
-- Só usa ADD ... IF NOT EXISTS / CREATE ... IF NOT EXISTS: seguro sobre a base de produção.

-- Ficheiros (fotografias públicas e documentos privados) guardados na própria base.
CREATE TABLE IF NOT EXISTS ficheiros (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(255) NOT NULL,
  mime VARCHAR(100) NOT NULL,
  tamanho INTEGER NOT NULL,
  dados BYTEA NOT NULL,
  privado BOOLEAN NOT NULL DEFAULT true,
  criado_por INTEGER REFERENCES utilizadores(id) ON DELETE SET NULL,
  criado TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Categorias: ordenar e desativar.
ALTER TABLE categories ADD COLUMN IF NOT EXISTS ativo BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE categories ADD COLUMN IF NOT EXISTS ordem INTEGER NOT NULL DEFAULT 0;
UPDATE categories SET ordem = id WHERE ordem = 0;

-- Produtos: ficha completa (PROMPT §4).
ALTER TABLE products ADD COLUMN IF NOT EXISTS descricao TEXT;
ALTER TABLE products ADD COLUMN IF NOT EXISTS sku VARCHAR(60);
ALTER TABLE products ADD COLUMN IF NOT EXISTS unidade VARCHAR(40);
ALTER TABLE products ADD COLUMN IF NOT EXISTS stock INTEGER;
ALTER TABLE products ADD COLUMN IF NOT EXISTS stock_minimo INTEGER;
ALTER TABLE products ADD COLUMN IF NOT EXISTS ativo BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE products ADD COLUMN IF NOT EXISTS destaque BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE products ADD COLUMN IF NOT EXISTS demo BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE products ADD COLUMN IF NOT EXISTS imagem_alt VARCHAR(200);
ALTER TABLE products ADD COLUMN IF NOT EXISTS entrega_info VARCHAR(200);
ALTER TABLE products ADD COLUMN IF NOT EXISTS atualizado TIMESTAMPTZ;
CREATE UNIQUE INDEX IF NOT EXISTS products_sku_unico ON products (lower(sku)) WHERE sku IS NOT NULL;
CREATE INDEX IF NOT EXISTS products_categoria ON products (category_id);

-- Os quatro produtos semeados a partir do desenho ficam identificados como demonstração.
UPDATE products SET demo = true, destaque = true
  WHERE sku IS NULL AND name IN ('Cimento Holcim', 'Tinta Dulux', 'Bloco de 11', 'Berbequim Bosch');
UPDATE products SET imagem_alt = 'Saco de cimento' WHERE name = 'Cimento Holcim' AND imagem_alt IS NULL;
UPDATE products SET imagem_alt = 'Balde de tinta' WHERE name = 'Tinta Dulux' AND imagem_alt IS NULL;
UPDATE products SET imagem_alt = 'Bloco de construção' WHERE name = 'Bloco de 11' AND imagem_alt IS NULL;
UPDATE products SET imagem_alt = 'Berbequim' WHERE name = 'Berbequim Bosch' AND imagem_alt IS NULL;

CREATE TABLE IF NOT EXISTS produto_fotos (
  id SERIAL PRIMARY KEY,
  produto_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  caminho VARCHAR(255) NOT NULL,
  alt VARCHAR(200),
  ordem INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS produto_fotos_produto ON produto_fotos (produto_id);

-- Utilizadores: todos os perfis do PROMPT §9 e dados de contacto.
ALTER TABLE utilizadores DROP CONSTRAINT IF EXISTS utilizadores_papel_check;
ALTER TABLE utilizadores ADD CONSTRAINT utilizadores_papel_check
  CHECK (papel IN ('admin', 'gestor', 'armazem', 'rh', 'funcionario', 'cliente'));
ALTER TABLE utilizadores ADD COLUMN IF NOT EXISTS telefone VARCHAR(40);
ALTER TABLE utilizadores ADD COLUMN IF NOT EXISTS morada TEXT;
ALTER TABLE utilizadores ADD COLUMN IF NOT EXISTS cargo VARCHAR(100);
ALTER TABLE utilizadores ADD COLUMN IF NOT EXISTS aceita_marketing BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE utilizadores ADD COLUMN IF NOT EXISTS ultimo_acesso TIMESTAMPTZ;
ALTER TABLE utilizadores ADD COLUMN IF NOT EXISTS atualizado TIMESTAMPTZ;
CREATE INDEX IF NOT EXISTS utilizadores_papel ON utilizadores (papel);

-- Encomendas (PROMPT §5).
CREATE TABLE IF NOT EXISTS contadores (
  chave VARCHAR(40) PRIMARY KEY,
  valor INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS encomendas (
  id SERIAL PRIMARY KEY,
  numero VARCHAR(20) NOT NULL UNIQUE,
  cliente_id INTEGER REFERENCES utilizadores(id) ON DELETE SET NULL,
  nome VARCHAR(120) NOT NULL,
  telefone VARCHAR(40) NOT NULL,
  email VARCHAR(200),
  metodo VARCHAR(20) NOT NULL CHECK (metodo IN ('entrega', 'recolha')),
  morada TEXT,
  notas TEXT,
  subtotal_cve INTEGER NOT NULL,
  entrega_cve INTEGER NOT NULL DEFAULT 0,
  total_cve INTEGER NOT NULL,
  estado VARCHAR(30) NOT NULL DEFAULT 'pendente' CHECK (estado IN
    ('pendente', 'confirmada', 'em_preparacao', 'pronta_recolha', 'enviada', 'entregue', 'cancelada')),
  token VARCHAR(64) NOT NULL,
  criado TIMESTAMPTZ NOT NULL DEFAULT now(),
  atualizado TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS encomendas_cliente ON encomendas (cliente_id);
CREATE INDEX IF NOT EXISTS encomendas_estado ON encomendas (estado);
CREATE INDEX IF NOT EXISTS encomendas_criado ON encomendas (criado DESC);

CREATE TABLE IF NOT EXISTS encomenda_itens (
  id SERIAL PRIMARY KEY,
  encomenda_id INTEGER NOT NULL REFERENCES encomendas(id) ON DELETE CASCADE,
  produto_id INTEGER REFERENCES products(id) ON DELETE SET NULL,
  nome VARCHAR(200) NOT NULL,
  sku VARCHAR(60),
  unidade VARCHAR(40),
  preco_cve INTEGER NOT NULL,
  quantidade INTEGER NOT NULL CHECK (quantidade > 0),
  total_cve INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS encomenda_itens_encomenda ON encomenda_itens (encomenda_id);

CREATE TABLE IF NOT EXISTS encomenda_historico (
  id SERIAL PRIMARY KEY,
  encomenda_id INTEGER NOT NULL REFERENCES encomendas(id) ON DELETE CASCADE,
  estado_anterior VARCHAR(30),
  estado_novo VARCHAR(30) NOT NULL,
  utilizador_id INTEGER REFERENCES utilizadores(id) ON DELETE SET NULL,
  nota TEXT,
  criado TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS encomenda_historico_encomenda ON encomenda_historico (encomenda_id);

-- Mensagens: contactos, pedidos de serviço e suporte dos portais.
CREATE TABLE IF NOT EXISTS mensagens (
  id SERIAL PRIMARY KEY,
  tipo VARCHAR(20) NOT NULL CHECK (tipo IN ('contacto', 'servico', 'suporte')),
  nome VARCHAR(120) NOT NULL,
  email VARCHAR(200) NOT NULL,
  telefone VARCHAR(40),
  assunto VARCHAR(200) NOT NULL,
  texto TEXT NOT NULL,
  utilizador_id INTEGER REFERENCES utilizadores(id) ON DELETE SET NULL,
  estado VARCHAR(20) NOT NULL DEFAULT 'nova' CHECK (estado IN ('nova', 'respondida', 'arquivada')),
  resposta TEXT,
  respondido_por INTEGER REFERENCES utilizadores(id) ON DELETE SET NULL,
  respondido_em TIMESTAMPTZ,
  criado TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS mensagens_estado ON mensagens (estado, criado DESC);

-- Configurações e conteúdos do website (chave/valor).
CREATE TABLE IF NOT EXISTS definicoes (
  chave VARCHAR(80) PRIMARY KEY,
  valor TEXT NOT NULL DEFAULT '',
  atualizado TIMESTAMPTZ NOT NULL DEFAULT now(),
  atualizado_por INTEGER REFERENCES utilizadores(id) ON DELETE SET NULL
);
-- Dados confirmados pela empresa (página de Facebook indicada pelo cliente).
INSERT INTO definicoes (chave, valor) VALUES
  ('empresa_nome', 'Abrudi LDA'),
  ('telefone', '+238 232 28 19'),
  ('morada', 'Vila Nova, Mindelo, São Vicente – Cabo Verde'),
  ('facebook', 'https://www.facebook.com/abrudidrogaria/'),
  ('entrega_ativa', '1'),
  ('recolha_ativa', '1'),
  ('sobre_texto', 'A ABRUDI é uma empresa especializada na comercialização de materiais de construção, oferecendo soluções completas para profissionais e particulares.')
ON CONFLICT (chave) DO NOTHING;

-- Publicidade: anúncio ao abrir o site e campanhas por email.
ALTER TABLE advertisements ALTER COLUMN image_path DROP NOT NULL;
ALTER TABLE advertisements ADD COLUMN IF NOT EXISTS texto TEXT;
ALTER TABLE advertisements ADD COLUMN IF NOT EXISTS botao_texto VARCHAR(60);
ALTER TABLE advertisements ADD COLUMN IF NOT EXISTS inicio DATE;
ALTER TABLE advertisements ADD COLUMN IF NOT EXISTS fim DATE;

CREATE TABLE IF NOT EXISTS campanhas (
  id SERIAL PRIMARY KEY,
  assunto VARCHAR(200) NOT NULL,
  texto TEXT NOT NULL,
  anuncio_id INTEGER REFERENCES advertisements(id) ON DELETE SET NULL,
  destinatarios INTEGER NOT NULL DEFAULT 0,
  enviados INTEGER NOT NULL DEFAULT 0,
  falhas INTEGER NOT NULL DEFAULT 0,
  criado_por INTEGER REFERENCES utilizadores(id) ON DELETE SET NULL,
  criado TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Histórico técnico dos emails (PROMPT §10).
CREATE TABLE IF NOT EXISTS email_log (
  id SERIAL PRIMARY KEY,
  para VARCHAR(200) NOT NULL,
  assunto VARCHAR(250) NOT NULL,
  tipo VARCHAR(40) NOT NULL,
  estado VARCHAR(20) NOT NULL,
  fornecedor_id VARCHAR(100),
  erro TEXT,
  criado TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS email_log_criado ON email_log (criado DESC);

-- Recursos humanos: tipos de falta, presenças, recibos e documentos.
CREATE TABLE IF NOT EXISTS tipos_falta (
  id SERIAL PRIMARY KEY,
  codigo VARCHAR(40) NOT NULL UNIQUE,
  nome VARCHAR(80) NOT NULL,
  ativo BOOLEAN NOT NULL DEFAULT true,
  ordem INTEGER NOT NULL DEFAULT 0
);
INSERT INTO tipos_falta (codigo, nome, ordem) VALUES
  ('presente', 'Presente', 1),
  ('falta_justificada', 'Falta justificada', 2),
  ('falta_injustificada', 'Falta injustificada', 3),
  ('ferias', 'Férias', 4),
  ('baixa_medica', 'Baixa médica', 5),
  ('feriado', 'Feriado', 6)
ON CONFLICT (codigo) DO NOTHING;

CREATE TABLE IF NOT EXISTS presencas (
  id SERIAL PRIMARY KEY,
  utilizador_id INTEGER NOT NULL REFERENCES utilizadores(id) ON DELETE CASCADE,
  data DATE NOT NULL,
  tipo_id INTEGER NOT NULL REFERENCES tipos_falta(id),
  justificacao TEXT,
  anexo_id INTEGER REFERENCES ficheiros(id) ON DELETE SET NULL,
  registado_por INTEGER REFERENCES utilizadores(id) ON DELETE SET NULL,
  criado TIMESTAMPTZ NOT NULL DEFAULT now(),
  atualizado TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (utilizador_id, data)
);

CREATE TABLE IF NOT EXISTS recibos (
  id SERIAL PRIMARY KEY,
  utilizador_id INTEGER NOT NULL REFERENCES utilizadores(id) ON DELETE RESTRICT,
  periodo DATE NOT NULL,
  ficheiro_id INTEGER NOT NULL REFERENCES ficheiros(id) ON DELETE RESTRICT,
  faltas JSONB NOT NULL DEFAULT '[]',
  notas TEXT,
  publicado_por INTEGER REFERENCES utilizadores(id) ON DELETE SET NULL,
  publicado_em TIMESTAMPTZ NOT NULL DEFAULT now(),
  email_estado VARCHAR(20)
);
CREATE INDEX IF NOT EXISTS recibos_utilizador ON recibos (utilizador_id, periodo DESC);

CREATE TABLE IF NOT EXISTS documentos (
  id SERIAL PRIMARY KEY,
  titulo VARCHAR(200) NOT NULL,
  categoria VARCHAR(60),
  -- Destinatário; NULL = todos os colaboradores.
  utilizador_id INTEGER REFERENCES utilizadores(id) ON DELETE CASCADE,
  ficheiro_id INTEGER NOT NULL REFERENCES ficheiros(id) ON DELETE RESTRICT,
  criado_por INTEGER REFERENCES utilizadores(id) ON DELETE SET NULL,
  criado TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Registo de auditoria (PROMPT §8 e §11).
CREATE TABLE IF NOT EXISTS auditoria (
  id SERIAL PRIMARY KEY,
  utilizador_id INTEGER REFERENCES utilizadores(id) ON DELETE SET NULL,
  acao VARCHAR(80) NOT NULL,
  entidade VARCHAR(40),
  entidade_id VARCHAR(40),
  detalhe JSONB,
  ip VARCHAR(64),
  criado TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS auditoria_criado ON auditoria (criado DESC);
