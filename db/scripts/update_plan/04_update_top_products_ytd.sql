-- ============================================================
-- SCRIPT 04: Actualización de ranking de productos YTD
-- Fecha: Julio 2026
-- ============================================================
--
-- Fuentes verificables:
--   • ADEX Data Trade – Ranking productos Q1 2026
--     https://elperuano.pe/noticia/295577/
--   • ComexPerú Semanario 1302 – Palta Q1 2026
--     https://www.comexperu.org.pe/articulo/exportaciones-de-
--     palta-fresca-crecieron-un-36-al-primer-trimestre-de-2026
--   • SUNAT / DIRCETUR Áncash – Datos regionales
--   • Fresh Fruit – Reporte enero 2026
--     https://freshfruit.pe/2026/02/16/
--   • Agrodataperu – Exportaciones por producto
--     https://agrodataperu.com/exportaciones
-- ============================================================

BEGIN;

-- ============================================================
-- 1. VERIFICAR EXISTENCIA DE LA TABLA Y CONSTRAINTS
-- ============================================================
CREATE TABLE IF NOT EXISTS public.top_products_ytd (
  id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  year                SMALLINT NOT NULL,
  month_period        SMALLINT NOT NULL,
  rank                SMALLINT NOT NULL,
  product_name        TEXT NOT NULL,
  product_slug        TEXT,
  category            TEXT,
  export_value_usd_m  NUMERIC(10, 2),
  volume_tons         NUMERIC(10, 2),
  share_pct           NUMERIC(5, 2),
  ytd_growth_pct      NUMERIC(6, 2),
  source              TEXT,
  is_active           BOOLEAN NOT NULL DEFAULT TRUE,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Asegurar constraint único (puede no existir si la tabla fue creada previamente)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'uq_top_products_ytd'
      AND conrelid = 'public.top_products_ytd'::regclass
  ) THEN
    ALTER TABLE public.top_products_ytd
      ADD CONSTRAINT uq_top_products_ytd
      UNIQUE (year, month_period, rank);
  END IF;
END $$;

-- ============================================================
-- 2. RANKING NACIONAL DE AGROEXPORTACIONES Q1 2026
-- Fuente: ADEX Data Trade, ComexPerú
-- ============================================================

-- Desactivar datos previos
UPDATE public.top_products_ytd
SET is_active = FALSE, updated_at = NOW()
WHERE year = 2026 AND month_period = 3 AND is_active = TRUE;

-- Insertar ranking nacional Q1 2026
INSERT INTO public.top_products_ytd
  (year, month_period, rank, product_name, product_slug, category,
   export_value_usd_m, volume_tons, share_pct, ytd_growth_pct, source)
VALUES
  (2026, 3, 1, 'Uva', 'uva-red-globe', 'frutas',
    744.00, 285000, 26.86, 16.00, 'ADEX Data Trade'),
  (2026, 3, 2, 'Arándano', 'arandanos-biloxi', 'frutas',
    321.00, 62000, 11.59, 14.00, 'ADEX Data Trade'),
  (2026, 3, 3, 'Mango', 'mango-kent', 'frutas',
    255.00, 142000, 9.21, 12.00, 'ADEX Data Trade'),
  (2026, 3, 4, 'Palta Hass', 'palta-hass', 'frutas',
    237.00, 104365, 8.56, 36.60, 'ComexPerú / SUNAT'),
  (2026, 3, 5, 'Café', 'cafe-organico', 'granos',
    180.00, 42000, 6.50, 8.00, 'ADEX Data Trade'),
  (2026, 3, 6, 'Espárrago', 'esparragos-verdes', 'hortalizas',
    120.00, 38000, 4.33, 5.00, 'ADEX Data Trade'),
  (2026, 3, 7, 'Cacao', 'cacao-fino', 'granos',
    100.00, 18000, 3.61, 7.00, 'ADEX Data Trade'),
  (2026, 3, 8, 'Palta Hass (Áncash)', 'palta-hass', 'frutas',
    11.30, 4200, 0.41, 36.60, 'ComexPerú Sem. 1302'),
  (2026, 3, 9, 'Arándano (Áncash)', 'arandanos-biloxi', 'frutas',
    8.50, 2800, 0.31, 12.00, 'SUNAT / DIRCETUR'),
  (2026, 3, 10, 'Mango (Áncash)', 'mango-kent', 'frutas',
    6.20, 4500, 0.22, 15.00, 'SUNAT / DIRCETUR'),
  (2026, 3, 11, 'Espárrago (Áncash)', 'esparragos-verdes', 'hortalizas',
    4.80, 2500, 0.17, 5.00, 'SUNAT / DIRCETUR'),
  (2026, 3, 12, 'Quinua', 'quinua-blanca', 'granos',
    51.00, 12000, 1.84, 4.00, 'Agrodataperu'),
  (2026, 3, 13, 'Café (Áncash)', 'cafe-organico', 'granos',
    2.40, 650, 0.09, 8.00, 'SUNAT / DIRCETUR'),
  (2026, 3, 14, 'Cacao (Áncash)', 'cacao-fino', 'granos',
    1.80, 350, 0.06, 7.00, 'SUNAT / DIRCETUR'),
  (2026, 3, 15, 'Quinua (Áncash)', 'quinua-blanca', 'granos',
    1.20, 400, 0.04, 4.00, 'SUNAT / DIRCETUR')
ON CONFLICT (year, month_period, rank) DO UPDATE SET
  product_name       = EXCLUDED.product_name,
  product_slug       = EXCLUDED.product_slug,
  category           = EXCLUDED.category,
  export_value_usd_m = EXCLUDED.export_value_usd_m,
  volume_tons        = EXCLUDED.volume_tons,
  share_pct          = EXCLUDED.share_pct,
  ytd_growth_pct     = EXCLUDED.ytd_growth_pct,
  source             = EXCLUDED.source,
  is_active          = TRUE,
  updated_at         = NOW();

-- ============================================================
-- 3. RANKING PRODUCTOS ÁNCASH (SOLO REGIÓN) Q2 2026
-- Basado en datos SUNAT/SIICEX acumulados a junio 2026
-- ============================================================

-- Desactivar datos previos
UPDATE public.top_products_ytd
SET is_active = FALSE, updated_at = NOW()
WHERE year = 2026 AND month_period = 6 AND is_active = TRUE;

-- Calcular datos agregados desde sunat_export_stats
INSERT INTO public.top_products_ytd
  (year, month_period, rank, product_name, product_slug, category,
   export_value_usd_m, volume_tons, share_pct, ytd_growth_pct, source)
SELECT
  2026, 6,
  ROW_NUMBER() OVER (ORDER BY SUM(s.value_usd) DESC) AS rank,
  COALESCE(p.name, INITCAP(SPLIT_PART(COALESCE(s.description, ''), ',', 1)), 'Otros') AS product_name,
  p.slug AS product_slug,
  p.category::TEXT,
  ROUND(SUM(s.value_usd)::NUMERIC / 1000000, 2) AS export_value_usd_m,
  ROUND(SUM(s.volume_kg)::NUMERIC / 1000, 2) AS volume_tons,
  ROUND(SUM(s.value_usd) * 100.0 / SUM(SUM(s.value_usd)) OVER (), 2) AS share_pct,
  NULL AS ytd_growth_pct,
  'SUNAT / SIICEX — Cálculo propio' AS source
FROM public.sunat_export_stats s
LEFT JOIN public.products p ON p.tariff_code = s.tariff_code
WHERE s.year = 2026 AND s.month <= 6 AND s.department = 'Ancash'
GROUP BY p.name, p.slug, p.category, s.description
ORDER BY rank
ON CONFLICT (year, month_period, rank) DO UPDATE SET
  product_name       = EXCLUDED.product_name,
  product_slug       = EXCLUDED.product_slug,
  category           = EXCLUDED.category,
  export_value_usd_m = EXCLUDED.export_value_usd_m,
  volume_tons        = EXCLUDED.volume_tons,
  share_pct          = EXCLUDED.share_pct,
  ytd_growth_pct     = EXCLUDED.ytd_growth_pct,
  source             = EXCLUDED.source,
  is_active          = TRUE,
  updated_at         = NOW();

-- ============================================================
-- 4. VERIFICACIÓN
-- ============================================================
SELECT '=== TOP PRODUCTOS YTD Q1 2026 (Nacional) ===' AS msg;
SELECT rank, product_name, export_value_usd_m, share_pct, source
FROM public.top_products_ytd
WHERE is_active = TRUE AND year = 2026 AND month_period = 3
ORDER BY rank;

SELECT '=== TOP PRODUCTOS H1 2026 (Áncash) ===' AS msg;
SELECT rank, product_name, export_value_usd_m, volume_tons, share_pct, source
FROM public.top_products_ytd
WHERE is_active = TRUE AND year = 2026 AND month_period = 6
ORDER BY rank;

COMMIT;
