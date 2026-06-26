-- ============================================================
-- Completar productos, product_producers y certificaciones
-- para los 2 productores que no tienen oferta exportable:
--   • Parcelas Marco - Pamparomás → Frambuesa Orgánica
--   • Fundos Provincia del Santa  → Maracuyá
-- También agrega cruces N:M donde un producto puede ser
-- ofrecido por múltiples productores de la misma zona.
-- ============================================================

-- ============================================================
-- PASO 1: Insertar 2 nuevos productos
-- ============================================================
INSERT INTO public.products (id, producer_id, name, slug, category, variety, description, caliber, packaging, min_order_kg, price_usd_kg, season_start, season_end, storage_temp_c, shelf_life_days, is_featured)
SELECT
  'c9999999-9999-9999-9999-999999999991',
  p.id,
  'Frambuesa Orgánica',
  'frambuesa-organica',
  'frutas',
  'Heritage',
  'Frambuesa orgánica variedad Heritage cultivada en el Callejón de Huaylas a 2,800 msnm. Fruta firme, color rojo brillante, grados Brix 10-12. Cosechada a mano en bandejas clamshell con cadena de frío continua. Ideal para mercados de Europa y Norteamérica que demandan berries orgánicos de altura.',
  '12-16 mm',
  'Clamshell 125g x 12 en caja 1.5 kg',
  200, 8.50,
  11, 3, 0.5, 14, false
FROM public.producers p
WHERE p.farm_name = 'Parcelas Marco - Pamparomás'
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  slug = EXCLUDED.slug,
  category = EXCLUDED.category,
  variety = EXCLUDED.variety,
  description = EXCLUDED.description,
  caliber = EXCLUDED.caliber,
  packaging = EXCLUDED.packaging,
  min_order_kg = EXCLUDED.min_order_kg,
  price_usd_kg = EXCLUDED.price_usd_kg,
  season_start = EXCLUDED.season_start,
  season_end = EXCLUDED.season_end,
  storage_temp_c = EXCLUDED.storage_temp_c,
  shelf_life_days = EXCLUDED.shelf_life_days,
  is_featured = EXCLUDED.is_featured,
  updated_at = NOW();

INSERT INTO public.products (id, producer_id, name, slug, category, variety, description, caliber, packaging, min_order_kg, price_usd_kg, season_start, season_end, storage_temp_c, shelf_life_days, is_featured)
SELECT
  'c9999999-9999-9999-9999-999999999992',
  p.id,
  'Maracuyá',
  'maracuya',
  'frutas',
  'Gigante Amarillo',
  'Maracuyá (passion fruit) variedad Gigante Amarillo cultivado en el valle costero de Santa, Ancash. Fruta de corteza amarilla brillante, pulpa anaranjada con aroma intenso, grados Brix 14-16. Ideal para exportación a Europa y Norteamérica como fruta fresca o para la industria de jugos y pulpas congeladas.',
  '80-120 g por fruta',
  'Cajas cartón 10 kg neto',
  5000, 3.50,
  2, 7, 8.0, 21, false
FROM public.producers p
WHERE p.farm_name = 'Fundos Provincia del Santa'
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  slug = EXCLUDED.slug,
  category = EXCLUDED.category,
  variety = EXCLUDED.variety,
  description = EXCLUDED.description,
  caliber = EXCLUDED.caliber,
  packaging = EXCLUDED.packaging,
  min_order_kg = EXCLUDED.min_order_kg,
  price_usd_kg = EXCLUDED.price_usd_kg,
  season_start = EXCLUDED.season_start,
  season_end = EXCLUDED.season_end,
  storage_temp_c = EXCLUDED.storage_temp_c,
  shelf_life_days = EXCLUDED.shelf_life_days,
  is_featured = EXCLUDED.is_featured,
  updated_at = NOW();

-- ============================================================
-- PASO 2: product_producers (N:M) — completa para todos
-- ============================================================
WITH pp_data AS (
  -- Producto → Productor(es) dueño(s) + cruces por zona
  -- Palta Hass → Fundos Valle Fortaleza (dueño) + Fundos Provincia del Santa (cruce Santa)
  SELECT 'palta-hass' AS slug, 'Fundos Valle Fortaleza' AS farm UNION ALL
  SELECT 'palta-hass', 'Fundos Provincia del Santa' UNION ALL

  -- Mango Kent → Irrigación Casma - Sechín
  SELECT 'mango-kent', 'Irrigación Casma - Sechín' UNION ALL

  -- Arándanos → Fundos Callejón de Huaylas (dueño) + Parcelas Marco - Pamparomás (cruce Callejón)
  SELECT 'arandanos-biloxi', 'Fundos Callejón de Huaylas' UNION ALL
  SELECT 'arandanos-biloxi', 'Parcelas Marco - Pamparomás' UNION ALL

  -- Espárragos Verdes → Fundos Huarmey
  SELECT 'esparragos-verdes', 'Fundos Huarmey' UNION ALL

  -- Quinua Blanca → Parcelas Andinas Conchucos
  SELECT 'quinua-blanca', 'Parcelas Andinas Conchucos' UNION ALL

  -- Café Orgánico → Fincas Conchucos Alta
  SELECT 'cafe-organico', 'Fincas Conchucos Alta' UNION ALL

  -- Cacao Fino → Fincas Conchucos Alta
  SELECT 'cacao-fino', 'Fincas Conchucos Alta' UNION ALL

  -- Chía Orgánica → Parcelas Andinas Conchucos
  SELECT 'chia-organica', 'Parcelas Andinas Conchucos' UNION ALL

  -- Frambuesa Orgánica → Parcelas Marco - Pamparomás
  SELECT 'frambuesa-organica', 'Parcelas Marco - Pamparomás' UNION ALL

  -- Maracuyá → Fundos Provincia del Santa
  SELECT 'maracuya', 'Fundos Provincia del Santa'
)
INSERT INTO public.product_producers (product_id, producer_id)
SELECT DISTINCT pr.id, p.id
FROM pp_data d
JOIN public.products pr ON pr.slug = d.slug
JOIN public.producers p ON p.farm_name = d.farm
ON CONFLICT (product_id, producer_id) DO NOTHING;

-- ============================================================
-- PASO 3: Certificaciones para los 2 nuevos productos
-- ============================================================
WITH new_certs AS (
  -- Frambuesa Orgánica → berries orgánicos de altura para EU/NA
  SELECT 'frambuesa-organica' AS slug, 'SENASA' AS cert UNION ALL
  SELECT 'frambuesa-organica', 'Global GAP' UNION ALL
  SELECT 'frambuesa-organica', 'Orgánico (USDA)' UNION ALL
  SELECT 'frambuesa-organica', 'Orgánico (EU)' UNION ALL
  SELECT 'frambuesa-organica', 'HACCP' UNION ALL

  -- Maracuyá → fruta fresca costa de Santa para EU
  SELECT 'maracuya', 'SENASA' UNION ALL
  SELECT 'maracuya', 'Global GAP' UNION ALL
  SELECT 'maracuya', 'HACCP'
)
INSERT INTO public.product_certifications (product_id, certification_id)
SELECT p.id, c.id
FROM new_certs nc
JOIN public.products p ON p.slug = nc.slug
JOIN public.certifications c ON c.name = nc.cert
ON CONFLICT (product_id, certification_id) DO NOTHING;

-- ============================================================
-- VERIFICACIÓN
-- ============================================================
SELECT '=== Productos ===' AS tbl;
SELECT name, slug, category, variety FROM public.products ORDER BY name;

SELECT '=== product_producers (N:M) ===' AS tbl;
SELECT pr.name AS product, p.farm_name AS producer
FROM public.product_producers pp
JOIN public.products pr ON pr.id = pp.product_id
JOIN public.producers p ON p.id = pp.producer_id
ORDER BY pr.name, p.farm_name;

SELECT '=== product_certifications (nuevos) ===' AS tbl;
SELECT pr.name AS product, c.name AS certification
FROM public.product_certifications pc
JOIN public.products pr ON pr.id = pc.product_id
JOIN public.certifications c ON c.id = pc.certification_id
WHERE pr.slug IN ('frambuesa-organica', 'maracuya')
ORDER BY pr.name, c.name;
