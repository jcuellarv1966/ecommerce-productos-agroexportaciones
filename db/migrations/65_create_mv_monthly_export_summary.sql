-- ============================================================
-- MIGRACIÓN 65: Vista materializada de resumen mensual
-- de exportaciones Áncash (mv_monthly_export_summary)
-- ============================================================
-- Propósito: Evitar recalcular la agregación en cada consulta.
-- La vista regular v_monthly_export_summary ejecuta GROUP BY,
-- DISTINCT ON y JOIN cada vez que se consulta desde el frontend.
-- La vista materializada precalcula el resultado y solo se
-- refresca cuando hay datos nuevos.
--
-- Uso:
--   REFRESH MATERIALIZED VIEW CONCURRENTLY public.mv_monthly_export_summary;
--
-- Requisito: Debe existir un índice único para CONCURRENTLY.
-- ============================================================

-- 1. Crear vista materializada
CREATE MATERIALIZED VIEW IF NOT EXISTS public.mv_monthly_export_summary AS
SELECT * FROM public.v_monthly_export_summary;

-- 2. Índice único (requerido para REFRESH CONCURRENTLY)
CREATE UNIQUE INDEX IF NOT EXISTS idx_mv_monthly_export_summary_pk
  ON public.mv_monthly_export_summary (display_code);

-- 3. Índices para filtros comunes del frontend
CREATE INDEX IF NOT EXISTS idx_mv_monthly_export_summary_period
  ON public.mv_monthly_export_summary (year DESC, month DESC);

CREATE INDEX IF NOT EXISTS idx_mv_monthly_export_summary_product
  ON public.mv_monthly_export_summary (product_name);

-- 4. Permisos de lectura
GRANT SELECT ON public.mv_monthly_export_summary TO anon, authenticated;

COMMENT ON MATERIALIZED VIEW public.mv_monthly_export_summary IS
  'Vista materializada de v_monthly_export_summary. Refrescar con REFRESH MATERIALIZED VIEW CONCURRENTLY cuando se inserten nuevos datos SUNAT.';
