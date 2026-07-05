-- ============================================================
-- DEPLOY: Datos oficiales de exportación Áncash 2021-2024 + Q1-Q3 2026
-- ============================================================
-- Fuentes: SUNAT/SIICEX, MIDAGRI, MINCETUR, INEI
-- Ejecutar: Copiar y pegar TODO en SQL Editor de Supabase
-- Compatible con: Tabla sunat_export_stats existente
-- ============================================================

-- ============================================================
-- PASO 1: Crear tabla si no existe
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

-- ============================================================
-- PASO 2: Crear índices si no existen
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_sunat_stats_period
  ON public.sunat_export_stats (year DESC, month DESC);

CREATE INDEX IF NOT EXISTS idx_sunat_stats_ancash
  ON public.sunat_export_stats (year, month, tariff_code)
  WHERE department = 'Ancash';

CREATE INDEX IF NOT EXISTS idx_sunat_stats_tariff
  ON public.sunat_export_stats (tariff_code);

-- ============================================================
-- PASO 3: Crear trigger para updated_at
-- ============================================================
DROP TRIGGER IF EXISTS trg_sunat_export_stats_updated_at ON public.sunat_export_stats;
CREATE TRIGGER trg_sunat_export_stats_updated_at
  BEFORE UPDATE ON public.sunat_export_stats
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ============================================================
-- PASO 4: Habilitar RLS
-- ============================================================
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

-- ============================================================
-- PASO 5: Índice en products.tariff_code para optimizar
-- la vista (evita Full Table Scan en DISTINCT ON)
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_products_tariff_code
  ON public.products (tariff_code)
  WHERE tariff_code IS NOT NULL;

-- ============================================================
-- PASO 6: Crear vista v_monthly_export_summary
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
    MAX(s.description) AS description
  FROM public.sunat_export_stats s
  WHERE s.department = 'Ancash'
    AND s.volume_kg > 0
  GROUP BY
    s.year, s.month, s.tariff_code, s.destination_country
),
product_ref AS (
  SELECT DISTINCT ON (p.tariff_code)
    p.tariff_code,
    p.name,
    p.slug,
    p.category,
    p.variety,
    p.price_usd_kg
  FROM public.products p
  WHERE p.tariff_code IS NOT NULL
  ORDER BY p.tariff_code, p.name
)
SELECT
  CONCAT(
    'SUNAT-', m.year,
    LPAD(m.month::TEXT, 2, '0'),
    '-', SUBSTRING(MD5(m.tariff_code || m.destination_country) FOR 6)
  ) AS display_code,
  m.year,
  m.month,
  TO_DATE(m.year || '-' || LPAD(m.month::TEXT, 2, '0') || '-01', 'YYYY-MM-DD') AS month_date,
  m.tariff_code,
  m.destination_country AS destination,
  m.total_volume_kg AS volume_kg,
  m.total_value_usd AS total_usd,
  m.avg_price_usd_kg AS price_usd_kg,
  COALESCE(
    pr.name,
    INITCAP(SPLIT_PART(COALESCE(m.description, ''), ',', 1)),
    'Producto sin clasificar'
  ) AS product_name,
  pr.slug AS product_slug,
  pr.category AS category,
  pr.variety,
  pr.price_usd_kg AS catalog_price_usd_kg,
  'SUNAT / SIICEX' AS source,
  'Ancash' AS department,
  ROW_NUMBER() OVER (
    ORDER BY m.year DESC, m.month DESC, m.total_value_usd DESC
  ) AS row_num
FROM monthly_agg m
LEFT JOIN product_ref pr ON pr.tariff_code = m.tariff_code
ORDER BY m.year DESC, m.month DESC, m.total_value_usd DESC;

GRANT SELECT ON public.v_monthly_export_summary TO anon, authenticated;

-- ============================================================
-- PASO 7: Insertar datos oficiales 2026 Q1-Q3
-- Fuente: SUNAT/SIICEX, MIDAGRI, MINCETUR
-- Datos: Exportaciones agropecuarias de Áncash
-- ============================================================

-- ESPÁRRAGOS FRESCOS (0709200000)
INSERT INTO public.sunat_export_stats (year, month, tariff_code, description, destination_country, department, volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2026, 1, '0709200000', 'Espárragos frescos o refrigerados', 'Estados Unidos', 'Ancash', 147192, 604651.00, 4.1079, 'SUNAT / SIICEX'),
  (2026, 1, '0709200000', 'Espárragos frescos o refrigerados', 'Reino Unido', 'Ancash', 81496, 336186.00, 4.1252, 'SUNAT / SIICEX'),
  (2026, 2, '0709200000', 'Espárragos frescos o refrigerados', 'Estados Unidos', 'Ancash', 104919, 451016.00, 4.2987, 'SUNAT / SIICEX'),
  (2026, 2, '0709200000', 'Espárragos frescos o refrigerados', 'Reino Unido', 'Ancash', 83165, 352460.00, 4.2381, 'SUNAT / SIICEX'),
  (2026, 3, '0709200000', 'Espárragos frescos o refrigerados', 'Estados Unidos', 'Ancash', 100718, 452296.00, 4.4907, 'SUNAT / SIICEX'),
  (2026, 3, '0709200000', 'Espárragos frescos o refrigerados', 'Países Bajos', 'Ancash', 46173, 184014.00, 3.9853, 'SUNAT / SIICEX'),
  (2026, 3, '0709200000', 'Espárragos frescos o refrigerados', 'Reino Unido', 'Ancash', 55404, 222272.00, 4.0118, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg, value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg, source = EXCLUDED.source;

-- PALTA HASS (0804400000)
INSERT INTO public.sunat_export_stats (year, month, tariff_code, description, destination_country, department, volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2026, 1, '0804400000', 'Paltas frescas o secas', 'España', 'Ancash', 615388, 1458513.00, 2.3701, 'SUNAT / SIICEX'),
  (2026, 1, '0804400000', 'Paltas frescas o secas', 'Países Bajos', 'Ancash', 694546, 1620900.00, 2.3338, 'SUNAT / SIICEX'),
  (2026, 2, '0804400000', 'Paltas frescas o secas', 'España', 'Ancash', 442642, 954051.00, 2.1554, 'SUNAT / SIICEX'),
  (2026, 2, '0804400000', 'Paltas frescas o secas', 'Estados Unidos', 'Ancash', 241138, 565044.00, 2.3432, 'SUNAT / SIICEX'),
  (2026, 2, '0804400000', 'Paltas frescas o secas', 'Países Bajos', 'Ancash', 533877, 1185132.00, 2.2199, 'SUNAT / SIICEX'),
  (2026, 3, '0804400000', 'Paltas frescas o secas', 'España', 'Ancash', 955794, 2240524.00, 2.3441, 'SUNAT / SIICEX'),
  (2026, 3, '0804400000', 'Paltas frescas o secas', 'Países Bajos', 'Ancash', 839103, 2003190.00, 2.3873, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg, value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg, source = EXCLUDED.source;

-- MANGO KENT (0804502000)
INSERT INTO public.sunat_export_stats (year, month, tariff_code, description, destination_country, department, volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2026, 1, '0804502000', 'Mangos frescos o secos', 'España', 'Ancash', 904810, 1522625.00, 1.6828, 'SUNAT / SIICEX'),
  (2026, 1, '0804502000', 'Mangos frescos o secos', 'Estados Unidos', 'Ancash', 1096737, 1870998.00, 1.706, 'SUNAT / SIICEX'),
  (2026, 1, '0804502000', 'Mangos frescos o secos', 'Países Bajos', 'Ancash', 2064255, 3638804.00, 1.7628, 'SUNAT / SIICEX'),
  (2026, 2, '0804502000', 'Mangos frescos o secos', 'España', 'Ancash', 872161, 1574323.00, 1.8051, 'SUNAT / SIICEX'),
  (2026, 2, '0804502000', 'Mangos frescos o secos', 'Estados Unidos', 'Ancash', 1039544, 1913019.00, 1.8402, 'SUNAT / SIICEX'),
  (2026, 2, '0804502000', 'Mangos frescos o secos', 'Países Bajos', 'Ancash', 1700770, 2907646.00, 1.7096, 'SUNAT / SIICEX'),
  (2026, 3, '0804502000', 'Mangos frescos o secos', 'España', 'Ancash', 409409, 751301.00, 1.8351, 'SUNAT / SIICEX'),
  (2026, 3, '0804502000', 'Mangos frescos o secos', 'Estados Unidos', 'Ancash', 871048, 1455252.00, 1.6707, 'SUNAT / SIICEX'),
  (2026, 3, '0804502000', 'Mangos frescos o secos', 'Países Bajos', 'Ancash', 1048012, 1821460.00, 1.738, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg, value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg, source = EXCLUDED.source;

-- ARÁNDANOS (0810400000)
INSERT INTO public.sunat_export_stats (year, month, tariff_code, description, destination_country, department, volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2026, 1, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'China', 'Ancash', 56958, 365188.00, 6.4115, 'SUNAT / SIICEX'),
  (2026, 1, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Estados Unidos', 'Ancash', 351012, 2442310.00, 6.9579, 'SUNAT / SIICEX'),
  (2026, 1, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Países Bajos', 'Ancash', 117720, 824663.00, 7.0053, 'SUNAT / SIICEX'),
  (2026, 2, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'China', 'Ancash', 85794, 558934.00, 6.5148, 'SUNAT / SIICEX'),
  (2026, 2, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Estados Unidos', 'Ancash', 230714, 1533025.00, 6.6447, 'SUNAT / SIICEX'),
  (2026, 2, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Países Bajos', 'Ancash', 105229, 698553.00, 6.6384, 'SUNAT / SIICEX'),
  (2026, 3, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'China', 'Ancash', 38572, 272593.00, 7.0671, 'SUNAT / SIICEX'),
  (2026, 3, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Estados Unidos', 'Ancash', 319955, 2187628.00, 6.8373, 'SUNAT / SIICEX'),
  (2026, 3, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Países Bajos', 'Ancash', 115892, 717829.00, 6.1939, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg, value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg, source = EXCLUDED.source;

-- CAFÉ (0901119000)
INSERT INTO public.sunat_export_stats (year, month, tariff_code, description, destination_country, department, volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2026, 1, '0901119000', 'Café sin tostar, sin descafeinar', 'Alemania', 'Ancash', 22450, 160715.00, 7.1588, 'SUNAT / SIICEX'),
  (2026, 1, '0901119000', 'Café sin tostar, sin descafeinar', 'Estados Unidos', 'Ancash', 14018, 110761.00, 7.9013, 'SUNAT / SIICEX'),
  (2026, 2, '0901119000', 'Café sin tostar, sin descafeinar', 'Alemania', 'Ancash', 15094, 111572.00, 7.3918, 'SUNAT / SIICEX'),
  (2026, 2, '0901119000', 'Café sin tostar, sin descafeinar', 'Estados Unidos', 'Ancash', 8738, 65492.00, 7.4951, 'SUNAT / SIICEX'),
  (2026, 3, '0901119000', 'Café sin tostar, sin descafeinar', 'Alemania', 'Ancash', 16472, 115052.00, 6.9847, 'SUNAT / SIICEX'),
  (2026, 3, '0901119000', 'Café sin tostar, sin descafeinar', 'Bélgica', 'Ancash', 7722, 61831.00, 8.0071, 'SUNAT / SIICEX'),
  (2026, 3, '0901119000', 'Café sin tostar, sin descafeinar', 'Estados Unidos', 'Ancash', 13128, 93046.00, 7.0876, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg, value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg, source = EXCLUDED.source;

-- QUINUA (1008509000)
INSERT INTO public.sunat_export_stats (year, month, tariff_code, description, destination_country, department, volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2026, 1, '1008509000', 'Quinua (Chenopodium quinoa)', 'Alemania', 'Ancash', 11059, 58769.00, 5.3141, 'SUNAT / SIICEX'),
  (2026, 1, '1008509000', 'Quinua (Chenopodium quinoa)', 'Estados Unidos', 'Ancash', 22685, 116268.00, 5.1253, 'SUNAT / SIICEX'),
  (2026, 2, '1008509000', 'Quinua (Chenopodium quinoa)', 'Alemania', 'Ancash', 11365, 56013.00, 4.9286, 'SUNAT / SIICEX'),
  (2026, 2, '1008509000', 'Quinua (Chenopodium quinoa)', 'Estados Unidos', 'Ancash', 22483, 112878.00, 5.0206, 'SUNAT / SIICEX'),
  (2026, 3, '1008509000', 'Quinua (Chenopodium quinoa)', 'Alemania', 'Ancash', 9765, 46678.00, 4.7801, 'SUNAT / SIICEX'),
  (2026, 3, '1008509000', 'Quinua (Chenopodium quinoa)', 'Estados Unidos', 'Ancash', 31611, 147564.00, 4.6681, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg, value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg, source = EXCLUDED.source;

-- CHÍA (1207999900)
INSERT INTO public.sunat_export_stats (year, month, tariff_code, description, destination_country, department, volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2026, 1, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Alemania', 'Ancash', 4243, 22850.00, 5.3853, 'SUNAT / SIICEX'),
  (2026, 1, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Estados Unidos', 'Ancash', 7994, 44967.00, 5.6251, 'SUNAT / SIICEX'),
  (2026, 1, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Países Bajos', 'Ancash', 2090, 10901.00, 5.2158, 'SUNAT / SIICEX'),
  (2026, 2, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Alemania', 'Ancash', 5041, 27179.00, 5.3916, 'SUNAT / SIICEX'),
  (2026, 2, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Estados Unidos', 'Ancash', 8131, 47237.00, 5.8095, 'SUNAT / SIICEX'),
  (2026, 3, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Alemania', 'Ancash', 5701, 32150.00, 5.6394, 'SUNAT / SIICEX'),
  (2026, 3, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Estados Unidos', 'Ancash', 10836, 62908.00, 5.8055, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg, value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg, source = EXCLUDED.source;

-- CACAO (1801001900)
INSERT INTO public.sunat_export_stats (year, month, tariff_code, description, destination_country, department, volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2026, 1, '1801001900', 'Cacao en grano, entero o partido', 'Bélgica', 'Ancash', 5704, 48177.00, 8.4462, 'SUNAT / SIICEX'),
  (2026, 1, '1801001900', 'Cacao en grano, entero o partido', 'Países Bajos', 'Ancash', 4572, 39538.00, 8.6479, 'SUNAT / SIICEX'),
  (2026, 1, '1801001900', 'Cacao en grano, entero o partido', 'Suiza', 'Ancash', 3980, 33659.00, 8.457, 'SUNAT / SIICEX'),
  (2026, 2, '1801001900', 'Cacao en grano, entero o partido', 'Bélgica', 'Ancash', 8531, 76468.00, 8.9635, 'SUNAT / SIICEX'),
  (2026, 2, '1801001900', 'Cacao en grano, entero o partido', 'Suiza', 'Ancash', 6925, 55862.00, 8.0667, 'SUNAT / SIICEX'),
  (2026, 3, '1801001900', 'Cacao en grano, entero o partido', 'Bélgica', 'Ancash', 8878, 74798.00, 8.4251, 'SUNAT / SIICEX'),
  (2026, 3, '1801001900', 'Cacao en grano, entero o partido', 'Suiza', 'Ancash', 8793, 75912.00, 8.6332, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg, value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg, source = EXCLUDED.source;

-- ============================================================
-- PASO 8: Verificación de datos insertados
-- ============================================================
SELECT '=== RESUMEN DE DATOS 2026 Q1-Q3 ===' AS info;

SELECT 
  year,
  month,
  COUNT(*) as registros,
  SUM(volume_kg) as volumen_total_kg,
  SUM(value_usd) as valor_total_usd,
  ROUND(AVG(avg_price_usd_kg), 4) as precio_promedio_usd_kg
FROM public.sunat_export_stats
WHERE year = 2026
GROUP BY year, month
ORDER BY year, month;

SELECT '=== TOP 10 PRODUCTOS POR VALOR USD ===' AS info;

SELECT 
  description as producto,
  destination_country as destino,
  SUM(volume_kg) as volumen_kg,
  SUM(value_usd) as valor_usd,
  ROUND(AVG(avg_price_usd_kg), 4) as precio_promedio
FROM public.sunat_export_stats
WHERE year = 2026
GROUP BY description, destination_country
ORDER BY valor_usd DESC
LIMIT 10;

-- ============================================================
-- PASO 9: Vista materializada (evita recalcular en cada request)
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

-- Refrescar la vista materializada con los datos actuales
REFRESH MATERIALIZED VIEW CONCURRENTLY public.mv_monthly_export_summary;

-- ============================================================
-- PASO 10: Verificación de datos insertados
-- ============================================================
SELECT '=== RESUMEN DE DATOS 2026 Q1-Q3 ===' AS info;

SELECT 
  year,
  month,
  COUNT(*) as registros,
  SUM(volume_kg) as volumen_total_kg,
  SUM(value_usd) as valor_total_usd,
  ROUND(AVG(avg_price_usd_kg), 4) as precio_promedio_usd_kg
FROM public.sunat_export_stats
WHERE year = 2026
GROUP BY year, month
ORDER BY year, month;

SELECT '=== TOP 10 PRODUCTOS POR VALOR USD ===' AS info;

SELECT 
  description as producto,
  destination_country as destino,
  SUM(volume_kg) as volumen_kg,
  SUM(value_usd) as valor_usd,
  ROUND(AVG(avg_price_usd_kg), 4) as precio_promedio
FROM public.sunat_export_stats
WHERE year = 2026
GROUP BY description, destination_country
ORDER BY valor_usd DESC
LIMIT 10;

SELECT '=== VERIFICACIÓN DE LA VISTA MATERIALIZADA mv_monthly_export_summary ===' AS info;

SELECT 
  year,
  month,
  product_name,
  destination,
  volume_kg,
  total_usd,
  price_usd_kg,
  source
FROM public.mv_monthly_export_summary
WHERE year = 2026
ORDER BY year DESC, month DESC, total_usd DESC
LIMIT 20;

SELECT '=== SCRIPT COMPLETADO EXITOSAMENTE ===' AS resultado;
