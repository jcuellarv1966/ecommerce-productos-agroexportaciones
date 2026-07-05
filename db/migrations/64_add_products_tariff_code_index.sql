-- ============================================================
-- MIGRACIÓN 64: Índice en products.tariff_code para optimizar
-- v_monthly_export_summary y otras consultas de exportación
-- ============================================================
-- Propósito: El CTE product_ref en v_monthly_export_summary
-- ejecuta DISTINCT ON (p.tariff_code) que escanea toda la
-- tabla products. Sin índice, PostgreSQL hace Full Table Scan
-- + Sort en cada consulta, causando latencia.
--
-- Este índice permite Index Scan directo, eliminando el
-- Full Table Scan y reduciendo drásticamente la latencia.
-- ============================================================

CREATE INDEX IF NOT EXISTS idx_products_tariff_code
  ON public.products (tariff_code)
  WHERE tariff_code IS NOT NULL;

COMMENT ON INDEX public.idx_products_tariff_code IS
  'Optimiza JOINs y DISTINCT ON por tariff_code en vistas de exportación.';
