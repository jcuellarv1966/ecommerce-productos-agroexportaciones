-- ============================================================
-- MIGRACIÓN 999b: Cambiar products.category de ENUM a TEXT
-- El ENUM product_category restringía los valores a slugs
-- (frutas, hortalizas, etc.). Ahora se almacenarán los
-- nombres visibles desde la tabla categories.
-- ============================================================

-- 0. Dropear vistas que dependen de la columna category
DROP VIEW IF EXISTS public.v_market_indicators CASCADE;
DROP VIEW IF EXISTS public.v_catalog CASCADE;

-- 1. Cambiar el tipo de columna de ENUM a TEXT
ALTER TABLE public.products
  ALTER COLUMN category TYPE TEXT;

-- 2. Actualizar los valores existentes a los nombres visibles
UPDATE public.products SET category = 'Frutas'     WHERE category = 'frutas';
UPDATE public.products SET category = 'Hortalizas' WHERE category = 'hortalizas';
UPDATE public.products SET category = 'Granos andinos' WHERE category = 'granos';
UPDATE public.products SET category = 'Tubérculos' WHERE category = 'tuberculos';
UPDATE public.products SET category = 'Otros'      WHERE category = 'otros';
UPDATE public.products SET category = 'Cafés y cacao'  WHERE category = 'cafes';
UPDATE public.products SET category = 'Superfoods' WHERE category = 'superfoods';

-- 3. Recrear el índice (el tipo de columna cambió)
DROP INDEX IF EXISTS idx_products_category;
CREATE INDEX idx_products_category ON public.products (category);

-- 4. Recrear v_catalog (la vista referenciaba la columna, ahora TEXT)
DROP VIEW IF EXISTS public.v_catalog CASCADE;
CREATE VIEW public.v_catalog AS
SELECT
  p.id,
  p.producer_id,
  p.slug,
  p.name,
  p.category,
  p.variety,
  p.description,
  p.caliber,
  p.packaging,
  p.min_order_kg,
  p.price_usd_kg,
  p.season_start,
  p.season_end,
  p.is_featured,
  p.ficha_tecnica_url,
  pr.zone,
  pr.farm_name,
  (SELECT pi.url FROM public.product_images pi WHERE pi.product_id = p.id ORDER BY pi.position LIMIT 1) AS main_image,
  ARRAY(
    SELECT c.name FROM public.certifications c
    JOIN public.product_certifications pc ON pc.certification_id = c.id
    WHERE pc.product_id = p.id
  ) AS certifications
FROM public.products p
JOIN public.producers pr ON pr.id = p.producer_id
WHERE p.is_active = TRUE AND pr.is_active = TRUE;

COMMENT ON VIEW public.v_catalog IS 'Vista pública del catálogo de productos con datos del productor, certificaciones y enlace a ficha técnica PDF.';

-- 5. Recrear v_market_indicators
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
  COALESCE(map.total_volume_kg, 0) AS calculated_monthly_volume,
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
  COALESCE(map.total_volume_kg, 0) DESC NULLS LAST,
  p.name;

COMMENT ON VIEW public.v_market_indicators IS 'Vista de indicadores de mercado con cálculos dinámicos: precio promedio, volumen mensual, cambio semanal y rango de precios desde transacciones reales.';

-- Verificación
SELECT category, COUNT(*) FROM public.products GROUP BY category ORDER BY category;
