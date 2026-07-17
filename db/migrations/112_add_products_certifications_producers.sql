-- ============================================================
-- Migración 112: Agregar Productos y Certificaciones Faltantes
-- Basado en investigación verificada de fuentes oficiales
-- ============================================================

-- ============================================================
-- PASO 1: Agregar productos nuevos para EDIFLOR
-- Aceite de palta NutriAvo® (extra virgen, aromatizado)
-- ============================================================

-- Aceite de Palta Extra Virgen NutriAvo®
INSERT INTO public.products (id, producer_id, name, slug, category, variety, description, caliber, packaging, min_order_kg, price_usd_kg, season_start, season_end, storage_temp_c, shelf_life_days, is_featured)
SELECT
  'e1000001-0000-0000-0000-000000000001',
  p.id,
  'Aceite de Palta Extra Virgen NutriAvo',
  'aceite-palta-nutriavo',
  'procesados',
  'Extra Virgen Premium',
  'Aceite de palta 100% puro, prensado en frío, alto contenido de omega-3, vitamina E y luteína. Punto de humeo superior a 200°C. Producto premium de la Asociación de Agricultores Innovadores de Áncash (EDIFLOR), elaborado con palta Hass orgánica del Callejón de Huaylas.',
  '500 ml / 250 ml',
  'Botella vidrio con caja premium',
  100, 12.00,
  3, 12, 18.0, 540, false
FROM public.producers p
WHERE p.farm_name = 'Asociación de Agricultores Innovadores de Áncash (EDIFLOR)'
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
  updated_at = NOW();

-- Aceite de Palta Aromatizado NutriAvo (romero, hierbas finas, especias)
INSERT INTO public.products (id, producer_id, name, slug, category, variety, description, caliber, packaging, min_order_kg, price_usd_kg, season_start, season_end, storage_temp_c, shelf_life_days, is_featured)
SELECT
  'e1000001-0000-0000-0000-000000000002',
  p.id,
  'Aceite de Palta Aromatizado NutriAvo',
  'aceite-palta-aromatizado-nutriavo',
  'procesados',
  'Aromatizado (Romero / Hierbas Finas / Especias)',
  'Línea de aceites de palta aromatizados de la marca NutriAvo®. Variante romero, hierbas finas y especias. Prensado en frío, 100% natural. Ideal para ensaladas, carnes y pastas. Producto premium de EDIFLOR.',
  '500 ml',
  'Botella vidrio con caja premium',
  100, 14.00,
  3, 12, 18.0, 540, false
FROM public.producers p
WHERE p.farm_name = 'Asociación de Agricultores Innovadores de Áncash (EDIFLOR)'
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
  updated_at = NOW();

-- ============================================================
-- PASO 2: Agregar productos nuevos para Agronesis del Perú
-- Frambuesa, Pulpa procesada, Mermeladas, Néctares
-- ============================================================

-- Frambuesa Fresca Agronesis
INSERT INTO public.products (id, producer_id, name, slug, category, variety, description, caliber, packaging, min_order_kg, price_usd_kg, season_start, season_end, storage_temp_c, shelf_life_days, is_featured)
SELECT
  'a3000001-0000-0000-0000-000000000001',
  p.id,
  'Frambuesa Fresca',
  'frambuesa-fresca-agronesis',
  'frutas',
  'Heritage / Heritage Gold',
  'Frambuesa fresca variedad Heritage cultivada en Caraz, Callejón de Huaylas, a 2,291 msnm. Grados Brix 10-12, color rojo brillante, textura firme. Cosechada a mano en bandejas clamshell. Certificada BRC, SMETA y COC. Ubicada en zona amortiguadora del Parque Nacional Huascarán.',
  '12-16 mm',
  'Clamshell 125g x 12 en caja 1.5 kg',
  200, 8.50,
  11, 3, 0.5, 14, false
FROM public.producers p
WHERE p.farm_name = 'Agronesis del Perú S.A.C.'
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
  updated_at = NOW();

-- Pulpa de Frutas Procesada Alyssol
INSERT INTO public.products (id, producer_id, name, slug, category, variety, description, caliber, packaging, min_order_kg, price_usd_kg, season_start, season_end, storage_temp_c, shelf_life_days, is_featured)
SELECT
  'a3000001-0000-0000-0000-000000000002',
  p.id,
  'Pulpa de Frutas Alyssol',
  'pulpa-frutas-alysol',
  'procesados',
  'Pulpa Congelada (Arándano / Frambuesa / Aguaymanto)',
  'Pulpa de frutas congelada 100% natural, sin azúcar ni conservantes. Marca Alyssol de Agronesis del Perú. Ideal para industria de jugos, yogures, postres y helados. Certificada BRC, SENASA.',
  '1 kg / 5 kg',
  'Bolsa al vacío en caja cartón',
  500, 4.50,
  4, 11, -18.0, 730, false
FROM public.producers p
WHERE p.farm_name = 'Agronesis del Perú S.A.C.'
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
  updated_at = NOW();

-- Mermelada de Frutos del Bosque Alyssol
INSERT INTO public.products (id, producer_id, name, slug, category, variety, description, caliber, packaging, min_order_kg, price_usd_kg, season_start, season_end, storage_temp_c, shelf_life_days, is_featured)
SELECT
  'a3000001-0000-0000-0000-000000000003',
  p.id,
  'Mermelada de Frutos del Bosque Alyssol',
  'mermelada-frutos-bosque-alysol',
  'procesados',
  'Mermelada Artesanal (Frambuesa / Aguaymanto / Zarzamora)',
  'Mermelada artesanal de frutos del bosque de la marca Alyssol. Elaborada con fruta fresca del Callejón de Huaylas, baja en azúcar. Sin colorantes ni conservantes artificiales. Producto artesanal premium.',
  '250 g / 500 g',
  'Frasco de vidrio con etiqueta artesanal',
  200, 6.00,
  4, 11, 22.0, 365, false
FROM public.producers p
WHERE p.farm_name = 'Agronesis del Perú S.A.C.'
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
  updated_at = NOW();

-- Néctar de Frutos del Bosque Alyssol
INSERT INTO public.products (id, producer_id, name, slug, category, variety, description, caliber, packaging, min_order_kg, price_usd_kg, season_start, season_end, storage_temp_c, shelf_life_days, is_featured)
SELECT
  'a3000001-0000-0000-0000-000000000004',
  p.id,
  'Néctar de Frutos del Bosque Alyssol',
  'nectar-frutos-bosque-alysol',
  'procesados',
  'Néctar (Frambuesa / Aguaymanto / Zarzamora)',
  'Néctar de frutos del bosque 100% natural, sin conservantes artificiales. Marca Alyssol de Agronesis del Perú. Ideal para bebidas frías y calientes. Presentación familiar y de vidrio premium.',
  '500 ml / 1 L',
  'Botella plástico o vidrio',
  200, 3.50,
  4, 11, 22.0, 180, false
FROM public.producers p
WHERE p.farm_name = 'Agronesis del Perú S.A.C.'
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
  updated_at = NOW();

-- ============================================================
-- PASO 3: Agregar productos nuevos para Green Vegetables & Flowers
-- Arándano fresco, Holantao, Hierbas aromáticas
-- ============================================================

-- Arándano Fresco Green Vegetables
INSERT INTO public.products (id, producer_id, name, slug, category, variety, description, caliber, packaging, min_order_kg, price_usd_kg, season_start, season_end, storage_temp_c, shelf_life_days, is_featured)
SELECT
  'g2000001-0000-0000-0000-000000000001',
  p.id,
  'Arándano Fresco Green Vegetables',
  'arandano-fresco-green-vegetables',
  'frutas',
  'Biloxi / Emerald',
  'Arándano fresco de altura cultivado en Caraz, Callejón de Huaylas. Exportador activo con 30+ años de experiencia. Certificaciones Global GAP, HACCP, BRC, BASC, FSMA. Clientes en USA (North Bay Produce) y Europa.',
  '12-18 mm',
  'Clamshell 125g x 12 en caja 1.5 kg',
  500, 7.50,
  9, 2, 0.5, 21, false
FROM public.producers p
WHERE p.farm_name = 'Green Vegetables & Flowers S.A.C.'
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
  updated_at = NOW();

-- Holantao Fresco Green Vegetables
INSERT INTO public.products (id, producer_id, name, slug, category, variety, description, caliber, packaging, min_order_kg, price_usd_kg, season_start, season_end, storage_temp_c, shelf_life_days, is_featured)
SELECT
  'g2000001-0000-0000-0000-000000000002',
  p.id,
  'Holantao Fresco',
  'holantao-fresco-green-vegetables',
  'hortalizas',
  'Brassica oleracea',
  'Holantao (Brassica) fresco cultivado en Caraz, Callejón de Huaylas. Hortaliza de hoja verde alta en nutrientes, ideal para mercados premium. Certificaciones Global GAP, HACCP, BRC. Exportación a USA y Europa.',
  '200-300 g por cabeza',
  'Bandeja film transparente o bolsa perforada',
  500, 3.80,
  1, 12, 2.0, 14, false
FROM public.producers p
WHERE p.farm_name = 'Green Vegetables & Flowers S.A.C.'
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
  updated_at = NOW();

-- Hierbas Aromáticas Frescas Green Vegetables
INSERT INTO public.products (id, producer_id, name, slug, category, variety, description, caliber, packaging, min_order_kg, price_usd_kg, season_start, season_end, storage_temp_c, shelf_life_days, is_featured)
SELECT
  'g2000001-0000-0000-0000-000000000003',
  p.id,
  'Hierbas Aromáticas Frescas',
  'hierbas-aromaticas-green-vegetables',
  'hortalizas',
  'Albahaca / Menta / Cilantro / Perejil',
  'Mix de hierbas aromáticas frescas cultivadas en invernadero en Caraz, Callejón de Huaylas. Producto premium para supermercados y restaurantes. Certificaciones Global GAP, HACCP, BRC. Empaque biodegradable.',
  '50 g / 100 g por manojo',
  'Manojo con film biodegradable',
  300, 5.50,
  1, 12, 4.0, 10, false
FROM public.producers p
WHERE p.farm_name = 'Green Vegetables & Flowers S.A.C.'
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
  updated_at = NOW();

-- ============================================================
-- PASO 4: Agregar productos nuevos para Athos (EXFRUSUR)
-- Granada, Espárrago, Dátiles
-- ============================================================

-- Granada Wonderful Athos
INSERT INTO public.products (id, producer_id, name, slug, category, variety, description, caliber, packaging, min_order_kg, price_usd_kg, season_start, season_end, storage_temp_c, shelf_life_days, is_featured)
SELECT
  'a0000008-0000-0000-0000-000000000001',
  p.id,
  'Granada Wonderful Athos',
  'granada-wonderful-athos',
  'frutas',
  'Wonderful',
  'Granada variedad Wonderful cultivada en Callejón de Huaylas por Grupo Athos. Fruta de cáscara roja intensa, granos carnosos y dulces, alto contenido de antioxidantes. Certificaciones BRC, Global GAP, SMETA, FDA. Exportación global.',
  '250-400 g por fruta',
  'Cajas cartón 4.5 kg neto',
  1000, 3.20,
  2, 5, 5.0, 60, false
FROM public.producers p
WHERE p.farm_name = 'Exportadora Frutícola del Sur S.A. (Athos)'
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
  updated_at = NOW();

-- Espárrago Verde Athos
INSERT INTO public.products (id, producer_id, name, slug, category, variety, description, caliber, packaging, min_order_kg, price_usd_kg, season_start, season_end, storage_temp_c, shelf_life_days, is_featured)
SELECT
  'a0000008-0000-0000-0000-000000000002',
  p.id,
  'Espárrago Verde Athos',
  'esparrago-verde-athos',
  'hortalizas',
  'UC-157 / Green Giant',
  'Espárrago verde fresco de exportación cultivado en Huarmey, Ancash, por Grupo Athos. Tallo firme, punta compacta, color verde intenso. 35+ años de experiencia en exportación de espárragos. Certificaciones BRC, Global GAP, SMETA, FDA.',
  '16-20 mm / 17-20 cm',
  'Manojo 500 g con goma elástica',
  500, 4.80,
  6, 11, 2.0, 21, false
FROM public.producers p
WHERE p.farm_name = 'Exportadora Frutícola del Sur S.A. (Athos)'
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
  updated_at = NOW();

-- ============================================================
-- PASO 5: Agregar producto para Estanislao del Chimú
-- Palta Zutano
-- ============================================================

-- Palta Zutano Estanislao del Chimú
INSERT INTO public.products (id, producer_id, name, slug, category, variety, description, caliber, packaging, min_order_kg, price_usd_kg, season_start, season_end, storage_temp_c, shelf_life_days, is_featured)
SELECT
  'd1000001-0000-0000-0000-000000000001',
  p.id,
  'Palta Zutano Estanislao del Chimú',
  'palta-zutano-estanislao',
  'frutas',
  'Zutano',
  'Palta Zutano de exportación cultivada en Fundo Huacablanca, Cascajal, Santa. Cáscara verde lisa, pulpa cremosa de sabor suave. Complementa la oferta de Palta Hass con temporada escalonada. Certificaciones Global GAP, HACCP, BRCGS, SENASA. Exportación a Europa y USA.',
  '170-250 g por fruta',
  'Cajas cartón 4.5 kg neto (4x4)',
  1000, 2.50,
  4, 9, 5.0, 21, false
FROM public.producers p
WHERE p.farm_name = 'Sociedad Agraria Estanislao del Chimú S.A.C.'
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
  updated_at = NOW();

-- ============================================================
-- PASO 6: Asignar productos a productores via product_producers
-- ============================================================

INSERT INTO public.product_producers (product_id, producer_id)
SELECT pr.id, p.id
FROM public.products pr
JOIN public.producers p ON (
  (pr.slug = 'aceite-palta-nutriavo' AND p.farm_name = 'Asociación de Agricultores Innovadores de Áncash (EDIFLOR)') OR
  (pr.slug = 'aceite-palta-aromatizado-nutriavo' AND p.farm_name = 'Asociación de Agricultores Innovadores de Áncash (EDIFLOR)') OR
  (pr.slug = 'frambuesa-fresca-agronesis' AND p.farm_name = 'Agronesis del Perú S.A.C.') OR
  (pr.slug = 'pulpa-frutas-alysol' AND p.farm_name = 'Agronesis del Perú S.A.C.') OR
  (pr.slug = 'mermelada-frutos-bosque-alysol' AND p.farm_name = 'Agronesis del Perú S.A.C.') OR
  (pr.slug = 'nectar-frutos-bosque-alysol' AND p.farm_name = 'Agronesis del Perú S.A.C.') OR
  (pr.slug = 'arandano-fresco-green-vegetables' AND p.farm_name = 'Green Vegetables & Flowers S.A.C.') OR
  (pr.slug = 'holantao-fresco-green-vegetables' AND p.farm_name = 'Green Vegetables & Flowers S.A.C.') OR
  (pr.slug = 'hierbas-aromaticas-green-vegetables' AND p.farm_name = 'Green Vegetables & Flowers S.A.C.') OR
  (pr.slug = 'granada-wonderful-athos' AND p.farm_name = 'Exportadora Frutícola del Sur S.A. (Athos)') OR
  (pr.slug = 'esparrago-verde-athos' AND p.farm_name = 'Exportadora Frutícola del Sur S.A. (Athos)') OR
  (pr.slug = 'palta-zutano-estanislao' AND p.farm_name = 'Sociedad Agraria Estanislao del Chimú S.A.C.')
)
ON CONFLICT (product_id, producer_id) DO NOTHING;

-- ============================================================
-- PASO 7: Asignar certificaciones a productos nuevos
-- ============================================================

-- EDIFLOR - Aceite de Palta Extra Virgen NutriAvo
INSERT INTO public.product_certifications (product_id, certification_id)
SELECT pr.id, c.id
FROM public.products pr, public.certifications c
WHERE pr.slug = 'aceite-palta-nutriavo'
  AND c.name IN ('Global GAP', 'SENASA', 'HACCP', 'BRCGS', 'Orgánico (USDA)', 'Orgánico (EU)')
ON CONFLICT (product_id, certification_id) DO NOTHING;

-- EDIFLOR - Aceite de Palta Aromatizado NutriAvo
INSERT INTO public.product_certifications (product_id, certification_id)
SELECT pr.id, c.id
FROM public.products pr, public.certifications c
WHERE pr.slug = 'aceite-palta-aromatizado-nutriavo'
  AND c.name IN ('Global GAP', 'SENASA', 'HACCP', 'BRCGS')
ON CONFLICT (product_id, certification_id) DO NOTHING;

-- Agronesis - Frambuesa Fresca
INSERT INTO public.product_certifications (product_id, certification_id)
SELECT pr.id, c.id
FROM public.products pr, public.certifications c
WHERE pr.slug = 'frambuesa-fresca-agronesis'
  AND c.name IN ('SENASA', 'Global GAP', 'HACCP', 'BRCGS', 'SMETA')
ON CONFLICT (product_id, certification_id) DO NOTHING;

-- Agronesis - Pulpa de Frutas Alyssol
INSERT INTO public.product_certifications (product_id, certification_id)
SELECT pr.id, c.id
FROM public.products pr, public.certifications c
WHERE pr.slug = 'pulpa-frutas-alysol'
  AND c.name IN ('SENASA', 'BRCGS', 'HACCP', 'Global GAP')
ON CONFLICT (product_id, certification_id) DO NOTHING;

-- Agronesis - Mermelada Alyssol
INSERT INTO public.product_certifications (product_id, certification_id)
SELECT pr.id, c.id
FROM public.products pr, public.certifications c
WHERE pr.slug = 'mermelada-frutos-bosque-alysol'
  AND c.name IN ('SENASA', 'BRCGS', 'HACCP')
ON CONFLICT (product_id, certification_id) DO NOTHING;

-- Agronesis - Néctar Alyssol
INSERT INTO public.product_certifications (product_id, certification_id)
SELECT pr.id, c.id
FROM public.products pr, public.certifications c
WHERE pr.slug = 'nectar-frutos-bosque-alysol'
  AND c.name IN ('SENASA', 'BRCGS', 'HACCP')
ON CONFLICT (product_id, certification_id) DO NOTHING;

-- Green Vegetables - Arándano Fresco
INSERT INTO public.product_certifications (product_id, certification_id)
SELECT pr.id, c.id
FROM public.products pr, public.certifications c
WHERE pr.slug = 'arandano-fresco-green-vegetables'
  AND c.name IN ('Global GAP', 'HACCP', 'BRCGS', 'SENASA', 'BASC', 'FSMA PSR')
ON CONFLICT (product_id, certification_id) DO NOTHING;

-- Green Vegetables - Holantao
INSERT INTO public.product_certifications (product_id, certification_id)
SELECT pr.id, c.id
FROM public.products pr, public.certifications c
WHERE pr.slug = 'holantao-fresco-green-vegetables'
  AND c.name IN ('Global GAP', 'HACCP', 'BRCGS', 'SENASA')
ON CONFLICT (product_id, certification_id) DO NOTHING;

-- Green Vegetables - Hierbas Aromáticas
INSERT INTO public.product_certifications (product_id, certification_id)
SELECT pr.id, c.id
FROM public.products pr, public.certifications c
WHERE pr.slug = 'hierbas-aromaticas-green-vegetables'
  AND c.name IN ('Global GAP', 'HACCP', 'BRCGS', 'SENASA')
ON CONFLICT (product_id, certification_id) DO NOTHING;

-- Athos - Granada Wonderful
INSERT INTO public.product_certifications (product_id, certification_id)
SELECT pr.id, c.id
FROM public.products pr, public.certifications c
WHERE pr.slug = 'granada-wonderful-athos'
  AND c.name IN ('BRCGS', 'Global GAP', 'HACCP', 'SENASA', 'SMETA', 'FSMA PSR')
ON CONFLICT (product_id, certification_id) DO NOTHING;

-- Athos - Espárrago Verde
INSERT INTO public.product_certifications (product_id, certification_id)
SELECT pr.id, c.id
FROM public.products pr, public.certifications c
WHERE pr.slug = 'esparrago-verde-athos'
  AND c.name IN ('BRCGS', 'Global GAP', 'HACCP', 'SENASA', 'SMETA', 'FSMA PSR')
ON CONFLICT (product_id, certification_id) DO NOTHING;

-- Estanislao del Chimú - Palta Zutano
INSERT INTO public.product_certifications (product_id, certification_id)
SELECT pr.id, c.id
FROM public.products pr, public.certifications c
WHERE pr.slug = 'palta-zutano-estanislao'
  AND c.name IN ('Global GAP', 'GRASP', 'HACCP', 'BRCGS', 'SENASA', 'SMETA')
ON CONFLICT (product_id, certification_id) DO NOTHING;

-- ============================================================
-- VERIFICACIÓN
-- ============================================================
SELECT '=== Nuevos Productos ===' AS tbl;
SELECT pr.name AS product, p.farm_name AS producer, pr.category, pr.variety, pr.price_usd_kg
FROM public.products pr
JOIN public.product_producers pp ON pp.product_id = pr.id
JOIN public.producers p ON p.id = pp.producer_id
WHERE pr.slug IN (
  'aceite-palta-nutriavo', 'aceite-palta-aromatizado-nutriavo',
  'frambuesa-fresca-agronesis', 'pulpa-frutas-alysol', 'mermelada-frutos-bosque-alysol', 'nectar-frutos-bosque-alysol',
  'arandano-fresco-green-vegetables', 'holantao-fresco-green-vegetables', 'hierbas-aromaticas-green-vegetables',
  'granada-wonderful-athos', 'esparrago-verde-athos',
  'palta-zutano-estanislao'
)
ORDER BY p.farm_name, pr.name;

SELECT '=== Certificaciones de Nuevos Productos ===' AS tbl;
SELECT pr.name AS product, c.name AS certification
FROM public.product_certifications pc
JOIN public.products pr ON pr.id = pc.product_id
JOIN public.certifications c ON c.id = pc.certification_id
WHERE pr.slug IN (
  'aceite-palta-nutriavo', 'aceite-palta-aromatizado-nutriavo',
  'frambuesa-fresca-agronesis', 'pulpa-frutas-alysol', 'mermelada-frutos-bosque-alysol', 'nectar-frutos-bosque-alysol',
  'arandano-fresco-green-vegetables', 'holantao-fresco-green-vegetables', 'hierbas-aromaticas-green-vegetables',
  'granada-wonderful-athos', 'esparrago-verde-athos',
  'palta-zutano-estanislao'
)
ORDER BY pr.name, c.name;

SELECT '=== Resumen por Productor ===' AS tbl;
SELECT p.farm_name, COUNT(DISTINCT pr.id) AS total_products
FROM public.producers p
JOIN public.product_producers pp ON pp.producer_id = p.id
JOIN public.products pr ON pr.id = pp.product_id
WHERE pr.is_active = true
GROUP BY p.farm_name
ORDER BY total_products DESC, p.farm_name;
