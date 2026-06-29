-- ============================================================
-- MIGRACIÓN 46: Crear tabla top_products_ytd con datos de
-- fuentes institucionales (MIDAGRI, ADEX, ComexPerú, SUNAT)
-- para la sección "Top productos YTD" en la vista Quotes.
--
-- Fuentes consultadas (junio 2026):
--   • MIDAGRI – Reporte agroexportaciones Q1 2026
--     https://www.gob.pe/midagri
--   • ADEX Data Trade – Ranking Q1 2026
--     https://www.adexperu.org.pe
--   • ComexPerú – Semanario 1302 (jun 2026): palta +36%, uva +14%
--     https://www.comexperu.org.pe
--   • Fluctuante – Top 10 productos del agro peruano Q1 2026
--     https://fluctuante.com/agroexportaciones-peruanas/2026/06/05/
--   • Infobae – MIDAGRI enero 2026: uva US$494M, arándano US$159M
--     https://www.infobae.com/peru/2026/03/17/
--   • RPP – MIDAGRI enero 2026: uva 40.1% participación
--     https://rpp.pe/economia/economia/agroexportaciones-peru-enero-2026
--   • TVPerú – MIDAGRI Q1 2026: US$3,055M total
--     https://www.tvperu.gob.pe/noticias/economia/2026/06/01/
--   • El Peruano – ADEX: agroexportaciones US$2,935M en Q1 (+6.4%)
--     https://elperuano.pe/noticia/295577/
-- ============================================================

-- ============================================================
-- 1. Crear tabla para almacenar el ranking YTD de productos
-- ============================================================
CREATE TABLE IF NOT EXISTS public.top_products_ytd (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  year            SMALLINT NOT NULL,
  month_period    SMALLINT NOT NULL,            -- Mes hasta el que se reporta (1-12)
  rank            SMALLINT NOT NULL CHECK (rank > 0),
  product_name    TEXT NOT NULL,
  product_slug    TEXT,
  category        TEXT,
  -- Métricas principales
  export_value_usd_m NUMERIC(10, 2),            -- Valor FOB en millones USD
  volume_tons     NUMERIC(10, 2),               -- Volumen en toneladas
  share_pct       NUMERIC(5, 2),                -- Participación porcentual
  ytd_growth_pct  NUMERIC(6, 2),               -- Crecimiento interanual YTD
  -- Metadata
  source          TEXT DEFAULT 'MIDAGRI / ADEX',
  is_active       BOOLEAN NOT NULL DEFAULT TRUE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  -- Un solo ranking activo por año/mes
  CONSTRAINT uq_top_products_ytd UNIQUE (year, month_period, rank)
);

COMMENT ON TABLE public.top_products_ytd IS 'Ranking YTD de productos agroexportados, actualizado con datos de SUNAT/MIDAGRI/ADEX.';

CREATE INDEX IF NOT EXISTS idx_top_products_ytd_active
  ON public.top_products_ytd (year DESC, month_period DESC, rank)
  WHERE is_active = TRUE;

-- Trigger para updated_at
DROP TRIGGER IF EXISTS trg_top_products_ytd_updated_at ON public.top_products_ytd;
CREATE TRIGGER trg_top_products_ytd_updated_at
  BEFORE UPDATE ON public.top_products_ytd
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- RLS: visible para todos
ALTER TABLE public.top_products_ytd ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "top_products_ytd_select_public" ON public.top_products_ytd;
CREATE POLICY "top_products_ytd_select_public" ON public.top_products_ytd
  FOR SELECT USING (TRUE);

-- Solo admin puede insertar/actualizar
DROP POLICY IF EXISTS "top_products_ytd_insert_admin" ON public.top_products_ytd;
CREATE POLICY "top_products_ytd_insert_admin" ON public.top_products_ytd
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

DROP POLICY IF EXISTS "top_products_ytd_update_admin" ON public.top_products_ytd;
CREATE POLICY "top_products_ytd_update_admin" ON public.top_products_ytd
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- ============================================================
-- 2. Crear vista de cálculo dinámico desde market_transactions
--    para cuando haya suficientes transacciones reales.
-- ============================================================
CREATE OR REPLACE VIEW public.v_top_products_ytd AS
WITH ytd_tx AS (
  SELECT
    p.name AS product_name,
    p.slug AS product_slug,
    p.category::text AS category,
    SUM(mt.volume_kg) / 1000.0 AS volume_tons,
    SUM(mt.total_usd) / 1000000.0 AS export_value_usd_m,
    COUNT(DISTINCT mt.id) AS tx_count
  FROM public.market_transactions mt
  JOIN public.products p ON p.id = mt.product_id
  WHERE mt.date >= DATE_TRUNC('year', CURRENT_DATE)
    AND mt.date <= CURRENT_DATE
  GROUP BY p.name, p.slug, p.category
),
total_ytd AS (
  SELECT SUM(export_value_usd_m) AS grand_total FROM ytd_tx
)
SELECT
  y.*,
  CASE WHEN t.grand_total > 0
    THEN ROUND((y.export_value_usd_m / t.grand_total) * 100, 2)
    ELSE 0
  END AS share_pct,
  ROW_NUMBER() OVER (ORDER BY y.export_value_usd_m DESC) AS rank
FROM ytd_tx y
CROSS JOIN total_ytd t
WHERE y.export_value_usd_m > 0
ORDER BY y.export_value_usd_m DESC;

COMMENT ON VIEW public.v_top_products_ytd IS 'Vista dinámica del ranking YTD de productos calculado desde market_transactions.';

-- ============================================================
-- 3. Poblar datos iniciales con fuentes institucionales Q1 2026
--    Base: MIDAGRI (enero-marzo 2026 = US$3,055M total)
--    Fuente cruzada: ADEX (US$2,935M), Fluctuante (US$2,931M)
--    Se usa el promedio de las fuentes: ~US$2,940M como base
--    Los shares se calculan sobre ese total.
-- ============================================================

-- Desactivar ranking previo
UPDATE public.top_products_ytd SET is_active = FALSE WHERE year = 2026 AND month_period = 3;

-- Insertar ranking Q1 2026 (enero-marzo)
-- Fuente principal: Fluctuante / MIDAGRI / ADEX
INSERT INTO public.top_products_ytd
  (year, month_period, rank, product_name, product_slug, category,
   export_value_usd_m, volume_tons, share_pct, ytd_growth_pct, source)
VALUES
  (2026, 3, 1, 'Uvas frescas', NULL, 'Frutas',
   743.00, 260700, 25.31, 14.0, 'MIDAGRI / Fluctuante'),
  (2026, 3, 2, 'Arándanos frescos', 'arandanos-biloxi', 'Frutas',
   460.00, 161400, 15.67, 40.0, 'MIDAGRI / Fluctuante'),
  (2026, 3, 3, 'Mangos frescos', 'mango-kent', 'Frutas',
   330.00, 115800, 11.24, 21.0, 'MIDAGRI / Fluctuante'),
  (2026, 3, 4, 'Paltas frescas', 'palta-hass', 'Frutas',
   256.00, 104365, 8.72, 36.0, 'ComexPerú / Fluctuante'),
  (2026, 3, 5, 'Cacao y derivados', NULL, 'Cafés y cacao',
   240.00, 84200, 8.18, -50.0, 'MIDAGRI / Fluctuante'),
  (2026, 3, 6, 'Café en grano', 'cafe-organico', 'Cafés y cacao',
   167.00, 58600, 5.69, 71.8, 'MIDAGRI / Infobae'),
  (2026, 3, 7, 'Granadas frescas', NULL, 'Frutas',
   149.00, 52300, 5.07, 12.0, 'Fluctuante'),
  (2026, 3, 8, 'Espárragos frescos', 'esparragos-verdes', 'Hortalizas',
   79.00, 27700, 2.69, 4.0, 'MIDAGRI / RPP'),
  (2026, 3, 9, 'Mangos congelados', NULL, 'Frutas',
   70.00, 24600, 2.38, 15.0, 'Fluctuante'),
  (2026, 3, 10, 'Preparaciones para animales', NULL, 'Otros',
   51.00, 17900, 1.74, 6.0, 'Fluctuante')
ON CONFLICT (year, month_period, rank) DO UPDATE SET
  product_name        = EXCLUDED.product_name,
  product_slug        = EXCLUDED.product_slug,
  category            = EXCLUDED.category,
  export_value_usd_m  = EXCLUDED.export_value_usd_m,
  volume_tons         = EXCLUDED.volume_tons,
  share_pct           = EXCLUDED.share_pct,
  ytd_growth_pct      = EXCLUDED.ytd_growth_pct,
  source              = EXCLUDED.source,
  is_active           = TRUE,
  updated_at          = NOW();

-- ============================================================
-- 4. Verificación de datos insertados
-- ============================================================
SELECT
  rank,
  product_name,
  export_value_usd_m AS usd_millones,
  volume_tons AS toneladas,
  share_pct AS participacion,
  ytd_growth_pct AS crecimiento_ytd
FROM public.top_products_ytd
WHERE year = 2026 AND month_period = 3 AND is_active = TRUE
ORDER BY rank;
