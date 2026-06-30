-- MIGRACIÓN 999e: Vista v_var_referencial
--
-- Var. Referencial = ((precio_FOB_ultima_tx - precio_referencial_SUNAT) / precio_referencial_SUNAT) * 100
--
-- Precio_FOB_ultima_tx       = price_usd_kg de la transacción FOB más reciente
-- Precio_referencial_SUNAT   = price_usd_kg del producto en la tabla products
--                              (precio FOB referencial SUNAT / PROMPERÚ)
--
-- Solo considera transacciones con incoterm 'FOB%' (FOB Callao, FOB Paita, etc.)
-- para mantener consistencia con el precio referencial SUNAT.
--
-- Si un producto no tiene transacciones FOB registradas, variation_percent es NULL.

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
  'Var. Referencial por producto: desviacion porcentual del ultimo precio FOB de exportacion contra el precio referencial SUNAT del producto.';

-- Otorgar permisos de lectura para que el frontend (rol anon) pueda consultar la vista
GRANT SELECT ON public.v_var_referencial TO anon, authenticated, service_role;

SELECT
  'Productos con variacion calculada' AS check_name,
  COUNT(*) AS count
FROM public.v_var_referencial
WHERE variation_percent IS NOT NULL;
