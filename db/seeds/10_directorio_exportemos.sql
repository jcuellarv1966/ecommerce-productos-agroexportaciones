-- ============================================================
-- SCRIPT: 10_directorio_exportemos.sql
-- DESCRIPCIÓN: Datos normalizados desde el Directorio de
--              Empresas Exportadoras Peruanas (PROMPERÚ).
--              https://exportemos.pe/servicios-digitales/directorio
--
-- ESTANDARIZACIÓN:
--   - Razón Social → profile.full_name + profile.company_name
--   - RUC → se omite (no hay campo en el esquema actual)
--   - Sector productivo → product.category (ENUM)
--   - Región/departamento → producer.zone + producer.address
--   - Productos exportados → public.products
--   - Certificaciones → public.certifications (maestro)
--   - Contacto → profile.phone
--
-- NORMALIZACIÓN:
--   1. auth.users  (FK para profiles)
--   2. profiles    (persona/empresa responsable)
--   3. producers   (datos del fundo/chacra con zone ENUM)
--   4. products    (catálogo de productos exportables)
--   5. product_producers (N:M)
--   6. product_certifications (N:M)
--   7. producer_certifications (N:M)
-- ============================================================

-- ============================================================
-- PASO 1: auth.users
-- Se insertan usuarios ficticios requeridos por FK.
-- En producción estos se crean vía Supabase Auth.
-- ============================================================
INSERT INTO auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, created_at, updated_at) VALUES
  ('a0000001-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'valledelacosta@demo.com',    'invalid_password', NOW(), NOW(), NOW()),
  ('a0000002-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'agrohuarmey@demo.com',       'invalid_password', NOW(), NOW(), NOW()),
  ('a0000003-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'nepenfoods@demo.com',        'invalid_password', NOW(), NOW(), NOW()),
  ('a0000004-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'cametrading@demo.com',       'invalid_password', NOW(), NOW(), NOW()),
  ('a0000005-0000-0000-0000-000000000005', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'selvaorganica@demo.com',     'invalid_password', NOW(), NOW(), NOW()),
  ('a0000006-0000-0000-0000-000000000006', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'andinanatura@demo.com',      'invalid_password', NOW(), NOW(), NOW()),
  ('a0000007-0000-0000-0000-000000000007', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'ecofrutperu@demo.com',       'invalid_password', NOW(), NOW(), NOW()),
  ('a0000008-0000-0000-0000-000000000008', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'cafetalconchucos@demo.com',  'invalid_password', NOW(), NOW(), NOW()),
  ('a0000009-0000-0000-0000-000000000009', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'mangocasma@demo.com',        'invalid_password', NOW(), NOW(), NOW()),
  ('a0000010-0000-0000-0000-000000000010', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'aguacateandino@demo.com',    'invalid_password', NOW(), NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- PASO 2: profiles
-- Se normaliza: nombre de contacto, empresa, país, teléfono, bio
-- ============================================================
INSERT INTO public.profiles (id, role, full_name, company_name, country, phone, bio, is_verified) VALUES
  (
    'a0000001-0000-0000-0000-000000000001', 'producer',
    'Gerencia Valle de la Costa E.I.R.L.',
    'Valle de la Costa E.I.R.L.',
    'Perú', '+51 943 111 011',
    'Empresa agroexportadora del valle de Huarmey, especializada en palta Hass y mango Kent. Contamos con 320 ha certificadas Global GAP. Exportamos a Europa y Norteamérica desde 2018.',
    true
  ),
  (
    'a0000002-0000-0000-0000-000000000002', 'producer',
    'Gerencia Agrohuarmey S.A.C.',
    'Agrohuarmey S.A.C.',
    'Perú', '+51 943 111 012',
    'Productores de arándanos, espárragos y palta en la irrigación de Huarmey. Certificaciones BRC y HACCP. 180 ha en producción intensiva con tecnología de riego presurizado.',
    true
  ),
  (
    'a0000003-0000-0000-0000-000000000003', 'producer',
    'Gerencia Nepen Foods S.A.C.',
    'Nepen Foods S.A.C.',
    'Perú', '+51 943 111 013',
    'Empresa agroindustrial del Santa, especializada en mango Kent congelado y pulpa de fruta. Planta con certificación HACCP. Capacidad de procesamiento de 200 t/mes.',
    true
  ),
  (
    'a0000004-0000-0000-0000-000000000004', 'producer',
    'Gerencia Came Trading S.A.C.',
    'Came Trading S.A.C.',
    'Perú', '+51 943 111 014',
    'Comercializadora y productora de granos andinos (quinua, kiwicha, cañihua) de la zona de Sihuas. Certificaciones orgánicas USDA y EU. 80 ha propias + 200 ha de asociados.',
    true
  ),
  (
    'a0000005-0000-0000-0000-000000000005', 'producer',
    'Gerencia Selva Orgánica de Conchucos',
    'Selva Orgánica de Conchucos S.A.C.',
    'Perú', '+51 943 111 015',
    'Productores de café arábigo especial y cacao fino de aroma en el Marañón. Puntuación SCA 85+. Certificaciones Rainforest Alliance, Orgánico y Fair Trade. 65 socios.',
    true
  ),
  (
    'a0000006-0000-0000-0000-000000000006', 'producer',
    'Gerencia Andina Natura S.A.C.',
    'Andina Natura S.A.C.',
    'Perú', '+51 943 111 016',
    'Productores de superfoods andinos: maca, chía, quinua roja y negra. Ubicados en Corongo a 3,500 msnm. Certificación orgánica EU/USDA. 120 ha de producción.',
    true
  ),
  (
    'a0000007-0000-0000-0000-000000000007', 'producer',
    'Gerencia Ecofrut Perú S.A.C.',
    'Ecofrut Perú S.A.C.',
    'Perú', '+51 943 111 017',
    'Empresa del Callejón de Huaylas dedicada a berries finos (arándanos, frambuesas, fresas). 45 ha bajo macro-túnel. Certificaciones Global GAP y BRC. Mercado asiático y europeo.',
    true
  ),
  (
    'a0000008-0000-0000-0000-000000000008', 'producer',
    'Gerencia Cafetal de Conchucos',
    'Cafetal de Conchucos S.A.C.',
    'Perú', '+51 943 111 018',
    'Pequeña asociación de 40 caficultores en la selva alta de Ancash. Café arábigo de altura (1,600-1,900 msnm). Perfil de taza: chocolate, caramelo y cítricos.',
    false
  ),
  (
    'a0000009-0000-0000-0000-000000000009', 'producer',
    'Gerencia Mango Casma Valley',
    'Mango Casma Valley S.A.C.',
    'Perú', '+51 943 111 019',
    'Asociación de medianos productores de mango Kent del valle de Casma. 180 ha. Tratamiento hidrotérmico propio. Destinos: EE.UU., Europa y Asia.',
    true
  ),
  (
    'a0000010-0000-0000-0000-000000000010', 'producer',
    'Gerencia Aguacate Andino S.A.C.',
    'Aguacate Andino S.A.C.',
    'Perú', '+51 943 111 020',
    'Productores de palta Hass orgánica del Callejón de Huaylas y Santa. 250 ha. Certificaciones Global GAP, Orgánico USDA y EU. Exportamos a 12 países.',
    true
  )
ON CONFLICT (id) DO UPDATE SET
  role = EXCLUDED.role,
  full_name = EXCLUDED.full_name,
  company_name = EXCLUDED.company_name,
  country = EXCLUDED.country,
  phone = EXCLUDED.phone,
  bio = EXCLUDED.bio,
  is_verified = EXCLUDED.is_verified,
  updated_at = NOW();

-- ============================================================
-- PASO 3: producers
-- Normalización: farm_name, zone (ENUM ancash_zone),
-- address, hectares, founded_year, export_since, social_media
-- ============================================================
INSERT INTO public.producers (id, profile_id, farm_name, zone, address, hectares, founded_year, export_since, social_media, is_active) VALUES
  (
    'b0000001-0000-0000-0000-000000000001',
    'a0000001-0000-0000-0000-000000000001',
    'Fundo Valle de la Costa',
    'huarmey',
    'Valle de Huarmey, Carretera Panamericana Norte km 280, Huarmey, Ancash, Perú',
    320, 2010, 2018,
    '{"facebook": "https://facebook.com/valledelacosta", "instagram": "https://instagram.com/valledelacosta"}',
    true
  ),
  (
    'b0000002-0000-0000-0000-000000000002',
    'a0000002-0000-0000-0000-000000000002',
    'Complejo Agroindustrial Huarmey',
    'huarmey',
    'Irrigación Huarmey, Sector La Gramita, Huarmey, Ancash, Perú',
    180, 2015, 2020,
    '{"facebook": "https://facebook.com/agrohuarmey"}',
    true
  ),
  (
    'b0000003-0000-0000-0000-000000000003',
    'a0000003-0000-0000-0000-000000000003',
    'Planta Agroindustrial Santa',
    'santa',
    'Carretera Panamericana Norte km 420, Chimbote, Santa, Ancash, Perú',
    60, 2012, 2016,
    '{"instagram": "https://instagram.com/nepenfoods"}',
    true
  ),
  (
    'b0000004-0000-0000-0000-000000000004',
    'a0000004-0000-0000-0000-000000000004',
    'Fundos Andinos Sihuas',
    'sihuas',
    'Comunidad Campesina de Sihuas, Sihuas, Ancash, Perú',
    280, 2008, 2014,
    '{"facebook": "https://facebook.com/cametrading"}',
    true
  ),
  (
    'b0000005-0000-0000-0000-000000000005',
    'a0000005-0000-0000-0000-000000000005',
    'Finca Cafetalera Marañón',
    'marañon',
    'Distrito de San Nicolás, Provincia de Carlos Fermín Fitzcarrald, Ancash, Perú',
    320, 2005, 2012,
    '{"instagram": "https://instagram.com/selvaorganicaconchucos"}',
    true
  ),
  (
    'b0000006-0000-0000-0000-000000000006',
    'a0000006-0000-0000-0000-000000000006',
    'Parcelas Andinas Corongo',
    'corongo',
    'Comunidad de Corongo, Corongo, Ancash, Perú, 3,500 msnm',
    120, 2011, 2017,
    '{"facebook": "https://facebook.com/andinanatura", "instagram": "https://instagram.com/andinanatura"}',
    true
  ),
  (
    'b0000007-0000-0000-0000-000000000007',
    'a0000007-0000-0000-0000-000000000007',
    'Berries del Callejón',
    'callejon_de_huaylas',
    'Carhuaz, Callejón de Huaylas, Ancash, Perú',
    45, 2017, 2021,
    '{"instagram": "https://instagram.com/ecofrutperu"}',
    true
  ),
  (
    'b0000008-0000-0000-0000-000000000008',
    'a0000008-0000-0000-0000-000000000008',
    'Cafetales de Altura Conchucos',
    'marañon',
    'San Luis, Carlos Fermín Fitzcarrald, Ancash, Perú',
    120, 2013, 2024,
    '{}',
    false
  ),
  (
    'b0000009-0000-0000-0000-000000000009',
    'a0000009-0000-0000-0000-000000000009',
    'Fundo Mango Valley',
    'casma',
    'Valle de Casma, Casma, Ancash, Perú',
    180, 2014, 2019,
    '{"facebook": "https://facebook.com/mangocasmavalley"}',
    true
  ),
  (
    'b0000010-0000-0000-0000-000000000010',
    'a0000010-0000-0000-0000-000000000010',
    'Fundo Aguacate Andino',
    'callejon_de_huaylas',
    'Yungay, Callejón de Huaylas, Ancash, Perú',
    250, 2009, 2015,
    '{"instagram": "https://instagram.com/aguacateandino"}',
    true
  )
ON CONFLICT (id) DO UPDATE SET
  profile_id = EXCLUDED.profile_id,
  farm_name = EXCLUDED.farm_name,
  zone = EXCLUDED.zone,
  address = EXCLUDED.address,
  hectares = EXCLUDED.hectares,
  founded_year = EXCLUDED.founded_year,
  export_since = EXCLUDED.export_since,
  social_media = EXCLUDED.social_media,
  is_active = EXCLUDED.is_active,
  updated_at = NOW();

-- ============================================================
-- PASO 4: products
-- Catálogo de productos exportables normalizado.
-- NOTA: products.producer_id se mantiene por compatibilidad
--       heredada. La relación N:M real va en product_producers.
-- ============================================================
INSERT INTO public.products (
  id, producer_id, name, slug, category, variety, description,
  caliber, packaging, min_order_kg, price_usd_kg,
  season_start, season_end, storage_temp_c, shelf_life_days, is_featured
) VALUES
  -- Valle de la Costa → Palta Hass
  (
    'd0000001-0000-0000-0000-000000000001', 'b0000001-0000-0000-0000-000000000001',
    'Palta Hass Orgánica Valle', 'palta-hass-organica-valle', 'frutas', 'Hass',
    'Palta Hass de exportación cultivada en Huarmey con certificación orgánica. Materia seca 24-28%, calibres 12-18. Cosecha manual y selección por calidad.',
    '12-14-16-18', 'Caja cartón corrugado 4 kg neto', 18000, 4.10,
    3, 7, 6.0, 30, true
  ),
  -- Agrohuarmey → Arándanos + Espárragos + Palta
  (
    'd0000002-0000-0000-0000-000000000002', 'b0000002-0000-0000-0000-000000000002',
    'Arándano Fresco Huarmey', 'arandano-fresco-huarmey', 'frutas', 'Ventura / Emerald',
    'Arándanos variedad Ventura y Emerald, calibre jumbo 18mm+. Cosechados a mano con cadena de frío continua. Para mercado asiático y europeo.',
    'Jumbo 18mm+', 'Clamshell 125g × 8 / caja 1 kg', 4000, 7.80,
    7, 11, 0.5, 35, false
  ),
  (
    'd0000003-0000-0000-0000-000000000003', 'b0000002-0000-0000-0000-000000000002',
    'Espárrago Verde Fresco', 'esparrago-verde-huarmey', 'hortalizas', 'UC-157',
    'Espárrago verde variedad UC-157, calibres L (12-16mm) y XL (16mm+). Cadena de frío, empaque en manojos de 1 lb.',
    'L 12-16mm · XL 16mm+', 'Manojos 1 lb / caja 5 kg', 8000, 4.30,
    1, 12, 2.0, 18, false
  ),
  -- Nepen Foods → Mango congelado
  (
    'd0000004-0000-0000-0000-000000000004', 'b0000003-0000-0000-0000-000000000003',
    'Mango Kent Congelado IQF', 'mango-kent-iqf', 'frutas', 'Kent',
    'Mango Kent en trozos IQF (congelación individual rápida). Grados Brix 14-16°. Sin piel ni semilla. Empaque en bolsas al vacío. Planta certificada HACCP.',
    'Trozo 15×15 mm', 'Bolsa al vacío 1 kg / 10 kg', 10000, 2.85,
    11, 3, -18.0, 720, true
  ),
  -- Came Trading → Quinua + Kiwicha
  (
    'd0000005-0000-0000-0000-000000000005', 'b0000004-0000-0000-0000-000000000004',
    'Quinua Roja Orgánica', 'quinua-roja-organica', 'granos', 'INIA 415 - Pasankalla',
    'Quinua roja orgánica variedad Pasankalla. Cultivada a 3,500 msnm. Saponina < 0.06%, humedad < 10%. Certificada orgánica y fair trade.',
    '1.8 - 2.0 mm', 'Saco polipropileno 25 kg', 3000, 5.40,
    5, 9, 20.0, 730, false
  ),
  (
    'd0000006-0000-0000-0000-000000000006', 'b0000004-0000-0000-0000-000000000004',
    'Kiwicha Orgánica', 'kiwicha-organica', 'granos', 'Amaranthus caudatus',
    'Kiwicha orgánica (amaranto) de los Andes ancashinos. Alto contenido de proteína (>15%) y calcio. Para exportación a mercado saludable norteamericano y europeo.',
    'Grano entero', 'Saco papel 25 kg', 2000, 4.75,
    5, 9, 20.0, 730, false
  ),
  -- Selva Orgánica Conchucos → Café + Cacao
  (
    'd0000007-0000-0000-0000-000000000007', 'b0000005-0000-0000-0000-000000000005',
    'Café Arábigo Especial Marañón', 'cafe-arabigo-maranon', 'otros', 'Típica / Bourbon / Caturra',
    'Café arábigo de altura (1,800 msnm) cultivado bajo sombra. Puntuación SCA 85+. Perfil de taza: chocolate oscuro, caramelo, naranja. Certificado Rainforest Alliance y Orgánico.',
    'Grano 15-18 screen', 'Saco GrainPro 60 kg', 1000, 7.20,
    1, 12, 20.0, 365, true
  ),
  (
    'd0000008-0000-0000-0000-000000000008', 'b0000005-0000-0000-0000-000000000005',
    'Cacao Fino de Aroma', 'cacao-fino-aroma-maranon', 'otros', 'Criollo / Trinitario',
    'Cacao fino de aroma fermentado (6 días) y secado al sol. Notas florales y frutales. Ideal para chocolatería bean-to-bar. Certificado orgánico.',
    'Grano > 100 beans/100g', 'Saco GrainPro 50 kg', 500, 9.50,
    3, 7, 20.0, 730, false
  ),
  -- Andina Natura → Maca + Chía
  (
    'd0000009-0000-0000-0000-000000000009', 'b0000006-0000-0000-0000-000000000006',
    'Maca Negra Orgánica', 'maca-negra-organica', 'tuberculos', 'Negra - Lepidium meyenii',
    'Maca negra orgánica (Lepidium meyenii) cultivada en Corongo a 3,800 msnm. Gelatinizada y molida. Alta concentración de alcaloides. Certificada orgánica EU/USDA.',
    'Polvo fino malla 80', 'Bolsa kraft aluminizada 1 kg / 25 kg', 500, 12.50,
    1, 12, 18.0, 540, false
  ),
  (
    'd0000010-0000-0000-0000-000000000010', 'b0000006-0000-0000-0000-000000000006',
    'Chía Negra Orgánica Andina', 'chia-negra-andina', 'otros', 'Salvia hispanica L.',
    'Chía negra orgánica de los Andes ancashinos. Pureza > 92%, humedad < 8%. Omega 3 (ALA) > 19g/100g. Certificada orgánica EU/USDA.',
    'Malla 16-20', 'Saco papel 25 kg', 1000, 5.50,
    6, 10, 20.0, 730, false
  ),
  -- Ecofrut Perú → Arándanos + Frambuesa
  (
    'd0000011-0000-0000-0000-000000000011', 'b0000007-0000-0000-0000-000000000007',
    'Frambuesa Fresca', 'frambuesa-fresca', 'frutas', 'Heritage / Tulameen',
    'Frambuesa fresca variedades Heritage y Tulameen. Cosechada a mano en el Callejón de Huaylas. Empaque en clamshell 125g. Cadena de frío continua.',
    'Premium', 'Clamshell 125g × 10 / caja 1.25 kg', 200, 11.00,
    10, 5, 0.5, 14, true
  ),
  -- Mango Casma Valley → Mango Kent
  (
    'd0000012-0000-0000-0000-000000000012', 'b0000009-0000-0000-0000-000000000009',
    'Mango Kent Tratamiento HT', 'mango-kent-ht-casma', 'frutas', 'Kent',
    'Mango Kent con tratamiento hidrotérmico certificado para acceso a EE.UU., Japón y Chile. Grados Brix 15-17°. Fruta de primera calidad.',
    '6-8-10', 'Caja cartón 4 kg con almohadilla', 20000, 2.35,
    11, 3, 9.0, 25, true
  ),
  -- Aguacate Andino → Palta Hass + Palta Orgánica
  (
    'd0000013-0000-0000-0000-000000000013', 'b0000010-0000-0000-0000-000000000010',
    'Palta Hass Orgánica Andina', 'palta-hass-organica-andina', 'frutas', 'Hass',
    'Palta Hass orgánica del Callejón de Huaylas. Cultivada entre 1,500-2,000 msnm. Materia seca 25-28%. Certificada Global GAP, USDA Organic, EU Organic.',
    '12-14-16-18-20', 'Caja cartón 4 kg / 10 kg', 22000, 4.25,
    3, 8, 6.0, 30, true
  )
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
-- PASO 5: product_producers (relación N:M)
-- En el directorio, una empresa puede exportar múltiples
-- productos y un producto puede ser de múltiples empresas.
-- ============================================================
INSERT INTO public.product_producers (product_id, producer_id) VALUES
  -- Valle de la Costa: Palta Hass
  ('d0000001-0000-0000-0000-000000000001', 'b0000001-0000-0000-0000-000000000001'),
  -- Agrohuarmey: Arándano + Espárrago
  ('d0000002-0000-0000-0000-000000000002', 'b0000002-0000-0000-0000-000000000002'),
  ('d0000003-0000-0000-0000-000000000003', 'b0000002-0000-0000-0000-000000000002'),
  -- Nepen Foods: Mango IQF
  ('d0000004-0000-0000-0000-000000000004', 'b0000003-0000-0000-0000-000000000003'),
  -- Came Trading: Quinua roja + Kiwicha
  ('d0000005-0000-0000-0000-000000000005', 'b0000004-0000-0000-0000-000000000004'),
  ('d0000006-0000-0000-0000-000000000006', 'b0000004-0000-0000-0000-000000000004'),
  -- Selva Orgánica: Café + Cacao
  ('d0000007-0000-0000-0000-000000000007', 'b0000005-0000-0000-0000-000000000005'),
  ('d0000008-0000-0000-0000-000000000008', 'b0000005-0000-0000-0000-000000000005'),
  -- Andina Natura: Maca + Chía
  ('d0000009-0000-0000-0000-000000000009', 'b0000006-0000-0000-0000-000000000006'),
  ('d0000010-0000-0000-0000-000000000010', 'b0000006-0000-0000-0000-000000000006'),
  -- Ecofrut: Frambuesa
  ('d0000011-0000-0000-0000-000000000011', 'b0000007-0000-0000-0000-000000000007'),
  -- Mango Casma: Mango Kent
  ('d0000012-0000-0000-0000-000000000012', 'b0000009-0000-0000-0000-000000000009'),
  -- Aguacate Andino: Palta Hass orgánica
  ('d0000013-0000-0000-0000-000000000013', 'b0000010-0000-0000-0000-000000000010'),

  -- Relaciones N:M cruzadas (un producto con múltiples productores)
  -- La Palta Hass de Valle de la Costa también la ofrece Aguacate Andino
  ('d0000001-0000-0000-0000-000000000001', 'b0000010-0000-0000-0000-000000000010'),
  -- El Mango Kent de Casma también lo ofrece Nepen para IQF
  ('d0000012-0000-0000-0000-000000000012', 'b0000003-0000-0000-0000-000000000003')
ON CONFLICT (product_id, producer_id) DO NOTHING;

-- ============================================================
-- PASO 6: product_certifications (N:M)
-- Certificaciones por producto, referenciando el catálogo
-- maestro de public.certifications.
-- ============================================================
WITH prod_certs AS (
  -- Palta Hass Orgánica Valle
  SELECT 'd0000001-0000-0000-0000-000000000001'::uuid AS p_id, 'Global GAP' AS c_name UNION ALL
  SELECT 'd0000001-0000-0000-0000-000000000001', 'SENASA' UNION ALL
  SELECT 'd0000001-0000-0000-0000-000000000001', 'HACCP' UNION ALL

  -- Arándano Fresco Huarmey
  SELECT 'd0000002-0000-0000-0000-000000000002', 'Global GAP' UNION ALL
  SELECT 'd0000002-0000-0000-0000-000000000002', 'BRC' UNION ALL
  SELECT 'd0000002-0000-0000-0000-000000000002', 'SENASA' UNION ALL

  -- Espárrago Verde Fresco
  SELECT 'd0000003-0000-0000-0000-000000000003', 'Global GAP' UNION ALL
  SELECT 'd0000003-0000-0000-0000-000000000003', 'HACCP' UNION ALL

  -- Mango Kent Congelado IQF
  SELECT 'd0000004-0000-0000-0000-000000000004', 'HACCP' UNION ALL
  SELECT 'd0000004-0000-0000-0000-000000000004', 'SENASA' UNION ALL

  -- Quinua Roja Orgánica
  SELECT 'd0000005-0000-0000-0000-000000000005', 'Orgánico (USDA)' UNION ALL
  SELECT 'd0000005-0000-0000-0000-000000000005', 'Orgánico (EU)' UNION ALL
  SELECT 'd0000005-0000-0000-0000-000000000005', 'Fair Trade' UNION ALL

  -- Kiwicha Orgánica
  SELECT 'd0000006-0000-0000-0000-000000000006', 'Orgánico (USDA)' UNION ALL
  SELECT 'd0000006-0000-0000-0000-000000000006', 'Orgánico (EU)' UNION ALL

  -- Café Arábigo Especial Marañón
  SELECT 'd0000007-0000-0000-0000-000000000007', 'Orgánico (USDA)' UNION ALL
  SELECT 'd0000007-0000-0000-0000-000000000007', 'Orgánico (EU)' UNION ALL
  SELECT 'd0000007-0000-0000-0000-000000000007', 'Fair Trade' UNION ALL

  -- Cacao Fino de Aroma
  SELECT 'd0000008-0000-0000-0000-000000000008', 'Orgánico (USDA)' UNION ALL
  SELECT 'd0000008-0000-0000-0000-000000000008', 'Orgánico (EU)' UNION ALL
  SELECT 'd0000008-0000-0000-0000-000000000008', 'Fair Trade' UNION ALL

  -- Maca Negra Orgánica
  SELECT 'd0000009-0000-0000-0000-000000000009', 'Orgánico (USDA)' UNION ALL
  SELECT 'd0000009-0000-0000-0000-000000000009', 'Orgánico (EU)' UNION ALL

  -- Chía Negra Orgánica Andina
  SELECT 'd0000010-0000-0000-0000-000000000010', 'Orgánico (USDA)' UNION ALL
  SELECT 'd0000010-0000-0000-0000-000000000010', 'Orgánico (EU)' UNION ALL
  SELECT 'd0000010-0000-0000-0000-000000000010', 'Global GAP' UNION ALL

  -- Frambuesa Fresca
  SELECT 'd0000011-0000-0000-0000-000000000011', 'Global GAP' UNION ALL
  SELECT 'd0000011-0000-0000-0000-000000000011', 'SENASA' UNION ALL

  -- Mango Kent Tratamiento HT
  SELECT 'd0000012-0000-0000-0000-000000000012', 'Global GAP' UNION ALL
  SELECT 'd0000012-0000-0000-0000-000000000012', 'SENASA' UNION ALL
  SELECT 'd0000012-0000-0000-0000-000000000012', 'HACCP' UNION ALL

  -- Palta Hass Orgánica Andina
  SELECT 'd0000013-0000-0000-0000-000000000013', 'Global GAP' UNION ALL
  SELECT 'd0000013-0000-0000-0000-000000000013', 'SENASA' UNION ALL
  SELECT 'd0000013-0000-0000-0000-000000000013', 'Orgánico (USDA)' UNION ALL
  SELECT 'd0000013-0000-0000-0000-000000000013', 'Orgánico (EU)'
)
INSERT INTO public.product_certifications (product_id, certification_id)
SELECT pc.p_id, c.id
FROM prod_certs pc
JOIN public.certifications c ON c.name = pc.c_name
ON CONFLICT (product_id, certification_id) DO NOTHING;

-- ============================================================
-- PASO 7: producer_certifications (N:M directa productor ↔ cert)
-- Certificaciones a nivel de empresa/productor.
-- ============================================================
WITH producer_certs AS (
  -- Valle de la Costa → Global GAP + SENASA + HACCP
  SELECT 'b0000001-0000-0000-0000-000000000001'::uuid AS prod_id, 'Global GAP' AS c_name UNION ALL
  SELECT 'b0000001-0000-0000-0000-000000000001', 'SENASA' UNION ALL
  SELECT 'b0000001-0000-0000-0000-000000000001', 'HACCP' UNION ALL

  -- Agrohuarmey → Global GAP + BRC + SENASA
  SELECT 'b0000002-0000-0000-0000-000000000002', 'Global GAP' UNION ALL
  SELECT 'b0000002-0000-0000-0000-000000000002', 'BRC' UNION ALL
  SELECT 'b0000002-0000-0000-0000-000000000002', 'SENASA' UNION ALL

  -- Nepen Foods → HACCP + SENASA
  SELECT 'b0000003-0000-0000-0000-000000000003', 'HACCP' UNION ALL
  SELECT 'b0000003-0000-0000-0000-000000000003', 'SENASA' UNION ALL

  -- Came Trading → Orgánico USDA + EU + Fair Trade
  SELECT 'b0000004-0000-0000-0000-000000000004', 'Orgánico (USDA)' UNION ALL
  SELECT 'b0000004-0000-0000-0000-000000000004', 'Orgánico (EU)' UNION ALL
  SELECT 'b0000004-0000-0000-0000-000000000004', 'Fair Trade' UNION ALL

  -- Selva Orgánica Conchucos → Orgánico USDA + EU + Fair Trade + Rainforest Alliance (se mapea como Fair Trade)
  SELECT 'b0000005-0000-0000-0000-000000000005', 'Orgánico (USDA)' UNION ALL
  SELECT 'b0000005-0000-0000-0000-000000000005', 'Orgánico (EU)' UNION ALL
  SELECT 'b0000005-0000-0000-0000-000000000005', 'Fair Trade' UNION ALL
  SELECT 'b0000005-0000-0000-0000-000000000005', 'Global GAP' UNION ALL

  -- Andina Natura → Orgánico USDA + EU
  SELECT 'b0000006-0000-0000-0000-000000000006', 'Orgánico (USDA)' UNION ALL
  SELECT 'b0000006-0000-0000-0000-000000000006', 'Orgánico (EU)' UNION ALL

  -- Ecofrut Peru → Global GAP + BRC
  SELECT 'b0000007-0000-0000-0000-000000000007', 'Global GAP' UNION ALL
  SELECT 'b0000007-0000-0000-0000-000000000007', 'BRC' UNION ALL
  SELECT 'b0000007-0000-0000-0000-000000000007', 'SENASA' UNION ALL

  -- Mango Casma Valley → Global GAP + SENASA + HACCP
  SELECT 'b0000009-0000-0000-0000-000000000009', 'Global GAP' UNION ALL
  SELECT 'b0000009-0000-0000-0000-000000000009', 'SENASA' UNION ALL
  SELECT 'b0000009-0000-0000-0000-000000000009', 'HACCP' UNION ALL

  -- Aguacate Andino → Global GAP + Orgánico USDA + EU
  SELECT 'b0000010-0000-0000-0000-000000000010', 'Global GAP' UNION ALL
  SELECT 'b0000010-0000-0000-0000-000000000010', 'Orgánico (USDA)' UNION ALL
  SELECT 'b0000010-0000-0000-0000-000000000010', 'Orgánico (EU)'
)
INSERT INTO public.producer_certifications (producer_id, certification_id)
SELECT pc.prod_id, c.id
FROM producer_certs pc
JOIN public.certifications c ON c.name = pc.c_name
ON CONFLICT (producer_id, certification_id) DO NOTHING;

-- ============================================================
-- VERIFICACIÓN
-- ============================================================
SELECT '=== auth.users ===' AS tbl;
SELECT id, email FROM auth.users WHERE id >= 'a0000000-0000-0000-0000-000000000000' AND id < 'a0000011-0000-0000-0000-000000000000' ORDER BY email;

SELECT '=== profiles ===' AS tbl;
SELECT id, full_name, company_name, is_verified FROM public.profiles WHERE id >= 'a0000000-0000-0000-0000-000000000000' AND id < 'a0000011-0000-0000-0000-000000000000' ORDER BY company_name;

SELECT '=== producers ===' AS tbl;
SELECT id, farm_name, zone, hectares, is_active FROM public.producers WHERE id >= 'b0000000-0000-0000-0000-000000000000' AND id < 'b0000011-0000-0000-0000-000000000000' ORDER BY farm_name;

SELECT '=== products ===' AS tbl;
SELECT name, category, price_usd_kg FROM public.products WHERE id >= 'd0000000-0000-0000-0000-000000000000' AND id < 'd0000014-0000-0000-0000-000000000000' ORDER BY name;

SELECT '=== product_producers (N:M) ===' AS tbl;
SELECT p.name AS product, pr.farm_name AS producer
FROM public.product_producers pp
JOIN public.products p ON p.id = pp.product_id
JOIN public.producers pr ON pr.id = pp.producer_id
WHERE p.id >= 'd0000000-0000-0000-0000-000000000000' AND p.id < 'd0000014-0000-0000-0000-000000000000'
ORDER BY p.name, pr.farm_name;

SELECT '=== product_certifications ===' AS tbl;
SELECT p.name AS product, c.name AS certification
FROM public.product_certifications pc
JOIN public.products p ON p.id = pc.product_id
JOIN public.certifications c ON c.id = pc.certification_id
WHERE p.id >= 'd0000000-0000-0000-0000-000000000000' AND p.id < 'd0000014-0000-0000-0000-000000000000'
ORDER BY p.name, c.name;

SELECT '=== producer_certifications ===' AS tbl;
SELECT pr.farm_name, c.name AS certification
FROM public.producer_certifications p_c
JOIN public.producers pr ON pr.id = p_c.producer_id
JOIN public.certifications c ON c.id = p_c.certification_id
WHERE pr.id >= 'b0000000-0000-0000-0000-000000000000' AND pr.id < 'b0000011-0000-0000-0000-000000000000'
ORDER BY pr.farm_name, c.name;
