-- ============================================================
-- Migration 59: Corrige nombres de columna y agrega campos
-- faltantes en v_ancash_export_summary
-- ============================================================
-- PROBLEMA: La vista original usaba total_producers / unique_products
-- pero el frontend espera producer_count / product_count.
-- Además faltaban certification_count y destination_count.
-- ============================================================

DROP VIEW IF EXISTS public.v_ancash_export_summary;

CREATE VIEW public.v_ancash_export_summary AS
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
  'Resumen de capacidad exportadora agregada por zona de Ancash. Columnas alineadas con frontend.';

SELECT '=== Migration 59: v_ancash_export_summary corregida ===' AS info;

