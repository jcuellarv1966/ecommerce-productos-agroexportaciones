-- MIGRACIÓN 999d (v2): Vista v_market_indicators con lógica Vs. Ref.
-- y filas únicas por producto (corrige duplicados)
--
-- Vs. Ref. = ((precio_real - precio_fob_ref) / precio_fob_ref) * 100
-- Precio_real = promedio mensual de transacciones
-- Precio_fob_ref = price_usd_kg del producto (SUNAT/PROMPERU)

DROP VIEW IF EXISTS public.v_market_indicators CASCADE;

CREATE OR REPLACE VIEW public.v_market_indicators AS
WITH
monthly_avg_prices AS (
  SELECT
    p.id AS product_id,
    AVG(mt.price_usd_kg) AS avg_price_usd_kg,
    SUM(mt.volume_kg) AS total_volume_kg,
    COUNT(DISTINCT mt.date) AS active_days,
    MIN(mt.price_usd_kg) AS min_price,
    MAX(mt.price_usd_kg) AS max_price
  FROM public.market_transactions mt
  JOIN public.products p ON p.id = mt.product_id
  WHERE p.is_active = TRUE
  GROUP BY p.id
),
latest_transactions AS (
  SELECT DISTINCT ON (mt.product_id)
    mt.product_id,
    mt.date AS last_tx_date,
    (CURRENT_DATE - mt.date) AS days_since_last_tx
  FROM public.market_transactions mt
  ORDER BY mt.product_id, mt.date DESC
)
SELECT DISTINCT ON (p.id)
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
  COALESCE(map.total_volume_kg, p.monthly_volume, 0) AS calculated_monthly_volume,
  CASE
    WHEN p.price_usd_kg IS NULL OR p.price_usd_kg = 0 THEN 0
    ELSE ROUND(
      ((COALESCE(map.avg_price_usd_kg, p.price_usd_kg) - p.price_usd_kg) / p.price_usd_kg * 100),
      2
    )
  END AS calculated_weekly_change,
  CASE
    WHEN map.min_price IS NULL OR map.max_price IS NULL THEN NULL
    ELSE CONCAT(ROUND(map.min_price, 2), ' - ', ROUND(map.max_price, 2))
  END AS calculated_price_range,
  lt.days_since_last_tx,
  pr.zone,
  pr.farm_name,
  p.producer_id
FROM public.products p
LEFT JOIN public.producers pr ON pr.id = p.producer_id
LEFT JOIN monthly_avg_prices map ON p.id = map.product_id
LEFT JOIN latest_transactions lt ON p.id = lt.product_id
WHERE p.is_active = TRUE
ORDER BY
  p.id,
  COALESCE(map.total_volume_kg, p.monthly_volume, 0) DESC NULLS LAST,
  p.name;

COMMENT ON VIEW public.v_market_indicators IS
  'Vista de indicadores de mercado por producto (1 fila por producto) con precio promedio, volumen, desviacion Vs. Ref., ultima transaccion y rango.';

SELECT
  'Productos con desviacion != 0' AS check_name,
  COUNT(*) AS count
FROM public.v_market_indicators
WHERE calculated_weekly_change != 0;
