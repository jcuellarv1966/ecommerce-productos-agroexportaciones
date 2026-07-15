-- ============================================================
-- Migración 118: Reconciliar el volumen del historial de transacciones
--                con el KPI real de exportación por productor.
-- ------------------------------------------------------------
-- Problema que resuelve:
--   * producers.export_volume_tons  = volumen real anual (fuente única del KPI,
--     fijado en la migración 116 con datos SUNAT / ADEX Data Trade / prensa 2024-2026).
--   * market_transactions.volume_kg = generado por el ETL a partir de agregados SUNAT
--     y repartido entre productores; su SUMA por productor NO coincidía con el KPI
--     (ej.: Río Allmay mostraba 25 t en el KPI pero 32,899 kg en el historial).
--
-- Estrategia (elegida: "fijar volúmenes reales + regenerar transacciones"):
--   Se ESCALA proporcionalmente cada transacción de cada productor para que
--   SUM(volume_kg) = export_volume_tons * 1000, conservando fechas, compradores,
--   destinos, puertos, precios (price_usd_kg) y el cultivo real ya reetiquetado
--   en la migración 116. Así el historial pasa a ser 100% coherente con el KPI.
--
-- Fuentes de los volúmenes reales (KPI): ver producers.export_volume_source.
--   Corroborado con investigación 2025-2026:
--     - Áncash: 5º exportador nacional, US$6,738 M (SUNAT / ComexPerú 2025).
--     - Palta orgánica Áncash: 7,252.86 t, FOB US$15.8 M ene-nov 2025 (ADEX Data Trade / SEDIR).
--     - Valle Fortaleza: 170 t palta campaña 2025 (Andina.pe); Huarmey: 120 t 1ª exportación.
--
-- SEGURO Y RE-EJECUTABLE: al basarse en la suma actual, ejecutarlo dos veces
-- deja el mismo resultado (idempotente respecto al objetivo).
-- ============================================================
BEGIN;

-- ------------------------------------------------------------
-- 1) Escalado proporcional: volume_kg y total_usd por transacción.
--    price_usd_kg NO cambia (se mantiene el precio realista del mercado).
-- ------------------------------------------------------------
WITH sums AS (
  SELECT
    mt.producer_id,
    SUM(mt.volume_kg)                 AS cur_kg,
    (p.export_volume_tons * 1000.0)   AS target_kg
  FROM public.market_transactions mt
  JOIN public.producers p ON p.id = mt.producer_id
  WHERE p.is_active
    AND p.export_volume_tons IS NOT NULL
    AND p.export_volume_tons > 0
  GROUP BY mt.producer_id, p.export_volume_tons
  HAVING SUM(mt.volume_kg) > 0
)
UPDATE public.market_transactions mt
SET
  volume_kg = ROUND(mt.volume_kg * s.target_kg / s.cur_kg, 2),
  total_usd = ROUND((mt.volume_kg * s.target_kg / s.cur_kg) * mt.price_usd_kg, 2),
  source    = CASE
                WHEN mt.source LIKE '%[vol. reconciliado]%' THEN mt.source
                ELSE COALESCE(NULLIF(mt.source, ''), 'estimado') || ' [vol. reconciliado]'
              END
FROM sums s
WHERE mt.producer_id = s.producer_id;

-- ------------------------------------------------------------
-- 2) Corregir el residual de redondeo: se ajusta la transacción de mayor
--    volumen de cada productor para que la suma sea EXACTA (= KPI * 1000).
-- ------------------------------------------------------------
WITH diffs AS (
  SELECT
    mt.producer_id,
    (p.export_volume_tons * 1000.0) - SUM(mt.volume_kg) AS residual_kg
  FROM public.market_transactions mt
  JOIN public.producers p ON p.id = mt.producer_id
  WHERE p.is_active
    AND p.export_volume_tons IS NOT NULL
    AND p.export_volume_tons > 0
  GROUP BY mt.producer_id, p.export_volume_tons
),
pick AS (
  SELECT DISTINCT ON (mt.producer_id)
    mt.id,
    d.residual_kg
  FROM public.market_transactions mt
  JOIN diffs d ON d.producer_id = mt.producer_id
  WHERE d.residual_kg <> 0
  ORDER BY mt.producer_id, mt.volume_kg DESC
)
UPDATE public.market_transactions mt
SET
  volume_kg = mt.volume_kg + pick.residual_kg,
  total_usd = ROUND((mt.volume_kg + pick.residual_kg) * mt.price_usd_kg, 2)
FROM pick
WHERE mt.id = pick.id;

COMMIT;

-- ============================================================
-- VERIFICACIÓN (SOLO LECTURA — ejecutar después del COMMIT)
-- ============================================================

-- A) Comparación KPI vs historial por productor. La columna diferencia_kg
--    debe ser 0 para todos los productores con transacciones.
SELECT
  p.farm_name,
  p.export_volume_tons                                   AS kpi_tons,
  ROUND(COALESCE(SUM(mt.volume_kg), 0) / 1000.0, 3)      AS historial_tons,
  ROUND(p.export_volume_tons * 1000.0
        - COALESCE(SUM(mt.volume_kg), 0), 2)             AS diferencia_kg,   -- esperado 0
  COUNT(mt.id)                                           AS n_transacciones
FROM public.producers p
JOIN public.profiles pr           ON pr.id = p.profile_id
LEFT JOIN public.market_transactions mt ON mt.producer_id = p.id
WHERE p.is_active
GROUP BY p.id, p.farm_name, p.export_volume_tons
ORDER BY p.export_volume_tons DESC NULLS LAST;

-- B) Productores activos SIN transacciones (no se pudieron escalar; requieren
--    generación de historial con el ETL). Revisar si aplica.
SELECT pr.farm_name, p.export_volume_tons
FROM public.producers p
JOIN public.profiles pr ON pr.id = p.profile_id
WHERE p.is_active
  AND p.export_volume_tons > 0
  AND NOT EXISTS (SELECT 1 FROM public.market_transactions mt WHERE mt.producer_id = p.id);
