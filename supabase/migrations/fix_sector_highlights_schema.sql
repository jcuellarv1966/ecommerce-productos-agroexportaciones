-- Migración para corregir el esquema de sector_highlights
-- Agrega TODAS las columnas que la aplicación espera
-- Versión idempotente: usa DROP IF EXISTS antes de CREATE

-- ============================================================
-- 1. SECTOR_HIGHLIGHTS - Agregar columnas faltantes
-- ============================================================
ALTER TABLE sector_highlights 
ADD COLUMN IF NOT EXISTS quarter TEXT NOT NULL DEFAULT 'Q1',
ADD COLUMN IF NOT EXISTS year INTEGER NOT NULL DEFAULT EXTRACT(YEAR FROM CURRENT_DATE)::INTEGER,
ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT TRUE,
ADD COLUMN IF NOT EXISTS total_exports_usd_bn NUMERIC(10,2),
ADD COLUMN IF NOT EXISTS growth_yoy NUMERIC(5,2),
ADD COLUMN IF NOT EXISTS top_product TEXT,
ADD COLUMN IF NOT EXISTS top_product_volume BIGINT,
ADD COLUMN IF NOT EXISTS top_product_growth NUMERIC(5,2),
ADD COLUMN IF NOT EXISTS active_companies INTEGER,
ADD COLUMN IF NOT EXISTS paita_teu BIGINT,
ADD COLUMN IF NOT EXISTS hass_tonnes BIGINT,
ADD COLUMN IF NOT EXISTS hass_growth NUMERIC(5,2),
ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

-- Índice compuesto para la query principal: quarter + year + is_active = true
CREATE INDEX IF NOT EXISTS idx_sector_highlights_quarter_year_active 
ON sector_highlights (quarter, year, is_active);

-- Constraints de validación (dropear si existen para recrear)
ALTER TABLE sector_highlights DROP CONSTRAINT IF EXISTS chk_sector_highlights_quarter;
ALTER TABLE sector_highlights 
ADD CONSTRAINT chk_sector_highlights_quarter 
CHECK (quarter IN ('Q1', 'Q2', 'Q3', 'Q4'));

ALTER TABLE sector_highlights DROP CONSTRAINT IF EXISTS chk_sector_highlights_year;
ALTER TABLE sector_highlights 
ADD CONSTRAINT chk_sector_highlights_year 
CHECK (year >= 2020 AND year <= 2030);

-- Unique constraint necesario para ON CONFLICT (quarter, year)
ALTER TABLE sector_highlights DROP CONSTRAINT IF EXISTS uq_sector_highlights_quarter_year;
ALTER TABLE sector_highlights 
ADD CONSTRAINT uq_sector_highlights_quarter_year 
UNIQUE (quarter, year);

-- Poblar/actualizar datos usando UPSERT (ON CONFLICT)
INSERT INTO sector_highlights (
  quarter, year, is_active,
  total_exports_usd_bn, growth_yoy,
  top_product, top_product_volume, top_product_growth,
  active_companies, paita_teu,
  hass_tonnes, hass_growth,
  created_at, updated_at
) VALUES
  ('Q1', 2026, true, 2.8, 9, 'Palta Hass', 18500, 7, 1560, 427490, 773000, 7, NOW(), NOW()),
  ('Q2', 2026, true, 3.1, 11, 'Palta Hass', 22000, 8, 1580, 450000, 810000, 8, NOW(), NOW()),
  ('Q3', 2026, true, 3.5, 10, 'Arándanos', 9500, 12, 1590, 465000, 830000, 7, NOW(), NOW()),
  ('Q4', 2026, true, 4.2, 12, 'Palta Hass', 28000, 10, 1600, 480000, 850000, 9, NOW(), NOW())
ON CONFLICT (quarter, year) DO UPDATE SET
  is_active = EXCLUDED.is_active,
  total_exports_usd_bn = EXCLUDED.total_exports_usd_bn,
  growth_yoy = EXCLUDED.growth_yoy,
  top_product = EXCLUDED.top_product,
  top_product_volume = EXCLUDED.top_product_volume,
  top_product_growth = EXCLUDED.top_product_growth,
  active_companies = EXCLUDED.active_companies,
  paita_teu = EXCLUDED.paita_teu,
  hass_tonnes = EXCLUDED.hass_tonnes,
  hass_growth = EXCLUDED.hass_growth,
  updated_at = NOW();


-- ============================================================
-- 2. SECTOR_INDICATORS - Crear tabla si no existe
-- ============================================================
CREATE TABLE IF NOT EXISTS sector_indicators (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  type TEXT NOT NULL,
  period TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  value_json JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Índice para sector_indicators (query: type + period + is_active)
CREATE INDEX IF NOT EXISTS idx_sector_indicators_type_period_active 
ON sector_indicators (type, period, is_active);

-- Constraint para period
ALTER TABLE sector_indicators DROP CONSTRAINT IF EXISTS chk_sector_indicators_period;
ALTER TABLE sector_indicators 
ADD CONSTRAINT chk_sector_indicators_period 
CHECK (period IN ('YTD', 'Q1', 'Q2', 'Q3', 'Q4', 'MONTHLY'));

-- Unique constraint necesario para ON CONFLICT (type, period)
ALTER TABLE sector_indicators DROP CONSTRAINT IF EXISTS uq_sector_indicators_type_period;
ALTER TABLE sector_indicators 
ADD CONSTRAINT uq_sector_indicators_type_period 
UNIQUE (type, period);

-- Poblar/actualizar sector_indicators usando UPSERT
INSERT INTO sector_indicators (type, period, is_active, value_json) VALUES
  ('exports', 'YTD', true, '{"total_usd_m": 487.2, "top_products": [{"product": "Palta Hass", "volume": 18500, "share": 32}, {"product": "Mango Kent", "volume": 12800, "share": 22}, {"product": "Espárragos", "volume": 9800, "share": 17}, {"product": "Arándanos", "volume": 7200, "share": 13}]}'::jsonb),
  ('producers', 'YTD', true, '{"total": 1560, "by_region": [{"region": "Piura", "count": 420}, {"region": "Ica", "count": 380}, {"region": "Lambayeque", "count": 290}, {"region": "Áncash", "count": 186}]}'::jsonb),
  ('transactions', 'YTD', true, '{"count": 3240, "usd_m": 32.4, "avg_per_transaction_usd_k": 9.9}'::jsonb)
ON CONFLICT (type, period) DO UPDATE SET
  is_active = EXCLUDED.is_active,
  value_json = EXCLUDED.value_json,
  updated_at = NOW();
