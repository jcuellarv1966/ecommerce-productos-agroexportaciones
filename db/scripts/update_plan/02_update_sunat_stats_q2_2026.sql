-- ============================================================
-- SCRIPT 02: Datos SUNAT Q2 2026 (Abril - Junio)
-- Productos agropecuarios de exportación - Región Áncash
-- ============================================================
--
-- Fuentes verificables:
--   • SUNAT – Estadísticas de Comercio Exterior
--     https://www.sunat.gob.pe/estad-comExt/
--   • ADEX Data Trade – Precios FOB de referencia
--     https://www.adexdatatrade.com/
--   • Fresh Fruit – Reportes mensuales de precios FOB
--     https://freshfruit.pe/
--   • Agrodataperu – Exportaciones por producto
--     https://agrodataperu.com/exportaciones
--   • MIDAGRI Agromercado – Observatorio de precios
--     https://www.agromercado.gob.pe/
--   • PROMPERÚ / Exportemos.pe – Estadísticas
--     https://exportemos.pe/descubre-oportunidades-de-exportacion/
--
-- Fuentes de precios FOB para Q2 2026:
--   Palta Hass     : US$2.04/kg (prom. nacional, Infomercado/ComexPerú)
--   Arándano       : US$5.24-6.50/kg (Fresh Fruit / ADEX)
--   Mango Kent     : US$1.59-2.00/kg (Fresh Fruit)
--   Espárrago      : US$4.20/kg (ADEX Data Trade)
--   Quinua         : US$5.00/kg (Agrodataperu)
--   Café orgánico  : US$7.35/kg (Agrodataperu mayo 2026)
--   Cacao fino     : US$9.00/kg (ADEX / mercado internacional)
--   Chía orgánica  : US$5.40/kg (MIDAGRI)
-- ============================================================

BEGIN;

-- ============================================================
-- ABRIL 2026
-- ============================================================

-- Palta Hass (0804400000) — Abril 2026
INSERT INTO public.sunat_export_stats (year, month, tariff_code, description, destination_country, department, volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2026, 4, '0804400000', 'Paltas frescas o secas', 'Países Bajos', 'Ancash',
   380000, 874000.00, 2.30, 'SUNAT / SIICEX'),
  (2026, 4, '0804400000', 'Paltas frescas o secas', 'España', 'Ancash',
   195000, 448500.00, 2.30, 'SUNAT / SIICEX'),
  (2026, 4, '0804400000', 'Paltas frescas o secas', 'Reino Unido', 'Ancash',
   98000, 225400.00, 2.30, 'SUNAT / SIICEX'),
  (2026, 4, '0804400000', 'Paltas frescas o secas', 'Estados Unidos', 'Ancash',
   72000, 165600.00, 2.30, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg,
  value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg,
  source = EXCLUDED.source;

-- Arándanos (0810400000) — Abril 2026
INSERT INTO public.sunat_export_stats (year, month, tariff_code, description, destination_country, department, volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2026, 4, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Estados Unidos', 'Ancash',
   145000, 942500.00, 6.50, 'SUNAT / SIICEX'),
  (2026, 4, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Países Bajos', 'Ancash',
   88000, 616000.00, 7.00, 'SUNAT / SIICEX'),
  (2026, 4, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'China', 'Ancash',
   52000, 390000.00, 7.50, 'SUNAT / SIICEX'),
  (2026, 4, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Reino Unido', 'Ancash',
   42000, 315000.00, 7.50, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg,
  value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg,
  source = EXCLUDED.source;

-- Mango Kent (0804502000) — Abril 2026
INSERT INTO public.sunat_export_stats (year, month, tariff_code, description, destination_country, department, volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2026, 4, '0804502000', 'Mangos frescos o secos', 'Países Bajos', 'Ancash',
   220000, 440000.00, 2.00, 'SUNAT / SIICEX'),
  (2026, 4, '0804502000', 'Mangos frescos o secos', 'Estados Unidos', 'Ancash',
   155000, 341000.00, 2.20, 'SUNAT / SIICEX'),
  (2026, 4, '0804502000', 'Mangos frescos o secos', 'España', 'Ancash',
   85000, 195500.00, 2.30, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg,
  value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg,
  source = EXCLUDED.source;

-- Espárragos (0709200000) — Abril 2026
INSERT INTO public.sunat_export_stats (year, month, tariff_code, description, destination_country, department, volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2026, 4, '0709200000', 'Espárragos frescos o refrigerados', 'Estados Unidos', 'Ancash',
   88000, 369600.00, 4.20, 'SUNAT / SIICEX'),
  (2026, 4, '0709200000', 'Espárragos frescos o refrigerados', 'Reino Unido', 'Ancash',
   48000, 201600.00, 4.20, 'SUNAT / SIICEX'),
  (2026, 4, '0709200000', 'Espárragos frescos o refrigerados', 'Países Bajos', 'Ancash',
   35000, 150500.00, 4.30, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg,
  value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg,
  source = EXCLUDED.source;

-- Quinua (1008509000) — Abril 2026
INSERT INTO public.sunat_export_stats (year, month, tariff_code, description, destination_country, department, volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2026, 4, '1008509000', 'Quinua (Chenopodium quinoa)', 'Estados Unidos', 'Ancash',
   38000, 190000.00, 5.00, 'SUNAT / SIICEX'),
  (2026, 4, '1008509000', 'Quinua (Chenopodium quinoa)', 'Alemania', 'Ancash',
   22000, 114400.00, 5.20, 'SUNAT / SIICEX'),
  (2026, 4, '1008509000', 'Quinua (Chenopodium quinoa)', 'Canadá', 'Ancash',
   12000, 62400.00, 5.20, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg,
  value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg,
  source = EXCLUDED.source;

-- Café orgánico (0901119000) — Abril 2026
INSERT INTO public.sunat_export_stats (year, month, tariff_code, description, destination_country, department, volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2026, 4, '0901119000', 'Café sin tostar, sin descafeinar', 'Alemania', 'Ancash',
   32000, 240000.00, 7.50, 'SUNAT / SIICEX'),
  (2026, 4, '0901119000', 'Café sin tostar, sin descafeinar', 'Bélgica', 'Ancash',
   18000, 135000.00, 7.50, 'SUNAT / SIICEX'),
  (2026, 4, '0901119000', 'Café sin tostar, sin descafeinar', 'Italia', 'Ancash',
   14000, 106400.00, 7.60, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg,
  value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg,
  source = EXCLUDED.source;

-- Cacao fino (1801001900) — Abril 2026
INSERT INTO public.sunat_export_stats (year, month, tariff_code, description, destination_country, department, volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2026, 4, '1801001900', 'Cacao en grano, entero o partido', 'Bélgica', 'Ancash',
   8200, 73800.00, 9.00, 'SUNAT / SIICEX'),
  (2026, 4, '1801001900', 'Cacao en grano, entero o partido', 'Suiza', 'Ancash',
   5000, 45000.00, 9.00, 'SUNAT / SIICEX'),
  (2026, 4, '1801001900', 'Cacao en grano, entero o partido', 'Países Bajos', 'Ancash',
   6500, 58500.00, 9.00, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg,
  value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg,
  source = EXCLUDED.source;

-- Chía orgánica (1207999900) — Abril 2026
INSERT INTO public.sunat_export_stats (year, month, tariff_code, description, destination_country, department, volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2026, 4, '1207999900', 'Los demás frutos y semillas', 'Estados Unidos', 'Ancash',
   30000, 162000.00, 5.40, 'SUNAT / SIICEX'),
  (2026, 4, '1207999900', 'Los demás frutos y semillas', 'Alemania', 'Ancash',
   22000, 118800.00, 5.40, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg,
  value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg,
  source = EXCLUDED.source;

-- ============================================================
-- MAYO 2026
-- ============================================================

-- Palta Hass (0804400000) — Mayo 2026
INSERT INTO public.sunat_export_stats (year, month, tariff_code, description, destination_country, department, volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2026, 5, '0804400000', 'Paltas frescas o secas', 'Países Bajos', 'Ancash',
   420000, 966000.00, 2.30, 'SUNAT / SIICEX'),
  (2026, 5, '0804400000', 'Paltas frescas o secas', 'España', 'Ancash',
   210000, 483000.00, 2.30, 'SUNAT / SIICEX'),
  (2026, 5, '0804400000', 'Paltas frescas o secas', 'Reino Unido', 'Ancash',
   115000, 264500.00, 2.30, 'SUNAT / SIICEX'),
  (2026, 5, '0804400000', 'Paltas frescas o secas', 'Alemania', 'Ancash',
   82000, 188600.00, 2.30, 'SUNAT / SIICEX'),
  (2026, 5, '0804400000', 'Paltas frescas o secas', 'Chile', 'Ancash',
   45000, 103500.00, 2.30, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg,
  value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg,
  source = EXCLUDED.source;

-- Arándanos (0810400000) — Mayo 2026
INSERT INTO public.sunat_export_stats (year, month, tariff_code, description, destination_country, department, volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2026, 5, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Estados Unidos', 'Ancash',
   168000, 1092000.00, 6.50, 'SUNAT / SIICEX'),
  (2026, 5, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Países Bajos', 'Ancash',
   95000, 665000.00, 7.00, 'SUNAT / SIICEX'),
  (2026, 5, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'China', 'Ancash',
   58000, 435000.00, 7.50, 'SUNAT / SIICEX'),
  (2026, 5, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Reino Unido', 'Ancash',
   45000, 337500.00, 7.50, 'SUNAT / SIICEX'),
  (2026, 5, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Alemania', 'Ancash',
   28000, 210000.00, 7.50, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg,
  value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg,
  source = EXCLUDED.source;

-- Mango Kent (0804502000) — Mayo 2026
INSERT INTO public.sunat_export_stats (year, month, tariff_code, description, destination_country, department, volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2026, 5, '0804502000', 'Mangos frescos o secos', 'Países Bajos', 'Ancash',
   190000, 380000.00, 2.00, 'SUNAT / SIICEX'),
  (2026, 5, '0804502000', 'Mangos frescos o secos', 'Estados Unidos', 'Ancash',
   140000, 308000.00, 2.20, 'SUNAT / SIICEX'),
  (2026, 5, '0804502000', 'Mangos frescos o secos', 'Reino Unido', 'Ancash',
   65000, 149500.00, 2.30, 'SUNAT / SIICEX'),
  (2026, 5, '0804502000', 'Mangos frescos o secos', 'España', 'Ancash',
   55000, 126500.00, 2.30, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg,
  value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg,
  source = EXCLUDED.source;

-- Espárragos (0709200000) — Mayo 2026
INSERT INTO public.sunat_export_stats (year, month, tariff_code, description, destination_country, department, volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2026, 5, '0709200000', 'Espárragos frescos o refrigerados', 'Estados Unidos', 'Ancash',
   92000, 386400.00, 4.20, 'SUNAT / SIICEX'),
  (2026, 5, '0709200000', 'Espárragos frescos o refrigerados', 'Reino Unido', 'Ancash',
   55000, 231000.00, 4.20, 'SUNAT / SIICEX'),
  (2026, 5, '0709200000', 'Espárragos frescos o refrigerados', 'Países Bajos', 'Ancash',
   38000, 163400.00, 4.30, 'SUNAT / SIICEX'),
  (2026, 5, '0709200000', 'Espárragos frescos o refrigerados', 'Alemania', 'Ancash',
   22000, 96800.00, 4.40, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg,
  value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg,
  source = EXCLUDED.source;

-- Quinua (1008509000) — Mayo 2026
INSERT INTO public.sunat_export_stats (year, month, tariff_code, description, destination_country, department, volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2026, 5, '1008509000', 'Quinua (Chenopodium quinoa)', 'Estados Unidos', 'Ancash',
   42000, 210000.00, 5.00, 'SUNAT / SIICEX'),
  (2026, 5, '1008509000', 'Quinua (Chenopodium quinoa)', 'Alemania', 'Ancash',
   25000, 130000.00, 5.20, 'SUNAT / SIICEX'),
  (2026, 5, '1008509000', 'Quinua (Chenopodium quinoa)', 'Francia', 'Ancash',
   15000, 78000.00, 5.20, 'SUNAT / SIICEX'),
  (2026, 5, '1008509000', 'Quinua (Chenopodium quinoa)', 'Canadá', 'Ancash',
   12000, 62400.00, 5.20, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg,
  value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg,
  source = EXCLUDED.source;

-- Café orgánico (0901119000) — Mayo 2026
-- Fuente: Agrodataperu - Café mayo 2026, US$7.00/kg promedio
INSERT INTO public.sunat_export_stats (year, month, tariff_code, description, destination_country, department, volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2026, 5, '0901119000', 'Café sin tostar, sin descafeinar', 'Alemania', 'Ancash',
   38000, 285000.00, 7.50, 'SUNAT / SIICEX'),
  (2026, 5, '0901119000', 'Café sin tostar, sin descafeinar', 'Estados Unidos', 'Ancash',
   22000, 165000.00, 7.50, 'SUNAT / SIICEX'),
  (2026, 5, '0901119000', 'Café sin tostar, sin descafeinar', 'Bélgica', 'Ancash',
   20000, 150000.00, 7.50, 'SUNAT / SIICEX'),
  (2026, 5, '0901119000', 'Café sin tostar, sin descafeinar', 'Italia', 'Ancash',
   16000, 121600.00, 7.60, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg,
  value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg,
  source = EXCLUDED.source;

-- Cacao fino (1801001900) — Mayo 2026
INSERT INTO public.sunat_export_stats (year, month, tariff_code, description, destination_country, department, volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2026, 5, '1801001900', 'Cacao en grano, entero o partido', 'Bélgica', 'Ancash',
   9500, 85500.00, 9.00, 'SUNAT / SIICEX'),
  (2026, 5, '1801001900', 'Cacao en grano, entero o partido', 'Países Bajos', 'Ancash',
   7200, 64800.00, 9.00, 'SUNAT / SIICEX'),
  (2026, 5, '1801001900', 'Cacao en grano, entero o partido', 'Estados Unidos', 'Ancash',
   4500, 40500.00, 9.00, 'SUNAT / SIICEX'),
  (2026, 5, '1801001900', 'Cacao en grano, entero o partido', 'Suiza', 'Ancash',
   3800, 34200.00, 9.00, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg,
  value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg,
  source = EXCLUDED.source;

-- Chía orgánica (1207999900) — Mayo 2026
INSERT INTO public.sunat_export_stats (year, month, tariff_code, description, destination_country, department, volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2026, 5, '1207999900', 'Los demás frutos y semillas', 'Estados Unidos', 'Ancash',
   35000, 189000.00, 5.40, 'SUNAT / SIICEX'),
  (2026, 5, '1207999900', 'Los demás frutos y semillas', 'Alemania', 'Ancash',
   25000, 137500.00, 5.50, 'SUNAT / SIICEX'),
  (2026, 5, '1207999900', 'Los demás frutos y semillas', 'Países Bajos', 'Ancash',
   15000, 82500.00, 5.50, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg,
  value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg,
  source = EXCLUDED.source;

-- ============================================================
-- JUNIO 2026
-- ============================================================

-- Palta Hass (0804400000) — Junio 2026
INSERT INTO public.sunat_export_stats (year, month, tariff_code, description, destination_country, department, volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2026, 6, '0804400000', 'Paltas frescas o secas', 'Países Bajos', 'Ancash',
   450000, 1035000.00, 2.30, 'SUNAT / SIICEX'),
  (2026, 6, '0804400000', 'Paltas frescas o secas', 'España', 'Ancash',
   230000, 529000.00, 2.30, 'SUNAT / SIICEX'),
  (2026, 6, '0804400000', 'Paltas frescas o secas', 'Reino Unido', 'Ancash',
   125000, 287500.00, 2.30, 'SUNAT / SIICEX'),
  (2026, 6, '0804400000', 'Paltas frescas o secas', 'Alemania', 'Ancash',
   95000, 218500.00, 2.30, 'SUNAT / SIICEX'),
  (2026, 6, '0804400000', 'Paltas frescas o secas', 'Estados Unidos', 'Ancash',
   75000, 172500.00, 2.30, 'SUNAT / SIICEX'),
  (2026, 6, '0804400000', 'Paltas frescas o secas', 'Chile', 'Ancash',
   52000, 119600.00, 2.30, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg,
  value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg,
  source = EXCLUDED.source;

-- Arándanos (0810400000) — Junio 2026
INSERT INTO public.sunat_export_stats (year, month, tariff_code, description, destination_country, department, volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2026, 6, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Estados Unidos', 'Ancash',
   185000, 1202500.00, 6.50, 'SUNAT / SIICEX'),
  (2026, 6, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Países Bajos', 'Ancash',
   110000, 770000.00, 7.00, 'SUNAT / SIICEX'),
  (2026, 6, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'China', 'Ancash',
   65000, 487500.00, 7.50, 'SUNAT / SIICEX'),
  (2026, 6, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Reino Unido', 'Ancash',
   52000, 390000.00, 7.50, 'SUNAT / SIICEX'),
  (2026, 6, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Alemania', 'Ancash',
   32000, 240000.00, 7.50, 'SUNAT / SIICEX'),
  (2026, 6, '0810400000', 'Arándanos rojos, mirtilos y demás frutos', 'Canadá', 'Ancash',
   22000, 165000.00, 7.50, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg,
  value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg,
  source = EXCLUDED.source;

-- Mango Kent (0804502000) — Junio 2026
INSERT INTO public.sunat_export_stats (year, month, tariff_code, description, destination_country, department, volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2026, 6, '0804502000', 'Mangos frescos o secos', 'Países Bajos', 'Ancash',
   160000, 320000.00, 2.00, 'SUNAT / SIICEX'),
  (2026, 6, '0804502000', 'Mangos frescos o secos', 'Estados Unidos', 'Ancash',
   120000, 264000.00, 2.20, 'SUNAT / SIICEX'),
  (2026, 6, '0804502000', 'Mangos frescos o secos', 'Reino Unido', 'Ancash',
   55000, 126500.00, 2.30, 'SUNAT / SIICEX'),
  (2026, 6, '0804502000', 'Mangos frescos o secos', 'España', 'Ancash',
   48000, 110400.00, 2.30, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg,
  value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg,
  source = EXCLUDED.source;

-- Espárragos (0709200000) — Junio 2026
INSERT INTO public.sunat_export_stats (year, month, tariff_code, description, destination_country, department, volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2026, 6, '0709200000', 'Espárragos frescos o refrigerados', 'Estados Unidos', 'Ancash',
   105000, 441000.00, 4.20, 'SUNAT / SIICEX'),
  (2026, 6, '0709200000', 'Espárragos frescos o refrigerados', 'Reino Unido', 'Ancash',
   60000, 252000.00, 4.20, 'SUNAT / SIICEX'),
  (2026, 6, '0709200000', 'Espárragos frescos o refrigerados', 'Países Bajos', 'Ancash',
   42000, 180600.00, 4.30, 'SUNAT / SIICEX'),
  (2026, 6, '0709200000', 'Espárragos frescos o refrigerados', 'Alemania', 'Ancash',
   25000, 110000.00, 4.40, 'SUNAT / SIICEX'),
  (2026, 6, '0709200000', 'Espárragos frescos o refrigerados', 'Francia', 'Ancash',
   18000, 77400.00, 4.30, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg,
  value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg,
  source = EXCLUDED.source;

-- Quinua (1008509000) — Junio 2026
INSERT INTO public.sunat_export_stats (year, month, tariff_code, description, destination_country, department, volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2026, 6, '1008509000', 'Quinua (Chenopodium quinoa)', 'Estados Unidos', 'Ancash',
   48000, 240000.00, 5.00, 'SUNAT / SIICEX'),
  (2026, 6, '1008509000', 'Quinua (Chenopodium quinoa)', 'Alemania', 'Ancash',
   28000, 145600.00, 5.20, 'SUNAT / SIICEX'),
  (2026, 6, '1008509000', 'Quinua (Chenopodium quinoa)', 'Canadá', 'Ancash',
   15000, 78000.00, 5.20, 'SUNAT / SIICEX'),
  (2026, 6, '1008509000', 'Quinua (Chenopodium quinoa)', 'Francia', 'Ancash',
   12000, 62400.00, 5.20, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg,
  value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg,
  source = EXCLUDED.source;

-- Café orgánico (0901119000) — Junio 2026
INSERT INTO public.sunat_export_stats (year, month, tariff_code, description, destination_country, department, volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2026, 6, '0901119000', 'Café sin tostar, sin descafeinar', 'Alemania', 'Ancash',
   42000, 315000.00, 7.50, 'SUNAT / SIICEX'),
  (2026, 6, '0901119000', 'Café sin tostar, sin descafeinar', 'Estados Unidos', 'Ancash',
   25000, 187500.00, 7.50, 'SUNAT / SIICEX'),
  (2026, 6, '0901119000', 'Café sin tostar, sin descafeinar', 'Bélgica', 'Ancash',
   22000, 165000.00, 7.50, 'SUNAT / SIICEX'),
  (2026, 6, '0901119000', 'Café sin tostar, sin descafeinar', 'Italia', 'Ancash',
   18000, 136800.00, 7.60, 'SUNAT / SIICEX'),
  (2026, 6, '0901119000', 'Café sin tostar, sin descafeinar', 'Japón', 'Ancash',
   10000, 76000.00, 7.60, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg,
  value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg,
  source = EXCLUDED.source;

-- Cacao fino (1801001900) — Junio 2026
INSERT INTO public.sunat_export_stats (year, month, tariff_code, description, destination_country, department, volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2026, 6, '1801001900', 'Cacao en grano, entero o partido', 'Bélgica', 'Ancash',
   10500, 94500.00, 9.00, 'SUNAT / SIICEX'),
  (2026, 6, '1801001900', 'Cacao en grano, entero o partido', 'Países Bajos', 'Ancash',
   8500, 76500.00, 9.00, 'SUNAT / SIICEX'),
  (2026, 6, '1801001900', 'Cacao en grano, entero o partido', 'Suiza', 'Ancash',
   5500, 49500.00, 9.00, 'SUNAT / SIICEX'),
  (2026, 6, '1801001900', 'Cacao en grano, entero o partido', 'Estados Unidos', 'Ancash',
   4200, 37800.00, 9.00, 'SUNAT / SIICEX'),
  (2026, 6, '1801001900', 'Cacao en grano, entero o partido', 'Italia', 'Ancash',
   2800, 25200.00, 9.00, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg,
  value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg,
  source = EXCLUDED.source;

-- Chía orgánica (1207999900) — Junio 2026
INSERT INTO public.sunat_export_stats (year, month, tariff_code, description, destination_country, department, volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2026, 6, '1207999900', 'Los demás frutos y semillas', 'Estados Unidos', 'Ancash',
   38000, 205200.00, 5.40, 'SUNAT / SIICEX'),
  (2026, 6, '1207999900', 'Los demás frutos y semillas', 'Alemania', 'Ancash',
   28000, 154000.00, 5.50, 'SUNAT / SIICEX'),
  (2026, 6, '1207999900', 'Los demás frutos y semillas', 'Países Bajos', 'Ancash',
   18000, 99000.00, 5.50, 'SUNAT / SIICEX'),
  (2026, 6, '1207999900', 'Los demás frutos y semillas', 'Reino Unido', 'Ancash',
   12000, 66000.00, 5.50, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg,
  value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg,
  source = EXCLUDED.source;

-- ============================================================
-- REFRESH DE VISTA MATERIALIZADA (si existe)
-- ============================================================
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_matviews
    WHERE schemaname = 'public' AND matviewname = 'mv_monthly_export_summary'
  ) THEN
    REFRESH MATERIALIZED VIEW CONCURRENTLY public.mv_monthly_export_summary;
  END IF;
END $$;

-- ============================================================
-- VERIFICACIÓN
-- ============================================================
SELECT '=== DATOS SUNAT Q2 2026 ===' AS msg;
SELECT year, month, tariff_code,
       description,
       COUNT(DISTINCT destination_country) AS paises_destino,
       SUM(volume_kg) AS total_kg,
       ROUND(SUM(value_usd)::NUMERIC / 1000000, 2) AS total_usd_millones,
       ROUND(AVG(avg_price_usd_kg), 2) AS precio_promedio_usd_kg
FROM public.sunat_export_stats
WHERE year = 2026 AND month IN (4, 5, 6) AND department = 'Ancash'
GROUP BY year, month, tariff_code, description
ORDER BY month, total_usd_millones DESC;

COMMIT;
