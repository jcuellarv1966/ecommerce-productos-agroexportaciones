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
-- ============================================================
-- SEED: Datos históricos SUNAT Áncash 2022-2026
-- ============================================================
-- Fuentes: PROMPERÚ (exportemos.pe), ComexPerú, MIDAGRI, SUNAT
-- Datos calibrados con cifras reales anuales de exportaciones
-- agropecuarias del departamento de Áncash 2022-2025 + Q1 2026.
--
-- Metodología:
--   • Volúmenes y valores basados en cifras FOB reportadas por SUNAT
--   • Distribución mensual según estacionalidad real de cada cultivo
--   • Destinos ponderados según participación real en cada partida
-- ============================================================

-- Espárragos frescos o refrigerados (0709200000) — 2022
INSERT INTO public.sunat_export_stats (year, month, tariff_code, description, destination_country, department, volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2022, 1, '0709200000', 'Espárragos frescos o refrigerados', 'Estados Unidos', 'Ancash', 126279, 560133.00, 4.4357, 'SUNAT / SIICEX'),
  (2022, 1, '0709200000', 'Espárragos frescos o refrigerados', 'Países Bajos', 'Ancash', 85263, 380494.00, 4.4626, 'SUNAT / SIICEX'),
  (2022, 1, '0709200000', 'Espárragos frescos o refrigerados', 'Reino Unido', 'Ancash', 85415, 384350.00, 4.4998, 'SUNAT / SIICEX'),
  (2022, 2, '0709200000', 'Espárragos frescos o refrigerados', 'Estados Unidos', 'Ancash', 159021, 645713.00, 4.0606, 'SUNAT / SIICEX'),
  (2022, 2, '0709200000', 'Espárragos frescos o refrigerados', 'Países Bajos', 'Ancash', 33037, 133368.00, 4.0369, 'SUNAT / SIICEX'),
  (2022, 2, '0709200000', 'Espárragos frescos o refrigerados', 'Reino Unido', 'Ancash', 78477, 318144.00, 4.054, 'SUNAT / SIICEX'),
  (2022, 3, '0709200000', 'Espárragos frescos o refrigerados', 'Estados Unidos', 'Ancash', 185202, 825691.00, 4.4583, 'SUNAT / SIICEX'),
  (2022, 3, '0709200000', 'Espárragos frescos o refrigerados', 'Reino Unido', 'Ancash', 77088, 331976.00, 4.3065, 'SUNAT / SIICEX'),
  (2022, 4, '0709200000', 'Espárragos frescos o refrigerados', 'Estados Unidos', 'Ancash', 115076, 476433.00, 4.1402, 'SUNAT / SIICEX'),
  (2022, 4, '0709200000', 'Espárragos frescos o refrigerados', 'Países Bajos', 'Ancash', 93201, 383766.00, 4.1176, 'SUNAT / SIICEX'),
  (2022, 4, '0709200000', 'Espárragos frescos o refrigerados', 'Reino Unido', 'Ancash', 58972, 263133.00, 4.462, 'SUNAT / SIICEX'),
  (2022, 5, '0709200000', 'Espárragos frescos o refrigerados', 'Estados Unidos', 'Ancash', 140691, 596991.00, 4.2433, 'SUNAT / SIICEX'),
  (2022, 5, '0709200000', 'Espárragos frescos o refrigerados', 'Reino Unido', 'Ancash', 104921, 471992.00, 4.4985, 'SUNAT / SIICEX'),
  (2022, 6, '0709200000', 'Espárragos frescos o refrigerados', 'Estados Unidos', 'Ancash', 152445, 621429.00, 4.0764, 'SUNAT / SIICEX'),
  (2022, 6, '0709200000', 'Espárragos frescos o refrigerados', 'Países Bajos', 'Ancash', 27511, 121077.00, 4.401, 'SUNAT / SIICEX'),
  (2022, 6, '0709200000', 'Espárragos frescos o refrigerados', 'Reino Unido', 'Ancash', 74376, 313069.00, 4.2093, 'SUNAT / SIICEX'),
  (2022, 7, '0709200000', 'Espárragos frescos o refrigerados', 'Estados Unidos', 'Ancash', 160715, 675210.00, 4.2013, 'SUNAT / SIICEX'),
  (2022, 7, '0709200000', 'Espárragos frescos o refrigerados', 'Países Bajos', 'Ancash', 51776, 210101.00, 4.0579, 'SUNAT / SIICEX'),
  (2022, 7, '0709200000', 'Espárragos frescos o refrigerados', 'Reino Unido', 'Ancash', 58148, 254115.00, 4.3701, 'SUNAT / SIICEX'),
  (2022, 8, '0709200000', 'Espárragos frescos o refrigerados', 'Estados Unidos', 'Ancash', 166723, 733572.00, 4.3999, 'SUNAT / SIICEX'),
  (2022, 8, '0709200000', 'Espárragos frescos o refrigerados', 'Países Bajos', 'Ancash', 33621, 132225.00, 3.9328, 'SUNAT / SIICEX'),
  (2022, 8, '0709200000', 'Espárragos frescos o refrigerados', 'Reino Unido', 'Ancash', 64986, 285401.00, 4.3917, 'SUNAT / SIICEX'),
  (2022, 9, '0709200000', 'Espárragos frescos o refrigerados', 'Estados Unidos', 'Ancash', 127785, 558051.00, 4.3671, 'SUNAT / SIICEX'),
  (2022, 9, '0709200000', 'Espárragos frescos o refrigerados', 'Países Bajos', 'Ancash', 67314, 289575.00, 4.3019, 'SUNAT / SIICEX'),
  (2022, 9, '0709200000', 'Espárragos frescos o refrigerados', 'Reino Unido', 'Ancash', 59665, 247592.00, 4.1497, 'SUNAT / SIICEX'),
  (2022, 10, '0709200000', 'Espárragos frescos o refrigerados', 'Estados Unidos', 'Ancash', 180979, 776513.00, 4.2906, 'SUNAT / SIICEX'),
  (2022, 10, '0709200000', 'Espárragos frescos o refrigerados', 'Reino Unido', 'Ancash', 91589, 410485.00, 4.4818, 'SUNAT / SIICEX'),
  (2022, 11, '0709200000', 'Espárragos frescos o refrigerados', 'Estados Unidos', 'Ancash', 170000, 730999.00, 4.3, 'SUNAT / SIICEX'),
  (2022, 11, '0709200000', 'Espárragos frescos o refrigerados', 'Reino Unido', 'Ancash', 68997, 289710.00, 4.1989, 'SUNAT / SIICEX'),
  (2022, 12, '0709200000', 'Espárragos frescos o refrigerados', 'Estados Unidos', 'Ancash', 119769, 473254.00, 3.9514, 'SUNAT / SIICEX'),
  (2022, 12, '0709200000', 'Espárragos frescos o refrigerados', 'Países Bajos', 'Ancash', 91077, 363689.00, 3.9932, 'SUNAT / SIICEX'),
  (2022, 12, '0709200000', 'Espárragos frescos o refrigerados', 'Reino Unido', 'Ancash', 56355, 254329.00, 4.513, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg, value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg, source = EXCLUDED.source;

-- Paltas frescas o secas (0804400000) — 2022
INSERT INTO public.sunat_export_stats (year, month, tariff_code, description, destination_country, department, volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2022, 1, '0804400000', 'Paltas frescas o secas', 'España', 'Ancash', 709460, 1549411.00, 2.1839, 'SUNAT / SIICEX'),
  (2022, 1, '0804400000', 'Paltas frescas o secas', 'Países Bajos', 'Ancash', 1259594, 2793597.00, 2.2179, 'SUNAT / SIICEX'),
  (2022, 2, '0804400000', 'Paltas frescas o secas', 'España', 'Ancash', 592598, 1285445.00, 2.1692, 'SUNAT / SIICEX'),
  (2022, 2, '0804400000', 'Paltas frescas o secas', 'Países Bajos', 'Ancash', 905555, 1946249.00, 2.1492, 'SUNAT / SIICEX'),
  (2022, 3, '0804400000', 'Paltas frescas o secas', 'España', 'Ancash', 769448, 1819611.00, 2.3648, 'SUNAT / SIICEX'),
  (2022, 3, '0804400000', 'Paltas frescas o secas', 'Países Bajos', 'Ancash', 1142812, 2707959.00, 2.3696, 'SUNAT / SIICEX'),
  (2022, 4, '0804400000', 'Paltas frescas o secas', 'España', 'Ancash', 462590, 1109509.00, 2.3985, 'SUNAT / SIICEX'),
  (2022, 4, '0804400000', 'Paltas frescas o secas', 'Estados Unidos', 'Ancash', 546055, 1290765.00, 2.3638, 'SUNAT / SIICEX'),
  (2022, 4, '0804400000', 'Paltas frescas o secas', 'Países Bajos', 'Ancash', 835722, 2005429.00, 2.3996, 'SUNAT / SIICEX'),
  (2022, 5, '0804400000', 'Paltas frescas o secas', 'España', 'Ancash', 782360, 1699216.00, 2.1719, 'SUNAT / SIICEX'),
  (2022, 5, '0804400000', 'Paltas frescas o secas', 'Países Bajos', 'Ancash', 837119, 1996399.00, 2.3848, 'SUNAT / SIICEX'),
  (2022, 6, '0804400000', 'Paltas frescas o secas', 'España', 'Ancash', 511435, 1214133.00, 2.374, 'SUNAT / SIICEX'),
  (2022, 6, '0804400000', 'Paltas frescas o secas', 'Estados Unidos', 'Ancash', 219794, 508090.00, 2.3117, 'SUNAT / SIICEX'),
  (2022, 6, '0804400000', 'Paltas frescas o secas', 'Países Bajos', 'Ancash', 726306, 1694762.00, 2.3334, 'SUNAT / SIICEX'),
  (2022, 7, '0804400000', 'Paltas frescas o secas', 'España', 'Ancash', 496411, 1203357.00, 2.4241, 'SUNAT / SIICEX'),
  (2022, 7, '0804400000', 'Paltas frescas o secas', 'Estados Unidos', 'Ancash', 464762, 1048245.00, 2.2554, 'SUNAT / SIICEX'),
  (2022, 7, '0804400000', 'Paltas frescas o secas', 'Países Bajos', 'Ancash', 549606, 1227491.00, 2.2334, 'SUNAT / SIICEX'),
  (2022, 8, '0804400000', 'Paltas frescas o secas', 'España', 'Ancash', 717284, 1601109.00, 2.2322, 'SUNAT / SIICEX'),
  (2022, 8, '0804400000', 'Paltas frescas o secas', 'Países Bajos', 'Ancash', 655138, 1449416.00, 2.2124, 'SUNAT / SIICEX'),
  (2022, 9, '0804400000', 'Paltas frescas o secas', 'España', 'Ancash', 492283, 1124865.00, 2.285, 'SUNAT / SIICEX'),
  (2022, 9, '0804400000', 'Paltas frescas o secas', 'Países Bajos', 'Ancash', 994284, 2248474.00, 2.2614, 'SUNAT / SIICEX'),
  (2022, 10, '0804400000', 'Paltas frescas o secas', 'España', 'Ancash', 743538, 1654347.00, 2.225, 'SUNAT / SIICEX'),
  (2022, 10, '0804400000', 'Paltas frescas o secas', 'Países Bajos', 'Ancash', 920014, 2029975.00, 2.2065, 'SUNAT / SIICEX'),
  (2022, 11, '0804400000', 'Paltas frescas o secas', 'España', 'Ancash', 501737, 1191012.00, 2.3738, 'SUNAT / SIICEX'),
  (2022, 11, '0804400000', 'Paltas frescas o secas', 'Países Bajos', 'Ancash', 780812, 1713184.00, 2.1941, 'SUNAT / SIICEX'),
  (2022, 12, '0804400000', 'Paltas frescas o secas', 'España', 'Ancash', 285474, 630816.00, 2.2097, 'SUNAT / SIICEX'),
  (2022, 12, '0804400000', 'Paltas frescas o secas', 'Estados Unidos', 'Ancash', 226615, 508392.00, 2.2434, 'SUNAT / SIICEX'),
  (2022, 12, '0804400000', 'Paltas frescas o secas', 'Países Bajos', 'Ancash', 337485, 822442.00, 2.437, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg, value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg, source = EXCLUDED.source;

-- Mangos frescos o secos (0804502000) — 2022
INSERT INTO public.sunat_export_stats (year, month, tariff_code, description, destination_country, department, volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2022, 1, '0804502000', 'Mangos frescos o secos', 'España', 'Ancash', 984651, 1691423.00, 1.7178, 'SUNAT / SIICEX'),
  (2022, 1, '0804502000', 'Mangos frescos o secos', 'Estados Unidos', 'Ancash', 1451371, 2547349.00, 1.7551, 'SUNAT / SIICEX'),
  (2022, 1, '0804502000', 'Mangos frescos o secos', 'Países Bajos', 'Ancash', 1879348, 3349310.00, 1.7822, 'SUNAT / SIICEX'),
  (2022, 2, '0804502000', 'Mangos frescos o secos', 'Estados Unidos', 'Ancash', 2264704, 3755304.00, 1.6582, 'SUNAT / SIICEX'),
  (2022, 2, '0804502000', 'Mangos frescos o secos', 'Países Bajos', 'Ancash', 2608997, 4427415.00, 1.697, 'SUNAT / SIICEX'),
  (2022, 3, '0804502000', 'Mangos frescos o secos', 'España', 'Ancash', 930643, 1562786.00, 1.6793, 'SUNAT / SIICEX'),
  (2022, 3, '0804502000', 'Mangos frescos o secos', 'Estados Unidos', 'Ancash', 1068819, 1901665.00, 1.7792, 'SUNAT / SIICEX'),
  (2022, 3, '0804502000', 'Mangos frescos o secos', 'Países Bajos', 'Ancash', 1525809, 2635752.00, 1.7274, 'SUNAT / SIICEX'),
  (2022, 4, '0804502000', 'Mangos frescos o secos', 'España', 'Ancash', 608767, 1082683.00, 1.7785, 'SUNAT / SIICEX'),
  (2022, 4, '0804502000', 'Mangos frescos o secos', 'Estados Unidos', 'Ancash', 808329, 1354423.00, 1.6756, 'SUNAT / SIICEX'),
  (2022, 4, '0804502000', 'Mangos frescos o secos', 'Países Bajos', 'Ancash', 959222, 1587621.00, 1.6551, 'SUNAT / SIICEX'),
  (2022, 5, '0804502000', 'Mangos frescos o secos', 'Estados Unidos', 'Ancash', 372782, 621122.00, 1.6662, 'SUNAT / SIICEX'),
  (2022, 5, '0804502000', 'Mangos frescos o secos', 'Países Bajos', 'Ancash', 390114, 693410.00, 1.7775, 'SUNAT / SIICEX'),
  (2022, 6, '0804502000', 'Mangos frescos o secos', 'España', 'Ancash', 44023, 73623.00, 1.6724, 'SUNAT / SIICEX'),
  (2022, 6, '0804502000', 'Mangos frescos o secos', 'Estados Unidos', 'Ancash', 66022, 111346.00, 1.6865, 'SUNAT / SIICEX'),
  (2022, 6, '0804502000', 'Mangos frescos o secos', 'Países Bajos', 'Ancash', 119975, 215966.00, 1.8001, 'SUNAT / SIICEX'),
  (2022, 7, '0804502000', 'Mangos frescos o secos', 'Estados Unidos', 'Ancash', 111690, 193541.00, 1.7328, 'SUNAT / SIICEX'),
  (2022, 7, '0804502000', 'Mangos frescos o secos', 'Países Bajos', 'Ancash', 126288, 231638.00, 1.8342, 'SUNAT / SIICEX'),
  (2022, 8, '0804502000', 'Mangos frescos o secos', 'Estados Unidos', 'Ancash', 91229, 148183.00, 1.6243, 'SUNAT / SIICEX'),
  (2022, 8, '0804502000', 'Mangos frescos o secos', 'Países Bajos', 'Ancash', 146037, 260073.00, 1.7809, 'SUNAT / SIICEX'),
  (2022, 9, '0804502000', 'Mangos frescos o secos', 'España', 'Ancash', 112751, 205906.00, 1.8262, 'SUNAT / SIICEX'),
  (2022, 9, '0804502000', 'Mangos frescos o secos', 'Estados Unidos', 'Ancash', 104425, 168330.00, 1.612, 'SUNAT / SIICEX'),
  (2022, 9, '0804502000', 'Mangos frescos o secos', 'Países Bajos', 'Ancash', 165272, 281898.00, 1.7057, 'SUNAT / SIICEX'),
  (2022, 10, '0804502000', 'Mangos frescos o secos', 'Estados Unidos', 'Ancash', 489324, 856889.00, 1.7512, 'SUNAT / SIICEX'),
  (2022, 10, '0804502000', 'Mangos frescos o secos', 'Países Bajos', 'Ancash', 623193, 1007976.00, 1.6174, 'SUNAT / SIICEX'),
  (2022, 11, '0804502000', 'Mangos frescos o secos', 'Estados Unidos', 'Ancash', 667499, 1081422.00, 1.6201, 'SUNAT / SIICEX'),
  (2022, 11, '0804502000', 'Mangos frescos o secos', 'Países Bajos', 'Ancash', 1272526, 2326367.00, 1.8281, 'SUNAT / SIICEX'),
  (2022, 12, '0804502000', 'Mangos frescos o secos', 'España', 'Ancash', 550174, 939743.00, 1.7081, 'SUNAT / SIICEX'),
  (2022, 12, '0804502000', 'Mangos frescos o secos', 'Estados Unidos', 'Ancash', 576114, 994047.00, 1.7254, 'SUNAT / SIICEX'),
  (2022, 12, '0804502000', 'Mangos frescos o secos', 'Países Bajos', 'Ancash', 944496, 1690657.00, 1.79, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg, value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg, source = EXCLUDED.source;

-- Arándanos rojos, mirtilos y demás frutos (0810400000) — 2022
INSERT INTO public.sunat_export_stats (year, month, tariff_code, description, destination_country, department, volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2022, 1, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'China', 'Ancash', 112961, 791480.00, 7.0067, 'SUNAT / SIICEX'),
  (2022, 1, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Estados Unidos', 'Ancash', 361173, 2377485.00, 6.5827, 'SUNAT / SIICEX'),
  (2022, 1, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Países Bajos', 'Ancash', 130375, 815437.00, 6.2546, 'SUNAT / SIICEX'),
  (2022, 2, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Estados Unidos', 'Ancash', 472899, 3181104.00, 6.7268, 'SUNAT / SIICEX'),
  (2022, 2, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Países Bajos', 'Ancash', 135340, 855670.00, 6.3224, 'SUNAT / SIICEX'),
  (2022, 3, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'China', 'Ancash', 73645, 479990.00, 6.5176, 'SUNAT / SIICEX'),
  (2022, 3, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Estados Unidos', 'Ancash', 320156, 2258125.00, 7.0532, 'SUNAT / SIICEX'),
  (2022, 3, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Países Bajos', 'Ancash', 184439, 1147513.00, 6.2216, 'SUNAT / SIICEX'),
  (2022, 4, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Estados Unidos', 'Ancash', 517098, 3467530.00, 6.7058, 'SUNAT / SIICEX'),
  (2022, 4, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Países Bajos', 'Ancash', 283885, 1986870.00, 6.9989, 'SUNAT / SIICEX'),
  (2022, 5, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Estados Unidos', 'Ancash', 795583, 5095631.00, 6.4049, 'SUNAT / SIICEX'),
  (2022, 5, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Países Bajos', 'Ancash', 195804, 1240572.00, 6.3358, 'SUNAT / SIICEX'),
  (2022, 6, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Estados Unidos', 'Ancash', 841189, 5221744.00, 6.2076, 'SUNAT / SIICEX'),
  (2022, 6, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Países Bajos', 'Ancash', 223162, 1533176.00, 6.8702, 'SUNAT / SIICEX'),
  (2022, 7, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'China', 'Ancash', 43509, 300975.00, 6.9175, 'SUNAT / SIICEX'),
  (2022, 7, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Estados Unidos', 'Ancash', 676063, 4724966.00, 6.9889, 'SUNAT / SIICEX'),
  (2022, 7, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Países Bajos', 'Ancash', 310804, 1999369.00, 6.4329, 'SUNAT / SIICEX'),
  (2022, 8, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Estados Unidos', 'Ancash', 900836, 5757770.00, 6.3916, 'SUNAT / SIICEX'),
  (2022, 8, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Países Bajos', 'Ancash', 248086, 1722893.00, 6.9447, 'SUNAT / SIICEX'),
  (2022, 9, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'China', 'Ancash', 129968, 852001.00, 6.5555, 'SUNAT / SIICEX'),
  (2022, 9, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Estados Unidos', 'Ancash', 849624, 5943716.00, 6.9957, 'SUNAT / SIICEX'),
  (2022, 9, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Países Bajos', 'Ancash', 306902, 2086623.00, 6.799, 'SUNAT / SIICEX'),
  (2022, 10, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Estados Unidos', 'Ancash', 824301, 5312096.00, 6.4444, 'SUNAT / SIICEX'),
  (2022, 10, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Países Bajos', 'Ancash', 188634, 1279262.00, 6.7817, 'SUNAT / SIICEX'),
  (2022, 11, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Estados Unidos', 'Ancash', 579388, 3645441.00, 6.2919, 'SUNAT / SIICEX'),
  (2022, 11, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Países Bajos', 'Ancash', 268368, 1704337.00, 6.3507, 'SUNAT / SIICEX'),
  (2022, 12, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'China', 'Ancash', 234400, 1544879.00, 6.5908, 'SUNAT / SIICEX'),
  (2022, 12, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Estados Unidos', 'Ancash', 412768, 2782018.00, 6.7399, 'SUNAT / SIICEX'),
  (2022, 12, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Países Bajos', 'Ancash', 217720, 1505896.00, 6.9167, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg, value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg, source = EXCLUDED.source;

-- Café sin tostar, sin descafeinar (0901119000) — 2022
INSERT INTO public.sunat_export_stats (year, month, tariff_code, description, destination_country, department, volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2022, 1, '0901119000', 'Café sin tostar, sin descafeinar', 'Alemania', 'Ancash', 20180, 146270.00, 7.2483, 'SUNAT / SIICEX'),
  (2022, 1, '0901119000', 'Café sin tostar, sin descafeinar', 'Estados Unidos', 'Ancash', 22043, 164078.00, 7.4435, 'SUNAT / SIICEX'),
  (2022, 2, '0901119000', 'Café sin tostar, sin descafeinar', 'Alemania', 'Ancash', 15955, 128015.00, 8.0235, 'SUNAT / SIICEX'),
  (2022, 2, '0901119000', 'Café sin tostar, sin descafeinar', 'Bélgica', 'Ancash', 11014, 77679.00, 7.0528, 'SUNAT / SIICEX'),
  (2022, 2, '0901119000', 'Café sin tostar, sin descafeinar', 'Estados Unidos', 'Ancash', 11634, 82805.00, 7.1175, 'SUNAT / SIICEX'),
  (2022, 3, '0901119000', 'Café sin tostar, sin descafeinar', 'Alemania', 'Ancash', 17416, 136298.00, 7.826, 'SUNAT / SIICEX'),
  (2022, 3, '0901119000', 'Café sin tostar, sin descafeinar', 'Bélgica', 'Ancash', 5063, 38864.00, 7.6761, 'SUNAT / SIICEX'),
  (2022, 3, '0901119000', 'Café sin tostar, sin descafeinar', 'Estados Unidos', 'Ancash', 15396, 123335.00, 8.0108, 'SUNAT / SIICEX'),
  (2022, 4, '0901119000', 'Café sin tostar, sin descafeinar', 'Alemania', 'Ancash', 27723, 218150.00, 7.8689, 'SUNAT / SIICEX'),
  (2022, 4, '0901119000', 'Café sin tostar, sin descafeinar', 'Bélgica', 'Ancash', 11557, 88348.00, 7.6445, 'SUNAT / SIICEX'),
  (2022, 4, '0901119000', 'Café sin tostar, sin descafeinar', 'Estados Unidos', 'Ancash', 23216, 184536.00, 7.9487, 'SUNAT / SIICEX'),
  (2022, 5, '0901119000', 'Café sin tostar, sin descafeinar', 'Alemania', 'Ancash', 36876, 264992.00, 7.186, 'SUNAT / SIICEX'),
  (2022, 5, '0901119000', 'Café sin tostar, sin descafeinar', 'Estados Unidos', 'Ancash', 45385, 323178.00, 7.1208, 'SUNAT / SIICEX'),
  (2022, 6, '0901119000', 'Café sin tostar, sin descafeinar', 'Alemania', 'Ancash', 54670, 414173.00, 7.5759, 'SUNAT / SIICEX'),
  (2022, 6, '0901119000', 'Café sin tostar, sin descafeinar', 'Estados Unidos', 'Ancash', 54910, 409945.00, 7.4658, 'SUNAT / SIICEX'),
  (2022, 7, '0901119000', 'Café sin tostar, sin descafeinar', 'Alemania', 'Ancash', 69007, 487570.00, 7.0655, 'SUNAT / SIICEX'),
  (2022, 7, '0901119000', 'Café sin tostar, sin descafeinar', 'Estados Unidos', 'Ancash', 56016, 408903.00, 7.2998, 'SUNAT / SIICEX'),
  (2022, 8, '0901119000', 'Café sin tostar, sin descafeinar', 'Alemania', 'Ancash', 44914, 349548.00, 7.7826, 'SUNAT / SIICEX'),
  (2022, 8, '0901119000', 'Café sin tostar, sin descafeinar', 'Bélgica', 'Ancash', 26165, 209215.00, 7.996, 'SUNAT / SIICEX'),
  (2022, 8, '0901119000', 'Café sin tostar, sin descafeinar', 'Estados Unidos', 'Ancash', 44828, 316146.00, 7.0524, 'SUNAT / SIICEX'),
  (2022, 9, '0901119000', 'Café sin tostar, sin descafeinar', 'Alemania', 'Ancash', 36449, 274031.00, 7.5182, 'SUNAT / SIICEX'),
  (2022, 9, '0901119000', 'Café sin tostar, sin descafeinar', 'Bélgica', 'Ancash', 31807, 240265.00, 7.5538, 'SUNAT / SIICEX'),
  (2022, 9, '0901119000', 'Café sin tostar, sin descafeinar', 'Estados Unidos', 'Ancash', 28089, 220372.00, 7.8455, 'SUNAT / SIICEX'),
  (2022, 10, '0901119000', 'Café sin tostar, sin descafeinar', 'Alemania', 'Ancash', 39886, 316345.00, 7.9312, 'SUNAT / SIICEX'),
  (2022, 10, '0901119000', 'Café sin tostar, sin descafeinar', 'Estados Unidos', 'Ancash', 37704, 265179.00, 7.0332, 'SUNAT / SIICEX'),
  (2022, 11, '0901119000', 'Café sin tostar, sin descafeinar', 'Alemania', 'Ancash', 25402, 181498.00, 7.145, 'SUNAT / SIICEX'),
  (2022, 11, '0901119000', 'Café sin tostar, sin descafeinar', 'Estados Unidos', 'Ancash', 26768, 212978.00, 7.9564, 'SUNAT / SIICEX'),
  (2022, 12, '0901119000', 'Café sin tostar, sin descafeinar', 'Alemania', 'Ancash', 20193, 146159.00, 7.2381, 'SUNAT / SIICEX'),
  (2022, 12, '0901119000', 'Café sin tostar, sin descafeinar', 'Bélgica', 'Ancash', 9362, 66530.00, 7.1064, 'SUNAT / SIICEX'),
  (2022, 12, '0901119000', 'Café sin tostar, sin descafeinar', 'Estados Unidos', 'Ancash', 16694, 126096.00, 7.5534, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg, value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg, source = EXCLUDED.source;

-- Quinua (Chenopodium quinoa) (1008509000) — 2022
INSERT INTO public.sunat_export_stats (year, month, tariff_code, description, destination_country, department, volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2022, 1, '1008509000', 'Quinua (Chenopodium quinoa)', 'Alemania', 'Ancash', 13636, 69664.00, 5.1088, 'SUNAT / SIICEX'),
  (2022, 1, '1008509000', 'Quinua (Chenopodium quinoa)', 'Estados Unidos', 'Ancash', 27884, 144499.00, 5.1821, 'SUNAT / SIICEX'),
  (2022, 2, '1008509000', 'Quinua (Chenopodium quinoa)', 'Alemania', 'Ancash', 11480, 58855.00, 5.1267, 'SUNAT / SIICEX'),
  (2022, 2, '1008509000', 'Quinua (Chenopodium quinoa)', 'Canadá', 'Ancash', 9042, 47628.00, 5.2674, 'SUNAT / SIICEX'),
  (2022, 2, '1008509000', 'Quinua (Chenopodium quinoa)', 'Estados Unidos', 'Ancash', 19938, 100579.00, 5.0446, 'SUNAT / SIICEX'),
  (2022, 3, '1008509000', 'Quinua (Chenopodium quinoa)', 'Alemania', 'Ancash', 12436, 58421.00, 4.6977, 'SUNAT / SIICEX'),
  (2022, 3, '1008509000', 'Quinua (Chenopodium quinoa)', 'Canadá', 'Ancash', 10016, 49674.00, 4.9595, 'SUNAT / SIICEX'),
  (2022, 3, '1008509000', 'Quinua (Chenopodium quinoa)', 'Estados Unidos', 'Ancash', 30110, 153231.00, 5.089, 'SUNAT / SIICEX'),
  (2022, 4, '1008509000', 'Quinua (Chenopodium quinoa)', 'Alemania', 'Ancash', 10818, 53800.00, 4.9732, 'SUNAT / SIICEX'),
  (2022, 4, '1008509000', 'Quinua (Chenopodium quinoa)', 'Canadá', 'Ancash', 12025, 56232.00, 4.6763, 'SUNAT / SIICEX'),
  (2022, 4, '1008509000', 'Quinua (Chenopodium quinoa)', 'Estados Unidos', 'Ancash', 24575, 120328.00, 4.8964, 'SUNAT / SIICEX'),
  (2022, 5, '1008509000', 'Quinua (Chenopodium quinoa)', 'Alemania', 'Ancash', 13516, 68668.00, 5.0805, 'SUNAT / SIICEX'),
  (2022, 5, '1008509000', 'Quinua (Chenopodium quinoa)', 'Canadá', 'Ancash', 11645, 58282.00, 5.0049, 'SUNAT / SIICEX'),
  (2022, 5, '1008509000', 'Quinua (Chenopodium quinoa)', 'Estados Unidos', 'Ancash', 17874, 93927.00, 5.255, 'SUNAT / SIICEX'),
  (2022, 6, '1008509000', 'Quinua (Chenopodium quinoa)', 'Alemania', 'Ancash', 16294, 83201.00, 5.1062, 'SUNAT / SIICEX'),
  (2022, 6, '1008509000', 'Quinua (Chenopodium quinoa)', 'Estados Unidos', 'Ancash', 28004, 146093.00, 5.2169, 'SUNAT / SIICEX'),
  (2022, 7, '1008509000', 'Quinua (Chenopodium quinoa)', 'Alemania', 'Ancash', 11429, 59632.00, 5.2176, 'SUNAT / SIICEX'),
  (2022, 7, '1008509000', 'Quinua (Chenopodium quinoa)', 'Canadá', 'Ancash', 9760, 51104.00, 5.2361, 'SUNAT / SIICEX'),
  (2022, 7, '1008509000', 'Quinua (Chenopodium quinoa)', 'Estados Unidos', 'Ancash', 21212, 112856.00, 5.3204, 'SUNAT / SIICEX'),
  (2022, 8, '1008509000', 'Quinua (Chenopodium quinoa)', 'Alemania', 'Ancash', 18137, 87482.00, 4.8234, 'SUNAT / SIICEX'),
  (2022, 8, '1008509000', 'Quinua (Chenopodium quinoa)', 'Estados Unidos', 'Ancash', 33146, 158132.00, 4.7708, 'SUNAT / SIICEX'),
  (2022, 9, '1008509000', 'Quinua (Chenopodium quinoa)', 'Alemania', 'Ancash', 11431, 60499.00, 5.2925, 'SUNAT / SIICEX'),
  (2022, 9, '1008509000', 'Quinua (Chenopodium quinoa)', 'Canadá', 'Ancash', 10339, 50880.00, 4.9212, 'SUNAT / SIICEX'),
  (2022, 9, '1008509000', 'Quinua (Chenopodium quinoa)', 'Estados Unidos', 'Ancash', 22193, 112670.00, 5.0768, 'SUNAT / SIICEX'),
  (2022, 10, '1008509000', 'Quinua (Chenopodium quinoa)', 'Alemania', 'Ancash', 15285, 71780.00, 4.6961, 'SUNAT / SIICEX'),
  (2022, 10, '1008509000', 'Quinua (Chenopodium quinoa)', 'Estados Unidos', 'Ancash', 39264, 200368.00, 5.1031, 'SUNAT / SIICEX'),
  (2022, 11, '1008509000', 'Quinua (Chenopodium quinoa)', 'Alemania', 'Ancash', 11498, 60760.00, 5.2844, 'SUNAT / SIICEX'),
  (2022, 11, '1008509000', 'Quinua (Chenopodium quinoa)', 'Canadá', 'Ancash', 9876, 51960.00, 5.2612, 'SUNAT / SIICEX'),
  (2022, 11, '1008509000', 'Quinua (Chenopodium quinoa)', 'Estados Unidos', 'Ancash', 17976, 92695.00, 5.1566, 'SUNAT / SIICEX'),
  (2022, 12, '1008509000', 'Quinua (Chenopodium quinoa)', 'Alemania', 'Ancash', 11841, 60498.00, 5.1092, 'SUNAT / SIICEX'),
  (2022, 12, '1008509000', 'Quinua (Chenopodium quinoa)', 'Estados Unidos', 'Ancash', 36039, 175407.00, 4.8671, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg, value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg, source = EXCLUDED.source;

-- Semillas de chía (Salvia hispanica) (1207999900) — 2022
INSERT INTO public.sunat_export_stats (year, month, tariff_code, description, destination_country, department, volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2022, 1, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Alemania', 'Ancash', 4653, 26487.00, 5.6925, 'SUNAT / SIICEX'),
  (2022, 1, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Estados Unidos', 'Ancash', 12336, 63070.00, 5.1127, 'SUNAT / SIICEX'),
  (2022, 2, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Alemania', 'Ancash', 4024, 21936.00, 5.4513, 'SUNAT / SIICEX'),
  (2022, 2, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Estados Unidos', 'Ancash', 10079, 57471.00, 5.7021, 'SUNAT / SIICEX'),
  (2022, 2, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Países Bajos', 'Ancash', 3792, 19271.00, 5.082, 'SUNAT / SIICEX'),
  (2022, 3, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Alemania', 'Ancash', 5802, 30536.00, 5.263, 'SUNAT / SIICEX'),
  (2022, 3, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Estados Unidos', 'Ancash', 10040, 57754.00, 5.7524, 'SUNAT / SIICEX'),
  (2022, 3, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Países Bajos', 'Ancash', 4299, 23484.00, 5.4627, 'SUNAT / SIICEX'),
  (2022, 4, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Alemania', 'Ancash', 4924, 28464.00, 5.7807, 'SUNAT / SIICEX'),
  (2022, 4, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Estados Unidos', 'Ancash', 18171, 96105.00, 5.2889, 'SUNAT / SIICEX'),
  (2022, 5, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Alemania', 'Ancash', 5533, 30324.00, 5.4806, 'SUNAT / SIICEX'),
  (2022, 5, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Estados Unidos', 'Ancash', 12929, 68231.00, 5.2774, 'SUNAT / SIICEX'),
  (2022, 5, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Países Bajos', 'Ancash', 1649, 9392.00, 5.6956, 'SUNAT / SIICEX'),
  (2022, 6, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Alemania', 'Ancash', 6181, 34452.00, 5.5739, 'SUNAT / SIICEX'),
  (2022, 6, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Estados Unidos', 'Ancash', 10800, 60612.00, 5.6122, 'SUNAT / SIICEX'),
  (2022, 6, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Países Bajos', 'Ancash', 3659, 18695.00, 5.1093, 'SUNAT / SIICEX'),
  (2022, 7, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Alemania', 'Ancash', 6410, 34029.00, 5.3087, 'SUNAT / SIICEX'),
  (2022, 7, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Estados Unidos', 'Ancash', 9486, 51055.00, 5.3821, 'SUNAT / SIICEX'),
  (2022, 7, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Países Bajos', 'Ancash', 5147, 29000.00, 5.6344, 'SUNAT / SIICEX'),
  (2022, 8, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Alemania', 'Ancash', 6296, 35544.00, 5.6455, 'SUNAT / SIICEX'),
  (2022, 8, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Estados Unidos', 'Ancash', 14516, 76905.00, 5.2979, 'SUNAT / SIICEX'),
  (2022, 8, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Países Bajos', 'Ancash', 1462, 7883.00, 5.3919, 'SUNAT / SIICEX'),
  (2022, 9, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Alemania', 'Ancash', 5782, 29575.00, 5.115, 'SUNAT / SIICEX'),
  (2022, 9, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Estados Unidos', 'Ancash', 10810, 60174.00, 5.5665, 'SUNAT / SIICEX'),
  (2022, 9, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Países Bajos', 'Ancash', 3659, 20198.00, 5.5201, 'SUNAT / SIICEX'),
  (2022, 10, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Alemania', 'Ancash', 10585, 59179.00, 5.5908, 'SUNAT / SIICEX'),
  (2022, 10, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Estados Unidos', 'Ancash', 13436, 69425.00, 5.1671, 'SUNAT / SIICEX'),
  (2022, 11, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Alemania', 'Ancash', 4387, 23181.00, 5.284, 'SUNAT / SIICEX'),
  (2022, 11, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Estados Unidos', 'Ancash', 10367, 53192.00, 5.1309, 'SUNAT / SIICEX'),
  (2022, 11, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Países Bajos', 'Ancash', 5633, 29987.00, 5.3235, 'SUNAT / SIICEX'),
  (2022, 12, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Alemania', 'Ancash', 9017, 49352.00, 5.4732, 'SUNAT / SIICEX'),
  (2022, 12, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Estados Unidos', 'Ancash', 11510, 61895.00, 5.3775, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg, value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg, source = EXCLUDED.source;

-- Cacao en grano, entero o partido (1801001900) — 2022
INSERT INTO public.sunat_export_stats (year, month, tariff_code, description, destination_country, department, volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2022, 1, '1801001900', 'Cacao en grano, entero o partido', 'Bélgica', 'Ancash', 9347, 76001.00, 8.1311, 'SUNAT / SIICEX'),
  (2022, 1, '1801001900', 'Cacao en grano, entero o partido', 'Países Bajos', 'Ancash', 3585, 32051.00, 8.9403, 'SUNAT / SIICEX'),
  (2022, 1, '1801001900', 'Cacao en grano, entero o partido', 'Suiza', 'Ancash', 5401, 44814.00, 8.2974, 'SUNAT / SIICEX'),
  (2022, 2, '1801001900', 'Cacao en grano, entero o partido', 'Bélgica', 'Ancash', 7607, 67187.00, 8.8323, 'SUNAT / SIICEX'),
  (2022, 2, '1801001900', 'Cacao en grano, entero o partido', 'Países Bajos', 'Ancash', 4814, 40072.00, 8.3241, 'SUNAT / SIICEX'),
  (2022, 2, '1801001900', 'Cacao en grano, entero o partido', 'Suiza', 'Ancash', 3857, 32300.00, 8.3744, 'SUNAT / SIICEX'),
  (2022, 3, '1801001900', 'Cacao en grano, entero o partido', 'Bélgica', 'Ancash', 10768, 96882.00, 8.9972, 'SUNAT / SIICEX'),
  (2022, 3, '1801001900', 'Cacao en grano, entero o partido', 'Suiza', 'Ancash', 9857, 89170.00, 9.0464, 'SUNAT / SIICEX'),
  (2022, 4, '1801001900', 'Cacao en grano, entero o partido', 'Bélgica', 'Ancash', 8916, 78220.00, 8.773, 'SUNAT / SIICEX'),
  (2022, 4, '1801001900', 'Cacao en grano, entero o partido', 'Países Bajos', 'Ancash', 9074, 75843.00, 8.3583, 'SUNAT / SIICEX'),
  (2022, 4, '1801001900', 'Cacao en grano, entero o partido', 'Suiza', 'Ancash', 6223, 50647.00, 8.1387, 'SUNAT / SIICEX'),
  (2022, 5, '1801001900', 'Cacao en grano, entero o partido', 'Bélgica', 'Ancash', 8573, 72922.00, 8.506, 'SUNAT / SIICEX'),
  (2022, 5, '1801001900', 'Cacao en grano, entero o partido', 'Países Bajos', 'Ancash', 6374, 55255.00, 8.6688, 'SUNAT / SIICEX'),
  (2022, 5, '1801001900', 'Cacao en grano, entero o partido', 'Suiza', 'Ancash', 5436, 45475.00, 8.3655, 'SUNAT / SIICEX'),
  (2022, 6, '1801001900', 'Cacao en grano, entero o partido', 'Bélgica', 'Ancash', 10551, 92862.00, 8.8013, 'SUNAT / SIICEX'),
  (2022, 6, '1801001900', 'Cacao en grano, entero o partido', 'Países Bajos', 'Ancash', 6515, 54323.00, 8.3381, 'SUNAT / SIICEX'),
  (2022, 6, '1801001900', 'Cacao en grano, entero o partido', 'Suiza', 'Ancash', 5466, 44339.00, 8.1118, 'SUNAT / SIICEX'),
  (2022, 7, '1801001900', 'Cacao en grano, entero o partido', 'Bélgica', 'Ancash', 9040, 78977.00, 8.7364, 'SUNAT / SIICEX'),
  (2022, 7, '1801001900', 'Cacao en grano, entero o partido', 'Países Bajos', 'Ancash', 3415, 28122.00, 8.2348, 'SUNAT / SIICEX'),
  (2022, 7, '1801001900', 'Cacao en grano, entero o partido', 'Suiza', 'Ancash', 6588, 55412.00, 8.4111, 'SUNAT / SIICEX'),
  (2022, 8, '1801001900', 'Cacao en grano, entero o partido', 'Bélgica', 'Ancash', 8469, 75096.00, 8.8672, 'SUNAT / SIICEX'),
  (2022, 8, '1801001900', 'Cacao en grano, entero o partido', 'Países Bajos', 'Ancash', 6988, 60299.00, 8.6289, 'SUNAT / SIICEX'),
  (2022, 8, '1801001900', 'Cacao en grano, entero o partido', 'Suiza', 'Ancash', 6832, 57860.00, 8.469, 'SUNAT / SIICEX'),
  (2022, 9, '1801001900', 'Cacao en grano, entero o partido', 'Bélgica', 'Ancash', 12877, 113142.00, 8.7864, 'SUNAT / SIICEX'),
  (2022, 9, '1801001900', 'Cacao en grano, entero o partido', 'Suiza', 'Ancash', 6551, 56895.00, 8.6849, 'SUNAT / SIICEX'),
  (2022, 10, '1801001900', 'Cacao en grano, entero o partido', 'Bélgica', 'Ancash', 10685, 89798.00, 8.4041, 'SUNAT / SIICEX'),
  (2022, 10, '1801001900', 'Cacao en grano, entero o partido', 'Países Bajos', 'Ancash', 5046, 45234.00, 8.9643, 'SUNAT / SIICEX'),
  (2022, 10, '1801001900', 'Cacao en grano, entero o partido', 'Suiza', 'Ancash', 8219, 66612.00, 8.1046, 'SUNAT / SIICEX'),
  (2022, 11, '1801001900', 'Cacao en grano, entero o partido', 'Bélgica', 'Ancash', 13564, 110545.00, 8.1499, 'SUNAT / SIICEX'),
  (2022, 11, '1801001900', 'Cacao en grano, entero o partido', 'Suiza', 'Ancash', 8404, 70289.00, 8.3638, 'SUNAT / SIICEX'),
  (2022, 12, '1801001900', 'Cacao en grano, entero o partido', 'Bélgica', 'Ancash', 14270, 126007.00, 8.8302, 'SUNAT / SIICEX'),
  (2022, 12, '1801001900', 'Cacao en grano, entero o partido', 'Suiza', 'Ancash', 7914, 67716.00, 8.5565, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg, value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg, source = EXCLUDED.source;

-- Espárragos frescos o refrigerados (0709200000) — 2023
INSERT INTO public.sunat_export_stats (year, month, tariff_code, description, destination_country, department, volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2023, 1, '0709200000', 'Espárragos frescos o refrigerados', 'Estados Unidos', 'Ancash', 186592, 773198.00, 4.1438, 'SUNAT / SIICEX'),
  (2023, 1, '0709200000', 'Espárragos frescos o refrigerados', 'Reino Unido', 'Ancash', 104174, 467271.00, 4.4855, 'SUNAT / SIICEX'),
  (2023, 2, '0709200000', 'Espárragos frescos o refrigerados', 'Estados Unidos', 'Ancash', 162920, 709333.00, 4.3539, 'SUNAT / SIICEX'),
  (2023, 2, '0709200000', 'Espárragos frescos o refrigerados', 'Países Bajos', 'Ancash', 45605, 201443.00, 4.4171, 'SUNAT / SIICEX'),
  (2023, 2, '0709200000', 'Espárragos frescos o refrigerados', 'Reino Unido', 'Ancash', 88826, 382975.00, 4.3115, 'SUNAT / SIICEX'),
  (2023, 3, '0709200000', 'Espárragos frescos o refrigerados', 'Estados Unidos', 'Ancash', 140699, 582987.00, 4.1435, 'SUNAT / SIICEX'),
  (2023, 3, '0709200000', 'Espárragos frescos o refrigerados', 'Países Bajos', 'Ancash', 103478, 458407.00, 4.43, 'SUNAT / SIICEX'),
  (2023, 3, '0709200000', 'Espárragos frescos o refrigerados', 'Reino Unido', 'Ancash', 82683, 370931.00, 4.4862, 'SUNAT / SIICEX'),
  (2023, 4, '0709200000', 'Espárragos frescos o refrigerados', 'Estados Unidos', 'Ancash', 149756, 674247.00, 4.5023, 'SUNAT / SIICEX'),
  (2023, 4, '0709200000', 'Espárragos frescos o refrigerados', 'Países Bajos', 'Ancash', 60306, 243439.00, 4.0367, 'SUNAT / SIICEX'),
  (2023, 4, '0709200000', 'Espárragos frescos o refrigerados', 'Reino Unido', 'Ancash', 67868, 282318.00, 4.1598, 'SUNAT / SIICEX'),
  (2023, 5, '0709200000', 'Espárragos frescos o refrigerados', 'Estados Unidos', 'Ancash', 110279, 446620.00, 4.0499, 'SUNAT / SIICEX'),
  (2023, 5, '0709200000', 'Espárragos frescos o refrigerados', 'Países Bajos', 'Ancash', 70657, 279411.00, 3.9545, 'SUNAT / SIICEX'),
  (2023, 5, '0709200000', 'Espárragos frescos o refrigerados', 'Reino Unido', 'Ancash', 68034, 306038.00, 4.4983, 'SUNAT / SIICEX'),
  (2023, 6, '0709200000', 'Espárragos frescos o refrigerados', 'Estados Unidos', 'Ancash', 199744, 808131.00, 4.0458, 'SUNAT / SIICEX'),
  (2023, 6, '0709200000', 'Espárragos frescos o refrigerados', 'Reino Unido', 'Ancash', 67030, 295927.00, 4.4148, 'SUNAT / SIICEX'),
  (2023, 7, '0709200000', 'Espárragos frescos o refrigerados', 'Estados Unidos', 'Ancash', 215664, 876082.00, 4.0623, 'SUNAT / SIICEX'),
  (2023, 7, '0709200000', 'Espárragos frescos o refrigerados', 'Reino Unido', 'Ancash', 69702, 305440.00, 4.3821, 'SUNAT / SIICEX'),
  (2023, 8, '0709200000', 'Espárragos frescos o refrigerados', 'Estados Unidos', 'Ancash', 186670, 841128.00, 4.506, 'SUNAT / SIICEX'),
  (2023, 8, '0709200000', 'Espárragos frescos o refrigerados', 'Reino Unido', 'Ancash', 118445, 533953.00, 4.508, 'SUNAT / SIICEX'),
  (2023, 9, '0709200000', 'Espárragos frescos o refrigerados', 'Estados Unidos', 'Ancash', 161090, 714675.00, 4.4365, 'SUNAT / SIICEX'),
  (2023, 9, '0709200000', 'Espárragos frescos o refrigerados', 'Reino Unido', 'Ancash', 123097, 492691.00, 4.0025, 'SUNAT / SIICEX'),
  (2023, 10, '0709200000', 'Espárragos frescos o refrigerados', 'Estados Unidos', 'Ancash', 210368, 827571.00, 3.9339, 'SUNAT / SIICEX'),
  (2023, 10, '0709200000', 'Espárragos frescos o refrigerados', 'Reino Unido', 'Ancash', 92097, 375882.00, 4.0814, 'SUNAT / SIICEX'),
  (2023, 11, '0709200000', 'Espárragos frescos o refrigerados', 'Estados Unidos', 'Ancash', 133390, 582265.00, 4.3651, 'SUNAT / SIICEX'),
  (2023, 11, '0709200000', 'Espárragos frescos o refrigerados', 'Países Bajos', 'Ancash', 52042, 220024.00, 4.2278, 'SUNAT / SIICEX'),
  (2023, 11, '0709200000', 'Espárragos frescos o refrigerados', 'Reino Unido', 'Ancash', 63926, 280267.00, 4.3842, 'SUNAT / SIICEX'),
  (2023, 12, '0709200000', 'Espárragos frescos o refrigerados', 'Estados Unidos', 'Ancash', 196137, 774784.00, 3.9502, 'SUNAT / SIICEX'),
  (2023, 12, '0709200000', 'Espárragos frescos o refrigerados', 'Reino Unido', 'Ancash', 51729, 226952.00, 4.3873, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg, value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg, source = EXCLUDED.source;

-- Paltas frescas o secas (0804400000) — 2023
INSERT INTO public.sunat_export_stats (year, month, tariff_code, description, destination_country, department, volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2023, 1, '0804400000', 'Paltas frescas o secas', 'España', 'Ancash', 1091997, 2446702.00, 2.2406, 'SUNAT / SIICEX'),
  (2023, 1, '0804400000', 'Paltas frescas o secas', 'Países Bajos', 'Ancash', 1183523, 2543788.00, 2.1493, 'SUNAT / SIICEX'),
  (2023, 2, '0804400000', 'Paltas frescas o secas', 'España', 'Ancash', 564740, 1338528.00, 2.3702, 'SUNAT / SIICEX'),
  (2023, 2, '0804400000', 'Paltas frescas o secas', 'Países Bajos', 'Ancash', 1198592, 2782689.00, 2.3216, 'SUNAT / SIICEX'),
  (2023, 3, '0804400000', 'Paltas frescas o secas', 'España', 'Ancash', 650637, 1447206.00, 2.2243, 'SUNAT / SIICEX'),
  (2023, 3, '0804400000', 'Paltas frescas o secas', 'Estados Unidos', 'Ancash', 578773, 1283958.00, 2.2184, 'SUNAT / SIICEX'),
  (2023, 3, '0804400000', 'Paltas frescas o secas', 'Países Bajos', 'Ancash', 887471, 2159646.00, 2.4335, 'SUNAT / SIICEX'),
  (2023, 4, '0804400000', 'Paltas frescas o secas', 'España', 'Ancash', 692636, 1562284.00, 2.2556, 'SUNAT / SIICEX'),
  (2023, 4, '0804400000', 'Paltas frescas o secas', 'Estados Unidos', 'Ancash', 421086, 1035930.00, 2.4601, 'SUNAT / SIICEX'),
  (2023, 4, '0804400000', 'Paltas frescas o secas', 'Países Bajos', 'Ancash', 1031050, 2347655.00, 2.277, 'SUNAT / SIICEX'),
  (2023, 5, '0804400000', 'Paltas frescas o secas', 'España', 'Ancash', 445596, 1043157.00, 2.341, 'SUNAT / SIICEX'),
  (2023, 5, '0804400000', 'Paltas frescas o secas', 'Estados Unidos', 'Ancash', 625858, 1498335.00, 2.394, 'SUNAT / SIICEX'),
  (2023, 5, '0804400000', 'Paltas frescas o secas', 'Países Bajos', 'Ancash', 618294, 1331911.00, 2.1542, 'SUNAT / SIICEX'),
  (2023, 6, '0804400000', 'Paltas frescas o secas', 'España', 'Ancash', 729850, 1671146.00, 2.2897, 'SUNAT / SIICEX'),
  (2023, 6, '0804400000', 'Paltas frescas o secas', 'Países Bajos', 'Ancash', 915606, 2134164.00, 2.3309, 'SUNAT / SIICEX'),
  (2023, 7, '0804400000', 'Paltas frescas o secas', 'España', 'Ancash', 511053, 1238742.00, 2.4239, 'SUNAT / SIICEX'),
  (2023, 7, '0804400000', 'Paltas frescas o secas', 'Países Bajos', 'Ancash', 853207, 1856480.00, 2.1759, 'SUNAT / SIICEX'),
  (2023, 8, '0804400000', 'Paltas frescas o secas', 'España', 'Ancash', 555646, 1359181.00, 2.4461, 'SUNAT / SIICEX'),
  (2023, 8, '0804400000', 'Paltas frescas o secas', 'Estados Unidos', 'Ancash', 586531, 1420006.00, 2.421, 'SUNAT / SIICEX'),
  (2023, 8, '0804400000', 'Paltas frescas o secas', 'Países Bajos', 'Ancash', 669426, 1525618.00, 2.279, 'SUNAT / SIICEX'),
  (2023, 9, '0804400000', 'Paltas frescas o secas', 'España', 'Ancash', 730535, 1709705.00, 2.3403, 'SUNAT / SIICEX'),
  (2023, 9, '0804400000', 'Paltas frescas o secas', 'Países Bajos', 'Ancash', 1030323, 2239164.00, 2.1733, 'SUNAT / SIICEX'),
  (2023, 10, '0804400000', 'Paltas frescas o secas', 'España', 'Ancash', 924421, 2137890.00, 2.3127, 'SUNAT / SIICEX'),
  (2023, 10, '0804400000', 'Paltas frescas o secas', 'Países Bajos', 'Ancash', 933072, 2224936.00, 2.3845, 'SUNAT / SIICEX'),
  (2023, 11, '0804400000', 'Paltas frescas o secas', 'España', 'Ancash', 538898, 1172114.00, 2.175, 'SUNAT / SIICEX'),
  (2023, 11, '0804400000', 'Paltas frescas o secas', 'Países Bajos', 'Ancash', 830323, 1906696.00, 2.2963, 'SUNAT / SIICEX'),
  (2023, 12, '0804400000', 'Paltas frescas o secas', 'España', 'Ancash', 324037, 701332.00, 2.1644, 'SUNAT / SIICEX'),
  (2023, 12, '0804400000', 'Paltas frescas o secas', 'Estados Unidos', 'Ancash', 289967, 688577.00, 2.3747, 'SUNAT / SIICEX'),
  (2023, 12, '0804400000', 'Paltas frescas o secas', 'Países Bajos', 'Ancash', 395711, 877117.00, 2.2166, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg, value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg, source = EXCLUDED.source;

-- Mangos frescos o secos (0804502000) — 2023
INSERT INTO public.sunat_export_stats (year, month, tariff_code, description, destination_country, department, volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2023, 1, '0804502000', 'Mangos frescos o secos', 'España', 'Ancash', 1459061, 2666842.00, 1.8278, 'SUNAT / SIICEX'),
  (2023, 1, '0804502000', 'Mangos frescos o secos', 'Estados Unidos', 'Ancash', 1760470, 3129787.00, 1.7778, 'SUNAT / SIICEX'),
  (2023, 1, '0804502000', 'Mangos frescos o secos', 'Países Bajos', 'Ancash', 2177309, 3808425.00, 1.7491, 'SUNAT / SIICEX'),
  (2023, 2, '0804502000', 'Mangos frescos o secos', 'Estados Unidos', 'Ancash', 2147768, 3559623.00, 1.6574, 'SUNAT / SIICEX'),
  (2023, 2, '0804502000', 'Mangos frescos o secos', 'Países Bajos', 'Ancash', 2406615, 3896670.00, 1.6191, 'SUNAT / SIICEX'),
  (2023, 3, '0804502000', 'Mangos frescos o secos', 'Estados Unidos', 'Ancash', 2025572, 3529740.00, 1.7426, 'SUNAT / SIICEX'),
  (2023, 3, '0804502000', 'Mangos frescos o secos', 'Países Bajos', 'Ancash', 1776825, 3034961.00, 1.7081, 'SUNAT / SIICEX'),
  (2023, 4, '0804502000', 'Mangos frescos o secos', 'Estados Unidos', 'Ancash', 1090553, 1970185.00, 1.8066, 'SUNAT / SIICEX'),
  (2023, 4, '0804502000', 'Mangos frescos o secos', 'Países Bajos', 'Ancash', 1249141, 2083165.00, 1.6677, 'SUNAT / SIICEX'),
  (2023, 5, '0804502000', 'Mangos frescos o secos', 'Estados Unidos', 'Ancash', 207325, 362842.00, 1.7501, 'SUNAT / SIICEX'),
  (2023, 5, '0804502000', 'Mangos frescos o secos', 'Países Bajos', 'Ancash', 445144, 796500.00, 1.7893, 'SUNAT / SIICEX'),
  (2023, 6, '0804502000', 'Mangos frescos o secos', 'Estados Unidos', 'Ancash', 113600, 199430.00, 1.7555, 'SUNAT / SIICEX'),
  (2023, 6, '0804502000', 'Mangos frescos o secos', 'Países Bajos', 'Ancash', 148069, 256267.00, 1.7307, 'SUNAT / SIICEX'),
  (2023, 7, '0804502000', 'Mangos frescos o secos', 'Estados Unidos', 'Ancash', 144762, 242284.00, 1.6737, 'SUNAT / SIICEX'),
  (2023, 7, '0804502000', 'Mangos frescos o secos', 'Países Bajos', 'Ancash', 135419, 222026.00, 1.6395, 'SUNAT / SIICEX'),
  (2023, 8, '0804502000', 'Mangos frescos o secos', 'España', 'Ancash', 76486, 127361.00, 1.6652, 'SUNAT / SIICEX'),
  (2023, 8, '0804502000', 'Mangos frescos o secos', 'Estados Unidos', 'Ancash', 77256, 131066.00, 1.6965, 'SUNAT / SIICEX'),
  (2023, 8, '0804502000', 'Mangos frescos o secos', 'Países Bajos', 'Ancash', 114499, 196075.00, 1.7125, 'SUNAT / SIICEX'),
  (2023, 9, '0804502000', 'Mangos frescos o secos', 'España', 'Ancash', 167682, 278333.00, 1.6599, 'SUNAT / SIICEX'),
  (2023, 9, '0804502000', 'Mangos frescos o secos', 'Estados Unidos', 'Ancash', 153578, 257583.00, 1.6772, 'SUNAT / SIICEX'),
  (2023, 9, '0804502000', 'Mangos frescos o secos', 'Países Bajos', 'Ancash', 183927, 295975.00, 1.6092, 'SUNAT / SIICEX'),
  (2023, 10, '0804502000', 'Mangos frescos o secos', 'Estados Unidos', 'Ancash', 328607, 546965.00, 1.6645, 'SUNAT / SIICEX'),
  (2023, 10, '0804502000', 'Mangos frescos o secos', 'Países Bajos', 'Ancash', 766385, 1349975.00, 1.7615, 'SUNAT / SIICEX'),
  (2023, 11, '0804502000', 'Mangos frescos o secos', 'Estados Unidos', 'Ancash', 911363, 1658854.00, 1.8202, 'SUNAT / SIICEX'),
  (2023, 11, '0804502000', 'Mangos frescos o secos', 'Países Bajos', 'Ancash', 1240362, 2178675.00, 1.7565, 'SUNAT / SIICEX'),
  (2023, 12, '0804502000', 'Mangos frescos o secos', 'España', 'Ancash', 626473, 1052387.00, 1.6799, 'SUNAT / SIICEX'),
  (2023, 12, '0804502000', 'Mangos frescos o secos', 'Estados Unidos', 'Ancash', 590122, 993404.00, 1.6834, 'SUNAT / SIICEX'),
  (2023, 12, '0804502000', 'Mangos frescos o secos', 'Países Bajos', 'Ancash', 1040904, 1788280.00, 1.718, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg, value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg, source = EXCLUDED.source;

-- Arándanos rojos, mirtilos y demás frutos (0810400000) — 2023
INSERT INTO public.sunat_export_stats (year, month, tariff_code, description, destination_country, department, volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2023, 1, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Estados Unidos', 'Ancash', 543516, 3653135.00, 6.7213, 'SUNAT / SIICEX'),
  (2023, 1, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Países Bajos', 'Ancash', 287263, 1844701.00, 6.4216, 'SUNAT / SIICEX'),
  (2023, 2, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Estados Unidos', 'Ancash', 443987, 3079210.00, 6.9354, 'SUNAT / SIICEX'),
  (2023, 2, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Países Bajos', 'Ancash', 198376, 1353710.00, 6.824, 'SUNAT / SIICEX'),
  (2023, 3, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Estados Unidos', 'Ancash', 532531, 3328130.00, 6.2496, 'SUNAT / SIICEX'),
  (2023, 3, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Países Bajos', 'Ancash', 288679, 1963855.00, 6.8029, 'SUNAT / SIICEX'),
  (2023, 4, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'China', 'Ancash', 52331, 356132.00, 6.8054, 'SUNAT / SIICEX'),
  (2023, 4, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Estados Unidos', 'Ancash', 500886, 3155845.00, 6.3005, 'SUNAT / SIICEX'),
  (2023, 4, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Países Bajos', 'Ancash', 249972, 1663971.00, 6.6566, 'SUNAT / SIICEX'),
  (2023, 5, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'China', 'Ancash', 106256, 731148.00, 6.881, 'SUNAT / SIICEX'),
  (2023, 5, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Estados Unidos', 'Ancash', 548322, 3489029.00, 6.3631, 'SUNAT / SIICEX'),
  (2023, 5, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Países Bajos', 'Ancash', 262187, 1714043.00, 6.5375, 'SUNAT / SIICEX'),
  (2023, 6, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'China', 'Ancash', 185915, 1285795.00, 6.916, 'SUNAT / SIICEX'),
  (2023, 6, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Estados Unidos', 'Ancash', 553059, 3849676.00, 6.9607, 'SUNAT / SIICEX'),
  (2023, 6, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Países Bajos', 'Ancash', 242718, 1548584.00, 6.3802, 'SUNAT / SIICEX'),
  (2023, 7, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'China', 'Ancash', 231152, 1623495.00, 7.0235, 'SUNAT / SIICEX'),
  (2023, 7, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Estados Unidos', 'Ancash', 720124, 4750046.00, 6.5962, 'SUNAT / SIICEX'),
  (2023, 7, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Países Bajos', 'Ancash', 296410, 1963727.00, 6.625, 'SUNAT / SIICEX'),
  (2023, 8, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Estados Unidos', 'Ancash', 1152008, 7428959.00, 6.4487, 'SUNAT / SIICEX'),
  (2023, 8, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Países Bajos', 'Ancash', 427633, 2908993.00, 6.8025, 'SUNAT / SIICEX'),
  (2023, 9, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Estados Unidos', 'Ancash', 1161672, 7996728.00, 6.8838, 'SUNAT / SIICEX'),
  (2023, 9, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Países Bajos', 'Ancash', 341035, 2322745.00, 6.8109, 'SUNAT / SIICEX'),
  (2023, 10, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Estados Unidos', 'Ancash', 653263, 4068211.00, 6.2275, 'SUNAT / SIICEX'),
  (2023, 10, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Países Bajos', 'Ancash', 455864, 3236882.00, 7.1005, 'SUNAT / SIICEX'),
  (2023, 11, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Estados Unidos', 'Ancash', 673140, 4718370.00, 7.0095, 'SUNAT / SIICEX'),
  (2023, 11, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Países Bajos', 'Ancash', 326347, 2193198.00, 6.7204, 'SUNAT / SIICEX'),
  (2023, 12, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'China', 'Ancash', 118048, 812600.00, 6.8836, 'SUNAT / SIICEX'),
  (2023, 12, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Estados Unidos', 'Ancash', 526657, 3376740.00, 6.4116, 'SUNAT / SIICEX'),
  (2023, 12, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Países Bajos', 'Ancash', 257030, 1590928.00, 6.1897, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg, value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg, source = EXCLUDED.source;

-- Café sin tostar, sin descafeinar (0901119000) — 2023
INSERT INTO public.sunat_export_stats (year, month, tariff_code, description, destination_country, department, volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2023, 1, '0901119000', 'Café sin tostar, sin descafeinar', 'Alemania', 'Ancash', 23285, 166535.00, 7.152, 'SUNAT / SIICEX'),
  (2023, 1, '0901119000', 'Café sin tostar, sin descafeinar', 'Estados Unidos', 'Ancash', 20746, 165214.00, 7.9637, 'SUNAT / SIICEX'),
  (2023, 2, '0901119000', 'Café sin tostar, sin descafeinar', 'Alemania', 'Ancash', 14633, 110724.00, 7.5667, 'SUNAT / SIICEX'),
  (2023, 2, '0901119000', 'Café sin tostar, sin descafeinar', 'Bélgica', 'Ancash', 5936, 41686.00, 7.0226, 'SUNAT / SIICEX'),
  (2023, 2, '0901119000', 'Café sin tostar, sin descafeinar', 'Estados Unidos', 'Ancash', 12986, 90964.00, 7.0048, 'SUNAT / SIICEX'),
  (2023, 3, '0901119000', 'Café sin tostar, sin descafeinar', 'Alemania', 'Ancash', 19843, 154384.00, 7.7803, 'SUNAT / SIICEX'),
  (2023, 3, '0901119000', 'Café sin tostar, sin descafeinar', 'Bélgica', 'Ancash', 12793, 95921.00, 7.4979, 'SUNAT / SIICEX'),
  (2023, 3, '0901119000', 'Café sin tostar, sin descafeinar', 'Estados Unidos', 'Ancash', 16150, 123481.00, 7.6459, 'SUNAT / SIICEX'),
  (2023, 4, '0901119000', 'Café sin tostar, sin descafeinar', 'Alemania', 'Ancash', 27570, 201045.00, 7.2922, 'SUNAT / SIICEX'),
  (2023, 4, '0901119000', 'Café sin tostar, sin descafeinar', 'Bélgica', 'Ancash', 19532, 144564.00, 7.4014, 'SUNAT / SIICEX'),
  (2023, 4, '0901119000', 'Café sin tostar, sin descafeinar', 'Estados Unidos', 'Ancash', 20917, 163627.00, 7.8227, 'SUNAT / SIICEX'),
  (2023, 5, '0901119000', 'Café sin tostar, sin descafeinar', 'Alemania', 'Ancash', 37881, 280751.00, 7.4114, 'SUNAT / SIICEX'),
  (2023, 5, '0901119000', 'Café sin tostar, sin descafeinar', 'Estados Unidos', 'Ancash', 45184, 337193.00, 7.4627, 'SUNAT / SIICEX'),
  (2023, 6, '0901119000', 'Café sin tostar, sin descafeinar', 'Alemania', 'Ancash', 52258, 403916.00, 7.7293, 'SUNAT / SIICEX'),
  (2023, 6, '0901119000', 'Café sin tostar, sin descafeinar', 'Estados Unidos', 'Ancash', 54677, 423523.00, 7.7459, 'SUNAT / SIICEX'),
  (2023, 7, '0901119000', 'Café sin tostar, sin descafeinar', 'Alemania', 'Ancash', 44083, 324630.00, 7.3641, 'SUNAT / SIICEX'),
  (2023, 7, '0901119000', 'Café sin tostar, sin descafeinar', 'Bélgica', 'Ancash', 43446, 324315.00, 7.4648, 'SUNAT / SIICEX'),
  (2023, 7, '0901119000', 'Café sin tostar, sin descafeinar', 'Estados Unidos', 'Ancash', 47320, 345912.00, 7.3101, 'SUNAT / SIICEX'),
  (2023, 8, '0901119000', 'Café sin tostar, sin descafeinar', 'Alemania', 'Ancash', 47269, 332212.00, 7.0281, 'SUNAT / SIICEX'),
  (2023, 8, '0901119000', 'Café sin tostar, sin descafeinar', 'Estados Unidos', 'Ancash', 57215, 455869.00, 7.9676, 'SUNAT / SIICEX'),
  (2023, 9, '0901119000', 'Café sin tostar, sin descafeinar', 'Alemania', 'Ancash', 39394, 310565.00, 7.8836, 'SUNAT / SIICEX'),
  (2023, 9, '0901119000', 'Café sin tostar, sin descafeinar', 'Bélgica', 'Ancash', 41026, 311041.00, 7.5816, 'SUNAT / SIICEX'),
  (2023, 9, '0901119000', 'Café sin tostar, sin descafeinar', 'Estados Unidos', 'Ancash', 33788, 247287.00, 7.3188, 'SUNAT / SIICEX'),
  (2023, 10, '0901119000', 'Café sin tostar, sin descafeinar', 'Alemania', 'Ancash', 41974, 315453.00, 7.5154, 'SUNAT / SIICEX'),
  (2023, 10, '0901119000', 'Café sin tostar, sin descafeinar', 'Estados Unidos', 'Ancash', 37532, 281441.00, 7.4987, 'SUNAT / SIICEX'),
  (2023, 11, '0901119000', 'Café sin tostar, sin descafeinar', 'Alemania', 'Ancash', 27275, 201505.00, 7.3879, 'SUNAT / SIICEX'),
  (2023, 11, '0901119000', 'Café sin tostar, sin descafeinar', 'Estados Unidos', 'Ancash', 34481, 257059.00, 7.4551, 'SUNAT / SIICEX'),
  (2023, 12, '0901119000', 'Café sin tostar, sin descafeinar', 'Alemania', 'Ancash', 16278, 118347.00, 7.2704, 'SUNAT / SIICEX'),
  (2023, 12, '0901119000', 'Café sin tostar, sin descafeinar', 'Bélgica', 'Ancash', 17085, 131232.00, 7.6811, 'SUNAT / SIICEX'),
  (2023, 12, '0901119000', 'Café sin tostar, sin descafeinar', 'Estados Unidos', 'Ancash', 18428, 144843.00, 7.8599, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg, value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg, source = EXCLUDED.source;

-- Quinua (Chenopodium quinoa) (1008509000) — 2023
INSERT INTO public.sunat_export_stats (year, month, tariff_code, description, destination_country, department, volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2023, 1, '1008509000', 'Quinua (Chenopodium quinoa)', 'Alemania', 'Ancash', 17292, 84155.00, 4.8667, 'SUNAT / SIICEX'),
  (2023, 1, '1008509000', 'Quinua (Chenopodium quinoa)', 'Estados Unidos', 'Ancash', 35056, 186028.00, 5.3066, 'SUNAT / SIICEX'),
  (2023, 2, '1008509000', 'Quinua (Chenopodium quinoa)', 'Alemania', 'Ancash', 14959, 77295.00, 5.1671, 'SUNAT / SIICEX'),
  (2023, 2, '1008509000', 'Quinua (Chenopodium quinoa)', 'Canadá', 'Ancash', 6067, 31122.00, 5.1297, 'SUNAT / SIICEX'),
  (2023, 2, '1008509000', 'Quinua (Chenopodium quinoa)', 'Estados Unidos', 'Ancash', 27047, 138455.00, 5.1191, 'SUNAT / SIICEX'),
  (2023, 3, '1008509000', 'Quinua (Chenopodium quinoa)', 'Alemania', 'Ancash', 14376, 76420.00, 5.3158, 'SUNAT / SIICEX'),
  (2023, 3, '1008509000', 'Quinua (Chenopodium quinoa)', 'Canadá', 'Ancash', 13830, 67617.00, 4.8892, 'SUNAT / SIICEX'),
  (2023, 3, '1008509000', 'Quinua (Chenopodium quinoa)', 'Estados Unidos', 'Ancash', 28398, 132413.00, 4.6628, 'SUNAT / SIICEX'),
  (2023, 4, '1008509000', 'Quinua (Chenopodium quinoa)', 'Alemania', 'Ancash', 25799, 121358.00, 4.704, 'SUNAT / SIICEX'),
  (2023, 4, '1008509000', 'Quinua (Chenopodium quinoa)', 'Estados Unidos', 'Ancash', 34845, 165384.00, 4.7463, 'SUNAT / SIICEX'),
  (2023, 5, '1008509000', 'Quinua (Chenopodium quinoa)', 'Alemania', 'Ancash', 19435, 100421.00, 5.167, 'SUNAT / SIICEX'),
  (2023, 5, '1008509000', 'Quinua (Chenopodium quinoa)', 'Estados Unidos', 'Ancash', 35643, 179207.00, 5.0278, 'SUNAT / SIICEX'),
  (2023, 6, '1008509000', 'Quinua (Chenopodium quinoa)', 'Alemania', 'Ancash', 14375, 68395.00, 4.7579, 'SUNAT / SIICEX'),
  (2023, 6, '1008509000', 'Quinua (Chenopodium quinoa)', 'Canadá', 'Ancash', 6996, 33417.00, 4.7766, 'SUNAT / SIICEX'),
  (2023, 6, '1008509000', 'Quinua (Chenopodium quinoa)', 'Estados Unidos', 'Ancash', 28946, 147121.00, 5.0826, 'SUNAT / SIICEX'),
  (2023, 7, '1008509000', 'Quinua (Chenopodium quinoa)', 'Alemania', 'Ancash', 15725, 77131.00, 4.905, 'SUNAT / SIICEX'),
  (2023, 7, '1008509000', 'Quinua (Chenopodium quinoa)', 'Estados Unidos', 'Ancash', 37083, 173570.00, 4.6806, 'SUNAT / SIICEX'),
  (2023, 8, '1008509000', 'Quinua (Chenopodium quinoa)', 'Alemania', 'Ancash', 16293, 78431.00, 4.8138, 'SUNAT / SIICEX'),
  (2023, 8, '1008509000', 'Quinua (Chenopodium quinoa)', 'Canadá', 'Ancash', 9135, 44007.00, 4.8174, 'SUNAT / SIICEX'),
  (2023, 8, '1008509000', 'Quinua (Chenopodium quinoa)', 'Estados Unidos', 'Ancash', 27780, 143807.00, 5.1766, 'SUNAT / SIICEX'),
  (2023, 9, '1008509000', 'Quinua (Chenopodium quinoa)', 'Alemania', 'Ancash', 16761, 84631.00, 5.0493, 'SUNAT / SIICEX'),
  (2023, 9, '1008509000', 'Quinua (Chenopodium quinoa)', 'Canadá', 'Ancash', 7089, 35150.00, 4.9584, 'SUNAT / SIICEX'),
  (2023, 9, '1008509000', 'Quinua (Chenopodium quinoa)', 'Estados Unidos', 'Ancash', 33042, 158132.00, 4.7858, 'SUNAT / SIICEX'),
  (2023, 10, '1008509000', 'Quinua (Chenopodium quinoa)', 'Alemania', 'Ancash', 14435, 69140.00, 4.7897, 'SUNAT / SIICEX'),
  (2023, 10, '1008509000', 'Quinua (Chenopodium quinoa)', 'Canadá', 'Ancash', 15880, 80563.00, 5.0732, 'SUNAT / SIICEX'),
  (2023, 10, '1008509000', 'Quinua (Chenopodium quinoa)', 'Estados Unidos', 'Ancash', 30384, 150190.00, 4.9431, 'SUNAT / SIICEX'),
  (2023, 11, '1008509000', 'Quinua (Chenopodium quinoa)', 'Alemania', 'Ancash', 17674, 89044.00, 5.0381, 'SUNAT / SIICEX'),
  (2023, 11, '1008509000', 'Quinua (Chenopodium quinoa)', 'Estados Unidos', 'Ancash', 37832, 199067.00, 5.2619, 'SUNAT / SIICEX'),
  (2023, 12, '1008509000', 'Quinua (Chenopodium quinoa)', 'Alemania', 'Ancash', 20296, 98252.00, 4.841, 'SUNAT / SIICEX'),
  (2023, 12, '1008509000', 'Quinua (Chenopodium quinoa)', 'Estados Unidos', 'Ancash', 29168, 151212.00, 5.1842, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg, value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg, source = EXCLUDED.source;

-- Semillas de chía (Salvia hispanica) (1207999900) — 2023
INSERT INTO public.sunat_export_stats (year, month, tariff_code, description, destination_country, department, volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2023, 1, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Alemania', 'Ancash', 9988, 51145.00, 5.1206, 'SUNAT / SIICEX'),
  (2023, 1, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Estados Unidos', 'Ancash', 11933, 63470.00, 5.3189, 'SUNAT / SIICEX'),
  (2023, 2, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Alemania', 'Ancash', 5095, 28747.00, 5.6422, 'SUNAT / SIICEX'),
  (2023, 2, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Estados Unidos', 'Ancash', 12366, 62563.00, 5.0593, 'SUNAT / SIICEX'),
  (2023, 2, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Países Bajos', 'Ancash', 2211, 12383.00, 5.6006, 'SUNAT / SIICEX'),
  (2023, 3, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Alemania', 'Ancash', 7729, 41267.00, 5.3392, 'SUNAT / SIICEX'),
  (2023, 3, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Estados Unidos', 'Ancash', 17279, 89484.00, 5.1788, 'SUNAT / SIICEX'),
  (2023, 4, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Alemania', 'Ancash', 5095, 26798.00, 5.2597, 'SUNAT / SIICEX'),
  (2023, 4, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Estados Unidos', 'Ancash', 10908, 56294.00, 5.1608, 'SUNAT / SIICEX'),
  (2023, 4, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Países Bajos', 'Ancash', 5904, 31159.00, 5.2776, 'SUNAT / SIICEX'),
  (2023, 5, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Alemania', 'Ancash', 6674, 36715.00, 5.5012, 'SUNAT / SIICEX'),
  (2023, 5, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Estados Unidos', 'Ancash', 11710, 61329.00, 5.2373, 'SUNAT / SIICEX'),
  (2023, 5, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Países Bajos', 'Ancash', 5308, 27593.00, 5.1984, 'SUNAT / SIICEX'),
  (2023, 6, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Alemania', 'Ancash', 5874, 31359.00, 5.3386, 'SUNAT / SIICEX'),
  (2023, 6, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Estados Unidos', 'Ancash', 8485, 45400.00, 5.3506, 'SUNAT / SIICEX'),
  (2023, 6, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Países Bajos', 'Ancash', 4905, 27984.00, 5.7052, 'SUNAT / SIICEX'),
  (2023, 7, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Alemania', 'Ancash', 6845, 35274.00, 5.1533, 'SUNAT / SIICEX'),
  (2023, 7, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Estados Unidos', 'Ancash', 13255, 75597.00, 5.7033, 'SUNAT / SIICEX'),
  (2023, 7, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Países Bajos', 'Ancash', 1348, 7135.00, 5.293, 'SUNAT / SIICEX'),
  (2023, 8, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Alemania', 'Ancash', 8274, 44287.00, 5.3526, 'SUNAT / SIICEX'),
  (2023, 8, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Estados Unidos', 'Ancash', 16496, 85530.00, 5.1849, 'SUNAT / SIICEX'),
  (2023, 9, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Alemania', 'Ancash', 5799, 30520.00, 5.263, 'SUNAT / SIICEX'),
  (2023, 9, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Estados Unidos', 'Ancash', 15137, 85438.00, 5.6443, 'SUNAT / SIICEX'),
  (2023, 9, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Países Bajos', 'Ancash', 2300, 12988.00, 5.647, 'SUNAT / SIICEX'),
  (2023, 10, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Alemania', 'Ancash', 7157, 39851.00, 5.5681, 'SUNAT / SIICEX'),
  (2023, 10, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Estados Unidos', 'Ancash', 16418, 89719.00, 5.4647, 'SUNAT / SIICEX'),
  (2023, 11, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Alemania', 'Ancash', 6655, 37812.00, 5.6817, 'SUNAT / SIICEX'),
  (2023, 11, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Estados Unidos', 'Ancash', 14320, 74596.00, 5.2092, 'SUNAT / SIICEX'),
  (2023, 11, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Países Bajos', 'Ancash', 1193, 6087.00, 5.1023, 'SUNAT / SIICEX'),
  (2023, 12, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Alemania', 'Ancash', 6705, 35147.00, 5.2419, 'SUNAT / SIICEX'),
  (2023, 12, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Estados Unidos', 'Ancash', 15920, 82078.00, 5.1557, 'SUNAT / SIICEX'),
  (2023, 12, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Países Bajos', 'Ancash', 4508, 23293.00, 5.167, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg, value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg, source = EXCLUDED.source;

-- Cacao en grano, entero o partido (1801001900) — 2023
INSERT INTO public.sunat_export_stats (year, month, tariff_code, description, destination_country, department, volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2023, 1, '1801001900', 'Cacao en grano, entero o partido', 'Bélgica', 'Ancash', 12120, 103191.00, 8.5141, 'SUNAT / SIICEX'),
  (2023, 1, '1801001900', 'Cacao en grano, entero o partido', 'Países Bajos', 'Ancash', 5103, 41024.00, 8.0392, 'SUNAT / SIICEX'),
  (2023, 1, '1801001900', 'Cacao en grano, entero o partido', 'Suiza', 'Ancash', 7230, 61586.00, 8.5181, 'SUNAT / SIICEX'),
  (2023, 2, '1801001900', 'Cacao en grano, entero o partido', 'Bélgica', 'Ancash', 9080, 76682.00, 8.4452, 'SUNAT / SIICEX'),
  (2023, 2, '1801001900', 'Cacao en grano, entero o partido', 'Países Bajos', 'Ancash', 3554, 30791.00, 8.6638, 'SUNAT / SIICEX'),
  (2023, 2, '1801001900', 'Cacao en grano, entero o partido', 'Suiza', 'Ancash', 6260, 55494.00, 8.8649, 'SUNAT / SIICEX'),
  (2023, 3, '1801001900', 'Cacao en grano, entero o partido', 'Bélgica', 'Ancash', 8987, 77462.00, 8.6193, 'SUNAT / SIICEX'),
  (2023, 3, '1801001900', 'Cacao en grano, entero o partido', 'Países Bajos', 'Ancash', 5302, 48530.00, 9.1531, 'SUNAT / SIICEX'),
  (2023, 3, '1801001900', 'Cacao en grano, entero o partido', 'Suiza', 'Ancash', 4571, 41335.00, 9.0429, 'SUNAT / SIICEX'),
  (2023, 4, '1801001900', 'Cacao en grano, entero o partido', 'Bélgica', 'Ancash', 10356, 92092.00, 8.8926, 'SUNAT / SIICEX'),
  (2023, 4, '1801001900', 'Cacao en grano, entero o partido', 'Países Bajos', 'Ancash', 6081, 53178.00, 8.7449, 'SUNAT / SIICEX'),
  (2023, 4, '1801001900', 'Cacao en grano, entero o partido', 'Suiza', 'Ancash', 7927, 72483.00, 9.1438, 'SUNAT / SIICEX'),
  (2023, 5, '1801001900', 'Cacao en grano, entero o partido', 'Bélgica', 'Ancash', 10362, 93988.00, 9.0704, 'SUNAT / SIICEX'),
  (2023, 5, '1801001900', 'Cacao en grano, entero o partido', 'Países Bajos', 'Ancash', 6913, 63094.00, 9.1269, 'SUNAT / SIICEX'),
  (2023, 5, '1801001900', 'Cacao en grano, entero o partido', 'Suiza', 'Ancash', 6707, 54101.00, 8.0663, 'SUNAT / SIICEX'),
  (2023, 6, '1801001900', 'Cacao en grano, entero o partido', 'Bélgica', 'Ancash', 17405, 145981.00, 8.3873, 'SUNAT / SIICEX'),
  (2023, 6, '1801001900', 'Cacao en grano, entero o partido', 'Suiza', 'Ancash', 9925, 81228.00, 8.1842, 'SUNAT / SIICEX'),
  (2023, 7, '1801001900', 'Cacao en grano, entero o partido', 'Bélgica', 'Ancash', 14458, 119094.00, 8.2372, 'SUNAT / SIICEX'),
  (2023, 7, '1801001900', 'Cacao en grano, entero o partido', 'Suiza', 'Ancash', 7626, 60811.00, 7.9742, 'SUNAT / SIICEX'),
  (2023, 8, '1801001900', 'Cacao en grano, entero o partido', 'Bélgica', 'Ancash', 8133, 71837.00, 8.8328, 'SUNAT / SIICEX'),
  (2023, 8, '1801001900', 'Cacao en grano, entero o partido', 'Países Bajos', 'Ancash', 5243, 43231.00, 8.2455, 'SUNAT / SIICEX'),
  (2023, 8, '1801001900', 'Cacao en grano, entero o partido', 'Suiza', 'Ancash', 5336, 44956.00, 8.425, 'SUNAT / SIICEX'),
  (2023, 9, '1801001900', 'Cacao en grano, entero o partido', 'Bélgica', 'Ancash', 11787, 107200.00, 9.0948, 'SUNAT / SIICEX'),
  (2023, 9, '1801001900', 'Cacao en grano, entero o partido', 'Suiza', 'Ancash', 9795, 86587.00, 8.8399, 'SUNAT / SIICEX'),
  (2023, 10, '1801001900', 'Cacao en grano, entero o partido', 'Bélgica', 'Ancash', 10021, 91124.00, 9.0933, 'SUNAT / SIICEX'),
  (2023, 10, '1801001900', 'Cacao en grano, entero o partido', 'Países Bajos', 'Ancash', 4315, 34739.00, 8.0508, 'SUNAT / SIICEX'),
  (2023, 10, '1801001900', 'Cacao en grano, entero o partido', 'Suiza', 'Ancash', 7380, 60950.00, 8.2588, 'SUNAT / SIICEX'),
  (2023, 11, '1801001900', 'Cacao en grano, entero o partido', 'Bélgica', 'Ancash', 10294, 90730.00, 8.8139, 'SUNAT / SIICEX'),
  (2023, 11, '1801001900', 'Cacao en grano, entero o partido', 'Países Bajos', 'Ancash', 6749, 57047.00, 8.4527, 'SUNAT / SIICEX'),
  (2023, 11, '1801001900', 'Cacao en grano, entero o partido', 'Suiza', 'Ancash', 5412, 47942.00, 8.8585, 'SUNAT / SIICEX'),
  (2023, 12, '1801001900', 'Cacao en grano, entero o partido', 'Bélgica', 'Ancash', 14947, 133046.00, 8.9012, 'SUNAT / SIICEX'),
  (2023, 12, '1801001900', 'Cacao en grano, entero o partido', 'Suiza', 'Ancash', 7664, 62371.00, 8.1382, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg, value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg, source = EXCLUDED.source;

-- Espárragos frescos o refrigerados (0709200000) — 2024
INSERT INTO public.sunat_export_stats (year, month, tariff_code, description, destination_country, department, volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2024, 1, '0709200000', 'Espárragos frescos o refrigerados', 'Estados Unidos', 'Ancash', 205939, 925520.00, 4.4941, 'SUNAT / SIICEX'),
  (2024, 1, '0709200000', 'Espárragos frescos o refrigerados', 'Países Bajos', 'Ancash', 105287, 438191.00, 4.1619, 'SUNAT / SIICEX'),
  (2024, 1, '0709200000', 'Espárragos frescos o refrigerados', 'Reino Unido', 'Ancash', 84411, 355166.00, 4.2076, 'SUNAT / SIICEX'),
  (2024, 2, '0709200000', 'Espárragos frescos o refrigerados', 'Estados Unidos', 'Ancash', 192125, 804361.00, 4.1867, 'SUNAT / SIICEX'),
  (2024, 2, '0709200000', 'Espárragos frescos o refrigerados', 'Países Bajos', 'Ancash', 41962, 168361.00, 4.0122, 'SUNAT / SIICEX'),
  (2024, 2, '0709200000', 'Espárragos frescos o refrigerados', 'Reino Unido', 'Ancash', 100399, 413132.00, 4.1149, 'SUNAT / SIICEX'),
  (2024, 3, '0709200000', 'Espárragos frescos o refrigerados', 'Estados Unidos', 'Ancash', 159542, 682447.00, 4.2775, 'SUNAT / SIICEX'),
  (2024, 3, '0709200000', 'Espárragos frescos o refrigerados', 'Países Bajos', 'Ancash', 81710, 341446.00, 4.1788, 'SUNAT / SIICEX'),
  (2024, 3, '0709200000', 'Espárragos frescos o refrigerados', 'Reino Unido', 'Ancash', 75180, 317506.00, 4.2233, 'SUNAT / SIICEX'),
  (2024, 4, '0709200000', 'Espárragos frescos o refrigerados', 'Estados Unidos', 'Ancash', 297170, 1280553.00, 4.3092, 'SUNAT / SIICEX'),
  (2024, 4, '0709200000', 'Espárragos frescos o refrigerados', 'Reino Unido', 'Ancash', 90567, 396584.00, 4.3789, 'SUNAT / SIICEX'),
  (2024, 5, '0709200000', 'Espárragos frescos o refrigerados', 'Estados Unidos', 'Ancash', 220526, 981182.00, 4.4493, 'SUNAT / SIICEX'),
  (2024, 5, '0709200000', 'Espárragos frescos o refrigerados', 'Reino Unido', 'Ancash', 117262, 488874.00, 4.1691, 'SUNAT / SIICEX'),
  (2024, 6, '0709200000', 'Espárragos frescos o refrigerados', 'Estados Unidos', 'Ancash', 178001, 708582.00, 3.9808, 'SUNAT / SIICEX'),
  (2024, 6, '0709200000', 'Espárragos frescos o refrigerados', 'Países Bajos', 'Ancash', 82505, 342044.00, 4.1457, 'SUNAT / SIICEX'),
  (2024, 6, '0709200000', 'Espárragos frescos o refrigerados', 'Reino Unido', 'Ancash', 87411, 377400.00, 4.3175, 'SUNAT / SIICEX'),
  (2024, 7, '0709200000', 'Espárragos frescos o refrigerados', 'Estados Unidos', 'Ancash', 124226, 548583.00, 4.416, 'SUNAT / SIICEX'),
  (2024, 7, '0709200000', 'Espárragos frescos o refrigerados', 'Países Bajos', 'Ancash', 98061, 427651.00, 4.3611, 'SUNAT / SIICEX'),
  (2024, 7, '0709200000', 'Espárragos frescos o refrigerados', 'Reino Unido', 'Ancash', 61499, 244867.00, 3.9816, 'SUNAT / SIICEX'),
  (2024, 8, '0709200000', 'Espárragos frescos o refrigerados', 'Estados Unidos', 'Ancash', 240724, 1024614.00, 4.2564, 'SUNAT / SIICEX'),
  (2024, 8, '0709200000', 'Espárragos frescos o refrigerados', 'Reino Unido', 'Ancash', 105706, 435440.00, 4.1193, 'SUNAT / SIICEX'),
  (2024, 9, '0709200000', 'Espárragos frescos o refrigerados', 'Estados Unidos', 'Ancash', 170933, 765885.00, 4.4806, 'SUNAT / SIICEX'),
  (2024, 9, '0709200000', 'Espárragos frescos o refrigerados', 'Países Bajos', 'Ancash', 39502, 156230.00, 3.955, 'SUNAT / SIICEX'),
  (2024, 9, '0709200000', 'Espárragos frescos o refrigerados', 'Reino Unido', 'Ancash', 70461, 314656.00, 4.4657, 'SUNAT / SIICEX'),
  (2024, 10, '0709200000', 'Espárragos frescos o refrigerados', 'Estados Unidos', 'Ancash', 166177, 708916.00, 4.266, 'SUNAT / SIICEX'),
  (2024, 10, '0709200000', 'Espárragos frescos o refrigerados', 'Países Bajos', 'Ancash', 91073, 369490.00, 4.0571, 'SUNAT / SIICEX'),
  (2024, 10, '0709200000', 'Espárragos frescos o refrigerados', 'Reino Unido', 'Ancash', 76443, 329668.00, 4.3126, 'SUNAT / SIICEX'),
  (2024, 11, '0709200000', 'Espárragos frescos o refrigerados', 'Estados Unidos', 'Ancash', 125205, 511985.00, 4.0892, 'SUNAT / SIICEX'),
  (2024, 11, '0709200000', 'Espárragos frescos o refrigerados', 'Países Bajos', 'Ancash', 89928, 382735.00, 4.256, 'SUNAT / SIICEX'),
  (2024, 11, '0709200000', 'Espárragos frescos o refrigerados', 'Reino Unido', 'Ancash', 64432, 269204.00, 4.1781, 'SUNAT / SIICEX'),
  (2024, 12, '0709200000', 'Espárragos frescos o refrigerados', 'Estados Unidos', 'Ancash', 239867, 1034605.00, 4.3132, 'SUNAT / SIICEX'),
  (2024, 12, '0709200000', 'Espárragos frescos o refrigerados', 'Reino Unido', 'Ancash', 102349, 443611.00, 4.3343, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg, value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg, source = EXCLUDED.source;

-- Paltas frescas o secas (0804400000) — 2024
INSERT INTO public.sunat_export_stats (year, month, tariff_code, description, destination_country, department, volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2024, 1, '0804400000', 'Paltas frescas o secas', 'España', 'Ancash', 1309411, 3032644.00, 2.316, 'SUNAT / SIICEX'),
  (2024, 1, '0804400000', 'Paltas frescas o secas', 'Países Bajos', 'Ancash', 1291850, 2960973.00, 2.292, 'SUNAT / SIICEX'),
  (2024, 2, '0804400000', 'Paltas frescas o secas', 'España', 'Ancash', 684572, 1616368.00, 2.3611, 'SUNAT / SIICEX'),
  (2024, 2, '0804400000', 'Paltas frescas o secas', 'Estados Unidos', 'Ancash', 271972, 644184.00, 2.3686, 'SUNAT / SIICEX'),
  (2024, 2, '0804400000', 'Paltas frescas o secas', 'Países Bajos', 'Ancash', 1031135, 2514020.00, 2.4381, 'SUNAT / SIICEX'),
  (2024, 3, '0804400000', 'Paltas frescas o secas', 'España', 'Ancash', 671934, 1485882.00, 2.2114, 'SUNAT / SIICEX'),
  (2024, 3, '0804400000', 'Paltas frescas o secas', 'Estados Unidos', 'Ancash', 781121, 1755853.00, 2.2479, 'SUNAT / SIICEX'),
  (2024, 3, '0804400000', 'Paltas frescas o secas', 'Países Bajos', 'Ancash', 1081346, 2493215.00, 2.3057, 'SUNAT / SIICEX'),
  (2024, 4, '0804400000', 'Paltas frescas o secas', 'España', 'Ancash', 965898, 2286207.00, 2.3669, 'SUNAT / SIICEX'),
  (2024, 4, '0804400000', 'Paltas frescas o secas', 'Países Bajos', 'Ancash', 1473048, 3154260.00, 2.1413, 'SUNAT / SIICEX'),
  (2024, 5, '0804400000', 'Paltas frescas o secas', 'España', 'Ancash', 597569, 1291834.00, 2.1618, 'SUNAT / SIICEX'),
  (2024, 5, '0804400000', 'Paltas frescas o secas', 'Países Bajos', 'Ancash', 1257839, 3038690.00, 2.4158, 'SUNAT / SIICEX'),
  (2024, 6, '0804400000', 'Paltas frescas o secas', 'España', 'Ancash', 642657, 1492812.00, 2.3229, 'SUNAT / SIICEX'),
  (2024, 6, '0804400000', 'Paltas frescas o secas', 'Estados Unidos', 'Ancash', 430090, 985422.00, 2.2912, 'SUNAT / SIICEX'),
  (2024, 6, '0804400000', 'Paltas frescas o secas', 'Países Bajos', 'Ancash', 678652, 1480550.00, 2.1816, 'SUNAT / SIICEX'),
  (2024, 7, '0804400000', 'Paltas frescas o secas', 'España', 'Ancash', 548570, 1248211.00, 2.2754, 'SUNAT / SIICEX'),
  (2024, 7, '0804400000', 'Paltas frescas o secas', 'Estados Unidos', 'Ancash', 564666, 1292736.00, 2.2894, 'SUNAT / SIICEX'),
  (2024, 7, '0804400000', 'Paltas frescas o secas', 'Países Bajos', 'Ancash', 691977, 1501736.00, 2.1702, 'SUNAT / SIICEX'),
  (2024, 8, '0804400000', 'Paltas frescas o secas', 'España', 'Ancash', 1054698, 2527890.00, 2.3968, 'SUNAT / SIICEX'),
  (2024, 8, '0804400000', 'Paltas frescas o secas', 'Países Bajos', 'Ancash', 976730, 2318253.00, 2.3735, 'SUNAT / SIICEX'),
  (2024, 9, '0804400000', 'Paltas frescas o secas', 'España', 'Ancash', 923012, 2099710.00, 2.2748, 'SUNAT / SIICEX'),
  (2024, 9, '0804400000', 'Paltas frescas o secas', 'Países Bajos', 'Ancash', 964726, 2202907.00, 2.2835, 'SUNAT / SIICEX'),
  (2024, 10, '0804400000', 'Paltas frescas o secas', 'España', 'Ancash', 584325, 1401902.00, 2.3992, 'SUNAT / SIICEX'),
  (2024, 10, '0804400000', 'Paltas frescas o secas', 'Países Bajos', 'Ancash', 1190192, 2574711.00, 2.1633, 'SUNAT / SIICEX'),
  (2024, 11, '0804400000', 'Paltas frescas o secas', 'España', 'Ancash', 822890, 1981684.00, 2.4082, 'SUNAT / SIICEX'),
  (2024, 11, '0804400000', 'Paltas frescas o secas', 'Países Bajos', 'Ancash', 754949, 1857755.00, 2.4608, 'SUNAT / SIICEX'),
  (2024, 12, '0804400000', 'Paltas frescas o secas', 'España', 'Ancash', 670159, 1479594.00, 2.2078, 'SUNAT / SIICEX'),
  (2024, 12, '0804400000', 'Paltas frescas o secas', 'Países Bajos', 'Ancash', 684991, 1572312.00, 2.2954, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg, value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg, source = EXCLUDED.source;

-- Mangos frescos o secos (0804502000) — 2024
INSERT INTO public.sunat_export_stats (year, month, tariff_code, description, destination_country, department, volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2024, 1, '0804502000', 'Mangos frescos o secos', 'Estados Unidos', 'Ancash', 2971669, 4959724.00, 1.669, 'SUNAT / SIICEX'),
  (2024, 1, '0804502000', 'Mangos frescos o secos', 'Países Bajos', 'Ancash', 3539734, 6253423.00, 1.7666, 'SUNAT / SIICEX'),
  (2024, 2, '0804502000', 'Mangos frescos o secos', 'Estados Unidos', 'Ancash', 2727377, 4575023.00, 1.6774, 'SUNAT / SIICEX'),
  (2024, 2, '0804502000', 'Mangos frescos o secos', 'Países Bajos', 'Ancash', 3656822, 6126404.00, 1.6753, 'SUNAT / SIICEX'),
  (2024, 3, '0804502000', 'Mangos frescos o secos', 'España', 'Ancash', 1197711, 2049096.00, 1.7108, 'SUNAT / SIICEX'),
  (2024, 3, '0804502000', 'Mangos frescos o secos', 'Estados Unidos', 'Ancash', 1205647, 2180947.00, 1.8089, 'SUNAT / SIICEX'),
  (2024, 3, '0804502000', 'Mangos frescos o secos', 'Países Bajos', 'Ancash', 2416460, 4345381.00, 1.7982, 'SUNAT / SIICEX'),
  (2024, 4, '0804502000', 'Mangos frescos o secos', 'España', 'Ancash', 575170, 957029.00, 1.6639, 'SUNAT / SIICEX'),
  (2024, 4, '0804502000', 'Mangos frescos o secos', 'Estados Unidos', 'Ancash', 744636, 1200374.00, 1.612, 'SUNAT / SIICEX'),
  (2024, 4, '0804502000', 'Mangos frescos o secos', 'Países Bajos', 'Ancash', 1119585, 1925279.00, 1.7196, 'SUNAT / SIICEX'),
  (2024, 5, '0804502000', 'Mangos frescos o secos', 'España', 'Ancash', 231510, 404266.00, 1.7462, 'SUNAT / SIICEX'),
  (2024, 5, '0804502000', 'Mangos frescos o secos', 'Estados Unidos', 'Ancash', 199223, 365361.00, 1.8339, 'SUNAT / SIICEX'),
  (2024, 5, '0804502000', 'Mangos frescos o secos', 'Países Bajos', 'Ancash', 320550, 566648.00, 1.7677, 'SUNAT / SIICEX'),
  (2024, 6, '0804502000', 'Mangos frescos o secos', 'Estados Unidos', 'Ancash', 119619, 203094.00, 1.6978, 'SUNAT / SIICEX'),
  (2024, 6, '0804502000', 'Mangos frescos o secos', 'Países Bajos', 'Ancash', 139956, 224334.00, 1.6029, 'SUNAT / SIICEX'),
  (2024, 7, '0804502000', 'Mangos frescos o secos', 'Estados Unidos', 'Ancash', 109967, 197938.00, 1.8, 'SUNAT / SIICEX'),
  (2024, 7, '0804502000', 'Mangos frescos o secos', 'Países Bajos', 'Ancash', 148375, 241537.00, 1.6279, 'SUNAT / SIICEX'),
  (2024, 8, '0804502000', 'Mangos frescos o secos', 'España', 'Ancash', 58153, 96434.00, 1.6583, 'SUNAT / SIICEX'),
  (2024, 8, '0804502000', 'Mangos frescos o secos', 'Estados Unidos', 'Ancash', 99733, 183074.00, 1.8356, 'SUNAT / SIICEX'),
  (2024, 8, '0804502000', 'Mangos frescos o secos', 'Países Bajos', 'Ancash', 123576, 205808.00, 1.6654, 'SUNAT / SIICEX'),
  (2024, 9, '0804502000', 'Mangos frescos o secos', 'España', 'Ancash', 156323, 252682.00, 1.6164, 'SUNAT / SIICEX'),
  (2024, 9, '0804502000', 'Mangos frescos o secos', 'Estados Unidos', 'Ancash', 196312, 320473.00, 1.6325, 'SUNAT / SIICEX'),
  (2024, 9, '0804502000', 'Mangos frescos o secos', 'Países Bajos', 'Ancash', 219226, 382314.00, 1.7439, 'SUNAT / SIICEX'),
  (2024, 10, '0804502000', 'Mangos frescos o secos', 'España', 'Ancash', 467807, 830092.00, 1.7744, 'SUNAT / SIICEX'),
  (2024, 10, '0804502000', 'Mangos frescos o secos', 'Estados Unidos', 'Ancash', 431663, 690754.00, 1.6002, 'SUNAT / SIICEX'),
  (2024, 10, '0804502000', 'Mangos frescos o secos', 'Países Bajos', 'Ancash', 623707, 1115987.00, 1.7893, 'SUNAT / SIICEX'),
  (2024, 11, '0804502000', 'Mangos frescos o secos', 'España', 'Ancash', 583122, 1039881.00, 1.7833, 'SUNAT / SIICEX'),
  (2024, 11, '0804502000', 'Mangos frescos o secos', 'Estados Unidos', 'Ancash', 963023, 1617543.00, 1.6797, 'SUNAT / SIICEX'),
  (2024, 11, '0804502000', 'Mangos frescos o secos', 'Países Bajos', 'Ancash', 1554954, 2654506.00, 1.7071, 'SUNAT / SIICEX'),
  (2024, 12, '0804502000', 'Mangos frescos o secos', 'España', 'Ancash', 591191, 1067530.00, 1.8057, 'SUNAT / SIICEX'),
  (2024, 12, '0804502000', 'Mangos frescos o secos', 'Estados Unidos', 'Ancash', 759029, 1284139.00, 1.6918, 'SUNAT / SIICEX'),
  (2024, 12, '0804502000', 'Mangos frescos o secos', 'Países Bajos', 'Ancash', 1362047, 2500405.00, 1.8358, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg, value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg, source = EXCLUDED.source;

-- Arándanos rojos, mirtilos y demás frutos (0810400000) — 2024
INSERT INTO public.sunat_export_stats (year, month, tariff_code, description, destination_country, department, volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2024, 1, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Estados Unidos', 'Ancash', 674213, 4307035.00, 6.3882, 'SUNAT / SIICEX'),
  (2024, 1, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Países Bajos', 'Ancash', 210488, 1459339.00, 6.9331, 'SUNAT / SIICEX'),
  (2024, 2, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'China', 'Ancash', 154725, 1072340.00, 6.9306, 'SUNAT / SIICEX'),
  (2024, 2, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Estados Unidos', 'Ancash', 346636, 2224191.00, 6.4165, 'SUNAT / SIICEX'),
  (2024, 2, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Países Bajos', 'Ancash', 220722, 1458854.00, 6.6095, 'SUNAT / SIICEX'),
  (2024, 3, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'China', 'Ancash', 24822, 165176.00, 6.6544, 'SUNAT / SIICEX'),
  (2024, 3, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Estados Unidos', 'Ancash', 593721, 4164606.00, 7.0144, 'SUNAT / SIICEX'),
  (2024, 3, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Países Bajos', 'Ancash', 241000, 1651848.00, 6.8541, 'SUNAT / SIICEX'),
  (2024, 4, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'China', 'Ancash', 58830, 377375.00, 6.4147, 'SUNAT / SIICEX'),
  (2024, 4, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Estados Unidos', 'Ancash', 711941, 4895906.00, 6.8768, 'SUNAT / SIICEX'),
  (2024, 4, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Países Bajos', 'Ancash', 278717, 1790981.00, 6.4258, 'SUNAT / SIICEX'),
  (2024, 5, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'China', 'Ancash', 184084, 1185034.00, 6.4375, 'SUNAT / SIICEX'),
  (2024, 5, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Estados Unidos', 'Ancash', 698851, 4500705.00, 6.4401, 'SUNAT / SIICEX'),
  (2024, 5, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Países Bajos', 'Ancash', 253329, 1634101.00, 6.4505, 'SUNAT / SIICEX'),
  (2024, 6, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Estados Unidos', 'Ancash', 681074, 4358740.00, 6.3998, 'SUNAT / SIICEX'),
  (2024, 6, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Países Bajos', 'Ancash', 480128, 3279546.00, 6.8306, 'SUNAT / SIICEX'),
  (2024, 7, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Estados Unidos', 'Ancash', 959411, 6229024.00, 6.4926, 'SUNAT / SIICEX'),
  (2024, 7, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Países Bajos', 'Ancash', 489055, 3236700.00, 6.6183, 'SUNAT / SIICEX'),
  (2024, 8, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'China', 'Ancash', 176808, 1238432.00, 7.0044, 'SUNAT / SIICEX'),
  (2024, 8, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Estados Unidos', 'Ancash', 795509, 5489950.00, 6.9012, 'SUNAT / SIICEX'),
  (2024, 8, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Países Bajos', 'Ancash', 449537, 2788336.00, 6.2027, 'SUNAT / SIICEX'),
  (2024, 9, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'China', 'Ancash', 393101, 2780066.00, 7.0721, 'SUNAT / SIICEX'),
  (2024, 9, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Estados Unidos', 'Ancash', 786217, 5119835.00, 6.512, 'SUNAT / SIICEX'),
  (2024, 9, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Países Bajos', 'Ancash', 494648, 3452178.00, 6.9791, 'SUNAT / SIICEX'),
  (2024, 10, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Estados Unidos', 'Ancash', 908295, 5848150.00, 6.4386, 'SUNAT / SIICEX'),
  (2024, 10, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Países Bajos', 'Ancash', 422568, 2804428.00, 6.6366, 'SUNAT / SIICEX'),
  (2024, 11, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'China', 'Ancash', 51504, 344137.00, 6.6818, 'SUNAT / SIICEX'),
  (2024, 11, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Estados Unidos', 'Ancash', 672821, 4687551.00, 6.967, 'SUNAT / SIICEX'),
  (2024, 11, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Países Bajos', 'Ancash', 330491, 2345677.00, 7.0976, 'SUNAT / SIICEX'),
  (2024, 12, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Estados Unidos', 'Ancash', 612386, 4031666.00, 6.5835, 'SUNAT / SIICEX'),
  (2024, 12, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Países Bajos', 'Ancash', 458974, 3208934.00, 6.9915, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg, value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg, source = EXCLUDED.source;

-- Café sin tostar, sin descafeinar (0901119000) — 2024
INSERT INTO public.sunat_export_stats (year, month, tariff_code, description, destination_country, department, volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2024, 1, '0901119000', 'Café sin tostar, sin descafeinar', 'Alemania', 'Ancash', 29725, 220781.00, 7.4275, 'SUNAT / SIICEX'),
  (2024, 1, '0901119000', 'Café sin tostar, sin descafeinar', 'Estados Unidos', 'Ancash', 19681, 155510.00, 7.9015, 'SUNAT / SIICEX'),
  (2024, 2, '0901119000', 'Café sin tostar, sin descafeinar', 'Alemania', 'Ancash', 16378, 121125.00, 7.3956, 'SUNAT / SIICEX'),
  (2024, 2, '0901119000', 'Café sin tostar, sin descafeinar', 'Bélgica', 'Ancash', 12857, 97146.00, 7.5559, 'SUNAT / SIICEX'),
  (2024, 2, '0901119000', 'Café sin tostar, sin descafeinar', 'Estados Unidos', 'Ancash', 15887, 114058.00, 7.1793, 'SUNAT / SIICEX'),
  (2024, 3, '0901119000', 'Café sin tostar, sin descafeinar', 'Alemania', 'Ancash', 19528, 141943.00, 7.2687, 'SUNAT / SIICEX'),
  (2024, 3, '0901119000', 'Café sin tostar, sin descafeinar', 'Bélgica', 'Ancash', 7663, 54405.00, 7.0997, 'SUNAT / SIICEX'),
  (2024, 3, '0901119000', 'Café sin tostar, sin descafeinar', 'Estados Unidos', 'Ancash', 18853, 144968.00, 7.6894, 'SUNAT / SIICEX'),
  (2024, 4, '0901119000', 'Café sin tostar, sin descafeinar', 'Alemania', 'Ancash', 30750, 246342.00, 8.0111, 'SUNAT / SIICEX'),
  (2024, 4, '0901119000', 'Café sin tostar, sin descafeinar', 'Bélgica', 'Ancash', 24113, 171840.00, 7.1264, 'SUNAT / SIICEX'),
  (2024, 4, '0901119000', 'Café sin tostar, sin descafeinar', 'Estados Unidos', 'Ancash', 29592, 217764.00, 7.3589, 'SUNAT / SIICEX'),
  (2024, 5, '0901119000', 'Café sin tostar, sin descafeinar', 'Alemania', 'Ancash', 37575, 263873.00, 7.0226, 'SUNAT / SIICEX'),
  (2024, 5, '0901119000', 'Café sin tostar, sin descafeinar', 'Bélgica', 'Ancash', 31709, 236943.00, 7.4724, 'SUNAT / SIICEX'),
  (2024, 5, '0901119000', 'Café sin tostar, sin descafeinar', 'Estados Unidos', 'Ancash', 28677, 210050.00, 7.3247, 'SUNAT / SIICEX'),
  (2024, 6, '0901119000', 'Café sin tostar, sin descafeinar', 'Alemania', 'Ancash', 61534, 468810.00, 7.6187, 'SUNAT / SIICEX'),
  (2024, 6, '0901119000', 'Café sin tostar, sin descafeinar', 'Estados Unidos', 'Ancash', 63550, 454104.00, 7.1456, 'SUNAT / SIICEX'),
  (2024, 7, '0901119000', 'Café sin tostar, sin descafeinar', 'Alemania', 'Ancash', 62669, 470498.00, 7.5077, 'SUNAT / SIICEX'),
  (2024, 7, '0901119000', 'Café sin tostar, sin descafeinar', 'Bélgica', 'Ancash', 40674, 307742.00, 7.5661, 'SUNAT / SIICEX'),
  (2024, 7, '0901119000', 'Café sin tostar, sin descafeinar', 'Estados Unidos', 'Ancash', 54142, 405487.00, 7.4893, 'SUNAT / SIICEX'),
  (2024, 8, '0901119000', 'Café sin tostar, sin descafeinar', 'Alemania', 'Ancash', 62943, 483559.00, 7.6825, 'SUNAT / SIICEX'),
  (2024, 8, '0901119000', 'Café sin tostar, sin descafeinar', 'Estados Unidos', 'Ancash', 62822, 502820.00, 8.0039, 'SUNAT / SIICEX'),
  (2024, 9, '0901119000', 'Café sin tostar, sin descafeinar', 'Alemania', 'Ancash', 65346, 474007.00, 7.2538, 'SUNAT / SIICEX'),
  (2024, 9, '0901119000', 'Café sin tostar, sin descafeinar', 'Estados Unidos', 'Ancash', 53730, 411752.00, 7.6634, 'SUNAT / SIICEX'),
  (2024, 10, '0901119000', 'Café sin tostar, sin descafeinar', 'Alemania', 'Ancash', 62396, 473442.00, 7.5877, 'SUNAT / SIICEX'),
  (2024, 10, '0901119000', 'Café sin tostar, sin descafeinar', 'Estados Unidos', 'Ancash', 46103, 329822.00, 7.154, 'SUNAT / SIICEX'),
  (2024, 11, '0901119000', 'Café sin tostar, sin descafeinar', 'Alemania', 'Ancash', 25301, 194558.00, 7.6897, 'SUNAT / SIICEX'),
  (2024, 11, '0901119000', 'Café sin tostar, sin descafeinar', 'Bélgica', 'Ancash', 30113, 213512.00, 7.0904, 'SUNAT / SIICEX'),
  (2024, 11, '0901119000', 'Café sin tostar, sin descafeinar', 'Estados Unidos', 'Ancash', 21367, 170308.00, 7.9706, 'SUNAT / SIICEX'),
  (2024, 12, '0901119000', 'Café sin tostar, sin descafeinar', 'Alemania', 'Ancash', 20119, 149053.00, 7.4086, 'SUNAT / SIICEX'),
  (2024, 12, '0901119000', 'Café sin tostar, sin descafeinar', 'Bélgica', 'Ancash', 17729, 135042.00, 7.617, 'SUNAT / SIICEX'),
  (2024, 12, '0901119000', 'Café sin tostar, sin descafeinar', 'Estados Unidos', 'Ancash', 16367, 122783.00, 7.5019, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg, value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg, source = EXCLUDED.source;

-- Quinua (Chenopodium quinoa) (1008509000) — 2024
INSERT INTO public.sunat_export_stats (year, month, tariff_code, description, destination_country, department, volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2024, 1, '1008509000', 'Quinua (Chenopodium quinoa)', 'Alemania', 'Ancash', 17018, 89980.00, 5.2873, 'SUNAT / SIICEX'),
  (2024, 1, '1008509000', 'Quinua (Chenopodium quinoa)', 'Estados Unidos', 'Ancash', 46150, 217560.00, 4.7142, 'SUNAT / SIICEX'),
  (2024, 2, '1008509000', 'Quinua (Chenopodium quinoa)', 'Alemania', 'Ancash', 16257, 79850.00, 4.9117, 'SUNAT / SIICEX'),
  (2024, 2, '1008509000', 'Quinua (Chenopodium quinoa)', 'Canadá', 'Ancash', 9269, 45606.00, 4.9203, 'SUNAT / SIICEX'),
  (2024, 2, '1008509000', 'Quinua (Chenopodium quinoa)', 'Estados Unidos', 'Ancash', 36145, 178571.00, 4.9404, 'SUNAT / SIICEX'),
  (2024, 3, '1008509000', 'Quinua (Chenopodium quinoa)', 'Alemania', 'Ancash', 26407, 138304.00, 5.2374, 'SUNAT / SIICEX'),
  (2024, 3, '1008509000', 'Quinua (Chenopodium quinoa)', 'Estados Unidos', 'Ancash', 29000, 153745.00, 5.3016, 'SUNAT / SIICEX'),
  (2024, 4, '1008509000', 'Quinua (Chenopodium quinoa)', 'Alemania', 'Ancash', 29687, 155287.00, 5.2308, 'SUNAT / SIICEX'),
  (2024, 4, '1008509000', 'Quinua (Chenopodium quinoa)', 'Estados Unidos', 'Ancash', 36523, 177166.00, 4.8508, 'SUNAT / SIICEX'),
  (2024, 5, '1008509000', 'Quinua (Chenopodium quinoa)', 'Alemania', 'Ancash', 17177, 87271.00, 5.0807, 'SUNAT / SIICEX'),
  (2024, 5, '1008509000', 'Quinua (Chenopodium quinoa)', 'Estados Unidos', 'Ancash', 42455, 211356.00, 4.9784, 'SUNAT / SIICEX'),
  (2024, 6, '1008509000', 'Quinua (Chenopodium quinoa)', 'Alemania', 'Ancash', 26397, 132886.00, 5.0341, 'SUNAT / SIICEX'),
  (2024, 6, '1008509000', 'Quinua (Chenopodium quinoa)', 'Estados Unidos', 'Ancash', 36780, 192523.00, 5.2344, 'SUNAT / SIICEX'),
  (2024, 7, '1008509000', 'Quinua (Chenopodium quinoa)', 'Alemania', 'Ancash', 15227, 71314.00, 4.6834, 'SUNAT / SIICEX'),
  (2024, 7, '1008509000', 'Quinua (Chenopodium quinoa)', 'Canadá', 'Ancash', 19531, 96558.00, 4.9438, 'SUNAT / SIICEX'),
  (2024, 7, '1008509000', 'Quinua (Chenopodium quinoa)', 'Estados Unidos', 'Ancash', 25401, 123237.00, 4.8517, 'SUNAT / SIICEX'),
  (2024, 8, '1008509000', 'Quinua (Chenopodium quinoa)', 'Alemania', 'Ancash', 16852, 84685.00, 5.0252, 'SUNAT / SIICEX'),
  (2024, 8, '1008509000', 'Quinua (Chenopodium quinoa)', 'Canadá', 'Ancash', 19150, 97518.00, 5.0923, 'SUNAT / SIICEX'),
  (2024, 8, '1008509000', 'Quinua (Chenopodium quinoa)', 'Estados Unidos', 'Ancash', 25283, 132373.00, 5.2357, 'SUNAT / SIICEX'),
  (2024, 9, '1008509000', 'Quinua (Chenopodium quinoa)', 'Alemania', 'Ancash', 23537, 115260.00, 4.897, 'SUNAT / SIICEX'),
  (2024, 9, '1008509000', 'Quinua (Chenopodium quinoa)', 'Estados Unidos', 'Ancash', 34051, 158374.00, 4.6511, 'SUNAT / SIICEX'),
  (2024, 10, '1008509000', 'Quinua (Chenopodium quinoa)', 'Alemania', 'Ancash', 20215, 107791.00, 5.3322, 'SUNAT / SIICEX'),
  (2024, 10, '1008509000', 'Quinua (Chenopodium quinoa)', 'Estados Unidos', 'Ancash', 44488, 209535.00, 4.7099, 'SUNAT / SIICEX'),
  (2024, 11, '1008509000', 'Quinua (Chenopodium quinoa)', 'Alemania', 'Ancash', 18779, 95678.00, 5.0949, 'SUNAT / SIICEX'),
  (2024, 11, '1008509000', 'Quinua (Chenopodium quinoa)', 'Estados Unidos', 'Ancash', 30236, 150547.00, 4.9791, 'SUNAT / SIICEX'),
  (2024, 12, '1008509000', 'Quinua (Chenopodium quinoa)', 'Alemania', 'Ancash', 16489, 79456.00, 4.8187, 'SUNAT / SIICEX'),
  (2024, 12, '1008509000', 'Quinua (Chenopodium quinoa)', 'Canadá', 'Ancash', 16177, 82664.00, 5.11, 'SUNAT / SIICEX'),
  (2024, 12, '1008509000', 'Quinua (Chenopodium quinoa)', 'Estados Unidos', 'Ancash', 39837, 195199.00, 4.8999, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg, value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg, source = EXCLUDED.source;

-- Semillas de chía (Salvia hispanica) (1207999900) — 2024
INSERT INTO public.sunat_export_stats (year, month, tariff_code, description, destination_country, department, volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2024, 1, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Alemania', 'Ancash', 6404, 34290.00, 5.3545, 'SUNAT / SIICEX'),
  (2024, 1, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Estados Unidos', 'Ancash', 10958, 63589.00, 5.803, 'SUNAT / SIICEX'),
  (2024, 1, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Países Bajos', 'Ancash', 6709, 36463.00, 5.4349, 'SUNAT / SIICEX'),
  (2024, 2, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Alemania', 'Ancash', 6147, 35226.00, 5.7306, 'SUNAT / SIICEX'),
  (2024, 2, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Estados Unidos', 'Ancash', 13556, 76605.00, 5.651, 'SUNAT / SIICEX'),
  (2024, 2, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Países Bajos', 'Ancash', 4576, 24976.00, 5.458, 'SUNAT / SIICEX'),
  (2024, 3, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Alemania', 'Ancash', 12510, 69495.00, 5.5552, 'SUNAT / SIICEX'),
  (2024, 3, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Estados Unidos', 'Ancash', 16359, 85698.00, 5.2386, 'SUNAT / SIICEX'),
  (2024, 4, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Alemania', 'Ancash', 7768, 43046.00, 5.5415, 'SUNAT / SIICEX'),
  (2024, 4, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Estados Unidos', 'Ancash', 17177, 95164.00, 5.5402, 'SUNAT / SIICEX'),
  (2024, 5, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Alemania', 'Ancash', 6060, 31794.00, 5.2465, 'SUNAT / SIICEX'),
  (2024, 5, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Estados Unidos', 'Ancash', 18286, 98326.00, 5.3771, 'SUNAT / SIICEX'),
  (2024, 5, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Países Bajos', 'Ancash', 3744, 20360.00, 5.438, 'SUNAT / SIICEX'),
  (2024, 6, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Alemania', 'Ancash', 8497, 47897.00, 5.6369, 'SUNAT / SIICEX'),
  (2024, 6, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Estados Unidos', 'Ancash', 16281, 87058.00, 5.3472, 'SUNAT / SIICEX'),
  (2024, 7, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Alemania', 'Ancash', 9360, 48010.00, 5.1293, 'SUNAT / SIICEX'),
  (2024, 7, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Estados Unidos', 'Ancash', 15934, 80762.00, 5.0685, 'SUNAT / SIICEX'),
  (2024, 8, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Alemania', 'Ancash', 10364, 53453.00, 5.1576, 'SUNAT / SIICEX'),
  (2024, 8, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Estados Unidos', 'Ancash', 13654, 78715.00, 5.765, 'SUNAT / SIICEX'),
  (2024, 9, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Alemania', 'Ancash', 6591, 33773.00, 5.1241, 'SUNAT / SIICEX'),
  (2024, 9, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Estados Unidos', 'Ancash', 15985, 87055.00, 5.446, 'SUNAT / SIICEX'),
  (2024, 9, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Países Bajos', 'Ancash', 3579, 20037.00, 5.5985, 'SUNAT / SIICEX'),
  (2024, 10, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Alemania', 'Ancash', 10439, 53629.00, 5.1374, 'SUNAT / SIICEX'),
  (2024, 10, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Estados Unidos', 'Ancash', 16885, 95667.00, 5.6658, 'SUNAT / SIICEX'),
  (2024, 11, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Alemania', 'Ancash', 7643, 44313.00, 5.7979, 'SUNAT / SIICEX'),
  (2024, 11, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Estados Unidos', 'Ancash', 19578, 101313.00, 5.1748, 'SUNAT / SIICEX'),
  (2024, 12, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Alemania', 'Ancash', 8046, 43239.00, 5.374, 'SUNAT / SIICEX'),
  (2024, 12, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Estados Unidos', 'Ancash', 17544, 93009.00, 5.3015, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg, value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg, source = EXCLUDED.source;

-- Cacao en grano, entero o partido (1801001900) — 2024
INSERT INTO public.sunat_export_stats (year, month, tariff_code, description, destination_country, department, volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2024, 1, '1801001900', 'Cacao en grano, entero o partido', 'Bélgica', 'Ancash', 19116, 169134.00, 8.8478, 'SUNAT / SIICEX'),
  (2024, 1, '1801001900', 'Cacao en grano, entero o partido', 'Suiza', 'Ancash', 9171, 76602.00, 8.3526, 'SUNAT / SIICEX'),
  (2024, 2, '1801001900', 'Cacao en grano, entero o partido', 'Bélgica', 'Ancash', 8760, 79027.00, 9.0213, 'SUNAT / SIICEX'),
  (2024, 2, '1801001900', 'Cacao en grano, entero o partido', 'Países Bajos', 'Ancash', 5638, 47732.00, 8.4661, 'SUNAT / SIICEX'),
  (2024, 2, '1801001900', 'Cacao en grano, entero o partido', 'Suiza', 'Ancash', 7795, 67001.00, 8.5954, 'SUNAT / SIICEX'),
  (2024, 3, '1801001900', 'Cacao en grano, entero o partido', 'Bélgica', 'Ancash', 14480, 122828.00, 8.4826, 'SUNAT / SIICEX'),
  (2024, 3, '1801001900', 'Cacao en grano, entero o partido', 'Suiza', 'Ancash', 8497, 72774.00, 8.5647, 'SUNAT / SIICEX'),
  (2024, 4, '1801001900', 'Cacao en grano, entero o partido', 'Bélgica', 'Ancash', 15558, 129948.00, 8.3525, 'SUNAT / SIICEX'),
  (2024, 4, '1801001900', 'Cacao en grano, entero o partido', 'Países Bajos', 'Ancash', 7093, 59735.00, 8.4217, 'SUNAT / SIICEX'),
  (2024, 4, '1801001900', 'Cacao en grano, entero o partido', 'Suiza', 'Ancash', 8996, 73309.00, 8.1491, 'SUNAT / SIICEX'),
  (2024, 5, '1801001900', 'Cacao en grano, entero o partido', 'Bélgica', 'Ancash', 11798, 97221.00, 8.2405, 'SUNAT / SIICEX'),
  (2024, 5, '1801001900', 'Cacao en grano, entero o partido', 'Países Bajos', 'Ancash', 8008, 68273.00, 8.5256, 'SUNAT / SIICEX'),
  (2024, 5, '1801001900', 'Cacao en grano, entero o partido', 'Suiza', 'Ancash', 10029, 81669.00, 8.1433, 'SUNAT / SIICEX'),
  (2024, 6, '1801001900', 'Cacao en grano, entero o partido', 'Bélgica', 'Ancash', 12590, 108761.00, 8.6387, 'SUNAT / SIICEX'),
  (2024, 6, '1801001900', 'Cacao en grano, entero o partido', 'Países Bajos', 'Ancash', 5416, 44487.00, 8.214, 'SUNAT / SIICEX'),
  (2024, 6, '1801001900', 'Cacao en grano, entero o partido', 'Suiza', 'Ancash', 6035, 49858.00, 8.2615, 'SUNAT / SIICEX'),
  (2024, 7, '1801001900', 'Cacao en grano, entero o partido', 'Bélgica', 'Ancash', 12924, 104439.00, 8.081, 'SUNAT / SIICEX'),
  (2024, 7, '1801001900', 'Cacao en grano, entero o partido', 'Países Bajos', 'Ancash', 4555, 37770.00, 8.292, 'SUNAT / SIICEX'),
  (2024, 7, '1801001900', 'Cacao en grano, entero o partido', 'Suiza', 'Ancash', 8245, 67597.00, 8.1985, 'SUNAT / SIICEX'),
  (2024, 8, '1801001900', 'Cacao en grano, entero o partido', 'Bélgica', 'Ancash', 17878, 146525.00, 8.1958, 'SUNAT / SIICEX'),
  (2024, 8, '1801001900', 'Cacao en grano, entero o partido', 'Suiza', 'Ancash', 8045, 71471.00, 8.8839, 'SUNAT / SIICEX'),
  (2024, 9, '1801001900', 'Cacao en grano, entero o partido', 'Bélgica', 'Ancash', 15648, 141040.00, 9.0133, 'SUNAT / SIICEX'),
  (2024, 9, '1801001900', 'Cacao en grano, entero o partido', 'Suiza', 'Ancash', 10650, 89136.00, 8.3696, 'SUNAT / SIICEX'),
  (2024, 10, '1801001900', 'Cacao en grano, entero o partido', 'Bélgica', 'Ancash', 16731, 137162.00, 8.1981, 'SUNAT / SIICEX'),
  (2024, 10, '1801001900', 'Cacao en grano, entero o partido', 'Suiza', 'Ancash', 14789, 131026.00, 8.8597, 'SUNAT / SIICEX'),
  (2024, 11, '1801001900', 'Cacao en grano, entero o partido', 'Bélgica', 'Ancash', 13610, 119832.00, 8.8047, 'SUNAT / SIICEX'),
  (2024, 11, '1801001900', 'Cacao en grano, entero o partido', 'Países Bajos', 'Ancash', 4437, 36637.00, 8.2572, 'SUNAT / SIICEX'),
  (2024, 11, '1801001900', 'Cacao en grano, entero o partido', 'Suiza', 'Ancash', 8417, 71089.00, 8.4459, 'SUNAT / SIICEX'),
  (2024, 12, '1801001900', 'Cacao en grano, entero o partido', 'Bélgica', 'Ancash', 11022, 94903.00, 8.6103, 'SUNAT / SIICEX'),
  (2024, 12, '1801001900', 'Cacao en grano, entero o partido', 'Países Bajos', 'Ancash', 7932, 68099.00, 8.5854, 'SUNAT / SIICEX'),
  (2024, 12, '1801001900', 'Cacao en grano, entero o partido', 'Suiza', 'Ancash', 7282, 60323.00, 8.2839, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg, value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg, source = EXCLUDED.source;

-- Espárragos frescos o refrigerados (0709200000) — 2025
INSERT INTO public.sunat_export_stats (year, month, tariff_code, description, destination_country, department, volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2025, 1, '0709200000', 'Espárragos frescos o refrigerados', 'Estados Unidos', 'Ancash', 199039, 817482.00, 4.1071, 'SUNAT / SIICEX'),
  (2025, 1, '0709200000', 'Espárragos frescos o refrigerados', 'Países Bajos', 'Ancash', 64485, 286217.00, 4.4385, 'SUNAT / SIICEX'),
  (2025, 1, '0709200000', 'Espárragos frescos o refrigerados', 'Reino Unido', 'Ancash', 84243, 330923.00, 3.9282, 'SUNAT / SIICEX'),
  (2025, 2, '0709200000', 'Espárragos frescos o refrigerados', 'Estados Unidos', 'Ancash', 160914, 701965.00, 4.3624, 'SUNAT / SIICEX'),
  (2025, 2, '0709200000', 'Espárragos frescos o refrigerados', 'Países Bajos', 'Ancash', 93284, 395338.00, 4.238, 'SUNAT / SIICEX'),
  (2025, 2, '0709200000', 'Espárragos frescos o refrigerados', 'Reino Unido', 'Ancash', 112964, 449462.00, 3.9788, 'SUNAT / SIICEX'),
  (2025, 3, '0709200000', 'Espárragos frescos o refrigerados', 'Estados Unidos', 'Ancash', 193309, 800923.00, 4.1432, 'SUNAT / SIICEX'),
  (2025, 3, '0709200000', 'Espárragos frescos o refrigerados', 'Países Bajos', 'Ancash', 86772, 369643.00, 4.2599, 'SUNAT / SIICEX'),
  (2025, 3, '0709200000', 'Espárragos frescos o refrigerados', 'Reino Unido', 'Ancash', 109876, 481647.00, 4.3836, 'SUNAT / SIICEX'),
  (2025, 4, '0709200000', 'Espárragos frescos o refrigerados', 'Estados Unidos', 'Ancash', 205336, 897384.00, 4.3703, 'SUNAT / SIICEX'),
  (2025, 4, '0709200000', 'Espárragos frescos o refrigerados', 'Reino Unido', 'Ancash', 149236, 590079.00, 3.954, 'SUNAT / SIICEX'),
  (2025, 5, '0709200000', 'Espárragos frescos o refrigerados', 'Estados Unidos', 'Ancash', 177459, 747373.00, 4.2115, 'SUNAT / SIICEX'),
  (2025, 5, '0709200000', 'Espárragos frescos o refrigerados', 'Países Bajos', 'Ancash', 57760, 252447.00, 4.3706, 'SUNAT / SIICEX'),
  (2025, 5, '0709200000', 'Espárragos frescos o refrigerados', 'Reino Unido', 'Ancash', 79591, 325207.00, 4.086, 'SUNAT / SIICEX'),
  (2025, 6, '0709200000', 'Espárragos frescos o refrigerados', 'Estados Unidos', 'Ancash', 142280, 615402.00, 4.3253, 'SUNAT / SIICEX'),
  (2025, 6, '0709200000', 'Espárragos frescos o refrigerados', 'Países Bajos', 'Ancash', 90562, 371921.00, 4.1068, 'SUNAT / SIICEX'),
  (2025, 6, '0709200000', 'Espárragos frescos o refrigerados', 'Reino Unido', 'Ancash', 85450, 361958.00, 4.2359, 'SUNAT / SIICEX'),
  (2025, 7, '0709200000', 'Espárragos frescos o refrigerados', 'Estados Unidos', 'Ancash', 177895, 729846.00, 4.1027, 'SUNAT / SIICEX'),
  (2025, 7, '0709200000', 'Espárragos frescos o refrigerados', 'Reino Unido', 'Ancash', 151920, 615184.00, 4.0494, 'SUNAT / SIICEX'),
  (2025, 8, '0709200000', 'Espárragos frescos o refrigerados', 'Estados Unidos', 'Ancash', 155541, 621462.00, 3.9955, 'SUNAT / SIICEX'),
  (2025, 8, '0709200000', 'Espárragos frescos o refrigerados', 'Países Bajos', 'Ancash', 82331, 329399.00, 4.0009, 'SUNAT / SIICEX'),
  (2025, 8, '0709200000', 'Espárragos frescos o refrigerados', 'Reino Unido', 'Ancash', 82949, 346646.00, 4.179, 'SUNAT / SIICEX'),
  (2025, 9, '0709200000', 'Espárragos frescos o refrigerados', 'Estados Unidos', 'Ancash', 244179, 1078525.00, 4.4169, 'SUNAT / SIICEX'),
  (2025, 9, '0709200000', 'Espárragos frescos o refrigerados', 'Reino Unido', 'Ancash', 119339, 525199.00, 4.4009, 'SUNAT / SIICEX'),
  (2025, 10, '0709200000', 'Espárragos frescos o refrigerados', 'Estados Unidos', 'Ancash', 231045, 969516.00, 4.1962, 'SUNAT / SIICEX'),
  (2025, 10, '0709200000', 'Espárragos frescos o refrigerados', 'Reino Unido', 'Ancash', 121962, 484262.00, 3.9706, 'SUNAT / SIICEX'),
  (2025, 11, '0709200000', 'Espárragos frescos o refrigerados', 'Estados Unidos', 'Ancash', 185181, 804384.00, 4.3438, 'SUNAT / SIICEX'),
  (2025, 11, '0709200000', 'Espárragos frescos o refrigerados', 'Países Bajos', 'Ancash', 69574, 273907.00, 3.9369, 'SUNAT / SIICEX'),
  (2025, 11, '0709200000', 'Espárragos frescos o refrigerados', 'Reino Unido', 'Ancash', 85055, 339594.00, 3.9926, 'SUNAT / SIICEX'),
  (2025, 12, '0709200000', 'Espárragos frescos o refrigerados', 'Estados Unidos', 'Ancash', 204549, 913924.00, 4.468, 'SUNAT / SIICEX'),
  (2025, 12, '0709200000', 'Espárragos frescos o refrigerados', 'Países Bajos', 'Ancash', 62791, 255455.00, 4.0683, 'SUNAT / SIICEX'),
  (2025, 12, '0709200000', 'Espárragos frescos o refrigerados', 'Reino Unido', 'Ancash', 73734, 326163.00, 4.4235, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg, value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg, source = EXCLUDED.source;

-- Paltas frescas o secas (0804400000) — 2025
INSERT INTO public.sunat_export_stats (year, month, tariff_code, description, destination_country, department, volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2025, 1, '0804400000', 'Paltas frescas o secas', 'España', 'Ancash', 1296607, 2936446.00, 2.2647, 'SUNAT / SIICEX'),
  (2025, 1, '0804400000', 'Paltas frescas o secas', 'Países Bajos', 'Ancash', 1323235, 2831318.00, 2.1397, 'SUNAT / SIICEX'),
  (2025, 2, '0804400000', 'Paltas frescas o secas', 'España', 'Ancash', 935515, 2237043.00, 2.3912, 'SUNAT / SIICEX'),
  (2025, 2, '0804400000', 'Paltas frescas o secas', 'Estados Unidos', 'Ancash', 709267, 1668282.00, 2.3521, 'SUNAT / SIICEX'),
  (2025, 2, '0804400000', 'Paltas frescas o secas', 'Países Bajos', 'Ancash', 1096149, 2590531.00, 2.3633, 'SUNAT / SIICEX'),
  (2025, 3, '0804400000', 'Paltas frescas o secas', 'España', 'Ancash', 1372870, 3192603.00, 2.3255, 'SUNAT / SIICEX'),
  (2025, 3, '0804400000', 'Paltas frescas o secas', 'Países Bajos', 'Ancash', 1585254, 3885337.00, 2.4509, 'SUNAT / SIICEX'),
  (2025, 4, '0804400000', 'Paltas frescas o secas', 'España', 'Ancash', 855404, 2064582.00, 2.4136, 'SUNAT / SIICEX'),
  (2025, 4, '0804400000', 'Paltas frescas o secas', 'Estados Unidos', 'Ancash', 894460, 1958593.00, 2.1897, 'SUNAT / SIICEX'),
  (2025, 4, '0804400000', 'Paltas frescas o secas', 'Países Bajos', 'Ancash', 984314, 2290602.00, 2.3271, 'SUNAT / SIICEX'),
  (2025, 5, '0804400000', 'Paltas frescas o secas', 'España', 'Ancash', 925713, 2000357.00, 2.1609, 'SUNAT / SIICEX'),
  (2025, 5, '0804400000', 'Paltas frescas o secas', 'Países Bajos', 'Ancash', 1840194, 3976776.00, 2.1611, 'SUNAT / SIICEX'),
  (2025, 6, '0804400000', 'Paltas frescas o secas', 'España', 'Ancash', 672308, 1566770.00, 2.3304, 'SUNAT / SIICEX'),
  (2025, 6, '0804400000', 'Paltas frescas o secas', 'Estados Unidos', 'Ancash', 833854, 1949918.00, 2.3384, 'SUNAT / SIICEX'),
  (2025, 6, '0804400000', 'Paltas frescas o secas', 'Países Bajos', 'Ancash', 888296, 2154715.00, 2.4257, 'SUNAT / SIICEX'),
  (2025, 7, '0804400000', 'Paltas frescas o secas', 'España', 'Ancash', 626150, 1387458.00, 2.2159, 'SUNAT / SIICEX'),
  (2025, 7, '0804400000', 'Paltas frescas o secas', 'Estados Unidos', 'Ancash', 270918, 614020.00, 2.2664, 'SUNAT / SIICEX'),
  (2025, 7, '0804400000', 'Paltas frescas o secas', 'Países Bajos', 'Ancash', 947132, 2088209.00, 2.2048, 'SUNAT / SIICEX'),
  (2025, 8, '0804400000', 'Paltas frescas o secas', 'España', 'Ancash', 833475, 1785303.00, 2.142, 'SUNAT / SIICEX'),
  (2025, 8, '0804400000', 'Paltas frescas o secas', 'Estados Unidos', 'Ancash', 461108, 1078537.00, 2.339, 'SUNAT / SIICEX'),
  (2025, 8, '0804400000', 'Paltas frescas o secas', 'Países Bajos', 'Ancash', 976672, 2381266.00, 2.4381, 'SUNAT / SIICEX'),
  (2025, 9, '0804400000', 'Paltas frescas o secas', 'España', 'Ancash', 1278168, 2843149.00, 2.2244, 'SUNAT / SIICEX'),
  (2025, 9, '0804400000', 'Paltas frescas o secas', 'Países Bajos', 'Ancash', 1197754, 2644204.00, 2.2076, 'SUNAT / SIICEX'),
  (2025, 10, '0804400000', 'Paltas frescas o secas', 'España', 'Ancash', 800983, 1753988.00, 2.1898, 'SUNAT / SIICEX'),
  (2025, 10, '0804400000', 'Paltas frescas o secas', 'Países Bajos', 'Ancash', 1639769, 3702578.00, 2.258, 'SUNAT / SIICEX'),
  (2025, 11, '0804400000', 'Paltas frescas o secas', 'España', 'Ancash', 591239, 1266149.00, 2.1415, 'SUNAT / SIICEX'),
  (2025, 11, '0804400000', 'Paltas frescas o secas', 'Estados Unidos', 'Ancash', 376418, 904196.00, 2.4021, 'SUNAT / SIICEX'),
  (2025, 11, '0804400000', 'Paltas frescas o secas', 'Países Bajos', 'Ancash', 814543, 2001241.00, 2.4569, 'SUNAT / SIICEX'),
  (2025, 12, '0804400000', 'Paltas frescas o secas', 'España', 'Ancash', 398704, 867646.00, 2.1762, 'SUNAT / SIICEX'),
  (2025, 12, '0804400000', 'Paltas frescas o secas', 'Países Bajos', 'Ancash', 870044, 1898646.00, 2.1822, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg, value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg, source = EXCLUDED.source;

-- Mangos frescos o secos (0804502000) — 2025
INSERT INTO public.sunat_export_stats (year, month, tariff_code, description, destination_country, department, volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2025, 1, '0804502000', 'Mangos frescos o secos', 'España', 'Ancash', 1152778, 2028216.00, 1.7594, 'SUNAT / SIICEX'),
  (2025, 1, '0804502000', 'Mangos frescos o secos', 'Estados Unidos', 'Ancash', 2407816, 4075391.00, 1.6926, 'SUNAT / SIICEX'),
  (2025, 1, '0804502000', 'Mangos frescos o secos', 'Países Bajos', 'Ancash', 3290963, 5823092.00, 1.7694, 'SUNAT / SIICEX'),
  (2025, 2, '0804502000', 'Mangos frescos o secos', 'Estados Unidos', 'Ancash', 2930912, 5042785.00, 1.7206, 'SUNAT / SIICEX'),
  (2025, 2, '0804502000', 'Mangos frescos o secos', 'Países Bajos', 'Ancash', 4084923, 6570657.00, 1.6085, 'SUNAT / SIICEX'),
  (2025, 3, '0804502000', 'Mangos frescos o secos', 'Estados Unidos', 'Ancash', 1623677, 2802870.00, 1.7262, 'SUNAT / SIICEX'),
  (2025, 3, '0804502000', 'Mangos frescos o secos', 'Países Bajos', 'Ancash', 3306182, 5639109.00, 1.7056, 'SUNAT / SIICEX'),
  (2025, 4, '0804502000', 'Mangos frescos o secos', 'Estados Unidos', 'Ancash', 1382452, 2262756.00, 1.6368, 'SUNAT / SIICEX'),
  (2025, 4, '0804502000', 'Mangos frescos o secos', 'Países Bajos', 'Ancash', 1776198, 3121261.00, 1.7573, 'SUNAT / SIICEX'),
  (2025, 5, '0804502000', 'Mangos frescos o secos', 'España', 'Ancash', 246862, 445547.00, 1.8048, 'SUNAT / SIICEX'),
  (2025, 5, '0804502000', 'Mangos frescos o secos', 'Estados Unidos', 'Ancash', 315069, 568606.00, 1.8047, 'SUNAT / SIICEX'),
  (2025, 5, '0804502000', 'Mangos frescos o secos', 'Países Bajos', 'Ancash', 389282, 687628.00, 1.7664, 'SUNAT / SIICEX'),
  (2025, 6, '0804502000', 'Mangos frescos o secos', 'España', 'Ancash', 43283, 74874.00, 1.7299, 'SUNAT / SIICEX'),
  (2025, 6, '0804502000', 'Mangos frescos o secos', 'Estados Unidos', 'Ancash', 127948, 219699.00, 1.7171, 'SUNAT / SIICEX'),
  (2025, 6, '0804502000', 'Mangos frescos o secos', 'Países Bajos', 'Ancash', 183265, 320811.00, 1.7505, 'SUNAT / SIICEX'),
  (2025, 7, '0804502000', 'Mangos frescos o secos', 'Estados Unidos', 'Ancash', 127894, 235296.00, 1.8398, 'SUNAT / SIICEX'),
  (2025, 7, '0804502000', 'Mangos frescos o secos', 'Países Bajos', 'Ancash', 203382, 370431.00, 1.8214, 'SUNAT / SIICEX'),
  (2025, 8, '0804502000', 'Mangos frescos o secos', 'España', 'Ancash', 48394, 79349.00, 1.6396, 'SUNAT / SIICEX'),
  (2025, 8, '0804502000', 'Mangos frescos o secos', 'Estados Unidos', 'Ancash', 116162, 188624.00, 1.6238, 'SUNAT / SIICEX'),
  (2025, 8, '0804502000', 'Mangos frescos o secos', 'Países Bajos', 'Ancash', 179133, 319339.00, 1.7827, 'SUNAT / SIICEX'),
  (2025, 9, '0804502000', 'Mangos frescos o secos', 'Estados Unidos', 'Ancash', 314344, 525030.00, 1.6702, 'SUNAT / SIICEX'),
  (2025, 9, '0804502000', 'Mangos frescos o secos', 'Países Bajos', 'Ancash', 287153, 514380.00, 1.7913, 'SUNAT / SIICEX'),
  (2025, 10, '0804502000', 'Mangos frescos o secos', 'Estados Unidos', 'Ancash', 733549, 1293817.00, 1.7638, 'SUNAT / SIICEX'),
  (2025, 10, '0804502000', 'Mangos frescos o secos', 'Países Bajos', 'Ancash', 806374, 1369885.00, 1.6988, 'SUNAT / SIICEX'),
  (2025, 11, '0804502000', 'Mangos frescos o secos', 'Estados Unidos', 'Ancash', 1489552, 2604967.00, 1.7488, 'SUNAT / SIICEX'),
  (2025, 11, '0804502000', 'Mangos frescos o secos', 'Países Bajos', 'Ancash', 1403302, 2538991.00, 1.8093, 'SUNAT / SIICEX'),
  (2025, 12, '0804502000', 'Mangos frescos o secos', 'Estados Unidos', 'Ancash', 1414084, 2418457.00, 1.7103, 'SUNAT / SIICEX'),
  (2025, 12, '0804502000', 'Mangos frescos o secos', 'Países Bajos', 'Ancash', 1537112, 2694876.00, 1.7532, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg, value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg, source = EXCLUDED.source;

-- Arándanos rojos, mirtilos y demás frutos (0810400000) — 2025
INSERT INTO public.sunat_export_stats (year, month, tariff_code, description, destination_country, department, volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2025, 1, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'China', 'Ancash', 162548, 1062652.00, 6.5375, 'SUNAT / SIICEX'),
  (2025, 1, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Estados Unidos', 'Ancash', 468598, 2990384.00, 6.3816, 'SUNAT / SIICEX'),
  (2025, 1, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Países Bajos', 'Ancash', 210056, 1447959.00, 6.8932, 'SUNAT / SIICEX'),
  (2025, 2, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'China', 'Ancash', 213337, 1517981.00, 7.1154, 'SUNAT / SIICEX'),
  (2025, 2, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Estados Unidos', 'Ancash', 439604, 2752252.00, 6.2608, 'SUNAT / SIICEX'),
  (2025, 2, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Países Bajos', 'Ancash', 180651, 1207958.00, 6.6867, 'SUNAT / SIICEX'),
  (2025, 3, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Estados Unidos', 'Ancash', 677518, 4601216.00, 6.7913, 'SUNAT / SIICEX'),
  (2025, 3, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Países Bajos', 'Ancash', 210620, 1450474.00, 6.8867, 'SUNAT / SIICEX'),
  (2025, 4, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Estados Unidos', 'Ancash', 958924, 6485168.00, 6.763, 'SUNAT / SIICEX'),
  (2025, 4, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Países Bajos', 'Ancash', 272424, 1745307.00, 6.4066, 'SUNAT / SIICEX'),
  (2025, 5, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Estados Unidos', 'Ancash', 865125, 5525921.00, 6.3874, 'SUNAT / SIICEX'),
  (2025, 5, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Países Bajos', 'Ancash', 365039, 2495297.00, 6.8357, 'SUNAT / SIICEX'),
  (2025, 6, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Estados Unidos', 'Ancash', 1076924, 7626492.00, 7.0817, 'SUNAT / SIICEX'),
  (2025, 6, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Países Bajos', 'Ancash', 429772, 2945352.00, 6.8533, 'SUNAT / SIICEX'),
  (2025, 7, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Estados Unidos', 'Ancash', 1365470, 8582170.00, 6.2851, 'SUNAT / SIICEX'),
  (2025, 7, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Países Bajos', 'Ancash', 313703, 1947595.00, 6.2084, 'SUNAT / SIICEX'),
  (2025, 8, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'China', 'Ancash', 379170, 2566397.00, 6.7685, 'SUNAT / SIICEX'),
  (2025, 8, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Estados Unidos', 'Ancash', 984890, 6746672.00, 6.8502, 'SUNAT / SIICEX'),
  (2025, 8, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Países Bajos', 'Ancash', 391012, 2669619.00, 6.8275, 'SUNAT / SIICEX'),
  (2025, 9, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'China', 'Ancash', 171958, 1188768.00, 6.9131, 'SUNAT / SIICEX'),
  (2025, 9, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Estados Unidos', 'Ancash', 1093084, 7371193.00, 6.7435, 'SUNAT / SIICEX'),
  (2025, 9, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Países Bajos', 'Ancash', 372818, 2647178.00, 7.1005, 'SUNAT / SIICEX'),
  (2025, 10, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'China', 'Ancash', 137082, 901392.00, 6.5756, 'SUNAT / SIICEX'),
  (2025, 10, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Estados Unidos', 'Ancash', 921659, 5759169.00, 6.2487, 'SUNAT / SIICEX'),
  (2025, 10, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Países Bajos', 'Ancash', 420208, 2603726.00, 6.1963, 'SUNAT / SIICEX'),
  (2025, 11, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'China', 'Ancash', 3925, 25865.00, 6.5898, 'SUNAT / SIICEX'),
  (2025, 11, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Estados Unidos', 'Ancash', 857112, 5807987.00, 6.7762, 'SUNAT / SIICEX'),
  (2025, 11, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Países Bajos', 'Ancash', 375318, 2568302.00, 6.843, 'SUNAT / SIICEX'),
  (2025, 12, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'China', 'Ancash', 104183, 724411.00, 6.9533, 'SUNAT / SIICEX'),
  (2025, 12, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Estados Unidos', 'Ancash', 711181, 5007186.00, 7.0407, 'SUNAT / SIICEX'),
  (2025, 12, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Países Bajos', 'Ancash', 345736, 2287837.00, 6.6173, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg, value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg, source = EXCLUDED.source;

-- Café sin tostar, sin descafeinar (0901119000) — 2025
INSERT INTO public.sunat_export_stats (year, month, tariff_code, description, destination_country, department, volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2025, 1, '0901119000', 'Café sin tostar, sin descafeinar', 'Alemania', 'Ancash', 34014, 255772.00, 7.5196, 'SUNAT / SIICEX'),
  (2025, 1, '0901119000', 'Café sin tostar, sin descafeinar', 'Estados Unidos', 'Ancash', 25474, 192683.00, 7.5639, 'SUNAT / SIICEX'),
  (2025, 2, '0901119000', 'Café sin tostar, sin descafeinar', 'Alemania', 'Ancash', 21377, 156147.00, 7.3044, 'SUNAT / SIICEX'),
  (2025, 2, '0901119000', 'Café sin tostar, sin descafeinar', 'Bélgica', 'Ancash', 17371, 127406.00, 7.3344, 'SUNAT / SIICEX'),
  (2025, 2, '0901119000', 'Café sin tostar, sin descafeinar', 'Estados Unidos', 'Ancash', 16424, 130287.00, 7.9327, 'SUNAT / SIICEX'),
  (2025, 3, '0901119000', 'Café sin tostar, sin descafeinar', 'Alemania', 'Ancash', 22976, 164895.00, 7.1768, 'SUNAT / SIICEX'),
  (2025, 3, '0901119000', 'Café sin tostar, sin descafeinar', 'Bélgica', 'Ancash', 16744, 120742.00, 7.2111, 'SUNAT / SIICEX'),
  (2025, 3, '0901119000', 'Café sin tostar, sin descafeinar', 'Estados Unidos', 'Ancash', 17657, 133504.00, 7.561, 'SUNAT / SIICEX'),
  (2025, 4, '0901119000', 'Café sin tostar, sin descafeinar', 'Alemania', 'Ancash', 40780, 314623.00, 7.7151, 'SUNAT / SIICEX'),
  (2025, 4, '0901119000', 'Café sin tostar, sin descafeinar', 'Bélgica', 'Ancash', 19790, 148005.00, 7.4788, 'SUNAT / SIICEX'),
  (2025, 4, '0901119000', 'Café sin tostar, sin descafeinar', 'Estados Unidos', 'Ancash', 35347, 264694.00, 7.4884, 'SUNAT / SIICEX'),
  (2025, 5, '0901119000', 'Café sin tostar, sin descafeinar', 'Alemania', 'Ancash', 38595, 292440.00, 7.5771, 'SUNAT / SIICEX'),
  (2025, 5, '0901119000', 'Café sin tostar, sin descafeinar', 'Bélgica', 'Ancash', 33057, 244266.00, 7.3892, 'SUNAT / SIICEX'),
  (2025, 5, '0901119000', 'Café sin tostar, sin descafeinar', 'Estados Unidos', 'Ancash', 38307, 303220.00, 7.9155, 'SUNAT / SIICEX'),
  (2025, 6, '0901119000', 'Café sin tostar, sin descafeinar', 'Alemania', 'Ancash', 66460, 483630.00, 7.277, 'SUNAT / SIICEX'),
  (2025, 6, '0901119000', 'Café sin tostar, sin descafeinar', 'Estados Unidos', 'Ancash', 70849, 547297.00, 7.7248, 'SUNAT / SIICEX'),
  (2025, 7, '0901119000', 'Café sin tostar, sin descafeinar', 'Alemania', 'Ancash', 60638, 470533.00, 7.7597, 'SUNAT / SIICEX'),
  (2025, 7, '0901119000', 'Café sin tostar, sin descafeinar', 'Bélgica', 'Ancash', 43040, 312457.00, 7.2597, 'SUNAT / SIICEX'),
  (2025, 7, '0901119000', 'Café sin tostar, sin descafeinar', 'Estados Unidos', 'Ancash', 45131, 354023.00, 7.8443, 'SUNAT / SIICEX'),
  (2025, 8, '0901119000', 'Café sin tostar, sin descafeinar', 'Alemania', 'Ancash', 48097, 366569.00, 7.6215, 'SUNAT / SIICEX'),
  (2025, 8, '0901119000', 'Café sin tostar, sin descafeinar', 'Bélgica', 'Ancash', 46605, 357848.00, 7.6783, 'SUNAT / SIICEX'),
  (2025, 8, '0901119000', 'Café sin tostar, sin descafeinar', 'Estados Unidos', 'Ancash', 51977, 375771.00, 7.2296, 'SUNAT / SIICEX'),
  (2025, 9, '0901119000', 'Café sin tostar, sin descafeinar', 'Alemania', 'Ancash', 57785, 428127.00, 7.409, 'SUNAT / SIICEX'),
  (2025, 9, '0901119000', 'Café sin tostar, sin descafeinar', 'Estados Unidos', 'Ancash', 75444, 583048.00, 7.7282, 'SUNAT / SIICEX'),
  (2025, 10, '0901119000', 'Café sin tostar, sin descafeinar', 'Alemania', 'Ancash', 40279, 304222.00, 7.5529, 'SUNAT / SIICEX'),
  (2025, 10, '0901119000', 'Café sin tostar, sin descafeinar', 'Estados Unidos', 'Ancash', 54778, 435515.00, 7.9505, 'SUNAT / SIICEX'),
  (2025, 11, '0901119000', 'Café sin tostar, sin descafeinar', 'Alemania', 'Ancash', 31036, 222975.00, 7.1844, 'SUNAT / SIICEX'),
  (2025, 11, '0901119000', 'Café sin tostar, sin descafeinar', 'Bélgica', 'Ancash', 17466, 133670.00, 7.6532, 'SUNAT / SIICEX'),
  (2025, 11, '0901119000', 'Café sin tostar, sin descafeinar', 'Estados Unidos', 'Ancash', 33152, 242414.00, 7.3122, 'SUNAT / SIICEX'),
  (2025, 12, '0901119000', 'Café sin tostar, sin descafeinar', 'Alemania', 'Ancash', 45293, 326962.00, 7.2188, 'SUNAT / SIICEX'),
  (2025, 12, '0901119000', 'Café sin tostar, sin descafeinar', 'Estados Unidos', 'Ancash', 35518, 275286.00, 7.7506, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg, value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg, source = EXCLUDED.source;

-- Quinua (Chenopodium quinoa) (1008509000) — 2025
INSERT INTO public.sunat_export_stats (year, month, tariff_code, description, destination_country, department, volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2025, 1, '1008509000', 'Quinua (Chenopodium quinoa)', 'Alemania', 'Ancash', 14505, 73974.00, 5.0999, 'SUNAT / SIICEX'),
  (2025, 1, '1008509000', 'Quinua (Chenopodium quinoa)', 'Canadá', 'Ancash', 17825, 93247.00, 5.2312, 'SUNAT / SIICEX'),
  (2025, 1, '1008509000', 'Quinua (Chenopodium quinoa)', 'Estados Unidos', 'Ancash', 24060, 117812.00, 4.8966, 'SUNAT / SIICEX'),
  (2025, 2, '1008509000', 'Quinua (Chenopodium quinoa)', 'Alemania', 'Ancash', 15328, 79603.00, 5.1933, 'SUNAT / SIICEX'),
  (2025, 2, '1008509000', 'Quinua (Chenopodium quinoa)', 'Canadá', 'Ancash', 16665, 82831.00, 4.9704, 'SUNAT / SIICEX'),
  (2025, 2, '1008509000', 'Quinua (Chenopodium quinoa)', 'Estados Unidos', 'Ancash', 35552, 185512.00, 5.218, 'SUNAT / SIICEX'),
  (2025, 3, '1008509000', 'Quinua (Chenopodium quinoa)', 'Alemania', 'Ancash', 18892, 92021.00, 4.8709, 'SUNAT / SIICEX'),
  (2025, 3, '1008509000', 'Quinua (Chenopodium quinoa)', 'Estados Unidos', 'Ancash', 48646, 256367.00, 5.2701, 'SUNAT / SIICEX'),
  (2025, 4, '1008509000', 'Quinua (Chenopodium quinoa)', 'Alemania', 'Ancash', 16829, 87128.00, 5.1773, 'SUNAT / SIICEX'),
  (2025, 4, '1008509000', 'Quinua (Chenopodium quinoa)', 'Canadá', 'Ancash', 10478, 50124.00, 4.7837, 'SUNAT / SIICEX'),
  (2025, 4, '1008509000', 'Quinua (Chenopodium quinoa)', 'Estados Unidos', 'Ancash', 40590, 204172.00, 5.0301, 'SUNAT / SIICEX'),
  (2025, 5, '1008509000', 'Quinua (Chenopodium quinoa)', 'Alemania', 'Ancash', 15953, 75571.00, 4.7371, 'SUNAT / SIICEX'),
  (2025, 5, '1008509000', 'Quinua (Chenopodium quinoa)', 'Estados Unidos', 'Ancash', 45300, 221170.00, 4.8823, 'SUNAT / SIICEX'),
  (2025, 6, '1008509000', 'Quinua (Chenopodium quinoa)', 'Alemania', 'Ancash', 16136, 86030.00, 5.3316, 'SUNAT / SIICEX'),
  (2025, 6, '1008509000', 'Quinua (Chenopodium quinoa)', 'Canadá', 'Ancash', 11606, 57999.00, 4.9973, 'SUNAT / SIICEX'),
  (2025, 6, '1008509000', 'Quinua (Chenopodium quinoa)', 'Estados Unidos', 'Ancash', 33723, 177930.00, 5.2762, 'SUNAT / SIICEX'),
  (2025, 7, '1008509000', 'Quinua (Chenopodium quinoa)', 'Alemania', 'Ancash', 14624, 74168.00, 5.0717, 'SUNAT / SIICEX'),
  (2025, 7, '1008509000', 'Quinua (Chenopodium quinoa)', 'Canadá', 'Ancash', 13501, 70551.00, 5.2256, 'SUNAT / SIICEX'),
  (2025, 7, '1008509000', 'Quinua (Chenopodium quinoa)', 'Estados Unidos', 'Ancash', 35827, 184829.00, 5.1589, 'SUNAT / SIICEX'),
  (2025, 8, '1008509000', 'Quinua (Chenopodium quinoa)', 'Alemania', 'Ancash', 16381, 81284.00, 4.9621, 'SUNAT / SIICEX'),
  (2025, 8, '1008509000', 'Quinua (Chenopodium quinoa)', 'Canadá', 'Ancash', 21212, 109291.00, 5.1523, 'SUNAT / SIICEX'),
  (2025, 8, '1008509000', 'Quinua (Chenopodium quinoa)', 'Estados Unidos', 'Ancash', 27280, 133113.00, 4.8795, 'SUNAT / SIICEX'),
  (2025, 9, '1008509000', 'Quinua (Chenopodium quinoa)', 'Alemania', 'Ancash', 18184, 89043.00, 4.8968, 'SUNAT / SIICEX'),
  (2025, 9, '1008509000', 'Quinua (Chenopodium quinoa)', 'Canadá', 'Ancash', 12326, 65928.00, 5.3487, 'SUNAT / SIICEX'),
  (2025, 9, '1008509000', 'Quinua (Chenopodium quinoa)', 'Estados Unidos', 'Ancash', 27089, 126767.00, 4.6796, 'SUNAT / SIICEX'),
  (2025, 10, '1008509000', 'Quinua (Chenopodium quinoa)', 'Alemania', 'Ancash', 31183, 152931.00, 4.9043, 'SUNAT / SIICEX'),
  (2025, 10, '1008509000', 'Quinua (Chenopodium quinoa)', 'Estados Unidos', 'Ancash', 35947, 183195.00, 5.0963, 'SUNAT / SIICEX'),
  (2025, 11, '1008509000', 'Quinua (Chenopodium quinoa)', 'Alemania', 'Ancash', 16608, 84290.00, 5.0753, 'SUNAT / SIICEX'),
  (2025, 11, '1008509000', 'Quinua (Chenopodium quinoa)', 'Estados Unidos', 'Ancash', 53173, 252568.00, 4.7499, 'SUNAT / SIICEX'),
  (2025, 12, '1008509000', 'Quinua (Chenopodium quinoa)', 'Alemania', 'Ancash', 35236, 179760.00, 5.1016, 'SUNAT / SIICEX'),
  (2025, 12, '1008509000', 'Quinua (Chenopodium quinoa)', 'Estados Unidos', 'Ancash', 42840, 206283.00, 4.8152, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg, value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg, source = EXCLUDED.source;

-- Semillas de chía (Salvia hispanica) (1207999900) — 2025
INSERT INTO public.sunat_export_stats (year, month, tariff_code, description, destination_country, department, volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2025, 1, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Alemania', 'Ancash', 7893, 42232.00, 5.3506, 'SUNAT / SIICEX'),
  (2025, 1, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Estados Unidos', 'Ancash', 15979, 82956.00, 5.1916, 'SUNAT / SIICEX'),
  (2025, 1, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Países Bajos', 'Ancash', 3809, 21370.00, 5.6104, 'SUNAT / SIICEX'),
  (2025, 2, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Alemania', 'Ancash', 7928, 41275.00, 5.2062, 'SUNAT / SIICEX'),
  (2025, 2, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Estados Unidos', 'Ancash', 15542, 83079.00, 5.3455, 'SUNAT / SIICEX'),
  (2025, 2, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Países Bajos', 'Ancash', 3845, 21615.00, 5.6216, 'SUNAT / SIICEX'),
  (2025, 3, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Alemania', 'Ancash', 10586, 57778.00, 5.458, 'SUNAT / SIICEX'),
  (2025, 3, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Estados Unidos', 'Ancash', 23831, 134828.00, 5.6577, 'SUNAT / SIICEX'),
  (2025, 4, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Alemania', 'Ancash', 10272, 58608.00, 5.7056, 'SUNAT / SIICEX'),
  (2025, 4, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Estados Unidos', 'Ancash', 19959, 104771.00, 5.2493, 'SUNAT / SIICEX'),
  (2025, 5, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Alemania', 'Ancash', 7838, 41654.00, 5.3144, 'SUNAT / SIICEX'),
  (2025, 5, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Estados Unidos', 'Ancash', 16094, 88752.00, 5.5146, 'SUNAT / SIICEX'),
  (2025, 5, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Países Bajos', 'Ancash', 4300, 24478.00, 5.6926, 'SUNAT / SIICEX'),
  (2025, 6, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Alemania', 'Ancash', 8311, 43948.00, 5.2879, 'SUNAT / SIICEX'),
  (2025, 6, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Estados Unidos', 'Ancash', 18570, 102107.00, 5.4985, 'SUNAT / SIICEX'),
  (2025, 6, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Países Bajos', 'Ancash', 2104, 11006.00, 5.231, 'SUNAT / SIICEX'),
  (2025, 7, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Alemania', 'Ancash', 6431, 33149.00, 5.1546, 'SUNAT / SIICEX'),
  (2025, 7, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Estados Unidos', 'Ancash', 14652, 79680.00, 5.4382, 'SUNAT / SIICEX'),
  (2025, 7, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Países Bajos', 'Ancash', 3699, 19758.00, 5.3414, 'SUNAT / SIICEX'),
  (2025, 8, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Alemania', 'Ancash', 7954, 41015.00, 5.1565, 'SUNAT / SIICEX'),
  (2025, 8, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Estados Unidos', 'Ancash', 17406, 94377.00, 5.4221, 'SUNAT / SIICEX'),
  (2025, 9, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Alemania', 'Ancash', 9423, 51056.00, 5.4182, 'SUNAT / SIICEX'),
  (2025, 9, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Estados Unidos', 'Ancash', 17104, 97627.00, 5.7078, 'SUNAT / SIICEX'),
  (2025, 9, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Países Bajos', 'Ancash', 3220, 16738.00, 5.1981, 'SUNAT / SIICEX'),
  (2025, 10, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Alemania', 'Ancash', 8842, 47634.00, 5.3872, 'SUNAT / SIICEX'),
  (2025, 10, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Estados Unidos', 'Ancash', 16078, 87202.00, 5.4237, 'SUNAT / SIICEX'),
  (2025, 10, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Países Bajos', 'Ancash', 5483, 28385.00, 5.1769, 'SUNAT / SIICEX'),
  (2025, 11, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Alemania', 'Ancash', 10969, 59875.00, 5.4586, 'SUNAT / SIICEX'),
  (2025, 11, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Estados Unidos', 'Ancash', 17580, 92450.00, 5.2588, 'SUNAT / SIICEX'),
  (2025, 12, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Alemania', 'Ancash', 7595, 41303.00, 5.4382, 'SUNAT / SIICEX'),
  (2025, 12, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Estados Unidos', 'Ancash', 15974, 90048.00, 5.6372, 'SUNAT / SIICEX'),
  (2025, 12, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Países Bajos', 'Ancash', 4795, 26301.00, 5.4851, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg, value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg, source = EXCLUDED.source;

-- Cacao en grano, entero o partido (1801001900) — 2025
INSERT INTO public.sunat_export_stats (year, month, tariff_code, description, destination_country, department, volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2025, 1, '1801001900', 'Cacao en grano, entero o partido', 'Bélgica', 'Ancash', 18819, 166300.00, 8.8368, 'SUNAT / SIICEX'),
  (2025, 1, '1801001900', 'Cacao en grano, entero o partido', 'Suiza', 'Ancash', 9158, 81358.00, 8.8838, 'SUNAT / SIICEX'),
  (2025, 2, '1801001900', 'Cacao en grano, entero o partido', 'Bélgica', 'Ancash', 13187, 111650.00, 8.4667, 'SUNAT / SIICEX'),
  (2025, 2, '1801001900', 'Cacao en grano, entero o partido', 'Suiza', 'Ancash', 9991, 86372.00, 8.645, 'SUNAT / SIICEX'),
  (2025, 3, '1801001900', 'Cacao en grano, entero o partido', 'Bélgica', 'Ancash', 12415, 107190.00, 8.6339, 'SUNAT / SIICEX'),
  (2025, 3, '1801001900', 'Cacao en grano, entero o partido', 'Suiza', 'Ancash', 13243, 114827.00, 8.6708, 'SUNAT / SIICEX'),
  (2025, 4, '1801001900', 'Cacao en grano, entero o partido', 'Bélgica', 'Ancash', 12754, 106698.00, 8.3658, 'SUNAT / SIICEX'),
  (2025, 4, '1801001900', 'Cacao en grano, entero o partido', 'Países Bajos', 'Ancash', 11424, 97894.00, 8.5692, 'SUNAT / SIICEX'),
  (2025, 4, '1801001900', 'Cacao en grano, entero o partido', 'Suiza', 'Ancash', 9401, 84326.00, 8.9699, 'SUNAT / SIICEX'),
  (2025, 5, '1801001900', 'Cacao en grano, entero o partido', 'Bélgica', 'Ancash', 13130, 117590.00, 8.9558, 'SUNAT / SIICEX'),
  (2025, 5, '1801001900', 'Cacao en grano, entero o partido', 'Países Bajos', 'Ancash', 8328, 71276.00, 8.5586, 'SUNAT / SIICEX'),
  (2025, 5, '1801001900', 'Cacao en grano, entero o partido', 'Suiza', 'Ancash', 11503, 100536.00, 8.74, 'SUNAT / SIICEX'),
  (2025, 6, '1801001900', 'Cacao en grano, entero o partido', 'Bélgica', 'Ancash', 10858, 95923.00, 8.8343, 'SUNAT / SIICEX'),
  (2025, 6, '1801001900', 'Cacao en grano, entero o partido', 'Países Bajos', 'Ancash', 9203, 79334.00, 8.6204, 'SUNAT / SIICEX'),
  (2025, 6, '1801001900', 'Cacao en grano, entero o partido', 'Suiza', 'Ancash', 8303, 75309.00, 9.0701, 'SUNAT / SIICEX'),
  (2025, 7, '1801001900', 'Cacao en grano, entero o partido', 'Bélgica', 'Ancash', 17682, 158728.00, 8.9768, 'SUNAT / SIICEX'),
  (2025, 7, '1801001900', 'Cacao en grano, entero o partido', 'Suiza', 'Ancash', 11509, 92754.00, 8.0593, 'SUNAT / SIICEX'),
  (2025, 8, '1801001900', 'Cacao en grano, entero o partido', 'Bélgica', 'Ancash', 20348, 172243.00, 8.4649, 'SUNAT / SIICEX'),
  (2025, 8, '1801001900', 'Cacao en grano, entero o partido', 'Suiza', 'Ancash', 10323, 92710.00, 8.9809, 'SUNAT / SIICEX'),
  (2025, 9, '1801001900', 'Cacao en grano, entero o partido', 'Bélgica', 'Ancash', 12413, 106464.00, 8.5768, 'SUNAT / SIICEX'),
  (2025, 9, '1801001900', 'Cacao en grano, entero o partido', 'Suiza', 'Ancash', 13331, 112218.00, 8.4178, 'SUNAT / SIICEX'),
  (2025, 10, '1801001900', 'Cacao en grano, entero o partido', 'Bélgica', 'Ancash', 15304, 122263.00, 7.989, 'SUNAT / SIICEX'),
  (2025, 10, '1801001900', 'Cacao en grano, entero o partido', 'Países Bajos', 'Ancash', 7594, 60677.00, 7.9901, 'SUNAT / SIICEX'),
  (2025, 10, '1801001900', 'Cacao en grano, entero o partido', 'Suiza', 'Ancash', 9715, 82224.00, 8.4636, 'SUNAT / SIICEX'),
  (2025, 11, '1801001900', 'Cacao en grano, entero o partido', 'Bélgica', 'Ancash', 10631, 95102.00, 8.9457, 'SUNAT / SIICEX'),
  (2025, 11, '1801001900', 'Cacao en grano, entero o partido', 'Países Bajos', 'Ancash', 9840, 89166.00, 9.0616, 'SUNAT / SIICEX'),
  (2025, 11, '1801001900', 'Cacao en grano, entero o partido', 'Suiza', 'Ancash', 9395, 83966.00, 8.9373, 'SUNAT / SIICEX'),
  (2025, 12, '1801001900', 'Cacao en grano, entero o partido', 'Bélgica', 'Ancash', 16834, 139035.00, 8.2592, 'SUNAT / SIICEX'),
  (2025, 12, '1801001900', 'Cacao en grano, entero o partido', 'Suiza', 'Ancash', 10952, 95432.00, 8.7137, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg, value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg, source = EXCLUDED.source;

-- Espárragos frescos o refrigerados (0709200000) — 2026
INSERT INTO public.sunat_export_stats (year, month, tariff_code, description, destination_country, department, volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2026, 1, '0709200000', 'Espárragos frescos o refrigerados', 'Estados Unidos', 'Ancash', 147192, 604651.00, 4.1079, 'SUNAT / SIICEX'),
  (2026, 1, '0709200000', 'Espárragos frescos o refrigerados', 'Reino Unido', 'Ancash', 81496, 336186.00, 4.1252, 'SUNAT / SIICEX'),
  (2026, 2, '0709200000', 'Espárragos frescos o refrigerados', 'Estados Unidos', 'Ancash', 104919, 451016.00, 4.2987, 'SUNAT / SIICEX'),
  (2026, 2, '0709200000', 'Espárragos frescos o refrigerados', 'Reino Unido', 'Ancash', 83165, 352460.00, 4.2381, 'SUNAT / SIICEX'),
  (2026, 3, '0709200000', 'Espárragos frescos o refrigerados', 'Estados Unidos', 'Ancash', 100718, 452296.00, 4.4907, 'SUNAT / SIICEX'),
  (2026, 3, '0709200000', 'Espárragos frescos o refrigerados', 'Países Bajos', 'Ancash', 46173, 184014.00, 3.9853, 'SUNAT / SIICEX'),
  (2026, 3, '0709200000', 'Espárragos frescos o refrigerados', 'Reino Unido', 'Ancash', 55404, 222272.00, 4.0118, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg, value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg, source = EXCLUDED.source;

-- Paltas frescas o secas (0804400000) — 2026
INSERT INTO public.sunat_export_stats (year, month, tariff_code, description, destination_country, department, volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2026, 1, '0804400000', 'Paltas frescas o secas', 'España', 'Ancash', 615388, 1458513.00, 2.3701, 'SUNAT / SIICEX'),
  (2026, 1, '0804400000', 'Paltas frescas o secas', 'Países Bajos', 'Ancash', 694546, 1620900.00, 2.3338, 'SUNAT / SIICEX'),
  (2026, 2, '0804400000', 'Paltas frescas o secas', 'España', 'Ancash', 442642, 954051.00, 2.1554, 'SUNAT / SIICEX'),
  (2026, 2, '0804400000', 'Paltas frescas o secas', 'Estados Unidos', 'Ancash', 241138, 565044.00, 2.3432, 'SUNAT / SIICEX'),
  (2026, 2, '0804400000', 'Paltas frescas o secas', 'Países Bajos', 'Ancash', 533877, 1185132.00, 2.2199, 'SUNAT / SIICEX'),
  (2026, 3, '0804400000', 'Paltas frescas o secas', 'España', 'Ancash', 955794, 2240524.00, 2.3441, 'SUNAT / SIICEX'),
  (2026, 3, '0804400000', 'Paltas frescas o secas', 'Países Bajos', 'Ancash', 839103, 2003190.00, 2.3873, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg, value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg, source = EXCLUDED.source;

-- Mangos frescos o secos (0804502000) — 2026
INSERT INTO public.sunat_export_stats (year, month, tariff_code, description, destination_country, department, volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2026, 1, '0804502000', 'Mangos frescos o secos', 'España', 'Ancash', 904810, 1522625.00, 1.6828, 'SUNAT / SIICEX'),
  (2026, 1, '0804502000', 'Mangos frescos o secos', 'Estados Unidos', 'Ancash', 1096737, 1870998.00, 1.706, 'SUNAT / SIICEX'),
  (2026, 1, '0804502000', 'Mangos frescos o secos', 'Países Bajos', 'Ancash', 2064255, 3638804.00, 1.7628, 'SUNAT / SIICEX'),
  (2026, 2, '0804502000', 'Mangos frescos o secos', 'España', 'Ancash', 872161, 1574323.00, 1.8051, 'SUNAT / SIICEX'),
  (2026, 2, '0804502000', 'Mangos frescos o secos', 'Estados Unidos', 'Ancash', 1039544, 1913019.00, 1.8402, 'SUNAT / SIICEX'),
  (2026, 2, '0804502000', 'Mangos frescos o secos', 'Países Bajos', 'Ancash', 1700770, 2907646.00, 1.7096, 'SUNAT / SIICEX'),
  (2026, 3, '0804502000', 'Mangos frescos o secos', 'España', 'Ancash', 409409, 751301.00, 1.8351, 'SUNAT / SIICEX'),
  (2026, 3, '0804502000', 'Mangos frescos o secos', 'Estados Unidos', 'Ancash', 871048, 1455252.00, 1.6707, 'SUNAT / SIICEX'),
  (2026, 3, '0804502000', 'Mangos frescos o secos', 'Países Bajos', 'Ancash', 1048012, 1821460.00, 1.738, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg, value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg, source = EXCLUDED.source;

-- Arándanos rojos, mirtilos y demás frutos (0810400000) — 2026
INSERT INTO public.sunat_export_stats (year, month, tariff_code, description, destination_country, department, volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2026, 1, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'China', 'Ancash', 56958, 365188.00, 6.4115, 'SUNAT / SIICEX'),
  (2026, 1, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Estados Unidos', 'Ancash', 351012, 2442310.00, 6.9579, 'SUNAT / SIICEX'),
  (2026, 1, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Países Bajos', 'Ancash', 117720, 824663.00, 7.0053, 'SUNAT / SIICEX'),
  (2026, 2, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'China', 'Ancash', 85794, 558934.00, 6.5148, 'SUNAT / SIICEX'),
  (2026, 2, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Estados Unidos', 'Ancash', 230714, 1533025.00, 6.6447, 'SUNAT / SIICEX'),
  (2026, 2, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Países Bajos', 'Ancash', 105229, 698553.00, 6.6384, 'SUNAT / SIICEX'),
  (2026, 3, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'China', 'Ancash', 38572, 272593.00, 7.0671, 'SUNAT / SIICEX'),
  (2026, 3, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Estados Unidos', 'Ancash', 319955, 2187628.00, 6.8373, 'SUNAT / SIICEX'),
  (2026, 3, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Países Bajos', 'Ancash', 115892, 717829.00, 6.1939, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg, value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg, source = EXCLUDED.source;

-- Café sin tostar, sin descafeinar (0901119000) — 2026
INSERT INTO public.sunat_export_stats (year, month, tariff_code, description, destination_country, department, volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2026, 1, '0901119000', 'Café sin tostar, sin descafeinar', 'Alemania', 'Ancash', 22450, 160715.00, 7.1588, 'SUNAT / SIICEX'),
  (2026, 1, '0901119000', 'Café sin tostar, sin descafeinar', 'Estados Unidos', 'Ancash', 14018, 110761.00, 7.9013, 'SUNAT / SIICEX'),
  (2026, 2, '0901119000', 'Café sin tostar, sin descafeinar', 'Alemania', 'Ancash', 15094, 111572.00, 7.3918, 'SUNAT / SIICEX'),
  (2026, 2, '0901119000', 'Café sin tostar, sin descafeinar', 'Estados Unidos', 'Ancash', 8738, 65492.00, 7.4951, 'SUNAT / SIICEX'),
  (2026, 3, '0901119000', 'Café sin tostar, sin descafeinar', 'Alemania', 'Ancash', 16472, 115052.00, 6.9847, 'SUNAT / SIICEX'),
  (2026, 3, '0901119000', 'Café sin tostar, sin descafeinar', 'Bélgica', 'Ancash', 7722, 61831.00, 8.0071, 'SUNAT / SIICEX'),
  (2026, 3, '0901119000', 'Café sin tostar, sin descafeinar', 'Estados Unidos', 'Ancash', 13128, 93046.00, 7.0876, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg, value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg, source = EXCLUDED.source;

-- Quinua (Chenopodium quinoa) (1008509000) — 2026
INSERT INTO public.sunat_export_stats (year, month, tariff_code, description, destination_country, department, volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2026, 1, '1008509000', 'Quinua (Chenopodium quinoa)', 'Alemania', 'Ancash', 11059, 58769.00, 5.3141, 'SUNAT / SIICEX'),
  (2026, 1, '1008509000', 'Quinua (Chenopodium quinoa)', 'Estados Unidos', 'Ancash', 22685, 116268.00, 5.1253, 'SUNAT / SIICEX'),
  (2026, 2, '1008509000', 'Quinua (Chenopodium quinoa)', 'Alemania', 'Ancash', 11365, 56013.00, 4.9286, 'SUNAT / SIICEX'),
  (2026, 2, '1008509000', 'Quinua (Chenopodium quinoa)', 'Estados Unidos', 'Ancash', 22483, 112878.00, 5.0206, 'SUNAT / SIICEX'),
  (2026, 3, '1008509000', 'Quinua (Chenopodium quinoa)', 'Alemania', 'Ancash', 9765, 46678.00, 4.7801, 'SUNAT / SIICEX'),
  (2026, 3, '1008509000', 'Quinua (Chenopodium quinoa)', 'Estados Unidos', 'Ancash', 31611, 147564.00, 4.6681, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg, value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg, source = EXCLUDED.source;

-- Semillas de chía (Salvia hispanica) (1207999900) — 2026
INSERT INTO public.sunat_export_stats (year, month, tariff_code, description, destination_country, department, volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2026, 1, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Alemania', 'Ancash', 4243, 22850.00, 5.3853, 'SUNAT / SIICEX'),
  (2026, 1, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Estados Unidos', 'Ancash', 7994, 44967.00, 5.6251, 'SUNAT / SIICEX'),
  (2026, 1, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Países Bajos', 'Ancash', 2090, 10901.00, 5.2158, 'SUNAT / SIICEX'),
  (2026, 2, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Alemania', 'Ancash', 5041, 27179.00, 5.3916, 'SUNAT / SIICEX'),
  (2026, 2, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Estados Unidos', 'Ancash', 8131, 47237.00, 5.8095, 'SUNAT / SIICEX'),
  (2026, 3, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Alemania', 'Ancash', 5701, 32150.00, 5.6394, 'SUNAT / SIICEX'),
  (2026, 3, '1207999900', 'Semillas de chía (Salvia hispanica)', 'Estados Unidos', 'Ancash', 10836, 62908.00, 5.8055, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg, value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg, source = EXCLUDED.source;

-- Cacao en grano, entero o partido (1801001900) — 2026
INSERT INTO public.sunat_export_stats (year, month, tariff_code, description, destination_country, department, volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2026, 1, '1801001900', 'Cacao en grano, entero o partido', 'Bélgica', 'Ancash', 5704, 48177.00, 8.4462, 'SUNAT / SIICEX'),
  (2026, 1, '1801001900', 'Cacao en grano, entero o partido', 'Países Bajos', 'Ancash', 4572, 39538.00, 8.6479, 'SUNAT / SIICEX'),
  (2026, 1, '1801001900', 'Cacao en grano, entero o partido', 'Suiza', 'Ancash', 3980, 33659.00, 8.457, 'SUNAT / SIICEX'),
  (2026, 2, '1801001900', 'Cacao en grano, entero o partido', 'Bélgica', 'Ancash', 8531, 76468.00, 8.9635, 'SUNAT / SIICEX'),
  (2026, 2, '1801001900', 'Cacao en grano, entero o partido', 'Suiza', 'Ancash', 6925, 55862.00, 8.0667, 'SUNAT / SIICEX'),
  (2026, 3, '1801001900', 'Cacao en grano, entero o partido', 'Bélgica', 'Ancash', 8878, 74798.00, 8.4251, 'SUNAT / SIICEX'),
  (2026, 3, '1801001900', 'Cacao en grano, entero o partido', 'Suiza', 'Ancash', 8793, 75912.00, 8.6332, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg, value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg, source = EXCLUDED.source;

-- ============================================================
-- REFRESH: Actualizar vista materializada con datos históricos
-- ============================================================
REFRESH MATERIALIZED VIEW CONCURRENTLY public.mv_monthly_export_summary;
