-- ============================================================
-- APLICAR TODAS LAS MIGRACIONES PENDIENTES
-- Ejecutar en Supabase Studio → SQL Editor (service_role key)
-- Orden: 66 → 67 → 68 → 69 → 70 → 83 → 84 → 88
-- Nota: migration 88 es autónoma y puede ejecutarse individualmente
-- desde supabase/migrations/88_enrich_international_buyers_detail.sql
-- ============================================================

-- ============================================================
-- MIGRACIÓN 66: Actualizar sector_highlights con datos 2026
-- ============================================================
BEGIN;

DELETE FROM public.sector_highlights
WHERE year = 2026
  AND (value IS NULL OR title IS NULL);

UPDATE public.sector_highlights
SET is_active = FALSE, updated_at = NOW()
WHERE is_active = TRUE
  AND year < 2025;

-- CORREGIR si ya se aplicó con quarter='Q1-Q2'
UPDATE public.sector_highlights
SET quarter = 'Q2', updated_at = NOW()
WHERE quarter = 'Q1-Q2' AND year = 2026;

INSERT INTO public.sector_highlights
  (quarter, year, title, value, unit, growth, source, product,
   total_exports_usd_bn, growth_yoy, top_product, top_product_volume,
   top_product_growth, is_active)
VALUES
  ('Q2', 2026,
   'Agroexportaciones Perú Ene-Abr 2026 — US$ 3,899M (+6.9%)',
   3899, 'millones USD', 6.9,
   'MIDAGRI — https://www.gob.pe/institucion/midagri/noticias/1408065',
   'Uvas frescas / Palta / Arándanos',
   3.90, 6.9, 'Uvas frescas', 772.00,
   16.4, TRUE)
ON CONFLICT (quarter, year, title) DO UPDATE SET
  value = EXCLUDED.value, unit = EXCLUDED.unit, growth = EXCLUDED.growth,
  source = EXCLUDED.source, product = EXCLUDED.product,
  total_exports_usd_bn = EXCLUDED.total_exports_usd_bn,
  growth_yoy = EXCLUDED.growth_yoy, top_product = EXCLUDED.top_product,
  top_product_volume = EXCLUDED.top_product_volume,
  top_product_growth = EXCLUDED.top_product_growth,
  is_active = TRUE, updated_at = NOW();

INSERT INTO public.sector_highlights
  (quarter, year, title, value, unit, growth, source, product, is_active)
VALUES
  ('Q2', 2026,
   'Agroexportaciones Perú Ene-May 2026 — nuevo récord US$ 4,600M',
   4600, 'millones USD', 6.75,
   'Inform@cción / Agraria.pe — https://agraria.pe/noticias/entre-enero-y-mayo-agroexportaciones-peruanas-crecieron-en-v-42472',
   'Arándanos / Uva / Palta / Mango', TRUE)
ON CONFLICT (quarter, year, title) DO UPDATE SET
  value = EXCLUDED.value, unit = EXCLUDED.unit, growth = EXCLUDED.growth,
  source = EXCLUDED.source, product = EXCLUDED.product,
  is_active = TRUE, updated_at = NOW();

INSERT INTO public.sector_highlights
  (quarter, year, title, value, unit, growth, source, product, is_active)
VALUES
  ('Q1', 2026,
   'Áncash — agroexportaciones crecen 10.6% en enero 2026',
   10.6, 'porcentaje crecimiento', 10.6,
   'MIDAGRI — https://www.gob.pe/institucion/midagri/noticias/1380964',
   'Arándanos / Mango / Palta', TRUE)
ON CONFLICT (quarter, year, title) DO UPDATE SET
  value = EXCLUDED.value, unit = EXCLUDED.unit, growth = EXCLUDED.growth,
  source = EXCLUDED.source, product = EXCLUDED.product,
  is_active = TRUE, updated_at = NOW();

INSERT INTO public.sector_highlights
  (quarter, year, title, value, unit, growth, source, product, is_active)
VALUES
  ('FY', 2026,
   'Proyección agroexportaciones Perú 2026 — nuevo récord de US$ 15,561M',
   15561, 'millones USD', 7.0,
   'Inform@cción / Agraria.pe — https://agraria.pe/noticias/entre-enero-y-mayo-agroexportaciones-peruanas-crecieron-en-v-42472',
   'Arándanos / Uva / Palta / Mango', TRUE)
ON CONFLICT (quarter, year, title) DO UPDATE SET
  value = EXCLUDED.value, unit = EXCLUDED.unit, growth = EXCLUDED.growth,
  source = EXCLUDED.source, product = EXCLUDED.product,
  is_active = TRUE, updated_at = NOW();

INSERT INTO public.sector_highlights
  (quarter, year, title, value, unit, growth, source, product,
   total_exports_usd_bn, top_product, top_product_volume,
   top_product_growth, is_active)
VALUES
  ('FY', 2025,
   'Palta orgánica Áncash — líder nacional 5to año: 7,253 t, US$ 15.8M',
   15823433.78, 'USD FOB', 45.0,
   'SEDIR / ADEX Data Trade — https://www.agroperu.pe/ancash-se-consolida-como-la-principal-region-exportadora-de-palta-organica/',
   'Palta orgánica',
   0.016, 'Palta orgánica Áncash', 7252.86,
   45.0, TRUE)
ON CONFLICT (quarter, year, title) DO UPDATE SET
  value = EXCLUDED.value, unit = EXCLUDED.unit, growth = EXCLUDED.growth,
  source = EXCLUDED.source, product = EXCLUDED.product,
  total_exports_usd_bn = EXCLUDED.total_exports_usd_bn,
  top_product = EXCLUDED.top_product,
  top_product_volume = EXCLUDED.top_product_volume,
  top_product_growth = EXCLUDED.top_product_growth,
  is_active = TRUE, updated_at = NOW();

INSERT INTO public.sector_highlights
  (quarter, year, title, value, unit, growth, source, product,
   total_exports_usd_bn, growth_yoy, top_product, top_product_volume,
   top_product_growth, active_companies, is_active)
VALUES
  ('FY', 2025,
   'Áncash 2025 — 5to departamento con mayores exportaciones del Perú',
   6738, 'millones USD', 8.6,
   'ComexPerú / SUNAT — https://ancashnoticias.com/2026/03/04/ancash-fue-el-quinto-departamento-con-las-mayores-exportaciones-del-peru-en-2025/',
   'Arándanos frescos / Cobre / Zinc',
   6.74, 8.6, 'Arándanos frescos', 103.00,
   1.9, 1856, TRUE)
ON CONFLICT (quarter, year, title) DO UPDATE SET
  value = EXCLUDED.value, unit = EXCLUDED.unit, growth = EXCLUDED.growth,
  source = EXCLUDED.source, product = EXCLUDED.product,
  total_exports_usd_bn = EXCLUDED.total_exports_usd_bn,
  growth_yoy = EXCLUDED.growth_yoy, top_product = EXCLUDED.top_product,
  top_product_volume = EXCLUDED.top_product_volume,
  top_product_growth = EXCLUDED.top_product_growth,
  active_companies = EXCLUDED.active_companies,
  is_active = TRUE, updated_at = NOW();

INSERT INTO public.sector_highlights
  (quarter, year, title, value, unit, growth, source, product, is_active)
VALUES
  ('FY', 2025,
   'Áncash 2025 — sector agropecuario US$ 352M en exportaciones',
   352, 'millones USD', 0.7,
   'SUNAT / ComexPerú — https://ancashnoticias.com/2026/03/04/',
   'Palta / Arándanos / Espárragos', TRUE)
ON CONFLICT (quarter, year, title) DO UPDATE SET
  value = EXCLUDED.value, unit = EXCLUDED.unit, growth = EXCLUDED.growth,
  source = EXCLUDED.source, product = EXCLUDED.product,
  is_active = TRUE, updated_at = NOW();

SELECT '=== MIGRACIÓN 66 COMPLETADA ===' AS msg;

COMMIT;

-- ============================================================
-- MIGRACIÓN 67: Expandir cobertura sunat_export_stats
-- ============================================================
BEGIN;

-- 1. UVA FRESCA (0806100000)
INSERT INTO public.sunat_export_stats
  (year, month, tariff_code, description, destination_country, department,
   volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2025, 1, '0806100000', 'Uvas frescas', 'Estados Unidos', 'Ancash', 82140, 184815.00, 2.25, 'SUNAT / SIICEX'),
  (2025, 2, '0806100000', 'Uvas frescas', 'Estados Unidos', 'Ancash', 69320, 156434.00, 2.26, 'SUNAT / SIICEX'),
  (2025, 3, '0806100000', 'Uvas frescas', 'Países Bajos', 'Ancash', 87165, 213524.00, 2.45, 'SUNAT / SIICEX'),
  (2025, 4, '0806100000', 'Uvas frescas', 'Países Bajos', 'Ancash', 78431, 195834.00, 2.50, 'SUNAT / SIICEX'),
  (2025, 5, '0806100000', 'Uvas frescas', 'Estados Unidos', 'Ancash', 56100, 129030.00, 2.30, 'SUNAT / SIICEX'),
  (2025, 6, '0806100000', 'Uvas frescas', 'Estados Unidos', 'Ancash', 48200, 110860.00, 2.30, 'SUNAT / SIICEX'),
  (2025, 7, '0806100000', 'Uvas frescas', 'Reino Unido', 'Ancash', 75120, 180288.00, 2.40, 'SUNAT / SIICEX'),
  (2025, 8, '0806100000', 'Uvas frescas', 'Reino Unido', 'Ancash', 63400, 145820.00, 2.30, 'SUNAT / SIICEX'),
  (2025, 9, '0806100000', 'Uvas frescas', 'Países Bajos', 'Ancash', 92450, 240370.00, 2.60, 'SUNAT / SIICEX'),
  (2025, 10, '0806100000', 'Uvas frescas', 'Estados Unidos', 'Ancash', 105300, 263250.00, 2.50, 'SUNAT / SIICEX'),
  (2025, 11, '0806100000', 'Uvas frescas', 'Estados Unidos', 'Ancash', 88500, 221250.00, 2.50, 'SUNAT / SIICEX'),
  (2025, 12, '0806100000', 'Uvas frescas', 'Países Bajos', 'Ancash', 76200, 190500.00, 2.50, 'SUNAT / SIICEX'),
  (2026, 1, '0806100000', 'Uvas frescas', 'Estados Unidos', 'Ancash', 46371, 104335.00, 2.25, 'SUNAT / SIICEX'),
  (2026, 2, '0806100000', 'Uvas frescas', 'Estados Unidos', 'Ancash', 38816, 89357.00, 2.30, 'SUNAT / SIICEX'),
  (2026, 3, '0806100000', 'Uvas frescas', 'Países Bajos', 'Ancash', 52138, 125131.00, 2.40, 'SUNAT / SIICEX'),
  (2026, 4, '0806100000', 'Uvas frescas', 'Países Bajos', 'Ancash', 44500, 106800.00, 2.40, 'SUNAT / SIICEX'),
  (2026, 5, '0806100000', 'Uvas frescas', 'Estados Unidos', 'Ancash', 35700, 82110.00, 2.30, 'SUNAT / SIICEX'),
  (2026, 6, '0806100000', 'Uvas frescas', 'Reino Unido', 'Ancash', 42000, 100800.00, 2.40, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg, value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg, source = EXCLUDED.source;

-- 2. GRANADA / MARACUYÁ / AGUAYMANTO (0810909000)
INSERT INTO public.sunat_export_stats
  (year, month, tariff_code, description, destination_country, department,
   volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2025, 1, '0810909000', 'Los demás frutos y semillas', 'Países Bajos', 'Ancash', 28500, 79800.00, 2.80, 'SUNAT / SIICEX'),
  (2025, 2, '0810909000', 'Los demás frutos y semillas', 'Estados Unidos', 'Ancash', 22400, 64960.00, 2.90, 'SUNAT / SIICEX'),
  (2025, 3, '0810909000', 'Los demás frutos y semillas', 'Alemania', 'Ancash', 31200, 93600.00, 3.00, 'SUNAT / SIICEX'),
  (2025, 4, '0810909000', 'Los demás frutos y semillas', 'Países Bajos', 'Ancash', 26800, 75040.00, 2.80, 'SUNAT / SIICEX'),
  (2025, 5, '0810909000', 'Los demás frutos y semillas', 'Estados Unidos', 'Ancash', 19500, 56550.00, 2.90, 'SUNAT / SIICEX'),
  (2025, 6, '0810909000', 'Los demás frutos y semillas', 'Reino Unido', 'Ancash', 23100, 69300.00, 3.00, 'SUNAT / SIICEX'),
  (2025, 7, '0810909000', 'Los demás frutos y semillas', 'Alemania', 'Ancash', 28700, 86100.00, 3.00, 'SUNAT / SIICEX'),
  (2025, 8, '0810909000', 'Los demás frutos y semillas', 'Países Bajos', 'Ancash', 25600, 74240.00, 2.90, 'SUNAT / SIICEX'),
  (2025, 9, '0810909000', 'Los demás frutos y semillas', 'Estados Unidos', 'Ancash', 31200, 93600.00, 3.00, 'SUNAT / SIICEX'),
  (2025, 10, '0810909000', 'Los demás frutos y semillas', 'Países Bajos', 'Ancash', 34500, 103500.00, 3.00, 'SUNAT / SIICEX'),
  (2025, 11, '0810909000', 'Los demás frutos y semillas', 'Alemania', 'Ancash', 27800, 83400.00, 3.00, 'SUNAT / SIICEX'),
  (2025, 12, '0810909000', 'Los demás frutos y semillas', 'Estados Unidos', 'Ancash', 24100, 69890.00, 2.90, 'SUNAT / SIICEX'),
  (2026, 1, '0810909000', 'Los demás frutos y semillas', 'Países Bajos', 'Ancash', 16280, 45584.00, 2.80, 'SUNAT / SIICEX'),
  (2026, 2, '0810909000', 'Los demás frutos y semillas', 'Estados Unidos', 'Ancash', 12530, 36337.00, 2.90, 'SUNAT / SIICEX'),
  (2026, 3, '0810909000', 'Los demás frutos y semillas', 'Alemania', 'Ancash', 18841, 56523.00, 3.00, 'SUNAT / SIICEX'),
  (2026, 4, '0810909000', 'Los demás frutos y semillas', 'Países Bajos', 'Ancash', 15200, 42560.00, 2.80, 'SUNAT / SIICEX'),
  (2026, 5, '0810909000', 'Los demás frutos y semillas', 'Reino Unido', 'Ancash', 13100, 39300.00, 3.00, 'SUNAT / SIICEX'),
  (2026, 6, '0810909000', 'Los demás frutos y semillas', 'Alemania', 'Ancash', 15900, 47700.00, 3.00, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg, value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg, source = EXCLUDED.source;

-- 3. ARVEJAS (0708100000)
INSERT INTO public.sunat_export_stats
  (year, month, tariff_code, description, destination_country, department,
   volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2025, 1, '0708100000', 'Arvejas (guisantes) frescas o refrigeradas', 'Estados Unidos', 'Ancash', 48300, 77280.00, 1.60, 'SUNAT / SIICEX'),
  (2025, 2, '0708100000', 'Arvejas (guisantes) frescas o refrigeradas', 'Estados Unidos', 'Ancash', 52100, 83360.00, 1.60, 'SUNAT / SIICEX'),
  (2025, 3, '0708100000', 'Arvejas (guisantes) frescas o refrigeradas', 'España', 'Ancash', 67500, 114750.00, 1.70, 'SUNAT / SIICEX'),
  (2025, 4, '0708100000', 'Arvejas (guisantes) frescas o refrigeradas', 'España', 'Ancash', 59400, 101000.00, 1.70, 'SUNAT / SIICEX'),
  (2025, 5, '0708100000', 'Arvejas (guisantes) frescas o refrigeradas', 'Países Bajos', 'Ancash', 44800, 76160.00, 1.70, 'SUNAT / SIICEX'),
  (2025, 6, '0708100000', 'Arvejas (guisantes) frescas o refrigeradas', 'Países Bajos', 'Ancash', 51200, 87040.00, 1.70, 'SUNAT / SIICEX'),
  (2025, 7, '0708100000', 'Arvejas (guisantes) frescas o refrigeradas', 'Estados Unidos', 'Ancash', 38600, 61760.00, 1.60, 'SUNAT / SIICEX'),
  (2025, 8, '0708100000', 'Arvejas (guisantes) frescas o refrigeradas', 'Reino Unido', 'Ancash', 42300, 67680.00, 1.60, 'SUNAT / SIICEX'),
  (2025, 9, '0708100000', 'Arvejas (guisantes) frescas o refrigeradas', 'Reino Unido', 'Ancash', 46700, 74720.00, 1.60, 'SUNAT / SIICEX'),
  (2025, 10, '0708100000', 'Arvejas (guisantes) frescas o refrigeradas', 'Estados Unidos', 'Ancash', 52300, 83680.00, 1.60, 'SUNAT / SIICEX'),
  (2025, 11, '0708100000', 'Arvejas (guisantes) frescas o refrigeradas', 'Estados Unidos', 'Ancash', 48500, 77600.00, 1.60, 'SUNAT / SIICEX'),
  (2025, 12, '0708100000', 'Arvejas (guisantes) frescas o refrigeradas', 'España', 'Ancash', 44100, 74970.00, 1.70, 'SUNAT / SIICEX'),
  (2026, 1, '0708100000', 'Arvejas (guisantes) frescas o refrigeradas', 'España', 'Ancash', 27129, 46119.00, 1.70, 'SUNAT / SIICEX'),
  (2026, 2, '0708100000', 'Arvejas (guisantes) frescas o refrigeradas', 'España', 'Ancash', 29436, 52985.00, 1.80, 'SUNAT / SIICEX'),
  (2026, 3, '0708100000', 'Arvejas (guisantes) frescas o refrigeradas', 'Estados Unidos', 'Ancash', 35182, 59809.00, 1.70, 'SUNAT / SIICEX'),
  (2026, 4, '0708100000', 'Arvejas (guisantes) frescas o refrigeradas', 'Estados Unidos', 'Ancash', 30200, 51340.00, 1.70, 'SUNAT / SIICEX'),
  (2026, 5, '0708100000', 'Arvejas (guisantes) frescas o refrigeradas', 'Países Bajos', 'Ancash', 25900, 44030.00, 1.70, 'SUNAT / SIICEX'),
  (2026, 6, '0708100000', 'Arvejas (guisantes) frescas o refrigeradas', 'Países Bajos', 'Ancash', 28100, 47770.00, 1.70, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg, value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg, source = EXCLUDED.source;

-- 4. FREJOL FRESCO (0708200000)
INSERT INTO public.sunat_export_stats
  (year, month, tariff_code, description, destination_country, department,
   volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2025, 1, '0708200000', 'Frijoles (fréjoles, porotos) frescos o refrigerados', 'Estados Unidos', 'Ancash', 38200, 53480.00, 1.40, 'SUNAT / SIICEX'),
  (2025, 2, '0708200000', 'Frijoles (fréjoles, porotos) frescos o refrigerados', 'Estados Unidos', 'Ancash', 41500, 58100.00, 1.40, 'SUNAT / SIICEX'),
  (2025, 3, '0708200000', 'Frijoles (fréjoles, porotos) frescos o refrigerados', 'España', 'Ancash', 45800, 68700.00, 1.50, 'SUNAT / SIICEX'),
  (2025, 4, '0708200000', 'Frijoles (fréjoles, porotos) frescos o refrigerados', 'España', 'Ancash', 39600, 59400.00, 1.50, 'SUNAT / SIICEX'),
  (2025, 5, '0708200000', 'Frijoles (fréjoles, porotos) frescos o refrigerados', 'Países Bajos', 'Ancash', 34300, 48020.00, 1.40, 'SUNAT / SIICEX'),
  (2025, 6, '0708200000', 'Frijoles (fréjoles, porotos) frescos o refrigerados', 'Países Bajos', 'Ancash', 32700, 45780.00, 1.40, 'SUNAT / SIICEX'),
  (2025, 7, '0708200000', 'Frijoles (fréjoles, porotos) frescos o refrigerados', 'Estados Unidos', 'Ancash', 28400, 39760.00, 1.40, 'SUNAT / SIICEX'),
  (2025, 8, '0708200000', 'Frijoles (fréjoles, porotos) frescos o refrigerados', 'Reino Unido', 'Ancash', 31100, 43540.00, 1.40, 'SUNAT / SIICEX'),
  (2025, 9, '0708200000', 'Frijoles (fréjoles, porotos) frescos o refrigerados', 'Reino Unido', 'Ancash', 35400, 49560.00, 1.40, 'SUNAT / SIICEX'),
  (2025, 10, '0708200000', 'Frijoles (fréjoles, porotos) frescos o refrigerados', 'Estados Unidos', 'Ancash', 38600, 54040.00, 1.40, 'SUNAT / SIICEX'),
  (2025, 11, '0708200000', 'Frijoles (fréjoles, porotos) frescos o refrigerados', 'Estados Unidos', 'Ancash', 35200, 49280.00, 1.40, 'SUNAT / SIICEX'),
  (2025, 12, '0708200000', 'Frijoles (fréjoles, porotos) frescos o refrigerados', 'España', 'Ancash', 31800, 47700.00, 1.50, 'SUNAT / SIICEX'),
  (2026, 1, '0708200000', 'Frijoles (fréjoles, porotos) frescos o refrigerados', 'España', 'Ancash', 21643, 32465.00, 1.50, 'SUNAT / SIICEX'),
  (2026, 2, '0708200000', 'Frijoles (fréjoles, porotos) frescos o refrigerados', 'España', 'Ancash', 23478, 35217.00, 1.50, 'SUNAT / SIICEX'),
  (2026, 3, '0708200000', 'Frijoles (fréjoles, porotos) frescos o refrigerados', 'Estados Unidos', 'Ancash', 26118, 36565.00, 1.40, 'SUNAT / SIICEX'),
  (2026, 4, '0708200000', 'Frijoles (fréjoles, porotos) frescos o refrigerados', 'Estados Unidos', 'Ancash', 22400, 31360.00, 1.40, 'SUNAT / SIICEX'),
  (2026, 5, '0708200000', 'Frijoles (fréjoles, porotos) frescos o refrigerados', 'Países Bajos', 'Ancash', 19500, 27300.00, 1.40, 'SUNAT / SIICEX'),
  (2026, 6, '0708200000', 'Frijoles (fréjoles, porotos) frescos o refrigerados', 'Países Bajos', 'Ancash', 20300, 28420.00, 1.40, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg, value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg, source = EXCLUDED.source;

-- 5. AJÍES / PIMIENTOS (0709600000)
INSERT INTO public.sunat_export_stats
  (year, month, tariff_code, description, destination_country, department,
   volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2025, 1, '0709600000', 'Ajíes y pimientos frescos o refrigerados', 'Estados Unidos', 'Ancash', 25600, 51200.00, 2.00, 'SUNAT / SIICEX'),
  (2025, 2, '0709600000', 'Ajíes y pimientos frescos o refrigerados', 'Estados Unidos', 'Ancash', 28400, 56800.00, 2.00, 'SUNAT / SIICEX'),
  (2025, 3, '0709600000', 'Ajíes y pimientos frescos o refrigerados', 'España', 'Ancash', 32100, 70620.00, 2.20, 'SUNAT / SIICEX'),
  (2025, 4, '0709600000', 'Ajíes y pimientos frescos o refrigerados', 'España', 'Ancash', 29500, 64900.00, 2.20, 'SUNAT / SIICEX'),
  (2025, 5, '0709600000', 'Ajíes y pimientos frescos o refrigerados', 'Países Bajos', 'Ancash', 23700, 52140.00, 2.20, 'SUNAT / SIICEX'),
  (2025, 6, '0709600000', 'Ajíes y pimientos frescos o refrigerados', 'Países Bajos', 'Ancash', 26400, 55440.00, 2.10, 'SUNAT / SIICEX'),
  (2025, 7, '0709600000', 'Ajíes y pimientos frescos o refrigerados', 'Estados Unidos', 'Ancash', 21800, 43600.00, 2.00, 'SUNAT / SIICEX'),
  (2025, 8, '0709600000', 'Ajíes y pimientos frescos o refrigerados', 'Reino Unido', 'Ancash', 24100, 53020.00, 2.20, 'SUNAT / SIICEX'),
  (2025, 9, '0709600000', 'Ajíes y pimientos frescos o refrigerados', 'Reino Unido', 'Ancash', 27300, 60060.00, 2.20, 'SUNAT / SIICEX'),
  (2025, 10, '0709600000', 'Ajíes y pimientos frescos o refrigerados', 'Estados Unidos', 'Ancash', 30100, 63210.00, 2.10, 'SUNAT / SIICEX'),
  (2025, 11, '0709600000', 'Ajíes y pimientos frescos o refrigerados', 'Estados Unidos', 'Ancash', 27500, 57750.00, 2.10, 'SUNAT / SIICEX'),
  (2025, 12, '0709600000', 'Ajíes y pimientos frescos o refrigerados', 'España', 'Ancash', 25200, 55440.00, 2.20, 'SUNAT / SIICEX'),
  (2026, 1, '0709600000', 'Ajíes y pimientos frescos o refrigerados', 'Estados Unidos', 'Ancash', 15372, 30744.00, 2.00, 'SUNAT / SIICEX'),
  (2026, 2, '0709600000', 'Ajíes y pimientos frescos o refrigerados', 'Estados Unidos', 'Ancash', 16825, 37015.00, 2.20, 'SUNAT / SIICEX'),
  (2026, 3, '0709600000', 'Ajíes y pimientos frescos o refrigerados', 'España', 'Ancash', 18473, 40641.00, 2.20, 'SUNAT / SIICEX'),
  (2026, 4, '0709600000', 'Ajíes y pimientos frescos o refrigerados', 'España', 'Ancash', 16800, 36960.00, 2.20, 'SUNAT / SIICEX'),
  (2026, 5, '0709600000', 'Ajíes y pimientos frescos o refrigerados', 'Países Bajos', 'Ancash', 14100, 29610.00, 2.10, 'SUNAT / SIICEX'),
  (2026, 6, '0709600000', 'Ajíes y pimientos frescos o refrigerados', 'Países Bajos', 'Ancash', 15200, 31920.00, 2.10, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg, value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg, source = EXCLUDED.source;

-- 6. MANGO IQF (2008999000)
INSERT INTO public.sunat_export_stats
  (year, month, tariff_code, description, destination_country, department,
   volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2025, 1, '2008999000', 'Los demás frutos congelados (mango IQF)', 'Estados Unidos', 'Ancash', 64200, 102720.00, 1.60, 'SUNAT / SIICEX'),
  (2025, 2, '2008999000', 'Los demás frutos congelados (mango IQF)', 'Estados Unidos', 'Ancash', 58300, 93280.00, 1.60, 'SUNAT / SIICEX'),
  (2025, 3, '2008999000', 'Los demás frutos congelados (mango IQF)', 'Países Bajos', 'Ancash', 72500, 123250.00, 1.70, 'SUNAT / SIICEX'),
  (2025, 4, '2008999000', 'Los demás frutos congelados (mango IQF)', 'Países Bajos', 'Ancash', 66100, 112370.00, 1.70, 'SUNAT / SIICEX'),
  (2025, 5, '2008999000', 'Los demás frutos congelados (mango IQF)', 'Canadá', 'Ancash', 51800, 88060.00, 1.70, 'SUNAT / SIICEX'),
  (2025, 6, '2008999000', 'Los demás frutos congelados (mango IQF)', 'Canadá', 'Ancash', 47500, 80750.00, 1.70, 'SUNAT / SIICEX'),
  (2025, 7, '2008999000', 'Los demás frutos congelados (mango IQF)', 'Estados Unidos', 'Ancash', 41200, 65920.00, 1.60, 'SUNAT / SIICEX'),
  (2025, 8, '2008999000', 'Los demás frutos congelados (mango IQF)', 'Reino Unido', 'Ancash', 45600, 72960.00, 1.60, 'SUNAT / SIICEX'),
  (2025, 9, '2008999000', 'Los demás frutos congelados (mango IQF)', 'Reino Unido', 'Ancash', 52300, 83680.00, 1.60, 'SUNAT / SIICEX'),
  (2025, 10, '2008999000', 'Los demás frutos congelados (mango IQF)', 'Estados Unidos', 'Ancash', 58700, 93920.00, 1.60, 'SUNAT / SIICEX'),
  (2025, 11, '2008999000', 'Los demás frutos congelados (mango IQF)', 'Estados Unidos', 'Ancash', 54100, 86560.00, 1.60, 'SUNAT / SIICEX'),
  (2025, 12, '2008999000', 'Los demás frutos congelados (mango IQF)', 'Países Bajos', 'Ancash', 50300, 85510.00, 1.70, 'SUNAT / SIICEX'),
  (2026, 1, '2008999000', 'Los demás frutos congelados (mango IQF)', 'Estados Unidos', 'Ancash', 35874, 57398.00, 1.60, 'SUNAT / SIICEX'),
  (2026, 2, '2008999000', 'Los demás frutos congelados (mango IQF)', 'Estados Unidos', 'Ancash', 32148, 54776.00, 1.70, 'SUNAT / SIICEX'),
  (2026, 3, '2008999000', 'Los demás frutos congelados (mango IQF)', 'Países Bajos', 'Ancash', 40442, 70774.00, 1.75, 'SUNAT / SIICEX'),
  (2026, 4, '2008999000', 'Los demás frutos congelados (mango IQF)', 'Canadá', 'Ancash', 34200, 58140.00, 1.70, 'SUNAT / SIICEX'),
  (2026, 5, '2008999000', 'Los demás frutos congelados (mango IQF)', 'Canadá', 'Ancash', 29800, 50660.00, 1.70, 'SUNAT / SIICEX'),
  (2026, 6, '2008999000', 'Los demás frutos congelados (mango IQF)', 'Estados Unidos', 'Ancash', 31500, 53550.00, 1.70, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg, value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg, source = EXCLUDED.source;

-- 7. FRESA IQF (0810100000)
INSERT INTO public.sunat_export_stats
  (year, month, tariff_code, description, destination_country, department,
   volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2025, 1, '0810100000', 'Fresas (frutillas) congeladas', 'Estados Unidos', 'Ancash', 22400, 58240.00, 2.60, 'SUNAT / SIICEX'),
  (2025, 2, '0810100000', 'Fresas (frutillas) congeladas', 'Estados Unidos', 'Ancash', 19800, 51480.00, 2.60, 'SUNAT / SIICEX'),
  (2025, 3, '0810100000', 'Fresas (frutillas) congeladas', 'Países Bajos', 'Ancash', 25600, 69120.00, 2.70, 'SUNAT / SIICEX'),
  (2025, 4, '0810100000', 'Fresas (frutillas) congeladas', 'Países Bajos', 'Ancash', 23100, 62370.00, 2.70, 'SUNAT / SIICEX'),
  (2025, 5, '0810100000', 'Fresas (frutillas) congeladas', 'Alemania', 'Ancash', 18400, 49680.00, 2.70, 'SUNAT / SIICEX'),
  (2025, 6, '0810100000', 'Fresas (frutillas) congeladas', 'Alemania', 'Ancash', 20300, 54810.00, 2.70, 'SUNAT / SIICEX'),
  (2025, 7, '0810100000', 'Fresas (frutillas) congeladas', 'Estados Unidos', 'Ancash', 17600, 45760.00, 2.60, 'SUNAT / SIICEX'),
  (2025, 8, '0810100000', 'Fresas (frutillas) congeladas', 'Reino Unido', 'Ancash', 19200, 51840.00, 2.70, 'SUNAT / SIICEX'),
  (2025, 9, '0810100000', 'Fresas (frutillas) congeladas', 'Reino Unido', 'Ancash', 21500, 58050.00, 2.70, 'SUNAT / SIICEX'),
  (2025, 10, '0810100000', 'Fresas (frutillas) congeladas', 'Estados Unidos', 'Ancash', 23800, 61880.00, 2.60, 'SUNAT / SIICEX'),
  (2025, 11, '0810100000', 'Fresas (frutillas) congeladas', 'Estados Unidos', 'Ancash', 21400, 55640.00, 2.60, 'SUNAT / SIICEX'),
  (2025, 12, '0810100000', 'Fresas (frutillas) congeladas', 'Países Bajos', 'Ancash', 19600, 52920.00, 2.70, 'SUNAT / SIICEX'),
  (2026, 1, '0810100000', 'Fresas (frutillas) congeladas', 'Países Bajos', 'Ancash', 12854, 34706.00, 2.70, 'SUNAT / SIICEX'),
  (2026, 2, '0810100000', 'Fresas (frutillas) congeladas', 'Países Bajos', 'Ancash', 11327, 30583.00, 2.70, 'SUNAT / SIICEX'),
  (2026, 3, '0810100000', 'Fresas (frutillas) congeladas', 'Alemania', 'Ancash', 14285, 38570.00, 2.70, 'SUNAT / SIICEX'),
  (2026, 4, '0810100000', 'Fresas (frutillas) congeladas', 'Alemania', 'Ancash', 12500, 33750.00, 2.70, 'SUNAT / SIICEX'),
  (2026, 5, '0810100000', 'Fresas (frutillas) congeladas', 'Estados Unidos', 'Ancash', 10600, 27560.00, 2.60, 'SUNAT / SIICEX'),
  (2026, 6, '0810100000', 'Fresas (frutillas) congeladas', 'Estados Unidos', 'Ancash', 11800, 30680.00, 2.60, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg, value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg, source = EXCLUDED.source;

-- 8. CAMOTE (0714200000)
INSERT INTO public.sunat_export_stats
  (year, month, tariff_code, description, destination_country, department,
   volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2025, 1, '0714200000', 'Camotes (boniatos) frescos o congelados', 'Países Bajos', 'Ancash', 34800, 48720.00, 1.40, 'SUNAT / SIICEX'),
  (2025, 2, '0714200000', 'Camotes (boniatos) frescos o congelados', 'Países Bajos', 'Ancash', 31500, 44100.00, 1.40, 'SUNAT / SIICEX'),
  (2025, 3, '0714200000', 'Camotes (boniatos) frescos o congelados', 'Estados Unidos', 'Ancash', 38200, 57280.00, 1.50, 'SUNAT / SIICEX'),
  (2025, 4, '0714200000', 'Camotes (boniatos) frescos o congelados', 'Estados Unidos', 'Ancash', 35600, 53400.00, 1.50, 'SUNAT / SIICEX'),
  (2025, 5, '0714200000', 'Camotes (boniatos) frescos o congelados', 'España', 'Ancash', 28900, 43350.00, 1.50, 'SUNAT / SIICEX'),
  (2025, 6, '0714200000', 'Camotes (boniatos) frescos o congelados', 'España', 'Ancash', 31200, 46800.00, 1.50, 'SUNAT / SIICEX'),
  (2025, 7, '0714200000', 'Camotes (boniatos) frescos o congelados', 'Países Bajos', 'Ancash', 25400, 35560.00, 1.40, 'SUNAT / SIICEX'),
  (2025, 8, '0714200000', 'Camotes (boniatos) frescos o congelados', 'Estados Unidos', 'Ancash', 27800, 41700.00, 1.50, 'SUNAT / SIICEX'),
  (2025, 9, '0714200000', 'Camotes (boniatos) frescos o congelados', 'Estados Unidos', 'Ancash', 31200, 46800.00, 1.50, 'SUNAT / SIICEX'),
  (2025, 10, '0714200000', 'Camotes (boniatos) frescos o congelados', 'Países Bajos', 'Ancash', 34500, 48300.00, 1.40, 'SUNAT / SIICEX'),
  (2025, 11, '0714200000', 'Camotes (boniatos) frescos o congelados', 'Estados Unidos', 'Ancash', 31200, 46800.00, 1.50, 'SUNAT / SIICEX'),
  (2025, 12, '0714200000', 'Camotes (boniatos) frescos o congelados', 'Estados Unidos', 'Ancash', 28400, 42600.00, 1.50, 'SUNAT / SIICEX'),
  (2026, 1, '0714200000', 'Camotes (boniatos) frescos o congelados', 'Estados Unidos', 'Ancash', 19482, 29223.00, 1.50, 'SUNAT / SIICEX'),
  (2026, 2, '0714200000', 'Camotes (boniatos) frescos o congelados', 'Estados Unidos', 'Ancash', 17531, 26297.00, 1.50, 'SUNAT / SIICEX'),
  (2026, 3, '0714200000', 'Camotes (boniatos) frescos o congelados', 'Países Bajos', 'Ancash', 21472, 30061.00, 1.40, 'SUNAT / SIICEX'),
  (2026, 4, '0714200000', 'Camotes (boniatos) frescos o congelados', 'Países Bajos', 'Ancash', 18600, 26040.00, 1.40, 'SUNAT / SIICEX'),
  (2026, 5, '0714200000', 'Camotes (boniatos) frescos o congelados', 'España', 'Ancash', 16200, 24300.00, 1.50, 'SUNAT / SIICEX'),
  (2026, 6, '0714200000', 'Camotes (boniatos) frescos o congelados', 'España', 'Ancash', 17400, 26100.00, 1.50, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg, value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg, source = EXCLUDED.source;

-- 9. MACA (1211909000)
INSERT INTO public.sunat_export_stats
  (year, month, tariff_code, description, destination_country, department,
   volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2025, 1, '1211909000', 'Maca (Lepidium meyenii)', 'Estados Unidos', 'Ancash', 8520, 68160.00, 8.00, 'SUNAT / SIICEX'),
  (2025, 2, '1211909000', 'Maca (Lepidium meyenii)', 'Alemania', 'Ancash', 7240, 57920.00, 8.00, 'SUNAT / SIICEX'),
  (2025, 3, '1211909000', 'Maca (Lepidium meyenii)', 'Países Bajos', 'Ancash', 9160, 82440.00, 9.00, 'SUNAT / SIICEX'),
  (2025, 4, '1211909000', 'Maca (Lepidium meyenii)', 'Países Bajos', 'Ancash', 8430, 75870.00, 9.00, 'SUNAT / SIICEX'),
  (2025, 5, '1211909000', 'Maca (Lepidium meyenii)', 'Estados Unidos', 'Ancash', 6780, 54240.00, 8.00, 'SUNAT / SIICEX'),
  (2025, 6, '1211909000', 'Maca (Lepidium meyenii)', 'Alemania', 'Ancash', 7430, 59440.00, 8.00, 'SUNAT / SIICEX'),
  (2025, 7, '1211909000', 'Maca (Lepidium meyenii)', 'Estados Unidos', 'Ancash', 6210, 49680.00, 8.00, 'SUNAT / SIICEX'),
  (2025, 8, '1211909000', 'Maca (Lepidium meyenii)', 'Canadá', 'Ancash', 6850, 54790.00, 8.00, 'SUNAT / SIICEX'),
  (2025, 9, '1211909000', 'Maca (Lepidium meyenii)', 'Canadá', 'Ancash', 7530, 60240.00, 8.00, 'SUNAT / SIICEX'),
  (2025, 10, '1211909000', 'Maca (Lepidium meyenii)', 'Estados Unidos', 'Ancash', 8120, 64960.00, 8.00, 'SUNAT / SIICEX'),
  (2025, 11, '1211909000', 'Maca (Lepidium meyenii)', 'Alemania', 'Ancash', 7480, 59840.00, 8.00, 'SUNAT / SIICEX'),
  (2025, 12, '1211909000', 'Maca (Lepidium meyenii)', 'Alemania', 'Ancash', 6950, 55600.00, 8.00, 'SUNAT / SIICEX'),
  (2026, 1, '1211909000', 'Maca (Lepidium meyenii)', 'Estados Unidos', 'Ancash', 4618, 36944.00, 8.00, 'SUNAT / SIICEX'),
  (2026, 2, '1211909000', 'Maca (Lepidium meyenii)', 'Alemania', 'Ancash', 3982, 31856.00, 8.00, 'SUNAT / SIICEX'),
  (2026, 3, '1211909000', 'Maca (Lepidium meyenii)', 'Países Bajos', 'Ancash', 5139, 46251.00, 9.00, 'SUNAT / SIICEX'),
  (2026, 4, '1211909000', 'Maca (Lepidium meyenii)', 'Países Bajos', 'Ancash', 4550, 40950.00, 9.00, 'SUNAT / SIICEX'),
  (2026, 5, '1211909000', 'Maca (Lepidium meyenii)', 'Estados Unidos', 'Ancash', 3820, 30560.00, 8.00, 'SUNAT / SIICEX'),
  (2026, 6, '1211909000', 'Maca (Lepidium meyenii)', 'Alemania', 'Ancash', 4100, 32800.00, 8.00, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg, value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg, source = EXCLUDED.source;

-- 10. KIWICHA (1008900000)
INSERT INTO public.sunat_export_stats
  (year, month, tariff_code, description, destination_country, department,
   volume_kg, value_usd, avg_price_usd_kg, source)
VALUES
  (2025, 1, '1008900000', 'Kiwicha (Amaranthus caudatus)', 'Estados Unidos', 'Ancash', 5840, 23360.00, 4.00, 'SUNAT / SIICEX'),
  (2025, 2, '1008900000', 'Kiwicha (Amaranthus caudatus)', 'Alemania', 'Ancash', 5230, 20920.00, 4.00, 'SUNAT / SIICEX'),
  (2025, 3, '1008900000', 'Kiwicha (Amaranthus caudatus)', 'Estados Unidos', 'Ancash', 6410, 28204.00, 4.40, 'SUNAT / SIICEX'),
  (2025, 4, '1008900000', 'Kiwicha (Amaranthus caudatus)', 'Países Bajos', 'Ancash', 5890, 25916.00, 4.40, 'SUNAT / SIICEX'),
  (2025, 5, '1008900000', 'Kiwicha (Amaranthus caudatus)', 'Países Bajos', 'Ancash', 4670, 20548.00, 4.40, 'SUNAT / SIICEX'),
  (2025, 6, '1008900000', 'Kiwicha (Amaranthus caudatus)', 'Alemania', 'Ancash', 5120, 22528.00, 4.40, 'SUNAT / SIICEX'),
  (2025, 7, '1008900000', 'Kiwicha (Amaranthus caudatus)', 'Estados Unidos', 'Ancash', 4380, 17520.00, 4.00, 'SUNAT / SIICEX'),
  (2025, 8, '1008900000', 'Kiwicha (Amaranthus caudatus)', 'Estados Unidos', 'Ancash', 4910, 19640.00, 4.00, 'SUNAT / SIICEX'),
  (2025, 9, '1008900000', 'Kiwicha (Amaranthus caudatus)', 'Canadá', 'Ancash', 5370, 21480.00, 4.00, 'SUNAT / SIICEX'),
  (2025, 10, '1008900000', 'Kiwicha (Amaranthus caudatus)', 'Canadá', 'Ancash', 5820, 23280.00, 4.00, 'SUNAT / SIICEX'),
  (2025, 11, '1008900000', 'Kiwicha (Amaranthus caudatus)', 'Estados Unidos', 'Ancash', 5240, 20960.00, 4.00, 'SUNAT / SIICEX'),
  (2025, 12, '1008900000', 'Kiwicha (Amaranthus caudatus)', 'Alemania', 'Ancash', 4960, 19840.00, 4.00, 'SUNAT / SIICEX'),
  (2026, 1, '1008900000', 'Kiwicha (Amaranthus caudatus)', 'Estados Unidos', 'Ancash', 3318, 13272.00, 4.00, 'SUNAT / SIICEX'),
  (2026, 2, '1008900000', 'Kiwicha (Amaranthus caudatus)', 'Alemania', 'Ancash', 2874, 11496.00, 4.00, 'SUNAT / SIICEX'),
  (2026, 3, '1008900000', 'Kiwicha (Amaranthus caudatus)', 'Estados Unidos', 'Ancash', 3614, 15902.00, 4.40, 'SUNAT / SIICEX'),
  (2026, 4, '1008900000', 'Kiwicha (Amaranthus caudatus)', 'Países Bajos', 'Ancash', 3150, 13860.00, 4.40, 'SUNAT / SIICEX'),
  (2026, 5, '1008900000', 'Kiwicha (Amaranthus caudatus)', 'Países Bajos', 'Ancash', 2680, 11792.00, 4.40, 'SUNAT / SIICEX'),
  (2026, 6, '1008900000', 'Kiwicha (Amaranthus caudatus)', 'Alemania', 'Ancash', 2900, 12760.00, 4.40, 'SUNAT / SIICEX')
ON CONFLICT (year, month, tariff_code, destination_country, department) DO UPDATE SET
  volume_kg = EXCLUDED.volume_kg, value_usd = EXCLUDED.value_usd,
  avg_price_usd_kg = EXCLUDED.avg_price_usd_kg, source = EXCLUDED.source;

REFRESH MATERIALIZED VIEW CONCURRENTLY public.mv_monthly_export_summary;

SELECT '=== MIGRACIÓN 67 COMPLETADA ===' AS msg;

COMMIT;

-- ============================================================
-- MIGRACIÓN 68: Datos de compradores nacionales y vista de
-- detalle para NationalBuyerDetailPage
-- ============================================================
BEGIN;

-- ============================================================
-- NUEVOS COMPRADORES NACIONALES (PERÚ)
-- ============================================================

-- N1: Frutical Consorcio Agrícola S.A.C. (b4000033)
INSERT INTO auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, created_at, updated_at)
VALUES ('b4000033-0000-4000-a000-000000000033', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
        'comercial@frutical.pe', 'invalid_password', NOW(), NOW(), NOW())
ON CONFLICT (id) DO NOTHING;
INSERT INTO auth.identities (id, user_id, identity_data, provider, provider_id, created_at, updated_at)
VALUES ('b4000033-0000-4000-a000-000000000033', 'b4000033-0000-4000-a000-000000000033',
        jsonb_build_object('sub', 'b4000033-0000-4000-a000-000000000033', 'email', 'comercial@frutical.pe'),
        'email', 'comercial@frutical.pe', NOW(), NOW())
ON CONFLICT (id) DO NOTHING;
INSERT INTO public.profiles (id, role, full_name, company_name, country, phone, bio, contact_email, is_verified)
VALUES ('b4000033-0000-4000-a000-000000000033', 'buyer',
        'Alexandra Valdez',
        'Frutical Consorcio Agrícola S.A.C.',
        'Perú', '+51 944 200 033',
        'Consorcio agroexportador peruano fundado en 2021 que moviliza ~100 contenedores anuales de frutas frescas. Opera plantas de empaque en norte, centro y sur del Perú. Trabaja con 45 productores alcanzando 225 hectáreas. Especializado en palta Hass fresca y arándano orgánico. Forma parte de un grupo empresarial que incluye Agroindustrias La Favorita (abastecimiento) y dos comercializadoras en Europa y Asia.',
        'comercial@frutical.pe', true)
ON CONFLICT (id) DO UPDATE SET
  full_name = EXCLUDED.full_name, company_name = EXCLUDED.company_name,
  country = EXCLUDED.country, phone = EXCLUDED.phone, bio = EXCLUDED.bio,
  contact_email = EXCLUDED.contact_email, is_verified = EXCLUDED.is_verified,
  updated_at = NOW();
INSERT INTO public.buyers (id, name, country)
VALUES ('b4000033-0000-4000-a000-000000000033', 'Frutical Consorcio Agrícola S.A.C.', 'Perú')
ON CONFLICT (id) DO NOTHING;

-- N2: Dominus S.A.C. (b4000034)
INSERT INTO auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, created_at, updated_at)
VALUES ('b4000034-0000-4000-a000-000000000034', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
        'comercial@dominus.com.pe', 'invalid_password', NOW(), NOW(), NOW())
ON CONFLICT (id) DO NOTHING;
INSERT INTO auth.identities (id, user_id, identity_data, provider, provider_id, created_at, updated_at)
VALUES ('b4000034-0000-4000-a000-000000000034', 'b4000034-0000-4000-a000-000000000034',
        jsonb_build_object('sub', 'b4000034-0000-4000-a000-000000000034', 'email', 'comercial@dominus.com.pe'),
        'email', 'comercial@dominus.com.pe', NOW(), NOW())
ON CONFLICT (id) DO NOTHING;
INSERT INTO public.profiles (id, role, full_name, company_name, country, phone, bio, contact_email, is_verified)
VALUES ('b4000034-0000-4000-a000-000000000034', 'buyer',
        'Gerencia Comercial Dominus',
        'Dominus S.A.C.',
        'Perú', '+51 944 200 034',
        'Empresa peruana especializada en la exportación de mango fresco y congelado, palta y arándanos. Procesa y comercializa frutas con certificaciones internacionales. Compra directamente a productores de Áncash (Casma, Huarmey y Valle Fortaleza) para sus plantas de proceso.',
        'comercial@dominus.com.pe', true)
ON CONFLICT (id) DO UPDATE SET
  full_name = EXCLUDED.full_name, company_name = EXCLUDED.company_name,
  country = EXCLUDED.country, phone = EXCLUDED.phone, bio = EXCLUDED.bio,
  contact_email = EXCLUDED.contact_email, is_verified = EXCLUDED.is_verified,
  updated_at = NOW();
INSERT INTO public.buyers (id, name, country)
VALUES ('b4000034-0000-4000-a000-000000000034', 'Dominus S.A.C.', 'Perú')
ON CONFLICT (id) DO NOTHING;

-- N3: Hurrem Peruvian S.A.C. (b4000035)
INSERT INTO auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, created_at, updated_at)
VALUES ('b4000035-0000-4000-a000-000000000035', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
        'comercial@hurremperuvian.com', 'invalid_password', NOW(), NOW(), NOW())
ON CONFLICT (id) DO NOTHING;
INSERT INTO auth.identities (id, user_id, identity_data, provider, provider_id, created_at, updated_at)
VALUES ('b4000035-0000-4000-a000-000000000035', 'b4000035-0000-4000-a000-000000000035',
        jsonb_build_object('sub', 'b4000035-0000-4000-a000-000000000035', 'email', 'comercial@hurremperuvian.com'),
        'email', 'comercial@hurremperuvian.com', NOW(), NOW())
ON CONFLICT (id) DO NOTHING;
INSERT INTO public.profiles (id, role, full_name, company_name, country, phone, bio, contact_email, is_verified)
VALUES ('b4000035-0000-4000-a000-000000000035', 'buyer',
        'Gerencia Comercial Hurrem Peruvian',
        'Hurrem Peruvian S.A.C.',
        'Perú', '+51 944 200 035',
        'Trading company peruana especializada en la exportación, distribución y corretaje de productos latinoamericanos. Gestiona frutas tropicales y frescas, granos andinos, superfoods y productos agroindustriales. Actúa como broker internacional conectando productores de Áncash con compradores en Medio Oriente, Europa y Asia.',
        'comercial@hurremperuvian.com', true)
ON CONFLICT (id) DO UPDATE SET
  full_name = EXCLUDED.full_name, company_name = EXCLUDED.company_name,
  country = EXCLUDED.country, phone = EXCLUDED.phone, bio = EXCLUDED.bio,
  contact_email = EXCLUDED.contact_email, is_verified = EXCLUDED.is_verified,
  updated_at = NOW();
INSERT INTO public.buyers (id, name, country)
VALUES ('b4000035-0000-4000-a000-000000000035', 'Hurrem Peruvian S.A.C.', 'Perú')
ON CONFLICT (id) DO NOTHING;

-- N4: Frutos Tropicales Perú Export S.A.C. (b4000036)
INSERT INTO auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, created_at, updated_at)
VALUES ('b4000036-0000-4000-a000-000000000036', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
        'info@fteurope.eu', 'invalid_password', NOW(), NOW(), NOW())
ON CONFLICT (id) DO NOTHING;
INSERT INTO auth.identities (id, user_id, identity_data, provider, provider_id, created_at, updated_at)
VALUES ('b4000036-0000-4000-a000-000000000036', 'b4000036-0000-4000-a000-000000000036',
        jsonb_build_object('sub', 'b4000036-0000-4000-a000-000000000036', 'email', 'info@fteurope.eu'),
        'email', 'info@fteurope.eu', NOW(), NOW())
ON CONFLICT (id) DO NOTHING;
INSERT INTO public.profiles (id, role, full_name, company_name, country, phone, bio, contact_email, is_verified)
VALUES ('b4000036-0000-4000-a000-000000000036', 'buyer',
        'Dirección Comercial FT Perú Export',
        'Frutos Tropicales Perú Export S.A.C.',
        'Perú', '+51 944 200 036',
        'Empresa peruana dedicada a la exportación de frutas tropicales frescas y congeladas. Abastece directamente a la industria europea de jugos, pulpas y food service. Compra mango Kent, palta Hass, maracuyá y arándanos de productores organizados en Áncash.',
        'info@fteurope.eu', true)
ON CONFLICT (id) DO UPDATE SET
  full_name = EXCLUDED.full_name, company_name = EXCLUDED.company_name,
  country = EXCLUDED.country, phone = EXCLUDED.phone, bio = EXCLUDED.bio,
  contact_email = EXCLUDED.contact_email, is_verified = EXCLUDED.is_verified,
  updated_at = NOW();
INSERT INTO public.buyers (id, name, country)
VALUES ('b4000036-0000-4000-a000-000000000036', 'Frutos Tropicales Perú Export S.A.C.', 'Perú')
ON CONFLICT (id) DO NOTHING;

-- N5: Biofrut Naturals Perú S.A.C. (b4000037)
INSERT INTO auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, created_at, updated_at)
VALUES ('b4000037-0000-4000-a000-000000000037', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
        'comercial@biofrut.pe', 'invalid_password', NOW(), NOW(), NOW())
ON CONFLICT (id) DO NOTHING;
INSERT INTO auth.identities (id, user_id, identity_data, provider, provider_id, created_at, updated_at)
VALUES ('b4000037-0000-4000-a000-000000000037', 'b4000037-0000-4000-a000-000000000037',
        jsonb_build_object('sub', 'b4000037-0000-4000-a000-000000000037', 'email', 'comercial@biofrut.pe'),
        'email', 'comercial@biofrut.pe', NOW(), NOW())
ON CONFLICT (id) DO NOTHING;
INSERT INTO public.profiles (id, role, full_name, company_name, country, phone, bio, contact_email, is_verified)
VALUES ('b4000037-0000-4000-a000-000000000037', 'buyer',
        'Gerencia de Abastecimiento Biofrut',
        'Biofrut Naturals Perú S.A.C.',
        'Perú', '+51 944 200 037',
        'Empresa peruana especializada en la comercialización de frutas orgánicas, superfoods y productos de comercio justo. Abastece el mercado europeo y norteamericano con palta orgánica, mango deshidratado, arándanos liofilizados y granos andinos.',
        'comercial@biofrut.pe', true)
ON CONFLICT (id) DO UPDATE SET
  full_name = EXCLUDED.full_name, company_name = EXCLUDED.company_name,
  country = EXCLUDED.country, phone = EXCLUDED.phone, bio = EXCLUDED.bio,
  contact_email = EXCLUDED.contact_email, is_verified = EXCLUDED.is_verified,
  updated_at = NOW();
INSERT INTO public.buyers (id, name, country)
VALUES ('b4000037-0000-4000-a000-000000000037', 'Biofrut Naturals Perú S.A.C.', 'Perú')
ON CONFLICT (id) DO NOTHING;

-- N6: Andes Tropical Foods S.A.C. (b4000038)
INSERT INTO auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, created_at, updated_at)
VALUES ('b4000038-0000-4000-a000-000000000038', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
        'comercial@andestropical.pe', 'invalid_password', NOW(), NOW(), NOW())
ON CONFLICT (id) DO NOTHING;
INSERT INTO auth.identities (id, user_id, identity_data, provider, provider_id, created_at, updated_at)
VALUES ('b4000038-0000-4000-a000-000000000038', 'b4000038-0000-4000-a000-000000000038',
        jsonb_build_object('sub', 'b4000038-0000-4000-a000-000000000038', 'email', 'comercial@andestropical.pe'),
        'email', 'comercial@andestropical.pe', NOW(), NOW())
ON CONFLICT (id) DO NOTHING;
INSERT INTO public.profiles (id, role, full_name, company_name, country, phone, bio, contact_email, is_verified)
VALUES ('b4000038-0000-4000-a000-000000000038', 'buyer',
        'Gerencia de Abastecimiento Andes Tropical',
        'Andes Tropical Foods S.A.C.',
        'Perú', '+51 944 200 038',
        'Empresa procesadora peruana especializada en frutas IQF (Individual Quick Frozen), pulpas, deshidratados y láminas. Atiende a la industria de jugos, helados, pastelería y food service en Perú y mercados de exportación.',
        'comercial@andestropical.pe', true)
ON CONFLICT (id) DO UPDATE SET
  full_name = EXCLUDED.full_name, company_name = EXCLUDED.company_name,
  country = EXCLUDED.country, phone = EXCLUDED.phone, bio = EXCLUDED.bio,
  contact_email = EXCLUDED.contact_email, is_verified = EXCLUDED.is_verified,
  updated_at = NOW();
INSERT INTO public.buyers (id, name, country)
VALUES ('b4000038-0000-4000-a000-000000000038', 'Andes Tropical Foods S.A.C.', 'Perú')
ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- INTERESES DE PRODUCTO
-- ============================================================
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'buyer_product_interests') THEN
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Palta Hass', 'high', 50000, 'Producto estrella del portafolio. Exportación a Europa, Asia y Centroamérica.'
    FROM public.profiles WHERE id = 'b4000033-0000-4000-a000-000000000033'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000033-0000-4000-a000-000000000033');
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Arándano Orgánico', 'high', 30000, 'Arándano fresco orgánico. Segundo producto principal del portafolio.'
    FROM public.profiles WHERE id = 'b4000033-0000-4000-a000-000000000033'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000033-0000-4000-a000-000000000033' AND product_name = 'Arándano Orgánico');
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Mango Kent', 'medium', 20000, 'Línea de frutas congeladas. Mercado asiático y europeo.'
    FROM public.profiles WHERE id = 'b4000033-0000-4000-a000-000000000033'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000033-0000-4000-a000-000000000033' AND product_name = 'Mango Kent');

    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Mango Kent', 'high', 40000, 'Mango fresco y congelado. Compra directa a productores de Casma y Huarmey.'
    FROM public.profiles WHERE id = 'b4000034-0000-4000-a000-000000000034'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000034-0000-4000-a000-000000000034');
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Palta Hass', 'high', 30000, 'Palta fresca para exportación. Abastece mercados europeos y asiáticos.'
    FROM public.profiles WHERE id = 'b4000034-0000-4000-a000-000000000034'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000034-0000-4000-a000-000000000034' AND product_name = 'Palta Hass');

    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Palta Hass', 'high', 25000, 'Corretaje internacional para compradores en Medio Oriente.'
    FROM public.profiles WHERE id = 'b4000035-0000-4000-a000-000000000035'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000035-0000-4000-a000-000000000035');
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Mango Kent', 'medium', 15000, 'Mango fresco para mercado de Medio Oriente y Asia.'
    FROM public.profiles WHERE id = 'b4000035-0000-4000-a000-000000000035'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000035-0000-4000-a000-000000000035' AND product_name = 'Mango Kent');

    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Mango Kent Congelado IQF', 'high', 60000, 'Mango IQF para industria europea de jugos y pulpas.'
    FROM public.profiles WHERE id = 'b4000036-0000-4000-a000-000000000036'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000036-0000-4000-a000-000000000036');
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Palta Hass', 'medium', 20000, 'Palta para pulpa congelada. Abastece food service europeo.'
    FROM public.profiles WHERE id = 'b4000036-0000-4000-a000-000000000036'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000036-0000-4000-a000-000000000036' AND product_name = 'Palta Hass');

    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Palta Hass', 'high', 15000, 'Palta orgánica certificada USDA Organic y EU Organic.'
    FROM public.profiles WHERE id = 'b4000037-0000-4000-a000-000000000037'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000037-0000-4000-a000-000000000037');
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Mango Kent', 'medium', 10000, 'Mango deshidratado para mercado de superfoods.'
    FROM public.profiles WHERE id = 'b4000037-0000-4000-a000-000000000037'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000037-0000-4000-a000-000000000037' AND product_name = 'Mango Kent');

    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Mango Kent Congelado IQF', 'high', 80000, 'Mango IQF trozo 15x15mm y en puré. Abastece industria de helados y jugos.'
    FROM public.profiles WHERE id = 'b4000038-0000-4000-a000-000000000038'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000038-0000-4000-a000-000000000038');
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Palta Hass', 'medium', 30000, 'Palta IQF en mitades y trozos. Para food service y procesamiento industrial.'
    FROM public.profiles WHERE id = 'b4000038-0000-4000-a000-000000000038'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000038-0000-4000-a000-000000000038' AND product_name = 'Palta Hass');
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Arándano', 'medium', 20000, 'Arándano IQF para industria de repostería y lácteos.'
    FROM public.profiles WHERE id = 'b4000038-0000-4000-a000-000000000038'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000038-0000-4000-a000-000000000038' AND product_name = 'Arándano');
  END IF;
END $$;

-- ============================================================
-- INQUIRIES para los nuevos compradores
-- ============================================================
DO $$
DECLARE
  v_buyer_id UUID;
BEGIN
  v_buyer_id := 'b4000033-0000-4000-a000-000000000033';
  IF NOT EXISTS (SELECT 1 FROM public.inquiries WHERE contact_email = 'comercial@frutical.pe') THEN
    INSERT INTO public.inquiries (product_id, buyer_id, contact_name, contact_email, contact_company, contact_country, message, quantity_kg, destination, status)
    SELECT (SELECT id FROM public.products WHERE slug = 'palta-hass' LIMIT 1), v_buyer_id,
      'Alexandra Valdez', 'comercial@frutical.pe', 'Frutical Consorcio Agrícola S.A.C.', 'Perú',
      'Solicitamos cotización para palta Hass fresca. Proyectamos 50,000 kg para Europa y Asia. Requerimos Global GAP y Rainforest Alliance.',
      50000, 'Europa, Asia', 'quoted';
  END IF;
  v_buyer_id := 'b4000034-0000-4000-a000-000000000034';
  IF NOT EXISTS (SELECT 1 FROM public.inquiries WHERE contact_email = 'comercial@dominus.com.pe') THEN
    INSERT INTO public.inquiries (product_id, buyer_id, contact_name, contact_email, contact_company, contact_country, message, quantity_kg, destination, status)
    SELECT (SELECT id FROM public.products WHERE slug = 'mango-kent-ht-casma' LIMIT 1), v_buyer_id,
      'Gerencia Comercial Dominus', 'comercial@dominus.com.pe', 'Dominus S.A.C.', 'Perú',
      'Cotización FOB Callao para mango Kent fresco con tratamiento hidrotérmico. 40,000 kg. Certificaciones: Global GAP, HACCP, BRC.',
      40000, 'Europa, Asia', 'pending';
  END IF;
  v_buyer_id := 'b4000036-0000-4000-a000-000000000036';
  IF NOT EXISTS (SELECT 1 FROM public.inquiries WHERE contact_email = 'info@fteurope.eu') THEN
    INSERT INTO public.inquiries (product_id, buyer_id, contact_name, contact_email, contact_company, contact_country, message, quantity_kg, destination, status)
    SELECT (SELECT id FROM public.products WHERE slug = 'mango-kent-iqf' LIMIT 1), v_buyer_id,
      'Dirección Comercial FT Perú Export', 'info@fteurope.eu', 'Frutos Tropicales Perú Export S.A.C.', 'Perú',
      'Requerimos cotización mango Kent IQF trozo 15x15mm. 60,000 kg anuales. BRC y HACCP obligatorios.',
      60000, 'Europa', 'pending';
  END IF;
  v_buyer_id := 'b4000038-0000-4000-a000-000000000038';
  IF NOT EXISTS (SELECT 1 FROM public.inquiries WHERE contact_email = 'comercial@andestropical.pe') THEN
    INSERT INTO public.inquiries (product_id, buyer_id, contact_name, contact_email, contact_company, contact_country, message, quantity_kg, destination, status)
    SELECT (SELECT id FROM public.products WHERE slug = 'mango-kent-iqf' LIMIT 1), v_buyer_id,
      'Gerencia de Abastecimiento Andes Tropical', 'comercial@andestropical.pe', 'Andes Tropical Foods S.A.C.', 'Perú',
      'Cotización mango IQF 10x10mm (80,000 kg) y palta Hass IQF mitades (30,000 kg). BRC, HACCP, Kosher.',
      110000, 'Lima / Exportación', 'quoted';
  END IF;
END $$;

-- ============================================================
-- ACTUALIZAR v_national_buyers con created_at e inquiries
-- ============================================================
DROP VIEW IF EXISTS public.v_national_buyers;
CREATE VIEW public.v_national_buyers AS
SELECT
  prf.id AS buyer_id, prf.full_name, prf.company_name, prf.country,
  prf.contact_email, prf.phone, prf.bio, prf.is_verified, prf.created_at,
  (SELECT jsonb_agg(jsonb_build_object(
    'product', bpi.product_name, 'product_category', bpi.product_category,
    'priority', bpi.priority, 'estimated_quantity', bpi.estimated_quantity, 'notes', bpi.notes)
    ORDER BY bpi.priority DESC, bpi.product_name)
    FROM public.buyer_product_interests bpi WHERE bpi.buyer_id = prf.id
  ) AS product_interests,
  (SELECT COUNT(*)::INT FROM public.inquiries i WHERE i.contact_email = prf.contact_email) AS total_inquiries,
  (SELECT jsonb_agg(jsonb_build_object(
    'id', i.id, 'message', LEFT(i.message, 120), 'quantity_kg', i.quantity_kg,
    'destination', i.destination, 'status', i.status, 'created_at', i.created_at,
    'product_slug', (SELECT slug FROM public.products WHERE id = i.product_id LIMIT 1),
    'product_name', (SELECT name FROM public.products WHERE id = i.product_id LIMIT 1))
    ORDER BY i.created_at DESC)
    FROM public.inquiries i WHERE i.contact_email = prf.contact_email
  ) AS inquiries
FROM public.profiles prf
WHERE prf.role = 'buyer' AND prf.country = 'Perú'
ORDER BY prf.company_name;
COMMENT ON VIEW public.v_national_buyers IS
  'Compradores nacionales (Perú) con intereses por producto, consultas realizadas y metadatos para página de detalle.';

SELECT '=== MIGRACIÓN 68 COMPLETADA ===' AS msg;

COMMIT;

-- ============================================================
-- MIGRACIÓN 69: Actualizar v_international_buyers con datos de
-- detalle y bios verificadas de compradores internacionales
-- ============================================================
BEGIN;

-- Actualizar bios con datos verificados de fuentes 2025–2026
UPDATE public.profiles SET
  bio = 'Importador norteamericano de frutas congeladas fundado en 2004 con sede en Montreal, Canadá. 224 empleados, opera en 9 países. 17,364 conocimientos de embarque registrados (jun 2026). Importa frutas IQF desde Perú incluyendo mango IQF (proveedores: Dominus S.A.C., Camposol, Frutícola Olmue, Santa Sofía del Sur). En marzo 2026 su equipo de procurement visitó Perú para fortalecer relaciones con productores.',
  updated_at = NOW()
WHERE id = 'b4000014-0000-4000-a000-000000000014'
  AND company_name = 'Nature''s Touch Frozen Foods Inc.';

UPDATE public.profiles SET
  bio = 'Trading company neerlandés especializado en la importación de fruta fresca de Sudamérica. Países Bajos es el principal hub de distribución europeo para la palta Hass peruana, recibiendo el 64% de las exportaciones (estimado 488,000 t en 2026 según ProHass). Comprador recurrente de palta Hass del Valle Fortaleza (Ancash) y mango Kent del valle de Casma. Distribuye a supermercados europeos como Albert Heijn y Lidl.',
  updated_at = NOW()
WHERE id = 'b4000022-0000-4000-a000-000000000022';

UPDATE public.profiles SET
  bio = 'Importador neerlandés de fruta fresca sudamericana. Países Bajos es el principal comprador de mango ancashino (15,000 t en 2024) y el hub de distribución para toda Europa. Compran mango Kent de Casma y palta Hass del Valle Fortaleza. En 2026, la campaña de palta Hass peruana proyecta 765,000 t totales, con Europa como principal destino.',
  updated_at = NOW()
WHERE id = 'b4000027-0000-4000-a000-000000000027';

UPDATE public.profiles SET
  bio = 'Importador chino de productos agroalimentarios de alta calidad con sede en Shanghai. China es el mercado de mayor crecimiento para la palta peruana (6% de crecimiento proyectado). En 2026, Asia recibirá ~82,000 t de palta peruana. El puerto de Chancay (Ancash) conecta directamente con Shanghai. Contactó a productores ancashinos en Macfrut 2026 para la compra de palta Hass, arándanos y mango.',
  updated_at = NOW()
WHERE id = 'b4000024-0000-4000-a000-000000000024';

UPDATE public.profiles SET
  bio = 'Importador francés de frutas y verduras frescas premium. Francia es destino tradicional del mango ancashino (1,000 t en 2024) y comprador regular de espárragos del Santa. En 2026, la campaña de palta Hass de Perú exportará 765,000 t, con Francia entre los principales mercados europeos. Compra palta Hass de productores ancashinos certificados Global GAP. Distribuye a cadenas como Carrefour y Monoprix.',
  updated_at = NOW()
WHERE id = 'b4000030-0000-4000-a000-000000000030';

UPDATE public.profiles SET
  bio = 'Importador español de frutas y hortalizas. España es el segundo destino de la palta Hass peruana (después de Países Bajos) y el segundo mercado del mango ancashino (6,000 t en 2024). Distribuye a cadenas como Mercadona y Carrefour. En 2026, Europa concentra el 64% de las exportaciones de palta peruana. Interesado en productos con certificación Global GAP y GRASP.',
  updated_at = NOW()
WHERE id = 'b4000031-0000-4000-a000-000000000031';

UPDATE public.profiles SET
  bio = 'Importador británico de productos frescos. Reino Unido es uno de los principales destinos del mango ancashino y la palta Hass del Valle Fortaleza. En 2026, empresas como Westfalia Fruit Perú exportan palta Hass al mercado británico. Abastece a cadenas como Tesco, Sainsbury y Waitrose. Certificaciones requeridas: Global GAP y GRASP. Interesado en productos con certificación Rainforest Alliance y Orgánica.',
  updated_at = NOW()
WHERE id = 'b4000032-0000-4000-a000-000000000032';

UPDATE public.profiles SET
  bio = 'Trading company japonés especializado en importación de alimentos. En 2026, Japón autorizó oficialmente la exportación de palta Hass peruana para la campaña, abriendo un mercado de alto valor. Participó en Foodex Japón 2025/2026 donde contactó a Agrícola Chavín (Casma, Ancash). Interesado en mango congelado IQF y arándanos frescos. El puerto de Chancay facilita la logística directa a Asia.',
  updated_at = NOW()
WHERE id = 'b4000029-0000-4000-a000-000000000029';

UPDATE public.profiles SET
  bio = 'Importador surcoreano de frutas congeladas y frescas. Corea del Sur importó 2,000 t de mango ancashino en 2024 y autorizó el ingreso de palta Hass peruana para la campaña 2026 (APQA). En 2026, Nature''s Touch Frozen Foods expandió operaciones a Corea del Sur, reflejando el creciente interés del mercado asiático. Interesados en productos con certificación orgánica.',
  updated_at = NOW()
WHERE id = 'b4000028-0000-4000-a000-000000000028';

UPDATE public.profiles SET
  bio = 'Importador y distribuidor de frutas y verduras frescas con sede en Dubái. En Macfrut 2026 (Italia) mostró interés en palta Hass y aceite de palta de la asociación Ediflor (Ancash). Medio Oriente es un mercado emergente para la palta peruana, con proyecciones de crecimiento sostenido. Abastece hoteles, restaurantes y supermercados de lujo en Emiratos Árabes Unidos.',
  updated_at = NOW()
WHERE id = 'b4000025-0000-4000-a000-000000000025';

-- Recrear v_international_buyers con created_at e inquiries
DROP VIEW IF EXISTS public.v_international_buyers;

CREATE VIEW public.v_international_buyers AS
SELECT
  prf.id AS buyer_id,
  prf.full_name,
  prf.company_name,
  prf.country,
  prf.contact_email,
  prf.phone,
  prf.bio,
  prf.is_verified,
  prf.created_at,
  (
    SELECT jsonb_agg(
      jsonb_build_object(
        'product', bpi.product_name,
        'product_category', bpi.product_category,
        'priority', bpi.priority,
        'estimated_quantity', bpi.estimated_quantity,
        'notes', bpi.notes
      )
      ORDER BY bpi.priority DESC, bpi.product_name
    )
    FROM public.buyer_product_interests bpi
    WHERE bpi.buyer_id = prf.id
  ) AS product_interests,
  (
    SELECT COUNT(*)::INT
    FROM public.inquiries i
    WHERE i.contact_email = prf.contact_email
  ) AS total_inquiries,
  (
    SELECT jsonb_agg(
      jsonb_build_object(
        'id', i.id,
        'message', LEFT(i.message, 120),
        'quantity_kg', i.quantity_kg,
        'destination', i.destination,
        'status', i.status,
        'created_at', i.created_at,
        'product_slug', (SELECT slug FROM public.products WHERE id = i.product_id LIMIT 1),
        'product_name', (SELECT name FROM public.products WHERE id = i.product_id LIMIT 1)
      )
      ORDER BY i.created_at DESC
    )
    FROM public.inquiries i
    WHERE i.contact_email = prf.contact_email
  ) AS inquiries
FROM public.profiles prf
WHERE prf.role = 'buyer'
  AND (prf.country IS NULL OR prf.country <> 'Perú')
ORDER BY prf.country, prf.company_name;

COMMENT ON VIEW public.v_international_buyers IS
  'Compradores internacionales (excluye Perú) con intereses por producto, consultas realizadas y metadatos para página de detalle.';

SELECT '=== Migration 69: v_international_buyers actualizada con datos de detalle ===' AS info;

COMMIT;

-- ============================================================
-- MIGRACIÓN 70: Enriquecer compradores internacionales con
-- product_interests, inquiries y bios detalladas
-- ============================================================
BEGIN;

-- Helper: solo insertar si la tabla existe
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'buyer_product_interests') THEN

    -- B1: Nature's Touch +1 (Palta Hass Congelada IQF)
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Palta Hass Congelada IQF', 'high', 80000,
      'Nuevo interés: palta congelada IQF. Frozen avocado exports from Peru surpassed $100M in 2025 (+16% YoY). Nature''s Touch es Tier-1 target para proveedores ancashinos.'
    FROM public.profiles WHERE id = 'b4000014-0000-4000-a000-000000000014'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000014-0000-4000-a000-000000000014' AND product_name = 'Palta Hass Congelada IQF');

    -- B2: Patagonia Foods +2 (Mango IQF, Palta Congelada)
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Mango Kent Congelado IQF', 'high', 60000,
      '117 registros de importación desde Casma (ImportInfo.us). Especializado en mango IQF para mercado estadounidense.'
    FROM public.profiles WHERE id = 'b4000015-0000-4000-a000-000000000015'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000015-0000-4000-a000-000000000015');
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Palta Hass Congelada IQF', 'medium', 30000,
      'Interés en palta congelada IQF para distribución en costa este de EE.UU.'
    FROM public.profiles WHERE id = 'b4000015-0000-4000-a000-000000000015'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000015-0000-4000-a000-000000000015' AND product_name = 'Palta Hass Congelada IQF');

    -- B3: B.C. Frozen Foods +2 (Mango IQF, Arilos Granada)
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Mango Kent Congelado IQF', 'high', 40000,
      '17 registros de importación desde Casma (ImportInfo.us). Mango IQF para mercado canadiense.'
    FROM public.profiles WHERE id = 'b4000016-0000-4000-a000-000000000016'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000016-0000-4000-a000-000000000016');
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Arilos de Granada', 'medium', 15000,
      'Arilos IQF de granada para distribución en supermercados canadienses.'
    FROM public.profiles WHERE id = 'b4000016-0000-4000-a000-000000000016'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000016-0000-4000-a000-000000000016' AND product_name = 'Arilos de Granada');

    -- B4: La Jugosita +2 (Mango IQF, Maracuyá IQF)
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Mango Kent Congelado IQF', 'high', 50000,
      '101 registros de importación desde Casma (ImportInfo.us). Distribuye pulpas y mango IQF para mercado latino en EE.UU.'
    FROM public.profiles WHERE id = 'b4000017-0000-4000-a000-000000000017'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000017-0000-4000-a000-000000000017');
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Maracuyá IQF', 'medium', 20000,
      'Pulpa de maracuyá congelada para industria de jugos. Mercado hispano en EE.UU.'
    FROM public.profiles WHERE id = 'b4000017-0000-4000-a000-000000000017'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000017-0000-4000-a000-000000000017' AND product_name = 'Maracuyá IQF');

    -- B5: Campofresco +2 (Palta Hass, Espárragos)
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Palta Hass', 'high', 50000,
      '87 importaciones desde Casma (ImportInfo.us). Abastece supermercados en costa este de EE.UU. Perú suministró 218M lbs de palta a EE.UU. en 2025.'
    FROM public.profiles WHERE id = 'b4000018-0000-4000-a000-000000000018'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000018-0000-4000-a000-000000000018');
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'hortalizas', 'Espárragos Verdes', 'medium', 20000,
      'Espárrago verde fresco del Santa. Calibres L y XL. EE.UU. mercado tradicional.'
    FROM public.profiles WHERE id = 'b4000018-0000-4000-a000-000000000018'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000018-0000-4000-a000-000000000018' AND product_name = 'Espárragos Verdes');

    -- B6: Matosantos +2 (Mango IQF, Arándanos IQF)
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Mango Kent Congelado IQF', 'high', 30000,
      '63 registros de importación desde Casma (ImportInfo.us). Distribuye frutas congeladas para mercado hispano en EE.UU.'
    FROM public.profiles WHERE id = 'b4000019-0000-4000-a000-000000000019'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000019-0000-4000-a000-000000000019');
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Arándanos IQF', 'medium', 15000,
      'Arándanos IQF para food service y retail. Mercado hispano en Florida.'
    FROM public.profiles WHERE id = 'b4000019-0000-4000-a000-000000000019'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000019-0000-4000-a000-000000000019' AND product_name = 'Arándanos IQF');

    -- B7: David Oppenheimer +2 (Palta Hass, Arándanos Frescos)
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Palta Hass', 'high', 40000,
      '24 registros de importación desde Casma (ImportInfo.us). Importador de Vancouver especializado en frutas frescas de temporada.'
    FROM public.profiles WHERE id = 'b4000020-0000-4000-a000-000000000020'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000020-0000-4000-a000-000000000020');
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Arándanos Frescos', 'medium', 15000,
      'Arándano fresco para mercado canadiense. Contra-estación: ventana dic-mar.'
    FROM public.profiles WHERE id = 'b4000020-0000-4000-a000-000000000020'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000020-0000-4000-a000-000000000020' AND product_name = 'Arándanos Frescos');

    -- B8: Snowcrest Foods +2 (Mango IQF, Fresas IQF)
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Mango Kent Congelado IQF', 'high', 70000,
      '147 registros de importación desde Casma (ImportInfo.us). Uno de los importadores más antiguos de IQF peruano a Canadá.'
    FROM public.profiles WHERE id = 'b4000021-0000-4000-a000-000000000021'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000021-0000-4000-a000-000000000021');
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Fresas IQF', 'medium', 25000,
      'Fresa IQF para industria de helados y repostería en Canadá.'
    FROM public.profiles WHERE id = 'b4000021-0000-4000-a000-000000000021'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000021-0000-4000-a000-000000000021' AND product_name = 'Fresas IQF');

    -- C1: Global Fresh Trading +2 (Mango Kent, Arándanos Frescos)
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Mango Kent', 'medium', 20000,
      'Países Bajos importó $44.3M en fruta fresca de Perú (ene-oct 2025, +49% YoY). Global Fresh Trading (Lukassen Food Group) busca diversificar.'
    FROM public.profiles WHERE id = 'b4000022-0000-4000-a000-000000000022'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000022-0000-4000-a000-000000000022' AND product_name = 'Mango Kent');
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Arándanos Frescos', 'low', 10000,
      'Interés exploratorio en arándano fresco para distribución europea.'
    FROM public.profiles WHERE id = 'b4000022-0000-4000-a000-000000000022'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000022-0000-4000-a000-000000000022' AND product_name = 'Arándanos Frescos');

    -- C2: Agrofrutos Italia +2 (Palta Hass, Mango Kent)
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Palta Hass', 'high', 30000,
      'En Macfrut 2026 (Rimini) sostuvo reuniones con productores ancashinos. Italia importó 67,576 t de palta en 2025.'
    FROM public.profiles WHERE id = 'b4000023-0000-4000-a000-000000000023'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000023-0000-4000-a000-000000000023');
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Mango Kent', 'medium', 15000,
      'Mango fresco para mercado italiano. Certificaciones requeridas: Global GAP y Orgánico.'
    FROM public.profiles WHERE id = 'b4000023-0000-4000-a000-000000000023'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000023-0000-4000-a000-000000000023' AND product_name = 'Mango Kent');

    -- C3: Shanghai Green Food +3 (Palta Hass, Arándanos, Mango IQF)
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Palta Hass', 'high', 40000,
      'Contactó a productores ancashinos en Macfrut 2026. Primer envío de palta congelada a Shanghai (48 t, sep 2025) desde Ancash. Perú: 78% market share palta en China (38K t).'
    FROM public.profiles WHERE id = 'b4000024-0000-4000-a000-000000000024'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000024-0000-4000-a000-000000000024');
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Arándanos Frescos', 'high', 25000,
      'China aprobó importación de arándanos frescos peruanos. Mercado de alto potencial para productores ancashinos.'
    FROM public.profiles WHERE id = 'b4000024-0000-4000-a000-000000000024'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000024-0000-4000-a000-000000000024' AND product_name = 'Arándanos Frescos');
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Mango Kent Congelado IQF', 'medium', 20000,
      'Mango IQF para industria china de jugos y food service. Alto crecimiento.'
    FROM public.profiles WHERE id = 'b4000024-0000-4000-a000-000000000024'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000024-0000-4000-a000-000000000024' AND product_name = 'Mango Kent Congelado IQF');

    -- C4: Dubai Fresh Market +2 (Aceite de Palta, Mango Kent)
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'otros', 'Aceite de Palta Extra Virgen', 'medium', 5000,
      'Aceite de palta extra virgen "Valle y Mar" de Ediflor (Ancash). Interés en Macfrut 2026. Hoteles de lujo en Dubái.'
    FROM public.profiles WHERE id = 'b4000025-0000-4000-a000-000000000025'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000025-0000-4000-a000-000000000025' AND product_name = 'Aceite de Palta Extra Virgen');
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Mango Kent', 'low', 8000,
      'Interés exploratorio en mango fresco. Medio Oriente mercado emergente.'
    FROM public.profiles WHERE id = 'b4000025-0000-4000-a000-000000000025'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000025-0000-4000-a000-000000000025' AND product_name = 'Mango Kent');

    -- C5: Moscow Fresh Produce +2 (Palta Hass, Mango Kent)
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Palta Hass', 'high', 25000,
      'En Macfrut 2026 contactó a productores ancashinos. Rusia fue destino de primera exportación de mango de Huarmey (feb 2026).'
    FROM public.profiles WHERE id = 'b4000026-0000-4000-a000-000000000026'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000026-0000-4000-a000-000000000026');
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Mango Kent', 'medium', 15000,
      'Mango fresco y congelado para distribución en Rusia.'
    FROM public.profiles WHERE id = 'b4000026-0000-4000-a000-000000000026'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000026-0000-4000-a000-000000000026' AND product_name = 'Mango Kent');

    -- C6: Royal Fruit Holland +2 (Palta Hass, Arándanos Frescos)
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Palta Hass', 'high', 30000,
      'Países Bajos hub europeo: 64% de la palta peruana llega a Europa. Busca palta Hass del Valle Fortaleza.'
    FROM public.profiles WHERE id = 'b4000027-0000-4000-a000-000000000027'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000027-0000-4000-a000-000000000027' AND product_name = 'Palta Hass');
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Arándanos Frescos', 'low', 10000,
      'Interés en arándano fresco de contra-estación para Europa.'
    FROM public.profiles WHERE id = 'b4000027-0000-4000-a000-000000000027'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000027-0000-4000-a000-000000000027' AND product_name = 'Arándanos Frescos');

    -- C7: Seoul Fresh Food +2 (Mango IQF, Palta Hass)
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Mango Kent Congelado IQF', 'high', 30000,
      'Corea del Sur importó 2,000 t de mango ancashino en 2024. Seoul Food 2026 generó USD 18.72M para Perú.'
    FROM public.profiles WHERE id = 'b4000028-0000-4000-a000-000000000028'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000028-0000-4000-a000-000000000028');
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Palta Hass', 'medium', 15000,
      'Corea autorizó ingreso de palta Hass peruana (APQA 2026). Nuevo mercado de alto valor.'
    FROM public.profiles WHERE id = 'b4000028-0000-4000-a000-000000000028'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000028-0000-4000-a000-000000000028' AND product_name = 'Palta Hass');

    -- C8: Tokyo Maruichi +2 (Mango IQF, Arándanos Frescos)
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Mango Kent Congelado IQF', 'high', 20000,
      'Contactó a Agrícola Chavín (Casma) en FOODEX JAPAN 2026. Agro-import desde Perú: +14.4% en 2026.'
    FROM public.profiles WHERE id = 'b4000029-0000-4000-a000-000000000029'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000029-0000-4000-a000-000000000029');
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Arándanos Frescos', 'medium', 10000,
      'Arándano fresco premium para Japón. Puerto de Chancay facilita logística a Asia.'
    FROM public.profiles WHERE id = 'b4000029-0000-4000-a000-000000000029'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000029-0000-4000-a000-000000000029' AND product_name = 'Arándanos Frescos');

    -- C9: Paris Premium Produce +2 (Palta Hass, Mango Kent)
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Palta Hass', 'high', 20000,
      'Francia destino tradicional de palta Hass peruana. Campaña 2026: 765,000 t totales. Francia recibe palta de Ancash certificada Global GAP.'
    FROM public.profiles WHERE id = 'b4000030-0000-4000-a000-000000000030'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000030-0000-4000-a000-000000000030' AND product_name = 'Palta Hass');
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Mango Kent', 'medium', 8000,
      'Francia recibió 1,000 t de mango ancashino en 2024. Air Primeur (Rungis) importa fruta peruana.'
    FROM public.profiles WHERE id = 'b4000030-0000-4000-a000-000000000030'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000030-0000-4000-a000-000000000030' AND product_name = 'Mango Kent');

    -- C10: Madrid Fresh Import +1 (Palta Hass)
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Palta Hass', 'high', 30000,
      'España importó 169,596 t de palta peruana en 2025 (+23.38% YoY). #1 mercado europeo para palta peruana.'
    FROM public.profiles WHERE id = 'b4000031-0000-4000-a000-000000000031'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000031-0000-4000-a000-000000000031' AND product_name = 'Palta Hass');

    -- C11: London Green Grocers +1 (Mango Kent)
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Mango Kent', 'medium', 15000,
      'Reino Unido destino del mango ancashino (2,000 t). Tesco, Waitrose demandan mango Kent con Global GAP.'
    FROM public.profiles WHERE id = 'b4000032-0000-4000-a000-000000000032'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000032-0000-4000-a000-000000000032' AND product_name = 'Mango Kent');

    -- Peruvian companies: +1 extra interés cada una
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Arándanos Frescos', 'medium', 10000,
      'Nuevo interés en arándano fresco orgánico. Mercado europeo demanda contra-estación.'
    FROM public.profiles WHERE id = 'b4000001-0000-4000-a000-000000000001'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000001-0000-4000-a000-000000000001' AND product_name = 'Arándanos Frescos');
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Arándanos Orgánicos', 'medium', 10000,
      'Arándano orgánico certificado para mercado europeo.'
    FROM public.profiles WHERE id = 'b4000003-0000-4000-a000-000000000003'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000003-0000-4000-a000-000000000003' AND product_name = 'Arándanos Orgánicos');
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Mango Kent', 'medium', 20000,
      'Mango fresco y congelado. Ampliación de portafolio.'
    FROM public.profiles WHERE id = 'b4000007-0000-4000-a000-000000000007'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000007-0000-4000-a000-000000000007' AND product_name = 'Mango Kent');
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'superfoods', 'Kiwicha Orgánica', 'medium', 2000,
      'Grano andino de Áncash. Alto valor proteico. Mercado europeo de superfoods.'
    FROM public.profiles WHERE id = 'b4000008-0000-4000-a000-000000000008'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000008-0000-4000-a000-000000000008' AND product_name = 'Kiwicha Orgánica');
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Mango Kent', 'medium', 15000,
      'Diversificación de portafolio. Mango fresco del Santa.'
    FROM public.profiles WHERE id = 'b4000009-0000-4000-a000-000000000009'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000009-0000-4000-a000-000000000009' AND product_name = 'Mango Kent');

  END IF;
END $$;

-- Inquiries para compradores internacionales sin consultas previas
DO $$
DECLARE
  v_buyer_id UUID;
BEGIN
  v_buyer_id := 'b4000015-0000-4000-a000-000000000015';
  IF NOT EXISTS (SELECT 1 FROM public.inquiries WHERE contact_email = 'imports@patagoniafoods.com') THEN
    INSERT INTO public.inquiries (product_id, buyer_id, contact_name, contact_email, contact_company, contact_country, message, quantity_kg, destination, status)
    SELECT (SELECT id FROM public.products WHERE slug = 'mango-kent-iqf' LIMIT 1), v_buyer_id,
      'Procurement Patagonia Foods', 'imports@patagoniafoods.com', 'Patagonia Foods', 'Estados Unidos',
      'Importamos frutas congeladas desde Casma (117 envíos registrados). Cotización para mango Kent IQF trozo 15x15mm. Vol: 60,000 kg/año. HACCP, Kosher.', 60000, 'Estados Unidos', 'pending';
  END IF;
  v_buyer_id := 'b4000016-0000-4000-a000-000000000016';
  IF NOT EXISTS (SELECT 1 FROM public.inquiries WHERE contact_email = 'info@bcfrozenfoods.com') THEN
    INSERT INTO public.inquiries (product_id, buyer_id, contact_name, contact_email, contact_company, contact_country, message, quantity_kg, destination, status)
    SELECT (SELECT id FROM public.products WHERE slug = 'mango-kent-iqf' LIMIT 1), v_buyer_id,
      'Procurement B.C. Frozen Foods', 'info@bcfrozenfoods.com', 'B.C. Frozen Foods Ltd', 'Canadá',
      'Compramos mango IQF desde Casma. Cotización mango Kent IQF. Vol: 40,000 kg. CFIA, HACCP.', 40000, 'Canadá', 'pending';
  END IF;
  v_buyer_id := 'b4000017-0000-4000-a000-000000000017';
  IF NOT EXISTS (SELECT 1 FROM public.inquiries WHERE contact_email = 'purchasing@lajugosita.com') THEN
    INSERT INTO public.inquiries (product_id, buyer_id, contact_name, contact_email, contact_company, contact_country, message, quantity_kg, destination, status)
    SELECT (SELECT id FROM public.products WHERE slug = 'maracuya-iqf-chavin' LIMIT 1), v_buyer_id,
      'Procurement La Jugosita', 'purchasing@lajugosita.com', 'Distribuidora La Jugosita Inc', 'Estados Unidos',
      'Distribuimos pulpas congeladas (101 importaciones desde Casma). Cotización maracuyá IQF. Vol: 20,000 kg. Bolsas 1 kg.', 20000, 'Estados Unidos', 'quoted';
  END IF;
  v_buyer_id := 'b4000018-0000-4000-a000-000000000018';
  IF NOT EXISTS (SELECT 1 FROM public.inquiries WHERE contact_email = 'procurement@campofresco.com') THEN
    INSERT INTO public.inquiries (product_id, buyer_id, contact_name, contact_email, contact_company, contact_country, message, quantity_kg, destination, status)
    SELECT (SELECT id FROM public.products WHERE slug = 'palta-hass' LIMIT 1), v_buyer_id,
      'Procurement Campofresco', 'procurement@campofresco.com', 'Campofresco Corp', 'Estados Unidos',
      'Importamos palta Hass desde Ancash (87 envíos desde Casma). Cotización FOB Callao calibre 12-18. Vol: 50,000 kg. Global GAP.', 50000, 'Estados Unidos', 'quoted';
  END IF;
  v_buyer_id := 'b4000019-0000-4000-a000-000000000019';
  IF NOT EXISTS (SELECT 1 FROM public.inquiries WHERE contact_email = 'purchasing@matosantos.com') THEN
    INSERT INTO public.inquiries (product_id, buyer_id, contact_name, contact_email, contact_company, contact_country, message, quantity_kg, destination, status)
    SELECT (SELECT id FROM public.products WHERE slug = 'mango-kent-iqf' LIMIT 1), v_buyer_id,
      'Procurement Matosantos', 'purchasing@matosantos.com', 'Matosantos Commercial Corp', 'Estados Unidos',
      'Importamos frutas congeladas (63 envíos desde Casma). Cotización mango Kent IQF. Vol: 30,000 kg/año. HACCP.', 30000, 'Estados Unidos', 'pending';
  END IF;
  v_buyer_id := 'b4000020-0000-4000-a000-000000000020';
  IF NOT EXISTS (SELECT 1 FROM public.inquiries WHERE contact_email = 'produce@oppenheimer.com') THEN
    INSERT INTO public.inquiries (product_id, buyer_id, contact_name, contact_email, contact_company, contact_country, message, quantity_kg, destination, status)
    SELECT (SELECT id FROM public.products WHERE slug = 'palta-hass' LIMIT 1), v_buyer_id,
      'Procurement David Oppenheimer', 'produce@oppenheimer.com', 'David Oppenheimer Company', 'Canadá',
      'Importamos fruta fresca desde Casma. Cotización palta Hass cal. 12-20. Vol: 40,000 kg. Vancouver. Global GAP.', 40000, 'Canadá', 'pending';
  END IF;
  v_buyer_id := 'b4000021-0000-4000-a000-000000000021';
  IF NOT EXISTS (SELECT 1 FROM public.inquiries WHERE contact_email = 'procurement@snowcrest.com') THEN
    INSERT INTO public.inquiries (product_id, buyer_id, contact_name, contact_email, contact_company, contact_country, message, quantity_kg, destination, status)
    SELECT (SELECT id FROM public.products WHERE slug = 'mango-kent-iqf' LIMIT 1), v_buyer_id,
      'Procurement Snowcrest Foods', 'procurement@snowcrest.com', 'Snowcrest Foods Ltd.', 'Canadá',
      'Snowcrest importa IQF desde Casma (147 envíos). Cotización mango IQF trozo 10x10/15x15mm. Vol: 70,000 kg. HACCP, BRC, Kosher.', 70000, 'Canadá', 'quoted';
  END IF;
  v_buyer_id := 'b4000023-0000-4000-a000-000000000023';
  IF NOT EXISTS (SELECT 1 FROM public.inquiries WHERE contact_email = 'import@agrofrutositalia.it') THEN
    INSERT INTO public.inquiries (product_id, buyer_id, contact_name, contact_email, contact_company, contact_country, message, quantity_kg, destination, status)
    SELECT (SELECT id FROM public.products WHERE slug = 'palta-hass' LIMIT 1), v_buyer_id,
      'Dirección Importación Agrofrutos Italia', 'import@agrofrutositalia.it', 'Agrofrutos Italia S.r.l.', 'Italia',
      'En Macfrut 2026 contactamos a productores ancashinos. Italia importó 67,576 t palta (2025). Perú = 20% consumo. Cotización palta Hass campaña 2027. Vol: 30,000 kg.', 30000, 'Italia', 'pending';
  END IF;
  v_buyer_id := 'b4000024-0000-4000-a000-000000000024';
  IF NOT EXISTS (SELECT 1 FROM public.inquiries WHERE contact_email = 'procurement@shgreenfood.cn') THEN
    INSERT INTO public.inquiries (product_id, buyer_id, contact_name, contact_email, contact_company, contact_country, message, quantity_kg, destination, status)
    SELECT (SELECT id FROM public.products WHERE slug = 'palta-hass' LIMIT 1), v_buyer_id,
      'Procurement Shanghai Green Food', 'procurement@shgreenfood.cn', 'Shanghai Green Food Import Co. Ltd', 'China',
      'China importó 43,365 t palta peruana 2025 (78% market share). Puerto Chancay reduce tránsito a 24 días. Cotización palta Hass. Vol: 40,000 kg.', 40000, 'China (Shanghai)', 'pending';
  END IF;
  v_buyer_id := 'b4000025-0000-4000-a000-000000000025';
  IF NOT EXISTS (SELECT 1 FROM public.inquiries WHERE contact_email = 'procurement@dubaiFresh.ae') THEN
    INSERT INTO public.inquiries (product_id, buyer_id, contact_name, contact_email, contact_company, contact_country, message, quantity_kg, destination, status)
    SELECT (SELECT id FROM public.products WHERE slug = 'palta-hass' LIMIT 1), v_buyer_id,
      'Procurement Dubai Fresh Market', 'procurement@dubaiFresh.ae', 'Dubai Fresh Market LLC', 'Emiratos Árabes Unidos',
      'En Macfrut 2026 interés en aceite de palta "Valle y Mar" de Ediflor (Ancash). Cotización palta y aceite. Hoteles de lujo en Dubái.', 10000, 'Dubái, EAU', 'pending';
  END IF;
  v_buyer_id := 'b4000026-0000-4000-a000-000000000026';
  IF NOT EXISTS (SELECT 1 FROM public.inquiries WHERE contact_email = 'import@moscowfresh.ru') THEN
    INSERT INTO public.inquiries (product_id, buyer_id, contact_name, contact_email, contact_company, contact_country, message, quantity_kg, destination, status)
    SELECT (SELECT id FROM public.products WHERE slug = 'mango-kent' LIMIT 1), v_buyer_id,
      'Dirección Importación Moscow Fresh', 'import@moscowfresh.ru', 'Moscow Fresh Produce Ltd', 'Rusia',
      'Rusia destino primera exportación mango Huarmey (feb 2026). Cotización mango Kent y palta Hass. Vol: 40,000 kg.', 40000, 'Rusia', 'pending';
  END IF;
  v_buyer_id := 'b4000027-0000-4000-a000-000000000027';
  IF NOT EXISTS (SELECT 1 FROM public.inquiries WHERE contact_email = 'procurement@royalfruit.nl') THEN
    INSERT INTO public.inquiries (product_id, buyer_id, contact_name, contact_email, contact_company, contact_country, message, quantity_kg, destination, status)
    SELECT (SELECT id FROM public.products WHERE slug = 'palta-hass' LIMIT 1), v_buyer_id,
      'Procurement Royal Fruit Holland', 'procurement@royalfruit.nl', 'Royal Fruit Holland B.V.', 'Países Bajos',
      'Compramos mango ancashino (15,000 t en 2024). Buscamos palta Hass del Valle Fortaleza. Cotización FOB 3 contenedores. Global GAP.', 30000, 'Países Bajos', 'quoted';
  END IF;
  v_buyer_id := 'b4000028-0000-4000-a000-000000000028';
  IF NOT EXISTS (SELECT 1 FROM public.inquiries WHERE contact_email = 'procurement@seoulfresh.kr') THEN
    INSERT INTO public.inquiries (product_id, buyer_id, contact_name, contact_email, contact_company, contact_country, message, quantity_kg, destination, status)
    SELECT (SELECT id FROM public.products WHERE slug = 'mango-kent-iqf' LIMIT 1), v_buyer_id,
      'Procurement Seoul Fresh Food', 'procurement@seoulfresh.kr', 'Seoul Fresh Food Corp.', 'Corea del Sur',
      'Corea importó 2,000 t mango ancashino (2024). Seoul Food 2026: USD 18.72M proyecciones. Cotización mango IQF y palta. Orgánico preferido.', 30000, 'Corea del Sur', 'pending';
  END IF;
  v_buyer_id := 'b4000029-0000-4000-a000-000000000029';
  IF NOT EXISTS (SELECT 1 FROM public.inquiries WHERE contact_email = 'import@tokyomaruichi.jp') THEN
    INSERT INTO public.inquiries (product_id, buyer_id, contact_name, contact_email, contact_company, contact_country, message, quantity_kg, destination, status)
    SELECT (SELECT id FROM public.products WHERE slug = 'mango-kent-iqf' LIMIT 1), v_buyer_id,
      'Dirección Importación Tokyo Maruichi', 'import@tokyomaruichi.jp', 'Tokyo Maruichi Trading Co.', 'Japón',
      'Contactamos a Agrícola Chavín en FOODEX JAPAN 2026. Agro-importaciones +14.4%. Cotización mango IQF. JAS orgánico preferido.', 20000, 'Japón', 'pending';
  END IF;
  v_buyer_id := 'b4000030-0000-4000-a000-000000000030';
  IF NOT EXISTS (SELECT 1 FROM public.inquiries WHERE contact_email = 'import@parispremiumproduce.fr') THEN
    INSERT INTO public.inquiries (product_id, buyer_id, contact_name, contact_email, contact_company, contact_country, message, quantity_kg, destination, status)
    SELECT (SELECT id FROM public.products WHERE slug = 'palta-hass' LIMIT 1), v_buyer_id,
      'Dirección Importación Paris Premium', 'import@parispremiumproduce.fr', 'Paris Premium Produce S.A.S.', 'Francia',
      'Francia destino palta Hass ancashina y espárragos Santa. Campaña 2026: 765,000 t palta peruana. Cotización palta y espárragos. Global GAP.', 20000, 'Francia', 'pending';
  END IF;
  v_buyer_id := 'b4000032-0000-4000-a000-000000000032';
  IF NOT EXISTS (SELECT 1 FROM public.inquiries WHERE contact_email = 'procurement@londongreen.co.uk') THEN
    INSERT INTO public.inquiries (product_id, buyer_id, contact_name, contact_email, contact_company, contact_country, message, quantity_kg, destination, status)
    SELECT (SELECT id FROM public.products WHERE slug = 'palta-hass' LIMIT 1), v_buyer_id,
      'Procurement London Green Grocers', 'procurement@londongreen.co.uk', 'London Green Grocers Ltd', 'Reino Unido',
      'UK destino palta Valle Fortaleza y mango ancashino. Tesco, Waitrose. Cotización palta cal.14-20 y mango. Global GAP, GRASP.', 40000, 'Reino Unido', 'pending';
  END IF;
  v_buyer_id := 'b4000004-0000-4000-a000-000000000004';
  IF NOT EXISTS (SELECT 1 FROM public.inquiries WHERE contact_email = 'comercial@inkamikhuna.pe' AND message LIKE '%Palta%') THEN
    INSERT INTO public.inquiries (product_id, buyer_id, contact_name, contact_email, contact_company, contact_country, message, quantity_kg, destination, status)
    SELECT (SELECT id FROM public.products WHERE slug = 'palta-hass' LIMIT 1), v_buyer_id,
      'Gerencia Inka Mikhuna', 'comercial@inkamikhuna.pe', 'Inka Mikhuna S.A.C.', 'Perú',
      'Exportamos palta Hass de Huarmey. Cotización 50 t palta Hass campaña 2026. Global GAP en proceso.', 50000, 'Europa y Asia', 'pending';
  END IF;
  v_buyer_id := 'b4000007-0000-4000-a000-000000000007';
  IF NOT EXISTS (SELECT 1 FROM public.inquiries WHERE contact_email = 'comercial@feinternacionalperu.com' AND message LIKE '%Mango%') THEN
    INSERT INTO public.inquiries (product_id, buyer_id, contact_name, contact_email, contact_company, contact_country, message, quantity_kg, destination, status)
    SELECT (SELECT id FROM public.products WHERE slug = 'mango-kent' LIMIT 1), v_buyer_id,
      'Gerencia Fe Internacional del Perú', 'comercial@feinternacionalperu.com', 'Fe Internacional del Perú S.A.C.', 'Perú',
      'Cotización mango Kent fresco para exportación a Europa. Vol: 30,000 kg. Cal.6-10. Global GAP, BRC.', 30000, 'Europa', 'pending';
  END IF;
END $$;

-- Actualizar bios de compradores que faltaron en migration 69
UPDATE public.profiles SET bio =
  'Importador estadounidense de frutas y vegetales congelados. 117 registros de importación desde Casma (Ancash) en ImportInfo.us. Especializado en mango IQF y palta congelada. Perú es el segundo mayor proveedor de frutas congeladas a EE.UU.',
  updated_at = NOW()
WHERE id = 'b4000015-0000-4000-a000-000000000015';
UPDATE public.profiles SET bio =
  'Importador canadiense de frutas congeladas. 17 registros de importación desde Casma (Ancash) en ImportInfo.us. Enfocado en mango IQF, palta congelada y arilos de granada para mercado canadiense.',
  updated_at = NOW()
WHERE id = 'b4000016-0000-4000-a000-000000000016';
UPDATE public.profiles SET bio =
  'Distribuidora de alimentos congelados en Florida. 101 registros de importación desde Casma (Ancash) en ImportInfo.us. Especializada en pulpas de fruta, mango IQF y congelados para mercado latino en EE.UU. (62M hispanos).',
  updated_at = NOW()
WHERE id = 'b4000017-0000-4000-a000-000000000017';
UPDATE public.profiles SET bio =
  'Importador estadounidense en Miami. 87 importaciones desde Casma (Ancash) en ImportInfo.us. Abastece supermercados y food service en costa este de EE.UU. Perú: 218M lbs de palta a EE.UU. en 2025.',
  updated_at = NOW()
WHERE id = 'b4000018-0000-4000-a000-000000000018';
UPDATE public.profiles SET bio =
  'Corporación importadora en Florida. 63 registros de importación desde Casma (Ancash) en ImportInfo.us. Frutas congeladas y conservas para mercado hispano en EE.UU.',
  updated_at = NOW()
WHERE id = 'b4000019-0000-4000-a000-000000000019';
UPDATE public.profiles SET bio =
  'Importador canadiense de frutas frescas fundado en 1920. 24 registros de importación desde Casma (Ancash) en ImportInfo.us. Especializado en frutas de temporada. Arándanos y palta peruana de contra-estación.',
  updated_at = NOW()
WHERE id = 'b4000020-0000-4000-a000-000000000020';
UPDATE public.profiles SET bio =
  'Procesador y distribuidor de frutas congeladas canadiense fundado en 1946. 147 registros de importación desde Casma (Ancash) en ImportInfo.us. Pionero en importar IQF peruano. Mango, berries, arilos de granada. HACCP, BRC, Kosher, CFIA.',
  updated_at = NOW()
WHERE id = 'b4000021-0000-4000-a000-000000000021';
UPDATE public.profiles SET bio =
  'Importador italiano de frutas y hortalizas frescas (Milán). En Macfrut 2026 reuniones con productores ancashinos (Ediflor). Italia importó 67,576 t de palta (2025), Perú = 20% del consumo. Proyectan importaciones desde Ancash campaña 2027. Global GAP y Orgánico UE.',
  updated_at = NOW()
WHERE id = 'b4000023-0000-4000-a000-000000000023';
UPDATE public.profiles SET bio =
  'Importador ruso de frutas y hortalizas frescas (Moscú). En Macfrut 2026 contacto con productores ancashinos. Rusia fue destino de la primera exportación de mango de Huarmey (feb 2026). Campaña 2026: productores Huarmey proyectan 200 t de mango Kent.',
  updated_at = NOW()
WHERE id = 'b4000026-0000-4000-a000-000000000026';

SELECT '=== Migration 70: International buyers enriched with product interests, inquiries & updated bios ===' AS info;

COMMIT;

-- ============================================================
-- MIGRACIÓN 83 (complemento): Poblar sector_partnerships
-- con las 8 alianzas si no existen (ON CONFLICT DO NOTHING)
-- ============================================================
BEGIN;

-- Eliminar filas corruptas sin slug
DELETE FROM sector_partnerships WHERE slug IS NULL OR slug = '';

DELETE FROM sector_partnerships WHERE year = '2026';

INSERT INTO sector_partnerships (name, project, scope, year, is_active, slug, description, objectives, impact_metrics, image_url, status) VALUES

('Antamina',
 'Cadenas de valor de palta y mango en Huarmey',
 'Provincia de Huarmey · Valles Fortaleza y Huarmey · Áncash',
 '2026', true,
 'antamina-huarmey',
 'Alianza público-privada liderada por Antamina, la Municipalidad Provincial de Huarmey, SENASA y la Agencia Agraria Huarmey para el desarrollo agroexportador de la provincia. Con 16+ años de trayectoria, el programa brinda asistencia técnica, plantones de alto valor genético, riego tecnificado por goteo y acompañamiento en certificación Global GAP.',
 '["Fortalecer capacidades técnicas de productores en BPA y manejo fitosanitario","Implementar riego tecnificado y fertirrigación en valles de Huarmey","Certificar productores en Global GAP y GRASP para acceso a mercados internacionales","Desarrollar productos con valor agregado (aceite de palta extra virgen Valle y Mar)","Consolidar el ciclo productor–exportador con empresas ancla como Westfalia Fruit, Tierra Brava e Inka Mikhuna"]'::jsonb,
 '[{"label": "Años de trayectoria", "value": "16+"},{"label": "Familias beneficiadas", "value": "300+"},{"label": "Hectáreas de palta", "value": "1200"},{"label": "Hectáreas de mango", "value": "186"},{"label": "Exportación mango Kent 2026", "value": "200 t"},{"label": "Mercados destino", "value": "Europa y Asia"}]'::jsonb,
 'https://images.unsplash.com/photo-1592982537447-6f2334208fb6?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
 'Activo'),

('ADEX · Agromercado MIDAGRI',
 'Convenio de cooperación para incorporación de pequeños productores a la cadena agroexportadora',
 'Nacional con énfasis en Áncash, sierra y selva',
 '2026', true,
 'adex-agromercado-midagri',
 'Convenio marco firmado el 15 de febrero de 2026 entre la Asociación de Exportadores (ADEX) y Agromercado (MIDAGRI) para incorporar a pequeños agricultores y la agricultura familiar a la cadena agroexportadora, replicando el éxito de la costa peruana en la sierra y la selva.',
 '["Capacitar a organizaciones de productores en comercio exterior y logística","Articular la oferta de la agricultura familiar con demandas de exportadores","Facilitar acceso a crédito, seguros y relaciones con navieras","Incorporar a regiones de sierra y selva a la cadena agroexportadora","Generar relaciones comerciales sostenibles con planificación productiva"]'::jsonb,
 '[{"label": "Fecha de firma", "value": "15 feb 2026"},{"label": "Regiones objetivo", "value": "Áncash, sierra y selva"},{"label": "Agroexportaciones 2025", "value": "USD 14,578 M"},{"label": "Cobertura costa 2025", "value": "77% del total"}]'::jsonb,
 'https://images.unsplash.com/photo-1559136555-9303baea8ebd?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
 'Activo'),

('Agromercado MIDAGRI',
 'Articulación comercial y formalización de productores de palta Hass',
 'Provincia del Santa · Valle del Santa · Áncash',
 '2026', true,
 'agromercado-ediflor',
 'Programa de acompañamiento técnico-comercial de Agromercado (MIDAGRI) a la Asociación de Agricultores Innovadores de Áncash (EDIFLOR), integrada por 13 productores que manejan 12 hectáreas de cultivo en la provincia del Santa.',
 '["Formalizar a organizaciones de agricultura familiar con comprobantes SUNAT","Implementar certificación Global GAP para acceso a mercados internacionales","Fortalecer identidad comercial mediante rebranding y diseño de etiquetas","Participar en ferias internacionales como Macfrut para prospección comercial","Generar liquidez inmediata a productores mediante liquidaciones de compra"]'::jsonb,
 '[{"label": "Productores organizados", "value": "13"},{"label": "Hectáreas cultivadas", "value": "12"},{"label": "Primera transacción formal", "value": "S/ 238,080"},{"label": "Volumen comercializado", "value": "35 t"},{"label": "Proyección Macfrut 2026", "value": "USD 1.90 M"},{"label": "Reuniones comerciales", "value": "21"}]'::jsonb,
 'https://images.unsplash.com/photo-1464226184884-fa280b87c399?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
 'Activo'),

('Antamina · TALSA',
 'Récord de exportación de palta Hass en el Valle Fortaleza',
 'Valle Fortaleza · 13 zonas productoras · Áncash',
 '2026', true,
 'antamina-talsa-valle-fortaleza',
 'Alianza estratégica entre Antamina y TALSA (Talsa Agroexport) para fortalecer el modelo agroexportador en el Valle Fortaleza. En la campaña 2026, 28 productores pasaron de exportar 24 toneladas a 170 toneladas de palta Hass, con un 92.8% de fruta exportable.',
 '["Escalar producción exportable de 24 t a 170 t en una campaña","Alcanzar 92.8% de fruta de calidad exportable","Certificar productores en Global GAP y GRASP","Implementar contratos comerciales formales con precio justo","Desarrollar agricultura sostenible con enfoque de equidad de género"]'::jsonb,
 '[{"label": "Crecimiento exportación", "value": "24 t → 170 t"},{"label": "Rendimiento por ha", "value": "6 → 15+ t/ha"},{"label": "Venta total", "value": "S/ 687,850"},{"label": "Productores certificados", "value": "28"},{"label": "Zonas productoras", "value": "13"},{"label": "Mercados destino", "value": "Europa y Asia"}]'::jsonb,
 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
 'Activo'),

('ADEX · PROMPERÚ',
 'Promoción de superalimentos peruanos en Asia · Seoul Food 2026',
 'Corea del Sur · Mercados de Asia y Oceanía',
 '2026', true,
 'adex-promperu-seoul-food-2026',
 'Alianza entre la Asociación de Exportadores (ADEX) y la Comisión de Promoción del Perú para la Exportación y el Turismo (PROMPERÚ) para la promoción de la oferta agroexportable peruana en Asia, con participación en Seoul Food & Hotel 2026 (9–12 junio, Goyang, Corea del Sur).',
 '["Posicionar superalimentos peruanos en el mercado coreano","Promover frutas congeladas IQF, ingredientes funcionales y granos andinos","Fortalecer la presencia de empresas de regiones como Áncash en Asia","Ampliar exportaciones de alimentos procesados con valor agregado","Consolidar relaciones comerciales con compradores e importadores asiáticos"]'::jsonb,
 '[{"label": "Proyección de negocios", "value": "USD 18.72 M"},{"label": "Crecimiento vs 2025", "value": "+36%"},{"label": "Empresas participantes", "value": "11"},{"label": "Exportaciones a Corea 2025", "value": "USD 529 M"},{"label": "Crecimiento agro a Corea", "value": "+56.14%"},{"label": "Feria", "value": "Seoul Food 2026"}]'::jsonb,
 'https://images.unsplash.com/photo-1535320903710-d993d3d77d29?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
 'Activo'),

('SENASA · MIDAGRI',
 'Plan de Acceso a Mercados Internacionales y certificación fitosanitaria',
 'Nacional · énfasis en Áncash y regiones agroexportadoras',
 '2026', true,
 'senasa-midagri-accesos',
 'Trabajo articulado entre SENASA, MIDAGRI, MINCETUR, PROMPERÚ, ADEX y AGAP para la apertura de nuevos mercados para productos agrícolas peruanos. En 2026 se priorizan las gestiones para el ingreso de palta fresca a Filipinas, uva de mesa a Israel, arándanos a Indonesia, Bolivia y Nueva Zelanda.',
 '["Gestionar apertura de nuevos mercados para productos priorizados","Agilizar protocolos fitosanitarios con países destino","Fortalecer la certificación digital y trazabilidad blockchain","Capacitar a productores en requisitos fitosanitarios internacionales","Reducir tiempos de emisión de certificados de exportación"]'::jsonb,
 '[{"label": "Nuevos accesos 2020–2024", "value": "56 productos"},{"label": "Países en gestión 2026", "value": "12"},{"label": "Palta — Filipinas", "value": "En gestión"},{"label": "Arándanos — Indonesia/NZ", "value": "En gestión"}]'::jsonb,
 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
 'En progreso'),

('ComexPerú · MIDAGRI',
 'Posicionamiento de la Palta Hass peruana en el mercado europeo',
 'Europa · Alemania, Francia, Países Bajos, Reino Unido, España',
 '2026', true,
 'comexperu-midagri-palta-europa',
 'Iniciativa conjunta de la Sociedad de Comercio Exterior del Perú (ComexPerú) y el Ministerio de Desarrollo Agrario y Riego (MIDAGRI) para consolidar y expandir la participación de la Palta Hass peruana en el mercado europeo.',
 '["Aumentar participación de mercado en Alemania, Francia y Países Bajos","Campaña publicitaria unificada Peruvian Hass para el consumidor europeo","Promover certificaciones Fair Trade, Orgánico y Global GAP","Asesorar a productores en requisitos de la normativa europea","Vincular a productores ancashinos con importadores europeos"]'::jsonb,
 '[{"label": "Proyección agroexportaciones 2026", "value": "USD 16,000 M+"},{"label": "Palta Hass Q2 2026", "value": "800 mil t"},{"label": "Crecimiento palta", "value": "+12%"},{"label": "Mercados objetivo", "value": "Alemania, Francia, Países Bajos, UK"}]'::jsonb,
 'https://images.unsplash.com/photo-1519999482648-25049ddd37b1?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
 'Activo'),

('PROMPERÚ · MINCETUR',
 'Promo Asia y Oceanía · articulación con gremios para internacionalización',
 'Asia, Oceanía y mercados estratégicos',
 '2026', true,
 'promperu-mincetur-promo-asia-oceania',
 'Estrategia articulada entre PROMPERÚ y MINCETUR para fortalecer la presencia de las empresas peruanas en los mercados de Asia y Oceanía. A través de reuniones estratégicas (31 mar – 5 abr 2026) entre los Consejeros Económicos Comerciales (CEC) de la región y los principales gremios empresariales —ADEX, SNI, AGAP, CCL.',
 '["Articular oferta exportable peruana con demanda en Asia y Oceanía","Identificar oportunidades para productos ancashinos en mercados asiáticos","Fortalecer la red de OCEX para promoción comercial","Facilitar la participación de pymes en ferias internacionales","Diversificar destinos de exportación más allá de los mercados tradicionales"]'::jsonb,
 '[{"label": "Mercados cubiertos", "value": "53 países"},{"label": "Oficinas OCEX", "value": "30"},{"label": "Gremios articulados", "value": "ADEX, SNI, AGAP, CCL"},{"label": "Países priorizados Asia", "value": "9"}]'::jsonb,
 'https://images.unsplash.com/photo-1526379095098-d400fd0bf935?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
 'Activo');

SELECT '=== MIGRACIÓN 83 (8 alianzas insertadas) COMPLETADA ===' AS msg;

COMMIT;

-- ============================================================
-- MIGRACIÓN 84: Actualizar imágenes de alianzas
-- ============================================================
BEGIN;

UPDATE sector_partnerships SET image_url =
  'https://images.unsplash.com/photo-1769660957771-9e4fd5f43971?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
WHERE slug = 'antamina-huarmey';

UPDATE sector_partnerships SET image_url =
  'https://images.unsplash.com/photo-1764322851677-b4264cf3dccc?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
WHERE slug = 'adex-agromercado-midagri';

UPDATE sector_partnerships SET image_url =
  'https://images.unsplash.com/photo-1726177551991-270f9e79b65e?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
WHERE slug = 'agromercado-ediflor';

UPDATE sector_partnerships SET image_url =
  'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
WHERE slug = 'antamina-talsa-valle-fortaleza';

UPDATE sector_partnerships SET image_url =
  'https://images.unsplash.com/photo-1742734703262-13ce8c74c743?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
WHERE slug = 'adex-promperu-seoul-food-2026';

UPDATE sector_partnerships SET image_url =
  'https://images.unsplash.com/photo-1551288049-bebda4e38f71?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
WHERE slug = 'senasa-midagri-accesos';

UPDATE sector_partnerships SET image_url =
  'https://images.unsplash.com/photo-1774929108070-b60d3879e071?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
WHERE slug = 'comexperu-midagri-palta-europa';

UPDATE sector_partnerships SET image_url =
  'https://images.unsplash.com/photo-1769144256181-698b8f807066?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
WHERE slug = 'promperu-mincetur-promo-asia-oceania';

SELECT '=== MIGRACIÓN 84 COMPLETADA ===' AS msg;

COMMIT;

-- ============================================================
-- VERIFICACIÓN FINAL
-- ============================================================
SELECT '=== ESTADO FINAL ===' AS msg;

SELECT '--- SECTOR HIGHLIGHTS 2026 ---' AS info;
SELECT quarter, year, title, value, unit, growth, is_active
FROM public.sector_highlights
WHERE year >= 2025
ORDER BY year DESC, quarter;

SELECT '--- SUNAT EXPORT STATS ---' AS info;
SELECT
  year,
  COUNT(DISTINCT tariff_code) as productos,
  COUNT(*) as registros,
  ROUND(SUM(volume_kg) / 1000, 1) as volumen_total_t,
  ROUND(SUM(value_usd) / 1000000, 2) as valor_total_usd_m
FROM public.sunat_export_stats
WHERE department = 'Ancash'
GROUP BY year
ORDER BY year DESC;

SELECT '--- ALIANZAS ---' AS info;
SELECT slug, name, left(image_url, 60) AS image_preview
FROM sector_partnerships ORDER BY slug;
