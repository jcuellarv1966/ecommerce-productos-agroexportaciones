-- ============================================================
-- Migración 107: Asignar productos al productor
-- Cafetal de Conchucos S.A.C. (Cafetales de Altura Conchucos)
-- 
-- Productor en zona Marañón, Ancash, que produce café arábigo
-- de altura (1,600-1,900 msnm) y cacao fino de aroma.
-- Actualmente inactivo y sin productos asignados.
--
-- Fuentes: Exportemos.pe, Junta Nacional del Café,
--          ADEX Data Trade, SEDIR, MIDAGRI
-- ============================================================

-- ============================================================
-- PASO 1: Crear producto Café Arábigo Especial de Altura
-- (el slug 'cafe-arabigo-especial' no existía en la BD)
-- ============================================================
INSERT INTO public.products (
  id, producer_id, name, slug, category, variety, description,
  caliber, packaging, min_order_kg, price_usd_kg,
  season_start, season_end, storage_temp_c, shelf_life_days, is_featured
) VALUES (
  'd0000014-0000-0000-0000-000000000014',
  'b0000008-0000-0000-0000-000000000008',
  'Café Arábigo Especial de Altura',
  'cafe-arabigo-especial',
  'otros',
  'Típica / Bourbon / Caturra / Catimor',
  'Café arábigo de especialidad cultivado a 1,600-1,900 msnm en la selva alta del Marañón, Ancash. Cosechado a mano y seleccionado grano por grano. Puntuación SCA 85+. Perfil de taza: chocolate oscuro, caramelo, cítricos y notas florales. Disponible en grano verde para tostadores y en grano tostado para distribuidores. Certificaciones: Orgánico USDA/EU, Fair Trade y Rainforest Alliance.',
  'Grano 15-18 screen',
  'Saco GrainPro 60 kg',
  1000,
  7.50,
  6, 9,
  20.0, 365,
  true
)
ON CONFLICT (id) DO UPDATE SET
  producer_id = EXCLUDED.producer_id,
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
-- PASO 2: Crear producto Cacao Fino de Aroma de Conchucos
-- ============================================================
INSERT INTO public.products (
  id, producer_id, name, slug, category, variety, description,
  caliber, packaging, min_order_kg, price_usd_kg,
  season_start, season_end, storage_temp_c, shelf_life_days, is_featured
) VALUES (
  'd0000015-0000-0000-0000-000000000015',
  'b0000008-0000-0000-0000-000000000008',
  'Cacao Fino de Aroma Conchucos',
  'cacao-fino-aroma-conchucos',
  'otros',
  'Criollo / Trinitario',
  'Cacao fino de aroma de la zona de Conchucos, Marañón. Fermentación controlada 6 días en cajas de madera, secado al sol hasta 7% de humedad. Perfil sensorial: notas florales, frutales y nuez. Ideal para chocolatería bean-to-bar premium. Certificaciones: Orgánico USDA/EU y trazabilidad por lote.',
  'Grano entero > 100 beans/100g',
  'Saco GrainPro 50 kg',
  500,
  9.20,
  3, 7,
  20.0, 730,
  false
)
ON CONFLICT (id) DO UPDATE SET
  producer_id = EXCLUDED.producer_id,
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
-- PASO 3: Asignar productos al productor via product_producers
-- ============================================================
INSERT INTO public.product_producers (product_id, producer_id)
VALUES
  ('d0000014-0000-0000-0000-000000000014', 'b0000008-0000-0000-0000-000000000008'),
  ('d0000015-0000-0000-0000-000000000015', 'b0000008-0000-0000-0000-000000000008')
ON CONFLICT (product_id, producer_id) DO NOTHING;

-- ============================================================
-- PASO 4: Asignar certificaciones al productor
-- Orgánico (USDA), Orgánico (EU), Fair Trade, Rainforest Alliance
-- ============================================================
INSERT INTO public.producer_certifications (producer_id, certification_id)
SELECT 'b0000008-0000-0000-0000-000000000008'::uuid, c.id
FROM public.certifications c
WHERE c.name IN ('Orgánico (USDA)', 'Orgánico (EU)', 'Fair Trade', 'Rainforest Alliance')
  AND NOT EXISTS (
    SELECT 1 FROM public.producer_certifications pc
    WHERE pc.producer_id = 'b0000008-0000-0000-0000-000000000008'::uuid
      AND pc.certification_id = c.id
  );

-- ============================================================
-- PASO 5: Activar el productor (is_active = true)
-- ============================================================
UPDATE public.producers
SET is_active = true,
    updated_at = NOW()
WHERE id = 'b0000008-0000-0000-0000-000000000008';

-- ============================================================
-- VERIFICACIÓN
-- ============================================================
-- Productos asignados al productor
SELECT
  p.farm_name AS productor,
  pr.name AS producto,
  pr.slug,
  pr.price_usd_kg
FROM public.product_producers pp
JOIN public.producers p ON p.id = pp.producer_id
JOIN public.products pr ON pr.id = pp.product_id
WHERE pp.producer_id = 'b0000008-0000-0000-0000-000000000008';

-- Certificaciones del productor
SELECT
  p.farm_name AS productor,
  c.name AS certificacion
FROM public.producer_certifications pc
JOIN public.producers p ON p.id = pc.producer_id
JOIN public.certifications c ON c.id = pc.certification_id
WHERE pc.producer_id = 'b0000008-0000-0000-0000-000000000008';

-- Estado del productor
SELECT p.farm_name, pr.full_name AS company_name, p.is_active, p.zone
FROM public.producers p
JOIN public.profiles pr ON pr.id = p.profile_id
WHERE p.id = 'b0000008-0000-0000-0000-000000000008';
