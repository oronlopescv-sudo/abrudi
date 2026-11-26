-- 004: Integração de pagamentos em encomendas.
-- Estados expandidos e rastreabilidade de pagamentos para cálculo mensal.

-- Expandir estados de encomenda
ALTER TABLE encomendas DROP CONSTRAINT IF EXISTS encomendas_estado_check;
ALTER TABLE encomendas ADD CONSTRAINT encomendas_estado_check
  CHECK (estado IN ('pendente', 'confirmada', 'em_preparacao', 'pronta_recolha',
                    'enviada', 'entregue', 'pago', 'reembolsado', 'cancelada'));

-- Rastreabilidade de pagamento
ALTER TABLE encomendas ADD COLUMN IF NOT EXISTS pago_em TIMESTAMPTZ;
ALTER TABLE encomendas ADD COLUMN IF NOT EXISTS pago_por INTEGER REFERENCES utilizadores(id) ON DELETE SET NULL;
ALTER TABLE encomendas ADD COLUMN IF NOT EXISTS metodo_pagamento VARCHAR(40) DEFAULT 'dinheiro';

-- Histórico de reembolsos
CREATE TABLE IF NOT EXISTS reembolsos (
  id SERIAL PRIMARY KEY,
  encomenda_id INTEGER NOT NULL REFERENCES encomendas(id) ON DELETE CASCADE,
  valor_cve INTEGER NOT NULL,
  motivo VARCHAR(200),
  registado_por INTEGER REFERENCES utilizadores(id) ON DELETE SET NULL,
  criado TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS reembolsos_encomenda ON reembolsos (encomenda_id);

-- Tabela para cálculo mensal por cliente
CREATE TABLE IF NOT EXISTS calculo_mensal (
  id SERIAL PRIMARY KEY,
  cliente_id INTEGER NOT NULL REFERENCES utilizadores(id) ON DELETE CASCADE,
  mes DATE NOT NULL,
  total_cve INTEGER NOT NULL,
  num_pedidos INTEGER DEFAULT 0,
  atualizado TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (cliente_id, mes)
);
CREATE INDEX IF NOT EXISTS calculo_mensal_cliente_mes ON calculo_mensal (cliente_id, mes DESC);

-- Índices para busca rápida de pedidos pagos
CREATE INDEX IF NOT EXISTS encomendas_pago_em ON encomendas (pago_em DESC) WHERE pago_em IS NOT NULL;
CREATE INDEX IF NOT EXISTS encomendas_cliente_pago ON encomendas (cliente_id, pago_em DESC) WHERE pago_em IS NOT NULL;
