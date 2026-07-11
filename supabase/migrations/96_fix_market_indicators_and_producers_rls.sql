-- ============================================================
-- FIX 96: Agregar days_since_last_tx a v_market_indicators
-- y habilitar SELECT anon en producers
-- Ejecutar TODO en el SQL Editor de Supabase
-- ============================================================

-- ============================================================
-- 1. Recrear v_market_indicators CON days_since_last_tx
-- ============================================================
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

GRANT SELECT ON public.v_market_indicators TO anon, authenticated, service_role;

COMMENT ON VIEW public.v_market_indicators IS
  'Vista de indicadores de mercado por producto con precio promedio, volumen, desviacion Vs. Ref., ultima transaccion y rango.';

-- ============================================================
-- 2. Habilitar SELECT para anon en la tabla producers
--    (necesario para que el frontend pueda consultar productores)
-- ============================================================
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE policyname = 'producers_select_anon'
    AND tablename = 'producers' AND schemaname = 'public'
  ) THEN
    CREATE POLICY "producers_select_anon" ON public.producers
      FOR SELECT TO anon USING (true);
  ELSE
    RAISE NOTICE 'Policy producers_select_anon already exists, skipping.';
  END IF;
END $$;

-- Grant SELECT a ambos roles
GRANT SELECT ON public.producers TO anon, authenticated;

-- ============================================================
-- 3. Recargar schema cache
-- ============================================================
NOTIFY pgrst, 'reload schema';

-- ============================================================
-- 4. Verificacion
-- ============================================================
SELECT 'v_market_indicators' AS vista,
       (SELECT COUNT(*) FROM public.v_market_indicators) AS filas;

SELECT 'v_market_indicators.columns' AS check_name,
       count(*) AS total_columns
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'v_market_indicators';

-- Verificar que days_since_last_tx existe
SELECT 'days_since_last_tx_exists' AS check_name,
       EXISTS(
         SELECT 1 FROM information_schema.columns
         WHERE table_schema = 'public'
           AND table_name = 'v_market_indicators'
           AND column_name = 'days_since_last_tx'
       ) AS exists;
