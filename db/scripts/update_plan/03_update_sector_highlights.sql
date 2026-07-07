-- ============================================================
-- SCRIPT 03: Actualización de indicadores sectoriales
-- Fecha: Julio 2026
-- ============================================================
--
-- Fuentes verificables:
--   • ComexPerú / SUNAT – Áncash 5to lugar exportaciones 2025
--     https://ancashnoticias.com/2026/03/04/ancash-fue-el-quinto-
--     departamento-con-las-mayores-exportaciones-del-peru-en-2025/
--   • ADEX Data Trade / SEDIR – Palta orgánica 2025
--     https://www.agroperu.pe/ancash-se-consolida-como-la-principal-
--     region-exportadora-de-palta-organica/
--   • Fluctuante – Agroexportaciones Región Áncash 2024
--     https://fluctuante.com/agroexportaciones-peruanas/2024/10/17/
--     agroexportaciones-region-ancash-2024/
--   • INEI – Compendio Estadístico Áncash 2025
--     https://www.gob.pe/institucion/inei/informes-publicaciones/
--     7665361-ancash-compendio-estadistico-2025
--   • ADEX Data Trade – Ranking nacional Q1 2026
-- ============================================================

BEGIN;

-- ============================================================
-- 1. VERIFICAR EXISTENCIA DE LA TABLA Y CONSTRAINTS
-- ============================================================
CREATE TABLE IF NOT EXISTS public.sector_highlights (
  id                    UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  quarter               TEXT NOT NULL,
  year                  SMALLINT NOT NULL,
  title                 TEXT NOT NULL,
  value                 NUMERIC(12, 2),
  unit                  TEXT,
  growth                NUMERIC(6, 2),
  source                TEXT,
  product               TEXT,
  total_exports_usd_bn  NUMERIC(6, 2),
  growth_yoy            NUMERIC(6, 2),
  top_product           TEXT,
  top_product_volume    NUMERIC(12, 2),
  top_product_growth    NUMERIC(6, 2),
  active_companies      INTEGER,
  paita_teu             NUMERIC(12, 2),
  hass_tonnes           NUMERIC(12, 2),
  hass_growth           NUMERIC(6, 2),
  is_active             BOOLEAN NOT NULL DEFAULT TRUE,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Asegurar constraint único (puede no existir si la tabla fue creada previamente)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'sector_highlights_quarter_year_title_key'
      AND conrelid = 'public.sector_highlights'::regclass
  ) THEN
    ALTER TABLE public.sector_highlights
      ADD CONSTRAINT sector_highlights_quarter_year_title_key
      UNIQUE (quarter, year, title);
  END IF;

  -- Eliminar check constraint previo sobre quarter si existe (valores muy restrictivos)
  IF EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'chk_sector_highlights_quarter'
      AND conrelid = 'public.sector_highlights'::regclass
  ) THEN
    ALTER TABLE public.sector_highlights
      DROP CONSTRAINT chk_sector_highlights_quarter;
  END IF;
END $$;

-- ============================================================
-- 2. HIGHLIGHT: Resumen anual Áncash 2025
-- Datos: ComexPerú / SUNAT - Áncash 5to lugar, US$6,738M
-- Sector agropecuario: US$352M
-- Arándanos: US$103M líder agroexportador no tradicional
-- ============================================================
INSERT INTO public.sector_highlights
  (quarter, year, title, value, unit, growth, source, product,
   total_exports_usd_bn, growth_yoy, top_product, top_product_volume,
   top_product_growth, active_companies, is_active)
VALUES
  ('FY', 2025,
   'Áncash 2025 — 5to lugar en exportaciones nacionales',
   6738, 'millones USD', 8.6,
   'ComexPerú / SUNAT — https://ancashnoticias.com/2026/03/04/ancash-fue-el-quinto-departamento-con-las-mayores-exportaciones-del-peru-en-2025/',
   'Arándanos frescos',
   6.74, 8.6, 'Arándanos frescos', 103.00,
   1.9, 1856, TRUE)
ON CONFLICT (quarter, year, title) DO UPDATE SET
  value                = EXCLUDED.value,
  growth               = EXCLUDED.growth,
  source               = EXCLUDED.source,
  total_exports_usd_bn = EXCLUDED.total_exports_usd_bn,
  growth_yoy           = EXCLUDED.growth_yoy,
  top_product          = EXCLUDED.top_product,
  top_product_volume   = EXCLUDED.top_product_volume,
  top_product_growth   = EXCLUDED.top_product_growth,
  is_active            = TRUE,
  updated_at           = NOW();

-- ============================================================
-- 3. HIGHLIGHT: Palta orgánica Áncash 2025
-- Datos: ADEX Data Trade / SEDIR - AgroPerú
-- 7,252.86 ton, US$15.8M FOB (ene-nov 2025)
-- 45% de participación nacional
-- ============================================================
INSERT INTO public.sector_highlights
  (quarter, year, title, value, unit, growth, source, product,
   total_exports_usd_bn, growth_yoy, top_product, top_product_volume,
   top_product_growth, active_companies, is_active)
VALUES
  ('FY', 2025,
   'Palta orgánica Áncash — Líder nacional por 5to año consecutivo',
   15823433.78, 'USD FOB', 0,
   'ADEX Data Trade / SEDIR — https://www.agroperu.pe/ancash-se-consolida-como-la-principal-region-exportadora-de-palta-organica/',
   'Palta orgánica',
   0.016, 0, 'Palta orgánica Áncash', 7252.86,
   45, 2934, TRUE)
ON CONFLICT (quarter, year, title) DO UPDATE SET
  value                = EXCLUDED.value,
  growth               = EXCLUDED.growth,
  source               = EXCLUDED.source,
  product              = EXCLUDED.product,
  top_product          = EXCLUDED.top_product,
  top_product_volume   = EXCLUDED.top_product_volume,
  top_product_growth   = EXCLUDED.top_product_growth,
  is_active            = TRUE,
  updated_at           = NOW();

-- ============================================================
-- 4. HIGHLIGHT: Agroexportaciones Áncash ene-ago 2024
-- Datos: Fluctuante — US$230M total, +22%
-- ============================================================
INSERT INTO public.sector_highlights
  (quarter, year, title, value, unit, growth, source, product,
   total_exports_usd_bn, growth_yoy, top_product, top_product_volume,
   top_product_growth, is_active)
VALUES
  ('H1-Q3', 2024,
   'Agroexportaciones Áncash ene-ago 2024 — US$230M (+22%)',
   230, 'millones USD', 22.0,
   'Fluctuante — https://fluctuante.com/agroexportaciones-peruanas/2024/10/17/agroexportaciones-region-ancash-2024/',
   'Mango / Palta',
   0.23, 22.0, 'Mango', 60.00,
   67.0, TRUE)
ON CONFLICT (quarter, year, title) DO UPDATE SET
  value                = EXCLUDED.value,
  growth               = EXCLUDED.growth,
  source               = EXCLUDED.source,
  total_exports_usd_bn = EXCLUDED.total_exports_usd_bn,
  growth_yoy           = EXCLUDED.growth_yoy,
  top_product          = EXCLUDED.top_product,
  top_product_volume   = EXCLUDED.top_product_volume,
  top_product_growth   = EXCLUDED.top_product_growth,
  is_active            = TRUE,
  updated_at           = NOW();

-- ============================================================
-- 5. HIGHLIGHT: Desglose de productos agroexportación Áncash 2024
-- Datos: Fluctuante (ene-ago 2024)
-- ============================================================
INSERT INTO public.sector_highlights
  (quarter, year, title, value, unit, growth, source, product, is_active)
VALUES
  ('H1-Q3', 2024, 'Mango Áncash — US$60M (+67%) ene-ago 2024', 60, 'millones USD', 67.0,
   'Fluctuante', 'Mango Kent', TRUE),
  ('H1-Q3', 2024, 'Palta Áncash — US$60M (+3%) ene-ago 2024', 60, 'millones USD', 3.0,
   'Fluctuante', 'Palta Hass', TRUE),
  ('H1-Q3', 2024, 'Arándanos Áncash — US$43M (+26%) ene-ago 2024', 43, 'millones USD', 26.0,
   'Fluctuante', 'Arándanos', TRUE),
  ('H1-Q3', 2024, 'Arvejas Áncash — US$20M (+54%) ene-ago 2024', 20, 'millones USD', 54.0,
   'Fluctuante', 'Arveja verde', TRUE),
  ('H1-Q3', 2024, 'Espárragos Áncash — US$19M (-6%) ene-ago 2024', 19, 'millones USD', -6.0,
   'Fluctuante', 'Espárragos', TRUE)
ON CONFLICT (quarter, year, title) DO UPDATE SET
  value      = EXCLUDED.value,
  growth     = EXCLUDED.growth,
  source     = EXCLUDED.source,
  product    = EXCLUDED.product,
  is_active  = TRUE,
  updated_at = NOW();

-- ============================================================
-- 6. HIGHLIGHT: Exportaciones no tradicionales Áncash 2025
-- Datos: SUNAT / ComexPerú
-- Sector agropecuario: US$352M
-- ============================================================
INSERT INTO public.sector_highlights
  (quarter, year, title, value, unit, growth, source, product, is_active)
VALUES
  ('FY', 2025,
   'Exportaciones no tradicionales Áncash 2025 — Sector agropecuario US$352M',
   352, 'millones USD', 0,
   'SUNAT / ComexPerú — https://ancashnoticias.com/2026/03/04/',
   'Agropecuario', TRUE)
ON CONFLICT (quarter, year, title) DO UPDATE SET
  value      = EXCLUDED.value,
  source     = EXCLUDED.source,
  is_active  = TRUE,
  updated_at = NOW();

-- ============================================================
-- 7. VERIFICACIÓN
-- ============================================================
SELECT '=== SECTOR HIGHLIGHTS ACTUALIZADOS ===' AS msg;
SELECT quarter, year, title, value, unit, growth, source
FROM public.sector_highlights
WHERE is_active = TRUE
  AND year IN (2024, 2025)
ORDER BY year DESC, quarter, title;

COMMIT;
