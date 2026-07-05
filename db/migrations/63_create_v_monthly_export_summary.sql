-- ============================================================
-- MIGRACIÓN 63: Vista de resumen mensual de exportaciones Áncash
-- ============================================================
-- Propósito: Proporcionar una vista plana y compatible con el
-- frontend actual (QuotesPage.jsx) que reemplace las transacciones
-- individuales simuladas de market_transactions por datos
-- agregados reales de SUNAT.
--
-- Formato de salida (compatible con COLS_TRANSACCIONES):
--   display_code   → "SUNAT-2026-01-xxxx" (código legible)
--   month_date     → Fecha del primer día del mes
--   product_name   → Nombre del producto (desde catálogo o partida)
--   destination    → País de destino
--   volume_kg      → Volumen total del mes
--   avg_price_usd_kg → Precio promedio ponderado
--   value_usd      → Valor FOB total
--   source         → "SUNAT / SIICEX"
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

COMMENT ON VIEW public.v_monthly_export_summary IS
  'Resumen mensual de exportaciones de Áncash agrupado por producto × destino desde SUNAT. Reemplaza las transacciones individuales simuladas con datos agregados reales.';

GRANT SELECT ON public.v_monthly_export_summary TO anon, authenticated;
