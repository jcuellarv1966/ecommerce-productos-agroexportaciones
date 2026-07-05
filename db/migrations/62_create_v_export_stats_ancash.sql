-- ============================================================
-- MIGRACIÓN 62: Vista de exportaciones SUNAT reconciliada con catálogo
-- ============================================================
-- Propósito: Unir datos reales de SUNAT con los productos del
-- catálogo de AgroAncash mediante el tariff_code (partida
-- arancelaria). Esto permite:
--   1. Ver qué productos del catálogo tienen respaldo SUNAT
--   2. Identificar productos sin mapeo (tariff_code NULL en products)
--   3. Tener una fuente única de verdad para precios FOB reales
--
-- Solo incluye registros del departamento de Áncash.
-- ============================================================

CREATE OR REPLACE VIEW public.v_export_stats_ancash AS
SELECT
  -- Identificador
  s.id AS stat_id,
  s.year,
  s.month,
  TO_DATE(s.year || '-' || LPAD(s.month::TEXT, 2, '0') || '-01', 'YYYY-MM-DD') AS month_date,
  s.tariff_code,
  COALESCE(s.description, 'Sin descripción') AS tariff_description,
  s.destination_country,
  -- Métricas SUNAT reales
  s.volume_kg,
  s.value_usd,
  s.avg_price_usd_kg,
  -- Precio promedio redondeado para display
  CASE WHEN s.avg_price_usd_kg IS NOT NULL
    THEN ROUND(s.avg_price_usd_kg, 2)
    ELSE NULL
  END AS display_price_usd_kg,
  -- Referencia al catálogo de productos (LEFT JOIN porque puede no estar mapeado)
  p.id AS product_id,
  p.name AS product_name,
  p.slug AS product_slug,
  p.variety,
  p.category AS product_category,
  p.price_usd_kg AS catalog_price_usd_kg,
  p.season_start,
  p.season_end,
  -- Metadata
  s.source,
  s.created_at AS data_loaded_at
FROM public.sunat_export_stats s
LEFT JOIN public.products p ON p.tariff_code = s.tariff_code
WHERE s.department = 'Ancash'
  AND s.volume_kg > 0;

COMMENT ON VIEW public.v_export_stats_ancash IS
  'Exportaciones reales de Áncash reconciliadas con productos del catálogo. Muestra datos agregados SUNAT por mes × producto × destino. Los productos sin tariff_code o sin mapeo aparecen con product_id = NULL.';

-- Permisos de lectura
GRANT SELECT ON public.v_export_stats_ancash TO anon, authenticated;
