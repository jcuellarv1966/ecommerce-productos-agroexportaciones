-- ============================================================
-- MIGRACIÓN 20: Crear vista v_market_indicators con cálculos dinámicos
-- ============================================================

-- 1. Crear vista para calcular indicadores de mercado dinámicamente desde transacciones
CREATE OR REPLACE VIEW public.v_market_indicators AS
WITH 
-- Datos de transacciones de los últimos 7 días para cálculo de weekly_change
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

-- Datos de transacciones de los 7 días anteriores para cálculo de cambio semanal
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

-- Calcular promedios por producto para cada semana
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

-- Calcular precio promedio mensual desde todas las transacciones del mes actual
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
  -- Campos calculados dinámicamente
  COALESCE(map.avg_price_usd_kg, p.price_usd_kg) AS calculated_price_usd_kg,
  COALESCE(map.total_volume_kg, 0) AS calculated_monthly_volume,
  -- Calcular weekly_change basado en promedios de transacciones
  CASE 
    WHEN wpa.previous_week_avg_price IS NULL OR wpa.previous_week_avg_price = 0 THEN 0
    ELSE ROUND(
      ((COALESCE(wpa.current_week_avg_price, 0) - wpa.previous_week_avg_price) / wpa.previous_week_avg_price * 100),
      2
    )
  END AS calculated_weekly_change,
  -- Calcular price_range basado en min/max de transacciones
  CASE 
    WHEN map.min_price IS NULL OR map.max_price IS NULL THEN NULL
    ELSE CONCAT(ROUND(map.min_price, 2), ' - ', ROUND(map.max_price, 2))
  END AS calculated_price_range,
  -- Zona y productor
  COALESCE(wpa.zone, pr.zone) AS zone,
  COALESCE(wpa.farm_name, pr.farm_name) AS farm_name,
  -- Campos adicionales para compatibilidad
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

-- 2. Crear índices para mejorar el rendimiento
CREATE INDEX IF NOT EXISTS idx_v_market_indicators_volume ON public.v_market_indicators(calculated_monthly_volume DESC);
CREATE INDEX IF NOT EXISTS idx_v_market_indicators_price ON public.v_market_indicators(calculated_price_usd_kg);
CREATE INDEX IF NOT EXISTS idx_v_market_indicators_change ON public.v_market_indicators(calculated_weekly_change);

-- 3. Poblar datos de ejemplo para productos sin transacciones aún
UPDATE public.products 
SET 
  weekly_change = CASE 
    WHEN name = 'Palta Hass' THEN 2.4
    WHEN name = 'Mango Kent' THEN -1.2
    WHEN name = 'Arándanos' THEN 4.8
    WHEN name = 'Espárragos Verdes' THEN 0.6
    WHEN name = 'Quinua Blanca' THEN 1.8
    WHEN name = 'Café Orgánico' THEN 0.4
    WHEN name = 'Cacao Fino' THEN 2.1
    WHEN name = 'Chía Orgánica' THEN -0.3
    ELSE 0
  END,
  monthly_volume = CASE 
    WHEN name = 'Palta Hass' THEN 142
    WHEN name = 'Mango Kent' THEN 98
    WHEN name = 'Arándanos' THEN 32
    WHEN name = 'Espárragos Verdes' THEN 67
    WHEN name = 'Quinua Blanca' THEN 45
    WHEN name = 'Café Orgánico' THEN 18
    WHEN name = 'Cacao Fino' THEN 8
    WHEN name = 'Chía Orgánica' THEN 22
    ELSE 0
  END,
  price_cif_kg = CASE 
    WHEN name = 'Palta Hass' THEN 4.25
    WHEN name = 'Mango Kent' THEN 2.55
    WHEN name = 'Arándanos' THEN 8.10
    WHEN name = 'Espárragos Verdes' THEN 4.60
    WHEN name = 'Quinua Blanca' THEN 5.40
    WHEN name = 'Café Orgánico' THEN 7.40
    WHEN name = 'Cacao Fino' THEN 9.50
    WHEN name = 'Chía Orgánica' THEN 5.70
    ELSE NULL
  END,
  price_range = CASE 
    WHEN name = 'Palta Hass' THEN '3.60 - 4.50'
    WHEN name = 'Mango Kent' THEN '2.00 - 2.70'
    WHEN name = 'Arándanos' THEN '7.00 - 8.50'
    WHEN name = 'Espárragos Verdes' THEN '3.80 - 4.90'
    WHEN name = 'Quinua Blanca' THEN '4.60 - 5.60'
    WHEN name = 'Café Orgánico' THEN '6.40 - 7.80'
    WHEN name = 'Cacao Fino' THEN '8.50 - 10.00'
    WHEN name = 'Chía Orgánica' THEN '4.90 - 5.90'
    ELSE NULL
  END
WHERE id IN (
  SELECT id FROM public.products 
  WHERE is_active = TRUE 
  AND (weekly_change IS NULL OR monthly_volume IS NULL)
);
