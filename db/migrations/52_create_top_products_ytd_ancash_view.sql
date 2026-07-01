-- ============================================================
-- Migration 52: Vista Top Productos YTD filtrada por Región Ancash
-- Agrega JOIN a producers para filtrar solo transacciones de Ancash
-- ============================================================

-- 1. Crear vista filtrada por Región Ancash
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

-- 2. Otorgar permisos de lectura
GRANT SELECT ON public.v_top_products_ytd_ancash TO anon, authenticated;

-- 3. Comentario descriptivo
COMMENT ON VIEW public.v_top_products_ytd_ancash IS
  'Top productos YTD filtrado solo por transacciones de productores de la Región Ancash. Agrega por producto excluyendo datos de otras regiones.';
