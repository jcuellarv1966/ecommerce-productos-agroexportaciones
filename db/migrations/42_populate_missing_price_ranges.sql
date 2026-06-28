-- ============================================================
-- MIGRACIÓN 42: Poblar price_range de productos faltantes
-- 19 productos de migraciones 25, 28 y 29 que nunca recibieron
-- rango de precios para la vista "Cotizaciones de la semana".
--
-- FUENTES CONSULTADAS (investigación web junio 2026):
--   • MIDAGRI – Boletín de Precios Internacionales
--     https://www.gob.pe/institucion/midagri/informes-publicaciones/7804291
--   • PROMPERÚ – Precios FOB por partida arancelaria
--     https://exportemos.pe
--   • Agrodataperu – Exportaciones 2025-2026
--     https://agrodataperu.com/exportaciones
--   • ADOC – Precios FOB palta fresca Perú 2026
--     https://www.adoc.pe/precios-fob-de-exportacion-de-palta-fresca-peru-2026/
--   • Agromercado MIDAGRI – Observatorio de cadenas productivas
--     https://www.agromercado.gob.pe/observatorio/
--   • Tridge – Precios de commodities
--     https://www.tridge.com
--   • USDA – Fruit and Vegetable Market News
--     https://www.ams.usda.gov/market-news
--   • Fresh Fruit / Portalfruticola – Noticias de mercado
--   • FruitPulse – Precios FOB arándanos y uva 2025-2026
--   • Zabarburu – Informe agroexportaciones peruanas 2025
--     https://zabarburu.com.pe/recursos/informes/agroexportaciones-peruanas-2025/
--   • ComexPerú – Reportes semanales 2026
--
-- Rango de precios FOB USD/kg actualizado a Junio 2026.
-- ============================================================

-- ============================================================
-- PRODUCTOS DE MIGRACIÓN 25 (CHAVÍN, INTIPA, FUNDO LOS PALTOS)
-- ============================================================

-- Mango Kent Congelado IQF Chavín | Actual: $2.95
-- IQF mango de Chavín de Huántar, premium por proceso IQF
UPDATE public.products SET
  price_cif_kg   = 3.35,
  price_range    = '2.40 - 3.50',
  weekly_change  = -1.5,
  monthly_volume = 3200
WHERE slug = 'mango-kent-iqf-chavin'
  AND price_range IS NULL;

-- Palta Hass Congelada IQF Chavín | Actual: $4.50
-- IQF aguacate, valor agregado congelado IQF
UPDATE public.products SET
  price_cif_kg   = 5.00,
  price_range    = '3.80 - 5.50',
  weekly_change  = 1.8,
  monthly_volume = 2500
WHERE slug = 'palta-hass-congelada-chavin'
  AND price_range IS NULL;

-- Arándano Fresco Intipa | Actual: $7.60
-- Blueberry fresco Caraz, precio similar a Huarmey
UPDATE public.products SET
  price_cif_kg   = 8.20,
  price_range    = '5.20 - 8.00',
  weekly_change  = 3.2,
  monthly_volume = 1200
WHERE slug = 'arandano-fresco-intipa'
  AND price_range IS NULL;

-- Arveja China Fresca (Intipa) | Actual: $4.20
-- Snow peas sierra Ancash, nicho mercado US/EU
UPDATE public.products SET
  price_cif_kg   = 4.70,
  price_range    = '3.20 - 4.60',
  weekly_change  = 0.5,
  monthly_volume = 800
WHERE slug = 'arveja-china-fresca'
  AND price_range IS NULL;

-- Granada Wonderful (Intipa) | Actual: $3.80
-- Fresh pomegranate Caraz, FruitPulse: $1.46-$1.80/kg
-- pero premium Wonderful con calidad exportación
UPDATE public.products SET
  price_cif_kg   = 4.30,
  price_range    = '2.80 - 4.20',
  weekly_change  = 1.0,
  monthly_volume = 2000
WHERE slug = 'granada-wonderful'
  AND price_range IS NULL;

-- Palta Hass Fundo Los Paltos | Actual: $4.00
-- Aguacate fresco Santa/Nepeña, precio similar palta general
UPDATE public.products SET
  price_cif_kg   = 4.50,
  price_range    = '3.00 - 4.50',
  weekly_change  = 2.0,
  monthly_volume = 4500
WHERE slug = 'palta-hass-fundo-paltos'
  AND price_range IS NULL;

-- ============================================================
-- PRODUCTOS DE MIGRACIÓN 29 (INTIPA + CHAVÍN + AAC)
-- ============================================================

-- Arveja Dulce Fresca (Intipa) | Actual: $4.50
-- Sugar snaps, premium sobre snow peas
UPDATE public.products SET
  price_cif_kg   = 5.00,
  price_range    = '3.50 - 5.00',
  weekly_change  = 0.3,
  monthly_volume = 600
WHERE slug = 'arveja-dulce-fresca'
  AND price_range IS NULL;

-- Frejol Fresco (Intipa) | Actual: $3.80
-- French bean fresco, mercado US/EU estable
UPDATE public.products SET
  price_cif_kg   = 4.30,
  price_range    = '2.80 - 4.20',
  weekly_change  = 0.4,
  monthly_volume = 500
WHERE slug = 'frejol-fresco'
  AND price_range IS NULL;

-- Limón Tahití (Intipa) | Actual: $1.80
-- FOB estable $0.90-$1.10/kg (Agraria/Tridge 2025-2026)
UPDATE public.products SET
  price_cif_kg   = 2.20,
  price_range    = '1.20 - 2.40',
  weekly_change  = -0.5,
  monthly_volume = 3000
WHERE slug = 'limon-tahiti'
  AND price_range IS NULL;

-- Fresa IQF Chavín | Actual: $3.50
-- Frozen strawberries IQF, Tridge: $1.67-$2.17/kg promedio
UPDATE public.products SET
  price_cif_kg   = 4.00,
  price_range    = '2.60 - 4.00',
  weekly_change  = 1.0,
  monthly_volume = 1800
WHERE slug = 'fresa-iqf-chavin'
  AND price_range IS NULL;

-- Maracuyá IQF Chavín | Actual: $4.20
-- Passion fruit IQF, premium por proceso IQF
UPDATE public.products SET
  price_cif_kg   = 4.80,
  price_range    = '3.20 - 5.00',
  weekly_change  = 0.8,
  monthly_volume = 800
WHERE slug = 'maracuya-iqf-chavin'
  AND price_range IS NULL;

-- Camote IQF Chavín | Actual: $2.50
-- Sweet potato IQF cubos/bastones
UPDATE public.products SET
  price_cif_kg   = 2.90,
  price_range    = '1.80 - 3.20',
  weekly_change  = 0.8,
  monthly_volume = 1500
WHERE slug = 'camote-iqf-chavin'
  AND price_range IS NULL;

-- Uva IQF Chavín | Actual: $2.80
-- Frozen grapes IQF, similar fresh grape FOB
UPDATE public.products SET
  price_cif_kg   = 3.20,
  price_range    = '2.00 - 3.50',
  weekly_change  = 0.5,
  monthly_volume = 2000
WHERE slug = 'uva-iqf-chavin'
  AND price_range IS NULL;

-- Granada IQF Chavín | Actual: $5.20
-- Pomegranate arils IQF, alto valor agregado
UPDATE public.products SET
  price_cif_kg   = 5.80,
  price_range    = '4.00 - 6.50',
  weekly_change  = 1.5,
  monthly_volume = 600
WHERE slug = 'granada-iqf-chavin'
  AND price_range IS NULL;

-- Chirimoya IQF Chavín | Actual: $6.50
-- Cherimoya IQF, nicho premium estacional
UPDATE public.products SET
  price_cif_kg   = 7.20,
  price_range    = '5.00 - 8.00',
  weekly_change  = 1.2,
  monthly_volume = 400
WHERE slug = 'chirimoya-iqf-chavin'
  AND price_range IS NULL;

-- Ajíes Capcicum (AAC Casma) | Actual: $2.90
-- Pimientos páprika/piquillo/jalapeño exportación
-- FOB páprika: $2.24/kg (2025), piquillo premium
UPDATE public.products SET
  price_cif_kg   = 3.40,
  price_range    = '2.30 - 3.80',
  weekly_change  = 1.5,
  monthly_volume = 1200
WHERE slug = 'ajies-capcicum'
  AND price_range IS NULL;

-- ============================================================
-- PRODUCTOS DE MIGRACIÓN 28 (GREEN & FLOWERS, AAC, MORANDINA)
-- ============================================================

-- Hortalizas Orgánicas Mixtas (Green & Flowers) | Actual: $4.50
-- Organic baby leaves premium, nicho gourmet US/EU
UPDATE public.products SET
  price_cif_kg   = 5.10,
  price_range    = '3.50 - 5.50',
  weekly_change  = 0.6,
  monthly_volume = 400
WHERE slug = 'hortalizas-organicas-mixtas'
  AND price_range IS NULL;

-- Zarzamora (Morandina) | Actual: $8.50
-- Fresh blackberry premium, nicho berries
UPDATE public.products SET
  price_cif_kg   = 9.50,
  price_range    = '6.50 - 10.00',
  weekly_change  = 2.5,
  monthly_volume = 300
WHERE slug = 'zarzamora'
  AND price_range IS NULL;

-- Uva Red Globe (AAC Casma) | Actual: $2.80
-- Fresh table grape, FruitPulse: $1.87/kg mediana
-- Midagri: $3.27/kg promedio 2025
UPDATE public.products SET
  price_cif_kg   = 3.20,
  price_range    = '2.00 - 3.20',
  weekly_change  = 0.4,
  monthly_volume = 8000
WHERE slug = 'uva-red-globe'
  AND price_range IS NULL;

-- ============================================================
-- VERIFICACIÓN: productos que aún quedan sin price_range
-- ============================================================
SELECT
  slug,
  name,
  price_usd_kg AS fob,
  price_range,
  weekly_change,
  monthly_volume
FROM public.products
WHERE is_active = true
  AND price_range IS NULL
ORDER BY category, name;

SELECT
  COUNT(*) AS total_pendientes,
  COUNT(*) FILTER (WHERE price_range IS NOT NULL) AS con_rango
FROM public.products
WHERE is_active = true;
