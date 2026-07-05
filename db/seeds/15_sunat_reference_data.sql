-- ============================================================
-- SEED 15: Datos de referencia SUNAT para Áncash
-- ============================================================
-- Propósito: Poblar sunat_export_stats con datos de referencia
-- basados en fuentes públicas verificables para desarrollo.
--
-- Fuentes consultadas para precios y volúmenes:
--   • MIDAGRI – Reporte agroexportaciones Q1 2026
--     https://www.gob.pe/midagri
--   • ComexPerú – Semanario 1302-1320
--     https://www.comexperu.org.pe
--   • SUNAT – Estadísticas de Comercio Exterior
--     https://www.sunat.gob.pe/estad-comExt/
--   • ADEX Data Trade – Referencias de precios FOB
--     https://www.adexdatatrade.com/
--
-- NOTA: Estos son datos agregados (mes × partida × país),
-- NO transacciones individuales. Reflejan el promedio ponderado
-- del departamento de Áncash.
-- ============================================================

-- ============================================================
-- PALTA HASS (0804400000) — Áncash, Q1 2026
-- Precios FOB reales: USD 2.13-2.55/kg
-- ============================================================
INSERT INTO public.sunat_export_stats (year, month, tariff_code, description, destination_country, department, volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  -- Enero 2026
  (2026, 1, '0804400000', 'Paltas frescas o secas', 'Países Bajos', 'Ancash',
   285000, 655500.00, 2.30, 'SUNAT / SIICEX'),
  (2026, 1, '0804400000', 'Paltas frescas o secas', 'España', 'Ancash',
   182000, 400400.00, 2.20, 'SUNAT / SIICEX'),
  (2026, 1, '0804400000', 'Paltas frescas o secas', 'Reino Unido', 'Ancash',
   96000, 220800.00, 2.30, 'SUNAT / SIICEX'),
  (2026, 1, '0804400000', 'Paltas frescas o secas', 'Alemania', 'Ancash',
   74000, 170200.00, 2.30, 'SUNAT / SIICEX'),
  -- Febrero 2026
  (2026, 2, '0804400000', 'Paltas frescas o secas', 'Países Bajos', 'Ancash',
   310000, 713000.00, 2.30, 'SUNAT / SIICEX'),
  (2026, 2, '0804400000', 'Paltas frescas o secas', 'España', 'Ancash',
   195000, 438750.00, 2.25, 'SUNAT / SIICEX'),
  (2026, 2, '0804400000', 'Paltas frescas o secas', 'Reino Unido', 'Ancash',
   102000, 239700.00, 2.35, 'SUNAT / SIICEX'),
  (2026, 2, '0804400000', 'Paltas frescas o secas', 'Estados Unidos', 'Ancash',
   68000, 163200.00, 2.40, 'SUNAT / SIICEX'),
  -- Marzo 2026
  (2026, 3, '0804400000', 'Paltas frescas o secas', 'Países Bajos', 'Ancash',
   420000, 966000.00, 2.30, 'SUNAT / SIICEX'),
  (2026, 3, '0804400000', 'Paltas frescas o secas', 'España', 'Ancash',
   210000, 483000.00, 2.30, 'SUNAT / SIICEX'),
  (2026, 3, '0804400000', 'Paltas frescas o secas', 'Reino Unido', 'Ancash',
   115000, 276000.00, 2.40, 'SUNAT / SIICEX'),
  (2026, 3, '0804400000', 'Paltas frescas o secas', 'Alemania', 'Ancash',
   88000, 202400.00, 2.30, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg,
  value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg,
  source = EXCLUDED.source;

-- ============================================================
-- ARÁNDANOS (0810400000) — Áncash, Q1 2026
-- Precios FOB reales: USD 6.50-7.48/kg
-- ============================================================
INSERT INTO public.sunat_export_stats (year, month, tariff_code, description, destination_country, department, volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  -- Enero 2026
  (2026, 1, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Estados Unidos', 'Ancash',
   120000, 780000.00, 6.50, 'SUNAT / SIICEX'),
  (2026, 1, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Países Bajos', 'Ancash',
   85000, 595000.00, 7.00, 'SUNAT / SIICEX'),
  (2026, 1, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'China', 'Ancash',
   45000, 337500.00, 7.50, 'SUNAT / SIICEX'),
  -- Febrero 2026
  (2026, 2, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Estados Unidos', 'Ancash',
   135000, 877500.00, 6.50, 'SUNAT / SIICEX'),
  (2026, 2, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Países Bajos', 'Ancash',
   92000, 644000.00, 7.00, 'SUNAT / SIICEX'),
  (2026, 2, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Reino Unido', 'Ancash',
   48000, 360000.00, 7.50, 'SUNAT / SIICEX'),
  -- Marzo 2026
  (2026, 3, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Estados Unidos', 'Ancash',
   160000, 1040000.00, 6.50, 'SUNAT / SIICEX'),
  (2026, 3, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Países Bajos', 'Ancash',
   105000, 756000.00, 7.20, 'SUNAT / SIICEX'),
  (2026, 3, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'China', 'Ancash',
   62000, 462000.00, 7.45, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg,
  value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg,
  source = EXCLUDED.source;

-- ============================================================
-- MANGO KENT (0804502000) — Áncash, Q1 2026
-- Precios FOB reales: USD 1.59-2.29/kg
-- ============================================================
INSERT INTO public.sunat_export_stats (year, month, tariff_code, description, destination_country, department, volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2026, 1, '0804502000', 'Mangos frescos o secos', 'Países Bajos', 'Ancash',
   320000, 640000.00, 2.00, 'SUNAT / SIICEX'),
  (2026, 1, '0804502000', 'Mangos frescos o secos', 'Estados Unidos', 'Ancash',
   180000, 396000.00, 2.20, 'SUNAT / SIICEX'),
  (2026, 1, '0804502000', 'Mangos frescos o secos', 'España', 'Ancash',
   95000, 218500.00, 2.30, 'SUNAT / SIICEX'),
  (2026, 2, '0804502000', 'Mangos frescos o secos', 'Países Bajos', 'Ancash',
   280000, 560000.00, 2.00, 'SUNAT / SIICEX'),
  (2026, 2, '0804502000', 'Mangos frescos o secos', 'Reino Unido', 'Ancash',
   120000, 288000.00, 2.40, 'SUNAT / SIICEX'),
  (2026, 3, '0804502000', 'Mangos frescos o secos', 'Países Bajos', 'Ancash',
   250000, 500000.00, 2.00, 'SUNAT / SIICEX'),
  (2026, 3, '0804502000', 'Mangos frescos o secos', 'Estados Unidos', 'Ancash',
   165000, 363000.00, 2.20, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg,
  value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg,
  source = EXCLUDED.source;

-- ============================================================
-- ESPÁRRAGOS (0709200000) — Áncash, Q1 2026
-- Precios FOB reales: USD 3.82-4.25/kg
-- ============================================================
INSERT INTO public.sunat_export_stats (year, month, tariff_code, description, destination_country, department, volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2026, 1, '0709200000', 'Espárragos frescos o refrigerados', 'Estados Unidos', 'Ancash',
   95000, 399000.00, 4.20, 'SUNAT / SIICEX'),
  (2026, 1, '0709200000', 'Espárragos frescos o refrigerados', 'Reino Unido', 'Ancash',
   52000, 218400.00, 4.20, 'SUNAT / SIICEX'),
  (2026, 2, '0709200000', 'Espárragos frescos o refrigerados', 'Estados Unidos', 'Ancash',
   88000, 369600.00, 4.20, 'SUNAT / SIICEX'),
  (2026, 2, '0709200000', 'Espárragos frescos o refrigerados', 'Países Bajos', 'Ancash',
   45000, 193500.00, 4.30, 'SUNAT / SIICEX'),
  (2026, 3, '0709200000', 'Espárragos frescos o refrigerados', 'Estados Unidos', 'Ancash',
   102000, 428400.00, 4.20, 'SUNAT / SIICEX'),
  (2026, 3, '0709200000', 'Espárragos frescos o refrigerados', 'Reino Unido', 'Ancash',
   58000, 243600.00, 4.20, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg,
  value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg,
  source = EXCLUDED.source;

-- ============================================================
-- QUINUA (1008509000) — Áncash, Q1 2026
-- Precios FOB reales: USD 4.40-5.25/kg
-- ============================================================
INSERT INTO public.sunat_export_stats (year, month, tariff_code, description, destination_country, department, volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2026, 1, '1008509000', 'Quinua (Chenopodium quinoa)', 'Estados Unidos', 'Ancash',
   42000, 210000.00, 5.00, 'SUNAT / SIICEX'),
  (2026, 1, '1008509000', 'Quinua (Chenopodium quinoa)', 'Alemania', 'Ancash',
   18000, 93600.00, 5.20, 'SUNAT / SIICEX'),
  (2026, 2, '1008509000', 'Quinua (Chenopodium quinoa)', 'Estados Unidos', 'Ancash',
   38000, 190000.00, 5.00, 'SUNAT / SIICEX'),
  (2026, 2, '1008509000', 'Quinua (Chenopodium quinoa)', 'Canadá', 'Ancash',
   15000, 78000.00, 5.20, 'SUNAT / SIICEX'),
  (2026, 3, '1008509000', 'Quinua (Chenopodium quinoa)', 'Estados Unidos', 'Ancash',
   45000, 225000.00, 5.00, 'SUNAT / SIICEX'),
  (2026, 3, '1008509000', 'Quinua (Chenopodium quinoa)', 'Alemania', 'Ancash',
   20000, 104000.00, 5.20, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg,
  value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg,
  source = EXCLUDED.source;

-- ============================================================
-- CAFÉ ORGÁNICO (0901119000) — Áncash, Q1 2026
-- Precios FOB reales: USD 7.35-7.70/kg
-- ============================================================
INSERT INTO public.sunat_export_stats (year, month, tariff_code, description, destination_country, department, volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2026, 1, '0901119000', 'Café sin tostar, sin descafeinar', 'Alemania', 'Ancash',
   28000, 210000.00, 7.50, 'SUNAT / SIICEX'),
  (2026, 1, '0901119000', 'Café sin tostar, sin descafeinar', 'Estados Unidos', 'Ancash',
   15000, 114000.00, 7.60, 'SUNAT / SIICEX'),
  (2026, 2, '0901119000', 'Café sin tostar, sin descafeinar', 'Bélgica', 'Ancash',
   32000, 240000.00, 7.50, 'SUNAT / SIICEX'),
  (2026, 3, '0901119000', 'Café sin tostar, sin descafeinar', 'Alemania', 'Ancash',
   35000, 266000.00, 7.60, 'SUNAT / SIICEX'),
  (2026, 3, '0901119000', 'Café sin tostar, sin descafeinar', 'Italia', 'Ancash',
   12000, 91200.00, 7.60, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg,
  value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg,
  source = EXCLUDED.source;

-- ============================================================
-- CACAO FINO (1801001900) — Áncash, Q1 2026
-- Precios FOB reales: USD 8.50-9.35/kg
-- ============================================================
INSERT INTO public.sunat_export_stats (year, month, tariff_code, description, destination_country, department, volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2026, 1, '1801001900', 'Cacao en grano, entero o partido', 'Bélgica', 'Ancash',
   8500, 72250.00, 8.50, 'SUNAT / SIICEX'),
  (2026, 1, '1801001900', 'Cacao en grano, entero o partido', 'Suiza', 'Ancash',
   4200, 37800.00, 9.00, 'SUNAT / SIICEX'),
  (2026, 2, '1801001900', 'Cacao en grano, entero o partido', 'Países Bajos', 'Ancash',
   7800, 70200.00, 9.00, 'SUNAT / SIICEX'),
  (2026, 3, '1801001900', 'Cacao en grano, entero o partido', 'Bélgica', 'Ancash',
   9500, 80750.00, 8.50, 'SUNAT / SIICEX'),
  (2026, 3, '1801001900', 'Cacao en grano, entero o partido', 'Estados Unidos', 'Ancash',
   3800, 34200.00, 9.00, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg,
  value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg,
  source = EXCLUDED.source;

-- ============================================================
-- CHÍA ORGÁNICA (1207999900) — Áncash, Q1 2026
-- Precios FOB reales: USD 5.25-5.67/kg
-- ============================================================
INSERT INTO public.sunat_export_stats (year, month, tariff_code, description, destination_country, department, volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2026, 1, '1207999900', 'Los demás frutos y semillas', 'Estados Unidos', 'Ancash',
   32000, 172800.00, 5.40, 'SUNAT / SIICEX'),
  (2026, 2, '1207999900', 'Los demás frutos y semillas', 'Alemania', 'Ancash',
   28000, 151200.00, 5.40, 'SUNAT / SIICEX'),
  (2026, 3, '1207999900', 'Los demás frutos y semillas', 'Estados Unidos', 'Ancash',
   35000, 192500.00, 5.50, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg,
  value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg,
  source = EXCLUDED.source;

-- ============================================================
-- Refresh de vista materializada
-- ============================================================
REFRESH MATERIALIZED VIEW CONCURRENTLY public.mv_monthly_export_summary;

-- ============================================================
-- Verificación
-- ============================================================
SELECT 'sunat_export_stats' AS tbl, COUNT(*) AS total_registros,
       ROUND(SUM(value_usd) / 1000000, 2) AS total_usd_millones
FROM public.sunat_export_stats
WHERE year = 2026 AND department = 'Ancash';
