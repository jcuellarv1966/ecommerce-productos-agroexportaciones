-- ============================================================
-- FIX 95: Recrear vistas que la app necesita y fueron eliminadas en 94
-- Ejecutar TODO este script en el SQL Editor de Supabase
-- ============================================================

-- 1. v_market_indicators (la que causa 404 en HomePage)
DROP VIEW IF EXISTS public.v_market_indicators CASCADE;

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
  'Vista de indicadores de mercado con calculos dinamicos.';

-- 2. v_var_referencial
DROP VIEW IF EXISTS public.v_var_referencial CASCADE;

CREATE OR REPLACE VIEW public.v_var_referencial AS
WITH
latest_fob_transaction AS (
  SELECT DISTINCT ON (mt.product_id)
    mt.product_id,
    mt.date          AS last_tx_date,
    mt.price_usd_kg  AS last_tx_price,
    mt.volume_kg     AS last_tx_volume,
    (CURRENT_DATE - mt.date) AS days_since_last_tx
  FROM public.market_transactions mt
  WHERE mt.incoterm LIKE 'FOB%'
    AND mt.price_usd_kg IS NOT NULL
  ORDER BY mt.product_id, mt.date DESC
)
SELECT
  p.id                                          AS product_id,
  p.slug,
  p.name,
  p.price_usd_kg                                AS sunat_reference_price,
  lt.last_tx_date,
  lt.last_tx_price,
  lt.last_tx_volume,
  lt.days_since_last_tx,
  CASE
    WHEN p.price_usd_kg IS NULL OR p.price_usd_kg = 0 THEN NULL
    WHEN lt.last_tx_price IS NULL THEN NULL
    ELSE ROUND(((lt.last_tx_price - p.price_usd_kg) / p.price_usd_kg) * 100, 2)
  END                                           AS variation_percent
FROM public.products p
LEFT JOIN latest_fob_transaction lt ON p.id = lt.product_id
WHERE p.is_active = TRUE;

COMMENT ON VIEW public.v_var_referencial IS
  'Var. Referencial por producto: desviacion porcentual del ultimo precio FOB contra precio SUNAT.';

GRANT SELECT ON public.v_var_referencial TO anon, authenticated, service_role;

-- 3. v_top_products_ytd_ancash
DROP VIEW IF EXISTS public.v_top_products_ytd_ancash CASCADE;

CREATE OR REPLACE VIEW public.v_top_products_ytd_ancash AS
WITH ytd_tx_ancash AS (
  SELECT
    p.name AS product_name,
    p.slug AS product_slug,
    p.category::text AS category,
    pr.zone AS producer_zone,
    SUM(mt.volume_kg) / 1000.0 AS volume_tons,
    SUM(mt.total_usd) / 1000000.0 AS export_value_usd_m,
    COUNT(DISTINCT mt.id) AS tx_count
  FROM public.market_transactions mt
  JOIN public.products p ON p.id = mt.product_id
  JOIN public.producers pr ON pr.id = mt.producer_id
  WHERE mt.date >= DATE_TRUNC('year', CURRENT_DATE)
    AND mt.date <= CURRENT_DATE
    AND pr.is_active = true
  GROUP BY p.name, p.slug, p.category, pr.zone
),
product_totals AS (
  SELECT
    product_name,
    product_slug,
    category,
    SUM(volume_tons) AS volume_tons,
    SUM(export_value_usd_m) AS export_value_usd_m,
    SUM(tx_count) AS tx_count
  FROM ytd_tx_ancash
  GROUP BY product_name, product_slug, category
),
total_ytd_ancash AS (
  SELECT SUM(export_value_usd_m) AS grand_total FROM product_totals
)
SELECT
  pt.*,
  CASE WHEN t.grand_total > 0
    THEN ROUND((pt.export_value_usd_m / t.grand_total) * 100, 2)
    ELSE 0
  END AS share_pct,
  ROW_NUMBER() OVER (ORDER BY pt.export_value_usd_m DESC) AS rank
FROM product_totals pt
CROSS JOIN total_ytd_ancash t
WHERE pt.export_value_usd_m > 0
ORDER BY pt.export_value_usd_m DESC
LIMIT 10;

GRANT SELECT ON public.v_top_products_ytd_ancash TO anon, authenticated;

-- 4. v_ancash_export_summary
DROP VIEW IF EXISTS public.v_ancash_export_summary CASCADE;

CREATE OR REPLACE VIEW public.v_ancash_export_summary AS
SELECT
  pr.zone,
  COUNT(DISTINCT pr.id) AS producer_count,
  COUNT(DISTINCT prf.id) FILTER (WHERE prf.is_verified) AS verified_producers,
  COALESCE(SUM(pr.hectares), 0) AS total_hectares,
  COALESCE(AVG(pr.hectares)::DECIMAL(10,1), 0) AS avg_hectares,
  COALESCE(SUM(pr.campaign_2026), 0) AS total_campaign_2026_ton,
  COALESCE(AVG(pr.founded_year)::INT, 0) AS avg_founded_year,
  COUNT(DISTINCT pp.product_id) AS product_count,
  (
    SELECT COUNT(DISTINCT pc.certification_id)::INT
    FROM public.producer_certifications pc
    JOIN public.producers p2 ON p2.id = pc.producer_id
    WHERE p2.zone = pr.zone AND p2.is_active = true
  ) AS certification_count,
  (
    SELECT COUNT(DISTINCT pd.country)::INT
    FROM public.producer_destinations pd
    JOIN public.producers p3 ON p3.id = pd.producer_id
    WHERE p3.zone = pr.zone AND p3.is_active = true
  ) AS destination_count,
  (
    SELECT jsonb_agg(DISTINCT p.name)
    FROM public.producers p2
    JOIN public.product_producers pp2 ON pp2.producer_id = p2.id
    JOIN public.products p ON p.id = pp2.product_id
    WHERE p2.zone = pr.zone
  ) AS products_per_zone
FROM public.producers pr
LEFT JOIN public.profiles prf ON prf.id = pr.profile_id
LEFT JOIN public.product_producers pp ON pp.producer_id = pr.id
WHERE pr.is_active = true
GROUP BY pr.zone
ORDER BY total_hectares DESC;

COMMENT ON VIEW public.v_ancash_export_summary IS
  'Resumen de capacidad exportadora por zona de Ancash.';

-- 5. v_daily_coverage
DROP VIEW IF EXISTS public.v_daily_coverage CASCADE;

CREATE OR REPLACE VIEW public.v_daily_coverage AS
SELECT
  COUNT(DISTINCT p.zone) AS total_valleys,
  ARRAY_AGG(DISTINCT p.zone::text ORDER BY p.zone::text) FILTER (WHERE p.zone IS NOT NULL) AS valley_names,
  COUNT(DISTINCT p.id) AS total_producers
FROM public.producers p
WHERE p.is_active = TRUE;

COMMENT ON VIEW public.v_daily_coverage IS 'Vista dinamica de cobertura territorial desde productores activos.';

-- 6. v_market_transactions
DROP VIEW IF EXISTS public.v_market_transactions CASCADE;

CREATE OR REPLACE VIEW public.v_market_transactions AS
SELECT
  mt.id,
  mt.code,
  mt.date,
  mt.producer_id,
  pr.farm_name AS producer_name,
  mt.product_id,
  p.name AS product_name,
  mt.buyer_anonymized AS buyer,
  mt.destination,
  mt.volume_kg,
  mt.price_usd_kg,
  mt.total_usd,
  mt.incoterm,
  mt.source
FROM public.market_transactions mt
JOIN public.producers pr ON pr.id = mt.producer_id
JOIN public.products p ON p.id = mt.product_id
ORDER BY mt.date DESC;

-- 7. Recargar schema cache
NOTIFY pgrst, 'reload schema';

-- 8. Verificacion
SELECT 'v_market_indicators' AS vista, (SELECT COUNT(*) FROM public.v_market_indicators) AS filas;
SELECT 'v_var_referencial' AS vista, (SELECT COUNT(*) FROM public.v_var_referencial) AS filas;
SELECT 'v_top_products_ytd_ancash' AS vista, (SELECT COUNT(*) FROM public.v_top_products_ytd_ancash) AS filas;
SELECT 'v_ancash_export_summary' AS vista, (SELECT COUNT(*) FROM public.v_ancash_export_summary) AS filas;
SELECT 'v_daily_coverage' AS vista, (SELECT COUNT(*) FROM public.v_daily_coverage) AS filas;
SELECT 'v_market_transactions' AS vista, (SELECT COUNT(*) FROM public.v_market_transactions) AS filas;
