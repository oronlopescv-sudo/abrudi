-- 003: Gerador de fichas de salário — campos para cálculos automáticos.
-- Transforma o módulo de upload de PDF para geração automática de fichas.

-- Estender tabela recibos com dados de cálculo (valores em centavos: CVE × 100).
ALTER TABLE recibos ADD COLUMN IF NOT EXISTS bruto_cve INTEGER;
ALTER TABLE recibos ADD COLUMN IF NOT EXISTS horas_normais NUMERIC(8, 2) DEFAULT 0;
ALTER TABLE recibos ADD COLUMN IF NOT EXISTS horas_extraordinarias NUMERIC(8, 2) DEFAULT 0;
ALTER TABLE recibos ADD COLUMN IF NOT EXISTS premios_cve INTEGER DEFAULT 0;
ALTER TABLE recibos ADD COLUMN IF NOT EXISTS subsidios_cve INTEGER DEFAULT 0;

-- Descontos e contribuições
ALTER TABLE recibos ADD COLUMN IF NOT EXISTS cotizacoes_cve INTEGER DEFAULT 0;
ALTER TABLE recibos ADD COLUMN IF NOT EXISTS retencao_fonte_cve INTEGER DEFAULT 0;
ALTER TABLE recibos ADD COLUMN IF NOT EXISTS outro_desconto_cve INTEGER DEFAULT 0;
ALTER TABLE recibos ADD COLUMN IF NOT EXISTS outro_desconto_descricao VARCHAR(200);

-- Resultados
ALTER TABLE recibos ADD COLUMN IF NOT EXISTS liquido_cve INTEGER;

-- Flexibilizar ficheiro_id (NULL quando gerado automaticamente)
ALTER TABLE recibos DROP CONSTRAINT IF EXISTS recibos_ficheiro_id_fkey;
ALTER TABLE recibos ADD CONSTRAINT recibos_ficheiro_id_fkey
  FOREIGN KEY (ficheiro_id) REFERENCES ficheiros(id) ON DELETE SET NULL;

-- Rastreabilidade
ALTER TABLE recibos ADD COLUMN IF NOT EXISTS gerado_automatico BOOLEAN DEFAULT false;
ALTER TABLE recibos ADD COLUMN IF NOT EXISTS versao_pdf INTEGER DEFAULT 1;

-- Índice para consultas rápidas por utilizador
CREATE INDEX IF NOT EXISTS recibos_utilizador_periodo ON recibos (utilizador_id, periodo DESC);
