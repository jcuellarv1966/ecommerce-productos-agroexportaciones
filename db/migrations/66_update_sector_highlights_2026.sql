-- ============================================================
-- Migration 66: Actualiza indicadores sectoriales con datos 2026
-- Fecha: Julio 2026
-- Fuentes verificables:
--   • MIDAGRI – Agroexportaciones Ene-Abr 2026: US$ 3,899M (+6.9%)
--     https://www.gob.pe/institucion/midagri/noticias/1408065
--   • Inform@cción / Agraria.pe – Ene-May 2026: US$ 4,600M (+6.75%)
--     https://agraria.pe/noticias/entre-enero-y-mayo-agroexportaciones-peruanas-crecieron-en-v-42472
--   • MIDAGRI – Áncash +10.6% Ene 2026 (arándanos, mangos, palta)
--     https://www.gob.pe/institucion/midagri/noticias/1380964
--   • SEDIR / ADEX – Palta orgánica Áncash: 7,252 t, US$15.8M (2025)
--     https://www.agroperu.pe/ancash-se-consolida-como-la-principal-region-exportadora-de-palta-organica/
--   • ComexPerú – Ranking nacional 2025: Áncash 5to, US$6,738M
--     https://ancashnoticias.com/2026/03/04/
--   • FreshFruit – Agroexportaciones Ene 2026: uva, arándano, mango
--     https://freshfruit.pe/2026/02/16/
--   • ComexPerú Semanario 1308 – Proyecciones 2026
--     https://www.comexperu.org.pe/articulo/las-exportaciones-peruanas-entre-precios-favorables-y-riesgos-externos
-- ============================================================

BEGIN;

-- ============================================================
-- 1. Limpiar filas corruptas (year=2026 con datos null)
-- ============================================================
DELETE FROM public.sector_highlights
WHERE year = 2026
  AND (value IS NULL OR title IS NULL);

-- ============================================================
-- 2. Desactivar highlights anteriores que ya no corresponden
-- ============================================================
UPDATE public.sector_highlights
SET is_active = FALSE, updated_at = NOW()
WHERE is_active = TRUE
  AND year < 2025;

-- ============================================================
-- 3. HIGHLIGHT PRINCIPAL: Agroexportaciones Perú Ene-Abr 2026
-- Fuente: MIDAGRI – US$ 3,899M (+6.9%)
-- ============================================================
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
  value                = EXCLUDED.value,
  unit                 = EXCLUDED.unit,
  growth               = EXCLUDED.growth,
  source               = EXCLUDED.source,
  product              = EXCLUDED.product,
  total_exports_usd_bn = EXCLUDED.total_exports_usd_bn,
  growth_yoy           = EXCLUDED.growth_yoy,
  top_product          = EXCLUDED.top_product,
  top_product_volume   = EXCLUDED.top_product_volume,
  top_product_growth   = EXCLUDED.top_product_growth,
  is_active            = TRUE,
  updated_at           = NOW();

-- ============================================================
-- 4. HIGHLIGHT: Agroexportaciones Perú Ene-May 2026 (récord)
-- Fuente: Inform@cción / Agraria.pe – US$ 4,600M (+6.75%)
-- ============================================================
INSERT INTO public.sector_highlights
  (quarter, year, title, value, unit, growth, source, product, is_active)
VALUES
  ('Q2', 2026,
   'Agroexportaciones Perú Ene-May 2026 — nuevo récord US$ 4,600M',
   4600, 'millones USD', 6.75,
   'Inform@cción / Agraria.pe — https://agraria.pe/noticias/entre-enero-y-mayo-agroexportaciones-peruanas-crecieron-en-v-42472',
   'Arándanos / Uva / Palta / Mango', TRUE)
ON CONFLICT (quarter, year, title) DO UPDATE SET
  value      = EXCLUDED.value,
  unit       = EXCLUDED.unit,
  growth     = EXCLUDED.growth,
  source     = EXCLUDED.source,
  product    = EXCLUDED.product,
  is_active  = TRUE,
  updated_at = NOW();

-- ============================================================
-- 5. HIGHLIGHT: Áncash +10.6% Ene 2026
-- Fuente: MIDAGRI – arándanos, mangos frescos, congelados
-- ============================================================
INSERT INTO public.sector_highlights
  (quarter, year, title, value, unit, growth, source, product, is_active)
VALUES
  ('Q1', 2026,
   'Áncash — agroexportaciones crecen 10.6% en enero 2026',
   10.6, 'porcentaje crecimiento', 10.6,
   'MIDAGRI — https://www.gob.pe/institucion/midagri/noticias/1380964',
   'Arándanos / Mango / Palta', TRUE)
ON CONFLICT (quarter, year, title) DO UPDATE SET
  value      = EXCLUDED.value,
  unit       = EXCLUDED.unit,
  growth     = EXCLUDED.growth,
  source     = EXCLUDED.source,
  product    = EXCLUDED.product,
  is_active  = TRUE,
  updated_at = NOW();

-- ============================================================
-- 6. HIGHLIGHT: Proyección cierre 2026
-- Fuente: Inform@cción – US$ 15,561M proyectados (récord)
-- ============================================================
INSERT INTO public.sector_highlights
  (quarter, year, title, value, unit, growth, source, product, is_active)
VALUES
  ('FY', 2026,
   'Proyección agroexportaciones Perú 2026 — nuevo récord de US$ 15,561M',
   15561, 'millones USD', 7.0,
   'Inform@cción / Agraria.pe — https://agraria.pe/noticias/entre-enero-y-mayo-agroexportaciones-peruanas-crecieron-en-v-42472',
   'Arándanos / Uva / Palta / Mango', TRUE)
ON CONFLICT (quarter, year, title) DO UPDATE SET
  value      = EXCLUDED.value,
  unit       = EXCLUDED.unit,
  growth     = EXCLUDED.growth,
  source     = EXCLUDED.source,
  product    = EXCLUDED.product,
  is_active  = TRUE,
  updated_at = NOW();

-- ============================================================
-- 7. HIGHLIGHT: Palta orgánica Áncash 2025 (actualizado)
-- Fuente: SEDIR / ADEX Data Trade
-- ============================================================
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
  value                = EXCLUDED.value,
  unit                 = EXCLUDED.unit,
  growth               = EXCLUDED.growth,
  source               = EXCLUDED.source,
  product              = EXCLUDED.product,
  total_exports_usd_bn = EXCLUDED.total_exports_usd_bn,
  top_product          = EXCLUDED.top_product,
  top_product_volume   = EXCLUDED.top_product_volume,
  top_product_growth   = EXCLUDED.top_product_growth,
  is_active            = TRUE,
  updated_at           = NOW();

-- ============================================================
-- 8. HIGHLIGHT: Áncash 2025 — 5to lugar nacional
-- Fuente: ComexPerú / SUNAT
-- ============================================================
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
  value                = EXCLUDED.value,
  unit                 = EXCLUDED.unit,
  growth               = EXCLUDED.growth,
  source               = EXCLUDED.source,
  product              = EXCLUDED.product,
  total_exports_usd_bn = EXCLUDED.total_exports_usd_bn,
  growth_yoy           = EXCLUDED.growth_yoy,
  top_product          = EXCLUDED.top_product,
  top_product_volume   = EXCLUDED.top_product_volume,
  top_product_growth   = EXCLUDED.top_product_growth,
  active_companies     = EXCLUDED.active_companies,
  is_active            = TRUE,
  updated_at           = NOW();

-- ============================================================
-- 9. HIGHLIGHT: Áncash agropecuario 2025 — US$ 352M
-- ============================================================
INSERT INTO public.sector_highlights
  (quarter, year, title, value, unit, growth, source, product, is_active)
VALUES
  ('FY', 2025,
   'Áncash 2025 — sector agropecuario US$ 352M en exportaciones',
   352, 'millones USD', 0.7,
   'SUNAT / ComexPerú — https://ancashnoticias.com/2026/03/04/',
   'Palta / Arándanos / Espárragos', TRUE)
ON CONFLICT (quarter, year, title) DO UPDATE SET
  value      = EXCLUDED.value,
  unit       = EXCLUDED.unit,
  growth     = EXCLUDED.growth,
  source     = EXCLUDED.source,
  product    = EXCLUDED.product,
  is_active  = TRUE,
  updated_at = NOW();

-- ============================================================
-- 10. VERIFICACIÓN
-- ============================================================
SELECT '=== SECTOR HIGHLIGHTS 2026 ACTUALIZADOS ===' AS msg;
SELECT quarter, year, title, value, unit, growth, is_active
FROM public.sector_highlights
WHERE year >= 2025
ORDER BY year DESC, quarter, title;

COMMIT;
