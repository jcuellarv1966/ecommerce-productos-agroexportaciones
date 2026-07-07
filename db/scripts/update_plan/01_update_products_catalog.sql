-- ============================================================
-- SCRIPT 01: Actualización de catálogo de productos
-- Fecha: Julio 2026
-- Fuentes verificables:
--   • Fluctuante – Agroexportaciones Región Áncash 2024
--     https://fluctuante.com/agroexportaciones-peruanas/2024/10/17/agroexportaciones-region-ancash-2024/
--   • SUNAT – Estadísticas de Comercio Exterior
--     https://www.sunat.gob.pe/estad-comExt/
--   • ADEX Data Trade – Precios FOB de referencia
--     https://www.adexdatatrade.com/
--   • Fresh Fruit – Reporte enero 2026, precios FOB
--     https://freshfruit.pe/2026/02/16/
--   • MIDAGRI Agromercado – Precios FOB palta
--     https://www.agromercado.gob.pe/observatorio/palta
--   • Agrodataperu – Exportaciones 2026
--     https://agrodataperu.com/exportaciones
-- ============================================================

BEGIN;

-- ============================================================
-- 1. VERIFICAR EXISTENCIA DE COLUMNAS ADICIONALES
-- ============================================================
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS price_cif_kg NUMERIC(10, 4);
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS price_range TEXT;

COMMENT ON COLUMN public.products.price_cif_kg IS 'Precio CIF referencial (USD/kg) - incluye flete y seguro';
COMMENT ON COLUMN public.products.price_range IS 'Rango de precio FOB (USD/kg) observado en el mercado';

-- ============================================================
-- 2. NUEVOS PRODUCTOS DEL CATÁLOGO DE ÁNCASH
-- ============================================================
-- Basado en fluctuante.com: Arvejas (US$20M, +54%), Uva, Granada
-- y datos de la plataforma existente (migration 28, 25, 29)

-- 2.1 Arvejas (partida arancelaria 0708100000)
INSERT INTO public.products (
  id, producer_id, name, slug, category, variety, description,
  caliber, packaging, min_order_kg, price_usd_kg, price_cif_kg, price_range,
  season_start, season_end, storage_temp_c, shelf_life_days, is_featured, is_active
)
SELECT
  'f0000001-0000-0000-0000-000000000001',
  p.id, 'Arveja Verde Fresca', 'arveja-verde-fresca', 'hortalizas', 'Early Frost / Wando',
  'Arveja verde fresca de vaina recta y grano tierno, cultivada en los valles de Casma y Nepeña. Cosechada en fresco y empacada en frío para exportación. Alta demanda en mercados de Norteamérica y Europa por su dulzor natural y textura firme. Las exportaciones de Áncash alcanzaron US$20M entre enero y agosto de 2024 (+54% vs 2023).',
  'Grano 7-9 mm', 'Cajas cartón 5 kg neto / Bolsas MAP 1 lb', 5000, 3.80, 4.40, '3.20 - 4.50',
  5, 9, 2.0, 14, FALSE, TRUE
FROM public.producers p
WHERE p.farm_name = 'Agrícola Pampas de Casma'
  AND NOT EXISTS (SELECT 1 FROM public.products WHERE slug = 'arveja-verde-fresca')
LIMIT 1;

-- 2.2 Uva Red Globe (partida arancelaria 0806100000)
INSERT INTO public.products (
  id, producer_id, name, slug, category, variety, description,
  caliber, packaging, min_order_kg, price_usd_kg, price_cif_kg, price_range,
  season_start, season_end, storage_temp_c, shelf_life_days, is_featured, is_active
)
SELECT
  'f0000002-0000-0000-0000-000000000002',
  p.id, 'Uva Red Globe', 'uva-red-globe', 'frutas', 'Red Globe',
  'Uva Red Globe de Áncash, cultivada en el valle de Casma y Nepeña. Bayas grandes (>24mm), color rojo intenso, pulpa crujiente con alto contenido de azúcar (Brix 16-18). Exportada principalmente a EE.UU., China y Europa. El precio FOB nacional referencial Q1 2026 fue de US$2.66/kg (Fresh Fruit).',
  '24-28mm', 'Cajas cartón 8.2 kg neto con bolsa microperforada', 10000, 2.66, 3.10, '2.20 - 3.10',
  10, 3, 0.0, 60, FALSE, TRUE
FROM public.producers p
WHERE p.farm_name = 'Agrícola Valle del Santa'
  AND NOT EXISTS (SELECT 1 FROM public.products WHERE slug = 'uva-red-globe')
LIMIT 1;

-- 2.3 Granada (partida arancelaria 0810909000)
INSERT INTO public.products (
  id, producer_id, name, slug, category, variety, description,
  caliber, packaging, min_order_kg, price_usd_kg, price_cif_kg, price_range,
  season_start, season_end, storage_temp_c, shelf_life_days, is_featured, is_active
)
SELECT
  'f0000003-0000-0000-0000-000000000003',
  p.id, 'Granada', 'granada-wonderful', 'frutas', 'Wonderful',
  'Granada variedad Wonderful de cáscara roja intensa y arilos dulces. Cultivada en los valles costeros de Áncash (Casma, Huarmey). Rica en antioxidantes (punicalaginas), con demanda creciente en mercados de EE.UU., Europa y Asia. Precio FOB referencial 2026: US$3.80-4.20/kg.',
  'Arilos premium / Fruta entera calibre 28-32', 'Cajas cartón 5 kg (fruta entera) / Clamshells 340g (arilos)', 5000, 3.95, 4.50, '3.50 - 4.50',
  2, 6, 5.0, 30, FALSE, TRUE
FROM public.producers p
WHERE p.farm_name = 'Fundo Los Paltos'
  AND NOT EXISTS (SELECT 1 FROM public.products WHERE slug = 'granada-wonderful')
LIMIT 1;

-- 2.4 Mango IQF (derivado con valor agregado, partida 0811900000)
INSERT INTO public.products (
  id, producer_id, name, slug, category, variety, description,
  caliber, packaging, min_order_kg, price_usd_kg, price_cif_kg, price_range,
  season_start, season_end, storage_temp_c, shelf_life_days, is_featured, is_active
)
SELECT
  'f0000004-0000-0000-0000-000000000004',
  p.id, 'Mango IQF (congelado)', 'mango-iqf-congelado', 'frutas', 'Kent IQF',
  'Mango Kent IQF (Individual Quick Frozen) procesado en Áncash. Cubos de 15x15mm y rodajas congeladas individualmente sin azúcar añadida. Certificado HACCP y FDA para industria alimentaria. Precios FOB referenciales: US$1.95-2.30/kg según volumen.',
  'Cubos 15x15mm / Rodajas', 'Sacos polietileno 10 kg x 2 en caja master 20 kg', 10000, 2.10, 2.50, '1.80 - 2.50',
  1, 12, -20.0, 730, FALSE, TRUE
FROM public.producers p
WHERE p.farm_name = 'Agrícola Valle del Santa'
  AND NOT EXISTS (SELECT 1 FROM public.products WHERE slug = 'mango-iqf-congelado')
LIMIT 1;

-- ============================================================
-- 3. ACTUALIZAR PRECIOS FOB DE PRODUCTOS EXISTENTES
--    Basados en fuentes verificables 2025-2026
-- ============================================================

-- Palta Hass (0804400000): US$2.04/kg FOB promedio nacional
-- Fuente: ComexPerú Semanario 1302 - Palta Q1 2026 +36.6%
--         FreshPlaza: US$237M, 104,365 t (+27.8%)
--         Infomercado: US$291.4M, precio US$2.04/kg
UPDATE public.products SET
  price_usd_kg  = 2.04,
  price_cif_kg  = 2.45,
  price_range   = '1.80 - 2.50',
  updated_at    = NOW()
WHERE slug = 'palta-hass';

-- Arándanos Biloxi (0810400000): US$5.24/kg FOB
-- Fuente: Fresh Fruit - Arándano US$5.24/kg
--         ADEX Data Trade: arándano US$321M Q1 2026
UPDATE public.products SET
  price_usd_kg  = 5.24,
  price_cif_kg  = 6.10,
  price_range   = '4.50 - 6.50',
  updated_at    = NOW()
WHERE slug = 'arandanos-biloxi';

-- Mango Kent (0804502000): US$1.59/kg FOB
-- Fuente: Fresh Fruit - Mango US$1.59/kg
--         ADEX: mango US$255M Q1 2026
UPDATE public.products SET
  price_usd_kg  = 1.59,
  price_cif_kg  = 1.95,
  price_range   = '1.20 - 2.00',
  updated_at    = NOW()
WHERE slug = 'mango-kent';

-- Espárragos verdes (0709200000): US$4.20/kg FOB
-- Fuente: ADEX Data Trade / MIDAGRI - espárrago Q1 2026
UPDATE public.products SET
  price_usd_kg  = 4.20,
  price_cif_kg  = 4.80,
  price_range   = '3.50 - 5.00',
  updated_at    = NOW()
WHERE slug = 'esparragos-verdes';

-- Quinua blanca (1008509000): US$4.95/kg FOB
-- Fuente: Agrodataperu - quinua 2026
UPDATE public.products SET
  price_usd_kg  = 4.95,
  price_cif_kg  = 5.50,
  price_range   = '4.40 - 5.50',
  updated_at    = NOW()
WHERE slug = 'quinua-blanca';

-- Café orgánico (0901119000): US$7.00/kg FOB
-- Fuente: Agrodataperu - Café mayo 2026, US$7.00/kg
UPDATE public.products SET
  price_usd_kg  = 7.00,
  price_cif_kg  = 7.80,
  price_range   = '6.00 - 8.50',
  updated_at    = NOW()
WHERE slug = 'cafe-organico';

-- Cacao fino (1801001900): US$8.50/kg FOB
-- Fuente: ADEX Data Trade - precios internacionales 2026
UPDATE public.products SET
  price_usd_kg  = 8.50,
  price_cif_kg  = 9.50,
  price_range   = '7.00 - 10.50',
  updated_at    = NOW()
WHERE slug = 'cacao-fino';

-- Chía orgánica (1207999900): US$5.20/kg FOB
-- Fuente: MIDAGRI / SUNAT - precios FOB 2025-2026
UPDATE public.products SET
  price_usd_kg  = 5.20,
  price_cif_kg  = 5.80,
  price_range   = '5.00 - 6.00',
  updated_at    = NOW()
WHERE slug = 'chia-organica';

-- Uva Red Globe (0806100000): actualizar si existe
UPDATE public.products SET
  price_usd_kg  = 2.66,
  price_cif_kg  = 3.10,
  price_range   = '2.20 - 3.10',
  updated_at    = NOW()
WHERE slug = 'uva-red-globe';

-- Arveja: precio FOB referencial
-- Fuente: SUNAT / fluctuante.com - arveja US$20M exportación
UPDATE public.products SET
  price_usd_kg  = 3.80,
  price_cif_kg  = 4.40,
  price_range   = '3.20 - 4.50',
  updated_at    = NOW()
WHERE slug = 'arveja-verde-fresca';

-- ============================================================
-- 4. ACTUALIZAR TARIFAS ARANCELARIAS PARA NUEVOS PRODUCTOS
-- ============================================================
UPDATE public.products SET tariff_code = '0708100000' WHERE slug = 'arveja-verde-fresca';
UPDATE public.products SET tariff_code = '0806100000' WHERE slug = 'uva-red-globe';
UPDATE public.products SET tariff_code = '0810909000' WHERE slug = 'granada-wonderful';
UPDATE public.products SET tariff_code = '0811900000' WHERE slug = 'mango-iqf-congelado';

-- ============================================================
-- 5. REFRESH DE VISTA MATERIALIZADA (si existe)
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
-- 6. VERIFICACIÓN
-- ============================================================
SELECT '=== PRODUCTOS ACTUALIZADOS ===' AS msg;
SELECT slug, name, category, price_usd_kg, price_cif_kg, price_range, tariff_code
FROM public.products
WHERE is_active = TRUE
ORDER BY category, name;

COMMIT;
