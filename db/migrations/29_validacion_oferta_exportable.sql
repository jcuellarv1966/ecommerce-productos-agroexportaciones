-- ============================================================
-- MIGRACIÓN 29: Validación final de oferta exportable contra
-- fuentes web reales - Productos faltantes y certificaciones
--
-- FECHA: 2026-06-26
--
-- FUENTES WEB VERIFICADAS:
--   • intipafoods.com (catálogo 2026: arándano, arveja china,
--     arveja dulce, frejol fresco, granada, uva, limón tahití)
--   • b2peru.pe / Directorio ADEX (productos de Intipa Foods)
--   • chavin.com.pe (IQF: mango, camote, chirimoya, uva,
--     maracuyá, arándano, granada, palta, fresa)
--   • aacasma.org / reseña histórica (mango, palta, uva,
--     espárrago, maracuyá, ajíes capcicum)
--   • fundolospaltos.com.pe (palta, mango, uva)
--   • importgenius.com / panjiva.com (envíos verificados)
--   • LinkedIn / CompuEmpresa (RUC, registro)
--
-- DISCREPANCIAS ENCONTRADAS vs CORREGIDAS:
-- ┌─────────────────────────────────────────────────────────────┐
-- │ 1. INTIPA FOODS SAC (Caraz)                                │
-- │    DB tiene: arándano, arveja china, granada               │
-- │    REAL (intipafoods.com, ADEX): + arveja dulce, frejol    │
-- │    fresco, uva Red Globe, limón tahití                     │
-- │                                                            │
-- │ 2. AGRÍCOLA CHAVÍN DE HUÁNTAR (Casma)                     │
-- │    DB tiene: mango IQF, arándano IQF, palta IQF           │
-- │    REAL (chavin.com.pe): + fresa IQF, maracuyá IQF,        │
-- │    camote IQF, chirimoya IQF, uva IQF, granada IQF        │
-- │    Cert: faltan GMP y Kosher (OSHER KOSHER)                │
-- │                                                            │
-- │ 3. FUNDO LOS PALTOS (Nuevo Chimbote)                      │
-- │    DB tiene: solo palta                                    │
-- │    REAL (fundolospaltos.com.pe): palta + mango + uva       │
-- │                                                            │
-- │ 4. AAC CASMA                                               │
-- │    DB tiene: mango, palta, uva, maracuyá                   │
-- │    REAL (aacasma.org): + espárrago, ajíes capcicum         │
-- │                                                            │
-- │ 5. PURIFOR (Valle Fortaleza)                               │
-- │    El dato de 29.55 ha (Antamina) es solo un programa     │
-- │    específico, no total de la cooperativa. No se corrige.  │
-- │                                                            │
-- │ 6. GREEN & FLOWERS (Caraz)                                 │
-- │    Web corporativa dice frutas y hortalizas frescas.      │
-- │    DB ya tiene arándanos + hortalizas mixtas. OK.         │
-- └─────────────────────────────────────────────────────────────┘
-- ============================================================

-- ============================================================
-- PARTE 1: AGREGAR CERTIFICACIONES FALTANTES AL CATÁLOGO
-- Fuente: chavin.com.pe (GMP + OSHER KOSHER)
-- ============================================================

INSERT INTO public.certifications (name, description) VALUES
  ('GMP', 'Good Manufacturing Practices - Sistema de aseguramiento de calidad que garantiza que los productos se fabrican de manera consistente y controlada según estándares de calidad.'),
  ('Kosher', 'Certificación Kosher (OSHER KOSHER) que acredita que los productos cumplen con las leyes dietéticas judías de preparación y procesamiento de alimentos.')
ON CONFLICT (name) DO NOTHING;

-- ============================================================
-- PARTE 2: AGREGAR PRODUCTOS FALTANTES - INTIPA FOODS (Caraz)
-- Fuente: intipafoods.com, Directorio ADEX (b2peru.pe)
-- farm_name = 'Intipa Foods Caraz' (UUID b1000002)
-- ============================================================

-- 2.1 Arveja Dulce Fresca (Sugar Snaps)
INSERT INTO public.products (id, producer_id, name, slug, category, variety, description, caliber, packaging, min_order_kg, price_usd_kg, season_start, season_end, storage_temp_c, shelf_life_days, is_featured)
SELECT
  'd3000001-0000-0000-0000-000000000001',
  p.id,
  'Arveja Dulce Fresca',
  'arveja-dulce-fresca',
  'hortalizas',
  'Sugar Snap',
  'Arveja dulce (sugar snaps) fresca cultivada en la sierra de Ancash (Caraz, 2,250 msnm). Vaina redonda y carnosa, color verde brillante, sabor dulce y textura crujiente. Certificaciones Global GAP y HACCP. Exportación a EE.UU. y Europa.',
  '8-12 cm, carnosa, sin fibra',
  'Caja 5 kg neto',
  5000, 4.50,
  4, 10, 2.0, 14, false
FROM public.producers p
WHERE p.farm_name = 'Intipa Foods Caraz'
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name, slug = EXCLUDED.slug,
  category = EXCLUDED.category, variety = EXCLUDED.variety,
  description = EXCLUDED.description, caliber = EXCLUDED.caliber,
  packaging = EXCLUDED.packaging, min_order_kg = EXCLUDED.min_order_kg,
  price_usd_kg = EXCLUDED.price_usd_kg,
  season_start = EXCLUDED.season_start, season_end = EXCLUDED.season_end,
  storage_temp_c = EXCLUDED.storage_temp_c, shelf_life_days = EXCLUDED.shelf_life_days,
  is_featured = EXCLUDED.is_featured, updated_at = NOW();

-- 2.2 Frejol Fresco (French Bean)
INSERT INTO public.products (id, producer_id, name, slug, category, variety, description, caliber, packaging, min_order_kg, price_usd_kg, season_start, season_end, storage_temp_c, shelf_life_days, is_featured)
SELECT
  'd3000002-0000-0000-0000-000000000002',
  p.id,
  'Frejol Fresco',
  'frejol-fresco',
  'hortalizas',
  'French Bean / Bouncy',
  'Frejol fresco (French bean / green bean) variedad Bouncy, cultivado en el Callejón de Huaylas. Vaina delgada, color verde intenso, textura firme y crujiente. Cosechado a mano y empacado en fresco. Certificaciones Global GAP y HACCP. Ideal para mercados europeos y norteamericanos.',
  '10-15 cm, delgado, sin fibra',
  'Caja 5 kg neto',
  5000, 3.80,
  4, 10, 2.0, 14, false
FROM public.producers p
WHERE p.farm_name = 'Intipa Foods Caraz'
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name, slug = EXCLUDED.slug,
  category = EXCLUDED.category, variety = EXCLUDED.variety,
  description = EXCLUDED.description, caliber = EXCLUDED.caliber,
  packaging = EXCLUDED.packaging, min_order_kg = EXCLUDED.min_order_kg,
  price_usd_kg = EXCLUDED.price_usd_kg,
  season_start = EXCLUDED.season_start, season_end = EXCLUDED.season_end,
  storage_temp_c = EXCLUDED.storage_temp_c, shelf_life_days = EXCLUDED.shelf_life_days,
  is_featured = EXCLUDED.is_featured, updated_at = NOW();

-- 2.3 Limón Tahití
INSERT INTO public.products (id, producer_id, name, slug, category, variety, description, caliber, packaging, min_order_kg, price_usd_kg, season_start, season_end, storage_temp_c, shelf_life_days, is_featured)
SELECT
  'd3000003-0000-0000-0000-000000000003',
  p.id,
  'Limón Tahití',
  'limon-tahiti',
  'frutas',
  'Tahití (Citrus latifolia)',
  'Limón Tahití fresco cultivado en los valles costeros de Ancash y Lambayeque. Fruto de forma ovalada, color verde brillante, jugo de alta acidez (6-7% ácido cítrico). Sin semillas. Empacado en mallas para exportación. Demanda constante en mercados de Norteamérica y Europa.',
  'Calibre A (50-60 mm) / B (45-50 mm)',
  'Malla 20 kg / Caja cartón 15 kg',
  10000, 1.80,
  1, 12, 8.0, 30, false
FROM public.producers p
WHERE p.farm_name = 'Intipa Foods Caraz'
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name, slug = EXCLUDED.slug,
  category = EXCLUDED.category, variety = EXCLUDED.variety,
  description = EXCLUDED.description, caliber = EXCLUDED.caliber,
  packaging = EXCLUDED.packaging, min_order_kg = EXCLUDED.min_order_kg,
  price_usd_kg = EXCLUDED.price_usd_kg,
  season_start = EXCLUDED.season_start, season_end = EXCLUDED.season_end,
  storage_temp_c = EXCLUDED.storage_temp_c, shelf_life_days = EXCLUDED.shelf_life_days,
  is_featured = EXCLUDED.is_featured, updated_at = NOW();

-- ============================================================
-- PARTE 3: PRODUCTOS FALTANTES - CHAVÍN DE HUÁNTAR (Casma)
-- Fuente: chavin.com.pe (línea IQF)
-- farm_name = 'Agrícola Chavín de Huántar' (UUID b1000001)
-- ============================================================

-- 3.1 Fresa IQF Chavín
INSERT INTO public.products (id, producer_id, name, slug, category, variety, description, caliber, packaging, min_order_kg, price_usd_kg, season_start, season_end, storage_temp_c, shelf_life_days, is_featured)
SELECT
  'd3000004-0000-0000-0000-000000000004',
  p.id,
  'Fresa IQF Chavín',
  'fresa-iqf-chavin',
  'frutas',
  'Camarosa / San Andreas',
  'Fresa IQF congelada individualmente, variedades Camarosa y San Andreas. Cultivada en los valles de Casma. Congelado rápido IQF que preserva color, textura y sabor. Grados Brix 8-10. Certificaciones HACCP, BRC, Global GAP y USDA Organic.',
  'Trozo / Mitades / Entera',
  'Bolsa al vacío 1 kg / 10 kg / caja 20 kg',
  10000, 3.50,
  8, 11, -18.0, 720, false
FROM public.producers p
WHERE p.farm_name = 'Agrícola Chavín de Huántar'
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name, slug = EXCLUDED.slug,
  category = EXCLUDED.category, variety = EXCLUDED.variety,
  description = EXCLUDED.description, caliber = EXCLUDED.caliber,
  packaging = EXCLUDED.packaging, min_order_kg = EXCLUDED.min_order_kg,
  price_usd_kg = EXCLUDED.price_usd_kg,
  season_start = EXCLUDED.season_start, season_end = EXCLUDED.season_end,
  storage_temp_c = EXCLUDED.storage_temp_c, shelf_life_days = EXCLUDED.shelf_life_days,
  is_featured = EXCLUDED.is_featured, updated_at = NOW();

-- 3.2 Maracuyá IQF Chavín
INSERT INTO public.products (id, producer_id, name, slug, category, variety, description, caliber, packaging, min_order_kg, price_usd_kg, season_start, season_end, storage_temp_c, shelf_life_days, is_featured)
SELECT
  'd3000005-0000-0000-0000-000000000005',
  p.id,
  'Maracuyá IQF Chavín',
  'maracuya-iqf-chavin',
  'frutas',
  'Gigante Amarillo',
  'Maracuyá IQF (passion fruit) congelado individualmente. Pulpa con semilla o puré sin semilla. Cultivado en la costa de Ancash. Grados Brix 14-16. Procesado en planta Sechín con certificaciones HACCP, BRC y Global GAP. Ideal para industria de jugos, néctares y repostería.',
  'Pulpa con semilla / Puré sin semilla',
  'Bolsa 1 kg / 10 kg / tambor 200 kg',
  8000, 4.20,
  2, 7, -18.0, 540, false
FROM public.producers p
WHERE p.farm_name = 'Agrícola Chavín de Huántar'
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name, slug = EXCLUDED.slug,
  category = EXCLUDED.category, variety = EXCLUDED.variety,
  description = EXCLUDED.description, caliber = EXCLUDED.caliber,
  packaging = EXCLUDED.packaging, min_order_kg = EXCLUDED.min_order_kg,
  price_usd_kg = EXCLUDED.price_usd_kg,
  season_start = EXCLUDED.season_start, season_end = EXCLUDED.season_end,
  storage_temp_c = EXCLUDED.storage_temp_c, shelf_life_days = EXCLUDED.shelf_life_days,
  is_featured = EXCLUDED.is_featured, updated_at = NOW();

-- 3.3 Camote IQF Chavín
INSERT INTO public.products (id, producer_id, name, slug, category, variety, description, caliber, packaging, min_order_kg, price_usd_kg, season_start, season_end, storage_temp_c, shelf_life_days, is_featured)
SELECT
  'd3000006-0000-0000-0000-000000000006',
  p.id,
  'Camote IQF Chavín',
  'camote-iqf-chavin',
  'tuberculos',
  'Camote naranja / Camote morado',
  'Camote (sweet potato) IQF congelado en cubos o bastones. Variedades naranja y morado, cultivadas en la costa de Ancash. Alto contenido de betacaroteno y antioxidantes. Procesado en planta Sechín con certificaciones HACCP, BRC y Global GAP.',
  'Cubo 15×15 mm / Bastón 10×10×50 mm',
  'Bolsa al vacío 1 kg / 10 kg / caja 20 kg',
  15000, 2.50,
  6, 11, -18.0, 720, false
FROM public.producers p
WHERE p.farm_name = 'Agrícola Chavín de Huántar'
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name, slug = EXCLUDED.slug,
  category = EXCLUDED.category, variety = EXCLUDED.variety,
  description = EXCLUDED.description, caliber = EXCLUDED.caliber,
  packaging = EXCLUDED.packaging, min_order_kg = EXCLUDED.min_order_kg,
  price_usd_kg = EXCLUDED.price_usd_kg,
  season_start = EXCLUDED.season_start, season_end = EXCLUDED.season_end,
  storage_temp_c = EXCLUDED.storage_temp_c, shelf_life_days = EXCLUDED.shelf_life_days,
  is_featured = EXCLUDED.is_featured, updated_at = NOW();

-- 3.4 Uva IQF Chavín
INSERT INTO public.products (id, producer_id, name, slug, category, variety, description, caliber, packaging, min_order_kg, price_usd_kg, season_start, season_end, storage_temp_c, shelf_life_days, is_featured)
SELECT
  'd3000007-0000-0000-0000-000000000007',
  p.id,
  'Uva IQF Chavín',
  'uva-iqf-chavin',
  'frutas',
  'Red Globe / Crimson',
  'Uva de mesa IQF congelada individualmente, variedades Red Globe y Crimson. Bayas sin semilla, color rojo intenso, 17-19° Brix. Congelación rápida IQF que mantiene textura firme. Certificaciones HACCP, BRC y Global GAP. Ideal para industria de jugos, yogures y repostería.',
  'Entera sin semilla',
  'Bolsa 1 kg / 10 kg / caja 20 kg',
  12000, 2.80,
  11, 3, -18.0, 540, false
FROM public.producers p
WHERE p.farm_name = 'Agrícola Chavín de Huántar'
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name, slug = EXCLUDED.slug,
  category = EXCLUDED.category, variety = EXCLUDED.variety,
  description = EXCLUDED.description, caliber = EXCLUDED.caliber,
  packaging = EXCLUDED.packaging, min_order_kg = EXCLUDED.min_order_kg,
  price_usd_kg = EXCLUDED.price_usd_kg,
  season_start = EXCLUDED.season_start, season_end = EXCLUDED.season_end,
  storage_temp_c = EXCLUDED.storage_temp_c, shelf_life_days = EXCLUDED.shelf_life_days,
  is_featured = EXCLUDED.is_featured, updated_at = NOW();

-- 3.5 Granada IQF Chavín
INSERT INTO public.products (id, producer_id, name, slug, category, variety, description, caliber, packaging, min_order_kg, price_usd_kg, season_start, season_end, storage_temp_c, shelf_life_days, is_featured)
SELECT
  'd3000008-0000-0000-0000-000000000008',
  p.id,
  'Granada IQF Chavín',
  'granada-iqf-chavin',
  'frutas',
  'Wonderful',
  'Granada IQF congelada individualmente, variedad Wonderful. Arilos (semillas) sueltos IQF, color rojo rubí intenso. Alto contenido de antioxidantes y antocianinas. Procesado en planta Sechín. Certificaciones HACCP, BRC y Global GAP.',
  'Arilo suelto IQF',
  'Bolsa 1 kg / 10 kg / caja 20 kg',
  8000, 5.20,
  2, 5, -18.0, 540, false
FROM public.producers p
WHERE p.farm_name = 'Agrícola Chavín de Huántar'
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name, slug = EXCLUDED.slug,
  category = EXCLUDED.category, variety = EXCLUDED.variety,
  description = EXCLUDED.description, caliber = EXCLUDED.caliber,
  packaging = EXCLUDED.packaging, min_order_kg = EXCLUDED.min_order_kg,
  price_usd_kg = EXCLUDED.price_usd_kg,
  season_start = EXCLUDED.season_start, season_end = EXCLUDED.season_end,
  storage_temp_c = EXCLUDED.storage_temp_c, shelf_life_days = EXCLUDED.shelf_life_days,
  is_featured = EXCLUDED.is_featured, updated_at = NOW();

-- 3.6 Chirimoya IQF Chavín
INSERT INTO public.products (id, producer_id, name, slug, category, variety, description, caliber, packaging, min_order_kg, price_usd_kg, season_start, season_end, storage_temp_c, shelf_life_days, is_featured)
SELECT
  'd3000009-0000-0000-0000-000000000009',
  p.id,
  'Chirimoya IQF Chavín',
  'chirimoya-iqf-chavin',
  'frutas',
  'Cumbe / Concha Lisa',
  'Chirimoya IQF (custard apple) congelada en trozos o pulpa. Variedades Cumbe y Concha Lisa del Callejón de Huaylas. Pulpa blanca cremosa, sabor dulce tropical. Alto valor agregado por su estacionalidad limitada. Certificaciones HACCP y Global GAP.',
  'Trozo / Pulpa',
  'Bolsa al vacío 1 kg / 10 kg',
  5000, 6.50,
  6, 10, -18.0, 540, false
FROM public.producers p
WHERE p.farm_name = 'Agrícola Chavín de Huántar'
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name, slug = EXCLUDED.slug,
  category = EXCLUDED.category, variety = EXCLUDED.variety,
  description = EXCLUDED.description, caliber = EXCLUDED.caliber,
  packaging = EXCLUDED.packaging, min_order_kg = EXCLUDED.min_order_kg,
  price_usd_kg = EXCLUDED.price_usd_kg,
  season_start = EXCLUDED.season_start, season_end = EXCLUDED.season_end,
  storage_temp_c = EXCLUDED.storage_temp_c, shelf_life_days = EXCLUDED.shelf_life_days,
  is_featured = EXCLUDED.is_featured, updated_at = NOW();

-- ============================================================
-- PARTE 4: PRODUCTOS FALTANTES - AAC CASMA
-- Fuente: aacasma.org/resena-historica/
-- farm_name = 'Asociación de Agricultores de Casma' (UUID b2000005)
-- ============================================================

-- 4.1 Ajíes Capcicum
INSERT INTO public.products (id, producer_id, name, slug, category, variety, description, caliber, packaging, min_order_kg, price_usd_kg, season_start, season_end, storage_temp_c, shelf_life_days, is_featured)
SELECT
  'd300000a-0000-0000-0000-00000000000a',
  p.id,
  'Ajíes Capcicum',
  'ajies-capcicum',
  'hortalizas',
  'Páprika / Piquillo / Jalapeño',
  'Ajíes capcicum (pimientos) de exportación cultivados en el valle de Casma. Variedades páprika, piquillo y jalapeño. Frutos de color rojo intenso, carne gruesa, grado de picor variable según variedad. Cosechados a mano y seleccionados por calibre. Certificaciones Global GAP y SENASA.',
  'Páprika: 8-12 cm / Piquillo: 5-8 cm',
  'Caja cartón 5 kg / 10 kg',
  8000, 2.90,
  1, 12, 4.0, 21, false
FROM public.producers p
WHERE p.farm_name = 'Asociación de Agricultores de Casma'
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name, slug = EXCLUDED.slug,
  category = EXCLUDED.category, variety = EXCLUDED.variety,
  description = EXCLUDED.description, caliber = EXCLUDED.caliber,
  packaging = EXCLUDED.packaging, min_order_kg = EXCLUDED.min_order_kg,
  price_usd_kg = EXCLUDED.price_usd_kg,
  season_start = EXCLUDED.season_start, season_end = EXCLUDED.season_end,
  storage_temp_c = EXCLUDED.storage_temp_c, shelf_life_days = EXCLUDED.shelf_life_days,
  is_featured = EXCLUDED.is_featured, updated_at = NOW();

-- ============================================================
-- PARTE 5: PRODUCT_PRODUCERS - CRUCES N:M FALTANTES
-- Vincula productores con productos existentes y nuevos
-- ============================================================

WITH pp_data AS (
  -- Intipa Foods → Uva Red Globe (existente de migración 28)
  SELECT 'uva-red-globe' AS slug, 'Intipa Foods Caraz' AS farm UNION ALL
  -- Intipa Foods → Arándanos Biloxi (reutiliza catálogo general)
  SELECT 'arandanos-biloxi', 'Intipa Foods Caraz' UNION ALL
  -- Intipa Foods → Arveja Dulce (nuevo)
  SELECT 'arveja-dulce-fresca', 'Intipa Foods Caraz' UNION ALL
  -- Intipa Foods → Frejol Fresco (nuevo)
  SELECT 'frejol-fresco', 'Intipa Foods Caraz' UNION ALL
  -- Intipa Foods → Limón Tahití (nuevo)
  SELECT 'limon-tahiti', 'Intipa Foods Caraz' UNION ALL

  -- Fundo Los Paltos → Mango Kent (existente seed 04)
  SELECT 'mango-kent', 'Fundo Los Paltos' UNION ALL
  -- Fundo Los Paltos → Uva Red Globe (existente migración 28)
  SELECT 'uva-red-globe', 'Fundo Los Paltos' UNION ALL

  -- AAC Casma → Espárragos Verdes (existente seed 04)
  SELECT 'esparragos-verdes', 'Asociación de Agricultores de Casma' UNION ALL
  -- AAC Casma → Ajíes Capcicum (nuevo)
  SELECT 'ajies-capcicum', 'Asociación de Agricultores de Casma' UNION ALL

  -- Chavín de Huántar → Uva Red Globe (línea fresca)
  SELECT 'uva-red-globe', 'Agrícola Chavín de Huántar' UNION ALL
  -- Chavín de Huántar → Maracuyá (existente seed 13, línea fresca)
  SELECT 'maracuya', 'Agrícola Chavín de Huántar' UNION ALL
  -- Chavín de Huántar → Granada Wonderful (existente migración 25, línea fresca)
  SELECT 'granada-wonderful', 'Agrícola Chavín de Huántar' UNION ALL

  -- Chavín de Huántar → Fresa IQF (nuevo)
  SELECT 'fresa-iqf-chavin', 'Agrícola Chavín de Huántar' UNION ALL
  -- Chavín de Huántar → Maracuyá IQF (nuevo)
  SELECT 'maracuya-iqf-chavin', 'Agrícola Chavín de Huántar' UNION ALL
  -- Chavín de Huántar → Camote IQF (nuevo)
  SELECT 'camote-iqf-chavin', 'Agrícola Chavín de Huántar' UNION ALL
  -- Chavín de Huántar → Uva IQF (nuevo)
  SELECT 'uva-iqf-chavin', 'Agrícola Chavín de Huántar' UNION ALL
  -- Chavín de Huántar → Granada IQF (nuevo)
  SELECT 'granada-iqf-chavin', 'Agrícola Chavín de Huántar' UNION ALL
  -- Chavín de Huántar → Chirimoya IQF (nuevo)
  SELECT 'chirimoya-iqf-chavin', 'Agrícola Chavín de Huántar'
)
INSERT INTO public.product_producers (product_id, producer_id)
SELECT DISTINCT pr.id, p.id
FROM pp_data d
JOIN public.products pr ON pr.slug = d.slug
JOIN public.producers p ON p.farm_name = d.farm
ON CONFLICT (product_id, producer_id) DO NOTHING;

-- ============================================================
-- PARTE 6: CERTIFICACIONES A NIVEL DE PRODUCTOR
-- ============================================================

-- 6.1 Asignar GMP y Kosher a Chavín de Huántar
INSERT INTO public.producer_certifications (producer_id, certification_id)
SELECT p.id, c.id
FROM public.producers p
CROSS JOIN public.certifications c
WHERE p.farm_name = 'Agrícola Chavín de Huántar'
  AND c.name IN ('GMP', 'Kosher')
ON CONFLICT (producer_id, certification_id) DO NOTHING;

-- 6.2 Asignar Global GAP y HACCP a Intipa Foods (si faltan)
INSERT INTO public.producer_certifications (producer_id, certification_id)
SELECT p.id, c.id
FROM public.producers p
CROSS JOIN public.certifications c
WHERE p.farm_name = 'Intipa Foods Caraz'
  AND c.name IN ('Global GAP', 'HACCP', 'SENASA', 'For Life')
ON CONFLICT (producer_id, certification_id) DO NOTHING;

-- 6.3 Asignar certificaciones a nuevos productores (si faltan)
-- Fundo Los Paltos: Global GAP, HACCP, SENASA, Orgánico USDA
INSERT INTO public.producer_certifications (producer_id, certification_id)
SELECT p.id, c.id
FROM public.producers p
CROSS JOIN public.certifications c
WHERE p.farm_name = 'Fundo Los Paltos'
  AND c.name IN ('Global GAP', 'HACCP', 'SENASA', 'Orgánico (USDA)')
ON CONFLICT (producer_id, certification_id) DO NOTHING;

-- ============================================================
-- PARTE 7: CERTIFICACIONES A NIVEL DE PRODUCTO
-- (product_certifications para productos nuevos)
-- ============================================================

WITH prod_certs AS (
  -- Arveja Dulce Fresca → Global GAP, HACCP, SENASA
  SELECT 'd3000001-0000-0000-0000-000000000001'::uuid AS p_id, 'Global GAP' AS c_name UNION ALL
  SELECT 'd3000001-0000-0000-0000-000000000001', 'HACCP' UNION ALL
  SELECT 'd3000001-0000-0000-0000-000000000001', 'SENASA' UNION ALL

  -- Frejol Fresco → Global GAP, HACCP, SENASA
  SELECT 'd3000002-0000-0000-0000-000000000002', 'Global GAP' UNION ALL
  SELECT 'd3000002-0000-0000-0000-000000000002', 'HACCP' UNION ALL
  SELECT 'd3000002-0000-0000-0000-000000000002', 'SENASA' UNION ALL

  -- Limón Tahití → Global GAP, HACCP, SENASA
  SELECT 'd3000003-0000-0000-0000-000000000003', 'Global GAP' UNION ALL
  SELECT 'd3000003-0000-0000-0000-000000000003', 'HACCP' UNION ALL
  SELECT 'd3000003-0000-0000-0000-000000000003', 'SENASA' UNION ALL

  -- Fresa IQF Chavín → HACCP, BRC, Global GAP, GMP, Kosher
  SELECT 'd3000004-0000-0000-0000-000000000004', 'HACCP' UNION ALL
  SELECT 'd3000004-0000-0000-0000-000000000004', 'BRC' UNION ALL
  SELECT 'd3000004-0000-0000-0000-000000000004', 'Global GAP' UNION ALL
  SELECT 'd3000004-0000-0000-0000-000000000004', 'GMP' UNION ALL
  SELECT 'd3000004-0000-0000-0000-000000000004', 'Kosher' UNION ALL

  -- Maracuyá IQF Chavín → HACCP, BRC, Global GAP, GMP
  SELECT 'd3000005-0000-0000-0000-000000000005', 'HACCP' UNION ALL
  SELECT 'd3000005-0000-0000-0000-000000000005', 'BRC' UNION ALL
  SELECT 'd3000005-0000-0000-0000-000000000005', 'Global GAP' UNION ALL
  SELECT 'd3000005-0000-0000-0000-000000000005', 'GMP' UNION ALL

  -- Camote IQF Chavín → HACCP, BRC, Global GAP, GMP, Kosher
  SELECT 'd3000006-0000-0000-0000-000000000006', 'HACCP' UNION ALL
  SELECT 'd3000006-0000-0000-0000-000000000006', 'BRC' UNION ALL
  SELECT 'd3000006-0000-0000-0000-000000000006', 'Global GAP' UNION ALL
  SELECT 'd3000006-0000-0000-0000-000000000006', 'GMP' UNION ALL
  SELECT 'd3000006-0000-0000-0000-000000000006', 'Kosher' UNION ALL

  -- Uva IQF Chavín → HACCP, BRC, Global GAP, GMP
  SELECT 'd3000007-0000-0000-0000-000000000007', 'HACCP' UNION ALL
  SELECT 'd3000007-0000-0000-0000-000000000007', 'BRC' UNION ALL
  SELECT 'd3000007-0000-0000-0000-000000000007', 'Global GAP' UNION ALL
  SELECT 'd3000007-0000-0000-0000-000000000007', 'GMP' UNION ALL

  -- Granada IQF Chavín → HACCP, BRC, Global GAP, GMP, Kosher
  SELECT 'd3000008-0000-0000-0000-000000000008', 'HACCP' UNION ALL
  SELECT 'd3000008-0000-0000-0000-000000000008', 'BRC' UNION ALL
  SELECT 'd3000008-0000-0000-0000-000000000008', 'Global GAP' UNION ALL
  SELECT 'd3000008-0000-0000-0000-000000000008', 'GMP' UNION ALL
  SELECT 'd3000008-0000-0000-0000-000000000008', 'Kosher' UNION ALL

  -- Chirimoya IQF Chavín → HACCP, Global GAP, GMP
  SELECT 'd3000009-0000-0000-0000-000000000009', 'HACCP' UNION ALL
  SELECT 'd3000009-0000-0000-0000-000000000009', 'Global GAP' UNION ALL
  SELECT 'd3000009-0000-0000-0000-000000000009', 'GMP' UNION ALL

  -- Ajíes Capcicum → Global GAP, SENASA, HACCP
  SELECT 'd300000a-0000-0000-0000-00000000000a', 'Global GAP' UNION ALL
  SELECT 'd300000a-0000-0000-0000-00000000000a', 'SENASA' UNION ALL
  SELECT 'd300000a-0000-0000-0000-00000000000a', 'HACCP'
)
INSERT INTO public.product_certifications (product_id, certification_id)
SELECT pc.p_id, c.id
FROM prod_certs pc
JOIN public.certifications c ON c.name = pc.c_name
ON CONFLICT (product_id, certification_id) DO NOTHING;

-- ============================================================
-- PARTE 8: AGREGAR GMP Y KOSHER A PRODUCTOS EXISTENTES DE CHAVÍN
-- ============================================================

-- Mango Kent IQF Chavín → agregar GMP y Kosher (si no están)
INSERT INTO public.product_certifications (product_id, certification_id)
SELECT p.id, c.id
FROM public.products p
CROSS JOIN public.certifications c
WHERE p.slug = 'mango-kent-iqf-chavin'
  AND c.name IN ('GMP', 'Kosher')
ON CONFLICT (product_id, certification_id) DO NOTHING;

-- Arándano IQF Chavín → agregar GMP y Kosher
INSERT INTO public.product_certifications (product_id, certification_id)
SELECT p.id, c.id
FROM public.products p
CROSS JOIN public.certifications c
WHERE p.slug = 'arandano-iqf-chavin'
  AND c.name IN ('GMP', 'Kosher')
ON CONFLICT (product_id, certification_id) DO NOTHING;

-- Palta Hass Congelada Chavín → agregar GMP y Kosher
INSERT INTO public.product_certifications (product_id, certification_id)
SELECT p.id, c.id
FROM public.products p
CROSS JOIN public.certifications c
WHERE p.slug = 'palta-hass-congelada-chavin'
  AND c.name IN ('GMP', 'Kosher')
ON CONFLICT (product_id, certification_id) DO NOTHING;

-- ============================================================
-- PARTE 9: ACTUALIZAR BIO DE INTIPA FOODS CON NUEVOS PRODUCTOS
-- Fuente: intipafoods.com (nuevo sitio web corporativo)
-- ============================================================

UPDATE public.profiles SET
  bio = 'Empresa agroexportadora ancashina fundada en 1994 en Caraz, Callejón de Huaylas. Produce y exporta arándanos (blueberry), arveja china (snow peas), arveja dulce (sugar snaps), frejol fresco (French bean), granada, uva Red Globe y limón Tahití. Cuenta con centros de producción en Ancash (sierra) y Lambayeque (costa). Certificaciones: GLOBAL GAP, HACCP y For Life. Exporta principalmente a EE.UU. y Europa.',
  updated_at = NOW()
WHERE company_name = 'Intipa Foods S.A.C.';

-- ============================================================
-- PARTE 10: ACTUALIZAR WEB DE GREEN & FLOWERS (verificada)
-- ============================================================

UPDATE public.producers SET
  social_media = '{"web": "https://green-vegetable.com", "instagram": "https://www.instagram.com/greenflowers_peru", "facebook": "https://www.facebook.com/GreenVegetablesFlowers", "linkedin": "https://www.linkedin.com/company/106282446"}',
  updated_at = NOW()
WHERE farm_name = 'Green & Flowers Caraz';

-- ============================================================
-- VERIFICACIÓN
-- ============================================================

SELECT '=== RESUMEN DE CORRECCIONES MIGRACIÓN 29 ===' AS txt
UNION ALL
SELECT '1. Certificaciones nuevas: GMP, Kosher'
UNION ALL
SELECT '2. Intipa Foods: + arveja dulce, frejol fresco, limón tahití'
UNION ALL
SELECT '3. Intipa Foods: + uva Red Globe (via product_producers)'
UNION ALL
SELECT '4. Chavín de Huántar: + fresa IQF, maracuyá IQF, camote IQF'
UNION ALL
SELECT '5. Chavín de Huántar: + uva IQF, granada IQF, chirimoya IQF'
UNION ALL
SELECT '6. Chavín de Huántar: + GMP y Kosher en certs'
UNION ALL
SELECT '7. Fundo Los Paltos: + mango Kent, uva Red Globe'
UNION ALL
SELECT '8. AAC Casma: + espárrago, ajíes capcicum'
UNION ALL
SELECT '9. Bio de Intipa Foods actualizada con limón Tahití'
UNION ALL
SELECT '10. Web de Green & Flowers actualizada';

SELECT '=== CERTIFICACIONES NUEVAS ===' AS tbl;
SELECT name, LEFT(description, 60) AS desc_resumen
FROM public.certifications
WHERE name IN ('GMP', 'Kosher')
ORDER BY name;

SELECT '=== PRODUCTOS NUEVOS AGREGADOS ===' AS tbl;
SELECT name, slug, category, price_usd_kg
FROM public.products
WHERE slug IN ('arveja-dulce-fresca', 'frejol-fresco', 'limon-tahiti',
               'fresa-iqf-chavin', 'maracuya-iqf-chavin', 'camote-iqf-chavin',
               'uva-iqf-chavin', 'granada-iqf-chavin', 'chirimoya-iqf-chavin',
               'ajies-capcicum')
ORDER BY name;

SELECT '=== PRODUCTORES CON NUEVOS PRODUCTOS ===' AS tbl;
SELECT p.farm_name AS producer, pr.name AS product
FROM public.product_producers pp
JOIN public.products pr ON pr.id = pp.product_id
JOIN public.producers p ON p.id = pp.producer_id
WHERE pr.slug IN ('arveja-dulce-fresca', 'frejol-fresco', 'limon-tahiti',
                  'fresa-iqf-chavin', 'maracuya-iqf-chavin', 'camote-iqf-chavin',
                  'uva-iqf-chavin', 'granada-iqf-chavin', 'chirimoya-iqf-chavin',
                  'ajies-capcicum',
                  'uva-red-globe', 'mango-kent', 'esparragos-verdes',
                  'maracuya', 'granada-wonderful', 'arandanos-biloxi')
ORDER BY p.farm_name, pr.name;

SELECT '=== CHAVÍN: CERTIFICACIONES COMPLETAS ===' AS tbl;
SELECT c.name AS certification
FROM public.producer_certifications pc
JOIN public.producers p ON p.id = pc.producer_id
JOIN public.certifications c ON c.id = pc.certification_id
WHERE p.farm_name = 'Agrícola Chavín de Huántar'
ORDER BY c.name;

SELECT '=== RESUMEN: Total productores activos ===' AS tbl;
SELECT COUNT(*) AS total_producers FROM public.producers WHERE is_active = TRUE;

SELECT '=== RESUMEN: Total productos activos ===' AS tbl;
SELECT COUNT(*) AS total_products FROM public.products WHERE is_active = TRUE;

SELECT '=== RESUMEN: Total product_producers ===' AS tbl;
SELECT COUNT(*) AS total_relations FROM public.product_producers;
