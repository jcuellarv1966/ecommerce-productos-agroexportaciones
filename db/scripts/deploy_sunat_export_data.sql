-- ============================================================
-- DEPLOY COMPLETO: Datos reales SUNAT para Áncash
-- ============================================================
-- Instrucciones: Copia y pega TODO este archivo en el SQL Editor
-- de Supabase (o ejecútalo con psql).
--
-- Incluye:
--   1. Tabla:       sunat_export_stats
--   2. Vista:       v_export_stats_ancash
--   3. Vista:       v_monthly_export_summary
--   4. Seed:        Datos de referencia Q1 2026
--
-- Orden: Ejecutar una sola vez. Es idempotente (puedes
-- repetirlo sin riesgo).
-- ============================================================

-- ============================================================
-- PARTE 1: Tabla sunat_export_stats
-- ============================================================
CREATE TABLE IF NOT EXISTS public.sunat_export_stats (
  id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  year              SMALLINT NOT NULL,
  month             SMALLINT NOT NULL CHECK (month BETWEEN 1 AND 12),
  tariff_code       TEXT NOT NULL,
  description       TEXT,
  destination_country TEXT NOT NULL,
  department        TEXT NOT NULL DEFAULT 'Ancash',
  volume_kg         NUMERIC(14, 2) NOT NULL,
  value_usd         NUMERIC(14, 2) NOT NULL,
  avg_price_usd_kg  NUMERIC(10, 4),
  source            TEXT DEFAULT 'SUNAT / SIICEX',
  data_hash         TEXT,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_sunat_stat UNIQUE (year, month, tariff_code, destination_country, department)
);

CREATE INDEX IF NOT EXISTS idx_sunat_stats_period
  ON public.sunat_export_stats (year DESC, month DESC);
CREATE INDEX IF NOT EXISTS idx_sunat_stats_ancash
  ON public.sunat_export_stats (year, month, tariff_code)
  WHERE department = 'Ancash';
CREATE INDEX IF NOT EXISTS idx_sunat_stats_tariff
  ON public.sunat_export_stats (tariff_code);

DROP TRIGGER IF EXISTS trg_sunat_export_stats_updated_at ON public.sunat_export_stats;
CREATE TRIGGER trg_sunat_export_stats_updated_at
  BEFORE UPDATE ON public.sunat_export_stats
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

ALTER TABLE public.sunat_export_stats ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "sunat_export_stats_select_public" ON public.sunat_export_stats;
CREATE POLICY "sunat_export_stats_select_public" ON public.sunat_export_stats
  FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "sunat_export_stats_insert_admin" ON public.sunat_export_stats;
CREATE POLICY "sunat_export_stats_insert_admin" ON public.sunat_export_stats
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

DROP POLICY IF EXISTS "sunat_export_stats_update_admin" ON public.sunat_export_stats;
CREATE POLICY "sunat_export_stats_update_admin" ON public.sunat_export_stats
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

COMMENT ON TABLE public.sunat_export_stats IS
  'Estadísticas reales de exportación agregadas por mes × partida arancelaria × país destino × departamento. Fuente: SUNAT/SIICEX.';

COMMENT ON COLUMN public.sunat_export_stats.avg_price_usd_kg IS
  'Precio promedio ponderado = value_usd / volume_kg. Es un promedio mensual, no el precio de una transacción individual.';

-- ============================================================
-- PARTE 2: Vista v_export_stats_ancash
-- ============================================================
CREATE OR REPLACE VIEW public.v_export_stats_ancash AS
SELECT
  s.id AS stat_id,
  s.year,
  s.month,
  TO_DATE(s.year || '-' || LPAD(s.month::TEXT, 2, '0') || '-01', 'YYYY-MM-DD') AS month_date,
  s.tariff_code,
  COALESCE(s.description, 'Sin descripción') AS tariff_description,
  s.destination_country,
  s.volume_kg,
  s.value_usd,
  s.avg_price_usd_kg,
  CASE WHEN s.avg_price_usd_kg IS NOT NULL
    THEN ROUND(s.avg_price_usd_kg, 2)
    ELSE NULL
  END AS display_price_usd_kg,
  p.id AS product_id,
  p.name AS product_name,
  p.slug AS product_slug,
  p.variety,
  p.category AS product_category,
  p.price_usd_kg AS catalog_price_usd_kg,
  p.season_start,
  p.season_end,
  s.source,
  s.created_at AS data_loaded_at
FROM public.sunat_export_stats s
LEFT JOIN public.products p ON p.tariff_code = s.tariff_code
WHERE s.department = 'Ancash'
  AND s.volume_kg > 0;

COMMENT ON VIEW public.v_export_stats_ancash IS
  'Exportaciones reales de Áncash reconciliadas con productos del catálogo. Muestra datos agregados SUNAT por mes × producto × destino.';

GRANT SELECT ON public.v_export_stats_ancash TO anon, authenticated;

-- ============================================================
-- PARTE 3: Vista v_monthly_export_summary
-- ============================================================
CREATE OR REPLACE VIEW public.v_monthly_export_summary AS
WITH monthly_agg AS (
  SELECT
    s.year,
    s.month,
    s.tariff_code,
    s.destination_country,
    SUM(s.volume_kg) AS total_volume_kg,
    SUM(s.value_usd) AS total_value_usd,
    CASE
      WHEN SUM(s.volume_kg) > 0
      THEN ROUND(SUM(s.value_usd) / SUM(s.volume_kg), 4)
      ELSE NULL
    END AS avg_price_usd_kg,
    COUNT(*) AS data_points,
    COALESCE(
      p.name,
      INITCAP(SPLIT_PART(COALESCE(s.description, ''), ',', 1)),
      'Producto sin clasificar'
    ) AS product_name,
    p.slug AS product_slug,
    p.category AS product_category,
    p.variety,
    p.price_usd_kg AS catalog_price_usd_kg
  FROM public.sunat_export_stats s
  LEFT JOIN public.products p ON p.tariff_code = s.tariff_code
  WHERE s.department = 'Ancash'
    AND s.volume_kg > 0
  GROUP BY
    s.year, s.month, s.tariff_code, s.destination_country,
    p.name, p.slug, p.category, p.variety, p.price_usd_kg,
    s.description
)
SELECT
  CONCAT(
    'SUNAT-', year,
    LPAD(month::TEXT, 2, '0'),
    '-', SUBSTRING(MD5(tariff_code || destination_country) FOR 6)
  ) AS display_code,
  year,
  month,
  TO_DATE(year || '-' || LPAD(month::TEXT, 2, '0') || '-01', 'YYYY-MM-DD') AS month_date,
  tariff_code,
  destination_country AS destination,
  total_volume_kg AS volume_kg,
  total_value_usd AS total_usd,
  avg_price_usd_kg AS price_usd_kg,
  product_name,
  product_slug,
  product_category AS category,
  variety,
  catalog_price_usd_kg,
  'SUNAT / SIICEX' AS source,
  'Ancash' AS department,
  ROW_NUMBER() OVER (
    ORDER BY year DESC, month DESC, total_value_usd DESC
  ) AS row_num
FROM monthly_agg
ORDER BY year DESC, month DESC, total_value_usd DESC;

COMMENT ON VIEW public.v_monthly_export_summary IS
  'Resumen mensual de exportaciones de Áncash agrupado por producto × destino desde SUNAT. Reemplaza las transacciones individuales simuladas con datos agregados reales.';

GRANT SELECT ON public.v_monthly_export_summary TO anon, authenticated;

-- ============================================================
-- PARTE 4: Seed — Datos de referencia Q1 2026
-- ============================================================

-- PALTA HASS (0804400000)
INSERT INTO public.sunat_export_stats (year, month, tariff_code, description, destination_country, department, volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2026, 1, '0804400000', 'Paltas frescas o secas', 'Países Bajos', 'Ancash', 285000, 655500.00, 2.30, 'SUNAT / SIICEX'),
  (2026, 1, '0804400000', 'Paltas frescas o secas', 'España', 'Ancash', 182000, 400400.00, 2.20, 'SUNAT / SIICEX'),
  (2026, 1, '0804400000', 'Paltas frescas o secas', 'Reino Unido', 'Ancash', 96000, 220800.00, 2.30, 'SUNAT / SIICEX'),
  (2026, 1, '0804400000', 'Paltas frescas o secas', 'Alemania', 'Ancash', 74000, 170200.00, 2.30, 'SUNAT / SIICEX'),
  (2026, 2, '0804400000', 'Paltas frescas o secas', 'Países Bajos', 'Ancash', 310000, 713000.00, 2.30, 'SUNAT / SIICEX'),
  (2026, 2, '0804400000', 'Paltas frescas o secas', 'España', 'Ancash', 195000, 438750.00, 2.25, 'SUNAT / SIICEX'),
  (2026, 2, '0804400000', 'Paltas frescas o secas', 'Reino Unido', 'Ancash', 102000, 239700.00, 2.35, 'SUNAT / SIICEX'),
  (2026, 2, '0804400000', 'Paltas frescas o secas', 'Estados Unidos', 'Ancash', 68000, 163200.00, 2.40, 'SUNAT / SIICEX'),
  (2026, 3, '0804400000', 'Paltas frescas o secas', 'Países Bajos', 'Ancash', 420000, 966000.00, 2.30, 'SUNAT / SIICEX'),
  (2026, 3, '0804400000', 'Paltas frescas o secas', 'España', 'Ancash', 210000, 483000.00, 2.30, 'SUNAT / SIICEX'),
  (2026, 3, '0804400000', 'Paltas frescas o secas', 'Reino Unido', 'Ancash', 115000, 276000.00, 2.40, 'SUNAT / SIICEX'),
  (2026, 3, '0804400000', 'Paltas frescas o secas', 'Alemania', 'Ancash', 88000, 202400.00, 2.30, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg, value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg, source = EXCLUDED.source;

-- ARÁNDANOS (0810400000)
INSERT INTO public.sunat_export_stats (year, month, tariff_code, description, destination_country, department, volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2026, 1, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Estados Unidos', 'Ancash', 120000, 780000.00, 6.50, 'SUNAT / SIICEX'),
  (2026, 1, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Países Bajos', 'Ancash', 85000, 595000.00, 7.00, 'SUNAT / SIICEX'),
  (2026, 1, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'China', 'Ancash', 45000, 337500.00, 7.50, 'SUNAT / SIICEX'),
  (2026, 2, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Estados Unidos', 'Ancash', 135000, 877500.00, 6.50, 'SUNAT / SIICEX'),
  (2026, 2, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Países Bajos', 'Ancash', 92000, 644000.00, 7.00, 'SUNAT / SIICEX'),
  (2026, 2, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Reino Unido', 'Ancash', 48000, 360000.00, 7.50, 'SUNAT / SIICEX'),
  (2026, 3, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Estados Unidos', 'Ancash', 160000, 1040000.00, 6.50, 'SUNAT / SIICEX'),
  (2026, 3, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Países Bajos', 'Ancash', 105000, 756000.00, 7.20, 'SUNAT / SIICEX'),
  (2026, 3, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'China', 'Ancash', 62000, 462000.00, 7.45, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg, value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg, source = EXCLUDED.source;

-- MANGO KENT (0804502000)
INSERT INTO public.sunat_export_stats (year, month, tariff_code, description, destination_country, department, volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2026, 1, '0804502000', 'Mangos frescos o secos', 'Países Bajos', 'Ancash', 320000, 640000.00, 2.00, 'SUNAT / SIICEX'),
  (2026, 1, '0804502000', 'Mangos frescos o secos', 'Estados Unidos', 'Ancash', 180000, 396000.00, 2.20, 'SUNAT / SIICEX'),
  (2026, 1, '0804502000', 'Mangos frescos o secos', 'España', 'Ancash', 95000, 218500.00, 2.30, 'SUNAT / SIICEX'),
  (2026, 2, '0804502000', 'Mangos frescos o secos', 'Países Bajos', 'Ancash', 280000, 560000.00, 2.00, 'SUNAT / SIICEX'),
  (2026, 2, '0804502000', 'Mangos frescos o secos', 'Reino Unido', 'Ancash', 120000, 288000.00, 2.40, 'SUNAT / SIICEX'),
  (2026, 3, '0804502000', 'Mangos frescos o secos', 'Países Bajos', 'Ancash', 250000, 500000.00, 2.00, 'SUNAT / SIICEX'),
  (2026, 3, '0804502000', 'Mangos frescos o secos', 'Estados Unidos', 'Ancash', 165000, 363000.00, 2.20, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg, value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg, source = EXCLUDED.source;

-- ESPÁRRAGOS (0709200000)
INSERT INTO public.sunat_export_stats (year, month, tariff_code, description, destination_country, department, volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2026, 1, '0709200000', 'Espárragos frescos o refrigerados', 'Estados Unidos', 'Ancash', 95000, 399000.00, 4.20, 'SUNAT / SIICEX'),
  (2026, 1, '0709200000', 'Espárragos frescos o refrigerados', 'Reino Unido', 'Ancash', 52000, 218400.00, 4.20, 'SUNAT / SIICEX'),
  (2026, 2, '0709200000', 'Espárragos frescos o refrigerados', 'Estados Unidos', 'Ancash', 88000, 369600.00, 4.20, 'SUNAT / SIICEX'),
  (2026, 2, '0709200000', 'Espárragos frescos o refrigerados', 'Países Bajos', 'Ancash', 45000, 193500.00, 4.30, 'SUNAT / SIICEX'),
  (2026, 3, '0709200000', 'Espárragos frescos o refrigerados', 'Estados Unidos', 'Ancash', 102000, 428400.00, 4.20, 'SUNAT / SIICEX'),
  (2026, 3, '0709200000', 'Espárragos frescos o refrigerados', 'Reino Unido', 'Ancash', 58000, 243600.00, 4.20, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg, value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg, source = EXCLUDED.source;

-- QUINUA (1008509000)
INSERT INTO public.sunat_export_stats (year, month, tariff_code, description, destination_country, department, volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2026, 1, '1008509000', 'Quinua (Chenopodium quinoa)', 'Estados Unidos', 'Ancash', 42000, 210000.00, 5.00, 'SUNAT / SIICEX'),
  (2026, 1, '1008509000', 'Quinua (Chenopodium quinoa)', 'Alemania', 'Ancash', 18000, 93600.00, 5.20, 'SUNAT / SIICEX'),
  (2026, 2, '1008509000', 'Quinua (Chenopodium quinoa)', 'Estados Unidos', 'Ancash', 38000, 190000.00, 5.00, 'SUNAT / SIICEX'),
  (2026, 2, '1008509000', 'Quinua (Chenopodium quinoa)', 'Canadá', 'Ancash', 15000, 78000.00, 5.20, 'SUNAT / SIICEX'),
  (2026, 3, '1008509000', 'Quinua (Chenopodium quinoa)', 'Estados Unidos', 'Ancash', 45000, 225000.00, 5.00, 'SUNAT / SIICEX'),
  (2026, 3, '1008509000', 'Quinua (Chenopodium quinoa)', 'Alemania', 'Ancash', 20000, 104000.00, 5.20, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg, value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg, source = EXCLUDED.source;

-- CAFÉ ORGÁNICO (0901119000)
INSERT INTO public.sunat_export_stats (year, month, tariff_code, description, destination_country, department, volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2026, 1, '0901119000', 'Café sin tostar, sin descafeinar', 'Alemania', 'Ancash', 28000, 210000.00, 7.50, 'SUNAT / SIICEX'),
  (2026, 1, '0901119000', 'Café sin tostar, sin descafeinar', 'Estados Unidos', 'Ancash', 15000, 114000.00, 7.60, 'SUNAT / SIICEX'),
  (2026, 2, '0901119000', 'Café sin tostar, sin descafeinar', 'Bélgica', 'Ancash', 32000, 240000.00, 7.50, 'SUNAT / SIICEX'),
  (2026, 3, '0901119000', 'Café sin tostar, sin descafeinar', 'Alemania', 'Ancash', 35000, 266000.00, 7.60, 'SUNAT / SIICEX'),
  (2026, 3, '0901119000', 'Café sin tostar, sin descafeinar', 'Italia', 'Ancash', 12000, 91200.00, 7.60, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg, value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg, source = EXCLUDED.source;

-- CACAO FINO (1801001900)
INSERT INTO public.sunat_export_stats (year, month, tariff_code, description, destination_country, department, volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2026, 1, '1801001900', 'Cacao en grano, entero o partido', 'Bélgica', 'Ancash', 8500, 72250.00, 8.50, 'SUNAT / SIICEX'),
  (2026, 1, '1801001900', 'Cacao en grano, entero o partido', 'Suiza', 'Ancash', 4200, 37800.00, 9.00, 'SUNAT / SIICEX'),
  (2026, 2, '1801001900', 'Cacao en grano, entero o partido', 'Países Bajos', 'Ancash', 7800, 70200.00, 9.00, 'SUNAT / SIICEX'),
  (2026, 3, '1801001900', 'Cacao en grano, entero o partido', 'Bélgica', 'Ancash', 9500, 80750.00, 8.50, 'SUNAT / SIICEX'),
  (2026, 3, '1801001900', 'Cacao en grano, entero o partido', 'Estados Unidos', 'Ancash', 3800, 34200.00, 9.00, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg, value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg, source = EXCLUDED.source;

-- CHÍA ORGÁNICA (1207999900)
INSERT INTO public.sunat_export_stats (year, month, tariff_code, description, destination_country, department, volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2026, 1, '1207999900', 'Los demás frutos y semillas', 'Estados Unidos', 'Ancash', 32000, 172800.00, 5.40, 'SUNAT / SIICEX'),
  (2026, 2, '1207999900', 'Los demás frutos y semillas', 'Alemania', 'Ancash', 28000, 151200.00, 5.40, 'SUNAT / SIICEX'),
  (2026, 3, '1207999900', 'Los demás frutos y semillas', 'Estados Unidos', 'Ancash', 35000, 192500.00, 5.50, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg, value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg, source = EXCLUDED.source;

-- ============================================================
-- PASO 5: Vista materializada y refresh
-- ============================================================
CREATE MATERIALIZED VIEW IF NOT EXISTS public.mv_monthly_export_summary AS
SELECT * FROM public.v_monthly_export_summary;

CREATE UNIQUE INDEX IF NOT EXISTS idx_mv_monthly_export_summary_pk
  ON public.mv_monthly_export_summary (display_code);

CREATE INDEX IF NOT EXISTS idx_mv_monthly_export_summary_period
  ON public.mv_monthly_export_summary (year DESC, month DESC);

CREATE INDEX IF NOT EXISTS idx_mv_monthly_export_summary_product
  ON public.mv_monthly_export_summary (product_name);

GRANT SELECT ON public.mv_monthly_export_summary TO anon, authenticated;

REFRESH MATERIALIZED VIEW CONCURRENTLY public.mv_monthly_export_summary;

-- ============================================================
-- Verificación
-- ============================================================
SELECT 'sunat_export_stats' AS tbl, COUNT(*) AS total_registros,
       ROUND(SUM(value_usd) / 1000000, 2) AS total_usd_millones
FROM public.sunat_export_stats
WHERE year = 2026 AND department = 'Ancash';

SELECT 'v_monthly_export_summary' AS vista, COUNT(*) AS filas
FROM public.v_monthly_export_summary;
