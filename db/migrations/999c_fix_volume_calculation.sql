-- ============================================================
-- MIGRACIÓN 999c: Corregir cálculo de VOLUMEN (T) en
-- v_market_indicators para que todos los productos activos
-- muestren volumen en "Cotizaciones por producto"
--
-- Problema:
--   COALESCE(map.total_volume_kg, 0) → si no hay transacciones
--   en el mes actual, el volumen es 0 para ese producto.
--
-- Solución:
--   1. Poblar products.monthly_volume para todos los productos
--      que estén en 0 (usando transacciones históricas o
--      promedios por categoría).
--   2. Cambiar la vista para que haga:
--      COALESCE(map.total_volume_kg, p.monthly_volume, 0)
--      así los productos sin transacciones recientes muestran
--      el volumen estático de referencia.
-- ============================================================

-- ============================================================
-- PARTE 1: Poblar monthly_volume para productos sin datos
-- ============================================================

-- 1a. Calcular volumen mensual promedio desde transacciones
--     históricas (últimos 12 meses) para productos que tengan
--     transacciones registradas.
UPDATE public.products p
SET monthly_volume = sub.avg_monthly_volume
FROM (
  SELECT
    mt.product_id,
    ROUND(SUM(mt.volume_kg) / GREATEST(COUNT(DISTINCT DATE_TRUNC('month', mt.date)), 1)) AS avg_monthly_volume
  FROM public.market_transactions mt
  WHERE mt.date >= CURRENT_DATE - INTERVAL '12 months'
  GROUP BY mt.product_id
) sub
WHERE p.id = sub.product_id
  AND (p.monthly_volume IS NULL OR p.monthly_volume = 0);

-- 1b. Para productos que siguen sin monthly_volume, calcular
--     promedio por categoría usando los productos que YA tienen
--     datos poblados (de los seeds/migraciones anteriores).
WITH cat_avg AS (
  SELECT
    category,
    ROUND(AVG(monthly_volume)) AS avg_volume
  FROM public.products
  WHERE monthly_volume IS NOT NULL AND monthly_volume > 0
  GROUP BY category
)
UPDATE public.products p
SET monthly_volume = cat_avg.avg_volume
FROM cat_avg
WHERE p.category = cat_avg.category
  AND (p.monthly_volume IS NULL OR p.monthly_volume = 0);

-- 1c. Si aún quedan productos sin volumen (categoría sin
--     referencia), asignar un valor por defecto conservador.
UPDATE public.products
SET monthly_volume = 500
WHERE monthly_volume IS NULL OR monthly_volume = 0;


-- ============================================================
-- PARTE 2: Recrear v_market_indicators con fallback chain
-- ============================================================

-- 2a. Dropear la vista existente para poder cambiar la lógica
DROP VIEW IF EXISTS public.v_market_indicators CASCADE;

-- 2b. Recrear con COALESCE(map.total_volume_kg, p.monthly_volume, 0)
CREATE OR REPLACE VIEW public.v_market_indicators AS
WITH
weekly_transactions AS (
  SELECT
    p.id AS product_id,
    p.name AS product_name,
    p.variety,
    p.price_usd_kg AS base_price,
    mt.volume_kg,
    mt.price_usd_kg AS transaction_price,
    mt.total_usd,
    mt.date,
    pr.zone,
    pr.farm_name
  FROM public.market_transactions mt
  JOIN public.products p ON p.id = mt.product_id
  JOIN public.producers pr ON pr.id = mt.producer_id
  WHERE mt.date >= CURRENT_DATE - INTERVAL '7 days'
    AND p.is_active = TRUE
),
previous_week_transactions AS (
  SELECT
    p.id AS product_id,
    p.price_usd_kg AS base_price,
    mt.volume_kg,
    mt.price_usd_kg AS transaction_price,
    mt.date
  FROM public.market_transactions mt
  JOIN public.products p ON p.id = mt.product_id
  WHERE mt.date >= CURRENT_DATE - INTERVAL '14 days'
    AND mt.date < CURRENT_DATE - INTERVAL '7 days'
    AND p.is_active = TRUE
),
weekly_avg_prices AS (
  SELECT
    wt.product_id,
    wt.product_name,
    wt.variety,
    wt.zone,
    wt.farm_name,
    AVG(wt.transaction_price) AS current_week_avg_price,
    AVG(pwt.transaction_price) AS previous_week_avg_price,
    SUM(wt.volume_kg) AS current_week_volume,
    SUM(pwt.volume_kg) AS previous_week_volume
  FROM weekly_transactions wt
  LEFT JOIN previous_week_transactions pwt ON wt.product_id = pwt.product_id
  GROUP BY wt.product_id, wt.product_name, wt.variety, wt.zone, wt.farm_name
),
monthly_avg_prices AS (
  SELECT
    p.id AS product_id,
    p.name AS product_name,
    p.variety,
    pr.zone,
    pr.farm_name,
    AVG(mt.price_usd_kg) AS avg_price_usd_kg,
    SUM(mt.volume_kg) AS total_volume_kg,
    COUNT(DISTINCT mt.date) AS active_days,
    MIN(mt.price_usd_kg) AS min_price,
    MAX(mt.price_usd_kg) AS max_price
  FROM public.market_transactions mt
  JOIN public.products p ON p.id = mt.product_id
  JOIN public.producers pr ON pr.id = mt.producer_id
  WHERE mt.date >= DATE_TRUNC('month', CURRENT_DATE)
    AND p.is_active = TRUE
  GROUP BY p.id, p.name, p.variety, pr.zone, pr.farm_name
)
SELECT
  p.id,
  p.slug,
  p.name,
  p.category,
  p.variety,
  p.description,
  p.caliber,
  p.packaging,
  p.min_order_kg,
  p.is_featured,
  p.is_active,
  p.price_usd_kg,
  p.price_cif_kg,
  p.price_range,
  p.season_start,
  p.season_end,
  p.storage_temp_c,
  p.shelf_life_days,
  p.created_at,
  p.updated_at,
  COALESCE(map.avg_price_usd_kg, p.price_usd_kg) AS calculated_price_usd_kg,
  -- Fallback chain: transacciones reales del mes → monthly_volume estático → 0
  COALESCE(map.total_volume_kg, p.monthly_volume, 0) AS calculated_monthly_volume,
  CASE
    WHEN wpa.previous_week_avg_price IS NULL OR wpa.previous_week_avg_price = 0 THEN 0
    ELSE ROUND(
      ((COALESCE(wpa.current_week_avg_price, 0) - wpa.previous_week_avg_price) / wpa.previous_week_avg_price * 100),
      2
    )
  END AS calculated_weekly_change,
  CASE
    WHEN map.min_price IS NULL OR map.max_price IS NULL THEN NULL
    ELSE CONCAT(ROUND(map.min_price, 2), ' - ', ROUND(map.max_price, 2))
  END AS calculated_price_range,
  COALESCE(wpa.zone, pr.zone) AS zone,
  COALESCE(wpa.farm_name, pr.farm_name) AS farm_name,
  p.producer_id
FROM public.products p
LEFT JOIN public.producers pr ON pr.id = p.producer_id
LEFT JOIN weekly_avg_prices wpa ON p.id = wpa.product_id
LEFT JOIN monthly_avg_prices map ON p.id = map.product_id
WHERE p.is_active = TRUE
ORDER BY
  COALESCE(map.total_volume_kg, p.monthly_volume, 0) DESC NULLS LAST,
  p.name;

COMMENT ON VIEW public.v_market_indicators IS
  'Vista de indicadores de mercado con cálculos dinámicos: precio promedio, volumen mensual (con fallback a monthly_volume estático), cambio semanal y rango de precios desde transacciones reales.';


-- ============================================================
-- PARTE 3: Verificación
-- ============================================================
SELECT
  'Productos sin monthly_volume' AS check_name,
  COUNT(*) AS count
FROM public.products
WHERE is_active = TRUE
  AND (monthly_volume IS NULL OR monthly_volume = 0);

SELECT
  'Distribución de monthly_volume por categoría' AS check_name,
  category,
  COUNT(*) AS total,
  ROUND(AVG(monthly_volume)) AS avg_volume,
  MIN(monthly_volume) AS min_volume,
  MAX(monthly_volume) AS max_volume
FROM public.products
WHERE is_active = TRUE
GROUP BY category
ORDER BY category;
