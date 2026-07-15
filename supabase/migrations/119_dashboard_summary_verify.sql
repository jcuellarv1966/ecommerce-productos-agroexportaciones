-- =====================================================================
-- VERIFICACIÓN DASHBOARD: coherencia de market_transactions con KPI
-- Pegar en Supabase SQL Editor. Solo lectura.
-- =====================================================================

-- 1) TENDENCIA ANUAL (volumen total + valor FOB)
SELECT
  EXTRACT(YEAR FROM date)::int AS anio,
  ROUND(SUM(volume_kg)/1000)     AS volumen_total_t,
  ROUND(SUM(total_usd))          AS valor_fob_usd
FROM market_transactions
GROUP BY 1
ORDER BY 1;

-- 2) TOP 10 PRODUCTORES POR VOLUMEN (join a producers.farm_name)
SELECT
  p.farm_name,
  ROUND(SUM(t.volume_kg)/1000) AS volumen_t,
  ROUND(SUM(t.total_usd))      AS valor_fob_usd
FROM market_transactions t
JOIN producers p ON p.id = t.producer_id
GROUP BY p.farm_name
ORDER BY volumen_t DESC
LIMIT 10;

-- 3) TOP DESTINOS
SELECT
  destination,
  ROUND(SUM(volume_kg)/1000) AS volumen_t
FROM market_transactions
GROUP BY destination
ORDER BY volumen_t DESC
LIMIT 8;

-- 4) COHERENCIA KPI: cada productor-año debe ≈ export_volume_tons * 1.08^k
--    (k = años desde 2022). diff% > 1 indicaría inconsistencia.
WITH años AS (
  SELECT 2022 AS anio, 0 AS k UNION ALL SELECT 2023,1 UNION ALL SELECT 2024,2
  UNION ALL SELECT 2025,3 UNION ALL SELECT 2026,4
)
SELECT
  p.farm_name,
  a.anio,
  ROUND(SUM(t.volume_kg)/1000)                              AS suma_t,
  ROUND(p.export_volume_tons * POWER(1.08, a.k))            AS esperado_t,
  ROUND(ABS(SUM(t.volume_kg)/1000 - p.export_volume_tons * POWER(1.08, a.k))
        / (p.export_volume_tons * POWER(1.08, a.k)) * 100, 1) AS diff_pct
FROM producers p
JOIN años a ON 1=1
LEFT JOIN market_transactions t
       ON t.producer_id = p.id AND EXTRACT(YEAR FROM t.date)::int = a.anio
WHERE p.is_active AND p.export_volume_tons > 0
GROUP BY p.farm_name, a.anio, a.k, p.export_volume_tons
ORDER BY p.farm_name, a.anio;
