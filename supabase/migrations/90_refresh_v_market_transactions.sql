-- ============================================================
-- MIGRACIÓN: Refrescar vista v_market_transactions
-- Asegura que la vista incluya port_of_departure y certifications
-- desde la tabla market_transactions (agregados en migración 85).
-- ============================================================

-- 1. Asegurar que las columnas existen (idempotente)
ALTER TABLE public.market_transactions 
ADD COLUMN IF NOT EXISTS port_of_departure TEXT,
ADD COLUMN IF NOT EXISTS certifications TEXT[];

-- 2. Recrear la vista con todos los campos
DROP VIEW IF EXISTS public.v_market_transactions;
CREATE OR REPLACE VIEW public.v_market_transactions AS
SELECT
  mt.id,
  mt.code,
  mt.date,
  mt.producer_id,
  pr.farm_name AS producer_name,
  mt.product_id,
  p.name AS product_name,
  p.slug AS product_slug,
  mt.buyer_anonymized AS buyer,
  mt.destination,
  mt.volume_kg,
  mt.price_usd_kg,
  mt.total_usd,
  mt.incoterm,
  mt.source,
  mt.port_of_departure,
  mt.certifications
FROM public.market_transactions mt
JOIN public.producers pr ON pr.id = mt.producer_id
JOIN public.products p ON p.id = mt.product_id
ORDER BY mt.date DESC;

-- 3. Comentario descriptivo
COMMENT ON VIEW public.v_market_transactions IS 
  'Vista de transacciones de mercado con datos de productores, productos, compradores, '
  'destinos, volúmenes, precios FOB y certificaciones. Fuente: SUNAT/SIICEX + ETL.';

-- 4. Verificar
SELECT 'v_market_transactions actualizada correctamente' AS resultado;
SELECT COUNT(*) AS total_transacciones FROM public.market_transactions;
SELECT COUNT(*) AS total_en_vista FROM public.v_market_transactions;
