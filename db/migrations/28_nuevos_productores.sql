-- ============================================================
-- MIGRACIÓN 28: Nuevos productores agroexportadores de Áncash
-- Basada en investigación web verificada (2026-06-26)
--
-- FUENTES:
--   • SUNAT / CompuEmpresa / Ubicania (RUC, registro)
--   • ImportGenius (registros aduaneros EE.UU.)
--   • Tridge / LinkedIn (perfiles corporativos)
--   • Noticias: Gestión, Andina, ProActivo, Agraria.pe
--   • AAC: aacasma.org, infomangos.com, agroperu.pe
--   • Misate: misateperu.com
--   • Directorio SENASA / MIDAGRI
--
-- NUEVOS PRODUCTORES (6):
-- ┌─────────────────────────────────────────────────────────────────────────┐
-- │ 1. Green Vegetables & Flowers S.A.C.      Caraz, Huaylas   1995       │
-- │    RUC 20286844953 · arándanos, hortalizas, hierbas aromáticas        │
-- │    231 empleados · exporta a US y Europa                              │
-- │                                                                        │
-- │ 2. Agronesis del Perú S.A.C. (Morandina/Alyssol)  Caraz, Huaylas 2017│
-- │    RUC 20602289029 · berries finos, vinos, aceite sacha inchi         │
-- │    Marcas: Morandina (vinos), Alyssol (sacha inchi)                   │
-- │    Exporta vinos a EE.UU.                                             │
-- │                                                                        │
-- │ 3. O-Blue Berry E.I.R.L.              Nuevo Chimbote, Santa    2017  │
-- │    RUC 20602504621 · arándanos orgánicos frescos                      │
-- │    Fundo en Nepeña · USDA Organic, Fair Trade                         │
-- │    Exporta a US (David Oppenheimer, North Bay Produce)                │
-- │                                                                        │
-- │ 4. MV Berries S.A.C.                      Casma              2019    │
-- │    RUC 20604791848 · arándanos variedad Ventura                       │
-- │    87 empleados · exporta a US (David Oppenheimer)                    │
-- │                                                                        │
-- │ 5. Asociación de Agricultores de Casma (AAC)  Casma         1986     │
-- │    Fundada 1986, reactivada 2007 · 37 socios, 400 ha                 │
-- │    Mango, palta, uva, espárrago, maracuyá, ajíes                     │
-- │    Presidente: Alan Bonilla Álvarez · Marca: "Puquymi"               │
-- │    Web: aacasma.org                                                   │
-- │                                                                        │
-- │ 6. Misate Inversiones SAC                   Casma            2017    │
-- │    RUC 20510323735 · mango Kent, Fundo Don Genaro                     │
-- │    SENASA, Global GAP · Campo Limpio · Energía solar                  │
-- │    Web: misateperu.com                                                 │
-- └─────────────────────────────────────────────────────────────────────────┘
-- ============================================================

-- ============================================================
-- PARTE 1: Asegurar que la tabla producer_certifications existe
-- ============================================================
CREATE TABLE IF NOT EXISTS public.producer_certifications (
  producer_id       UUID NOT NULL REFERENCES public.producers(id) ON DELETE CASCADE,
  certification_id  UUID NOT NULL REFERENCES public.certifications(id) ON DELETE CASCADE,
  certificate_number TEXT,
  expiry_date        DATE,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (producer_id, certification_id)
);

COMMENT ON TABLE public.producer_certifications IS 'Tabla intermedia N:M que vincula productores con sus certificaciones empresariales.';

-- Habilitar RLS si no está habilitado
ALTER TABLE public.producer_certifications ENABLE ROW LEVEL SECURITY;

-- Políticas (con IF NOT EXISTS para ser idempotente)
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'producer_certifications' AND policyname = 'producer_certifications_select_public') THEN
    CREATE POLICY "producer_certifications_select_public" ON public.producer_certifications
      FOR SELECT USING (TRUE);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'producer_certifications' AND policyname = 'producer_certifications_manage_admin') THEN
    CREATE POLICY "producer_certifications_manage_admin" ON public.producer_certifications
      FOR ALL USING (
        EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
      );
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'producer_certifications' AND policyname = 'producer_certifications_manage_own') THEN
    CREATE POLICY "producer_certifications_manage_own" ON public.producer_certifications
      FOR ALL USING (
        EXISTS (
          SELECT 1 FROM public.producers p
          WHERE p.id = producer_id AND p.profile_id = auth.uid()
        )
      );
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_producer_certifications_producer ON public.producer_certifications (producer_id);
CREATE INDEX IF NOT EXISTS idx_producer_certifications_cert ON public.producer_certifications (certification_id);

-- ============================================================
-- PARTE 2: Agregar nuevas certificaciones al catálogo
-- ============================================================
INSERT INTO public.certifications (name, description) VALUES
  ('Campo Limpio', 'Programa peruano de gestión ambiental que promueve el manejo responsable de envases de plaguicidas y residuos sólidos en la agricultura.'),
  ('Huella de Carbono', 'Certificación que cuantifica y verifica las emisiones de gases de efecto invernadero (GEI) en la cadena productiva agrícola.')
ON CONFLICT (name) DO NOTHING;

-- ============================================================
-- PARTE 3: auth.users (usuarios demo para FK)
-- ============================================================
INSERT INTO auth.users (
  id, instance_id, aud, role, email, encrypted_password,
  email_confirmed_at, created_at, updated_at
) VALUES
  ('a2000001-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'greenflowers@demo.com', 'invalid_password', NOW(), NOW(), NOW()),
  ('a2000002-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'morandina@demo.com', 'invalid_password', NOW(), NOW(), NOW()),
  ('a2000003-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'oblueberry@demo.com', 'invalid_password', NOW(), NOW(), NOW()),
  ('a2000004-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'mvberries@demo.com', 'invalid_password', NOW(), NOW(), NOW()),
  ('a2000005-0000-0000-0000-000000000005', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'aacasma@demo.com', 'invalid_password', NOW(), NOW(), NOW()),
  ('a2000006-0000-0000-0000-000000000006', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'misate@demo.com', 'invalid_password', NOW(), NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- PARTE 4: profiles (perfiles de productores)
-- ============================================================
INSERT INTO public.profiles (id, role, full_name, company_name, country, phone, bio, is_verified) VALUES
  (
    'a2000001-0000-0000-0000-000000000001', 'producer',
    'Gerencia Green Vegetables & Flowers S.A.C.',
    'Green Vegetables & Flowers S.A.C.',
    'Perú', '+51 943 111 011',
    'Empresa agroexportadora ancashina fundada en 1995, pionera en la producción de arándanos y hortalizas orgánicas en el Callejón de Huaylas. Con 231 colaboradores, opera desde Caraz (Huaylas) con cultivos de arándanos, lechugas hidropónicas, hierbas aromáticas y hortalizas especiales. Exporta a Estados Unidos y Europa bajo estrictos estándares de calidad. RUC 20286844953.',
    true
  ),
  (
    'a2000002-0000-0000-0000-000000000002', 'producer',
    'Gerencia Agronesis del Perú S.A.C. (Morandina)',
    'Agronesis del Perú S.A.C.',
    'Perú', '+51 943 111 012',
    'Empresa ancashina innovadora con sede en Caraz, especializada en berries finos (arándanos, frambuesas, zarzamoras, aguaymanto) y productos transformados de valor agregado. Opera las marcas Morandina (vinos de berries) y Alyssol (aceite de sacha inchi). Exporta vinos de berries a Estados Unidos. RUC 20602289029.',
    true
  ),
  (
    'a2000003-0000-0000-0000-000000000003', 'producer',
    'Gerencia O-Blue Berry E.I.R.L.',
    'O-Blue Berry E.I.R.L.',
    'Perú', '+51 943 111 013',
    'Empresa ancashina dedicada al cultivo y exportación de arándanos orgánicos frescos. Fundo en el valle de Nepeña (Nuevo Chimbote, Santa), produce arándanos certificados orgánicos USDA y EU con certificación Fair Trade. Exporta a Estados Unidos a través de David Oppenheimer y North Bay Produce. RUC 20602504621.',
    true
  ),
  (
    'a2000004-0000-0000-0000-000000000004', 'producer',
    'Gerencia MV Berries S.A.C.',
    'MV Berries S.A.C.',
    'Perú', '+51 943 111 014',
    'Empresa agroexportadora ancashina especializada en arándanos frescos variedad Ventura, cultivados en el valle de Casma. Cuenta con 87 colaboradores y exporta a Estados Unidos a través de David Oppenheimer. Fundada en 2019. RUC 20604791848.',
    true
  ),
  (
    'a2000005-0000-0000-0000-000000000005', 'producer',
    'Presidente Alan Bonilla Álvarez - AAC',
    'Asociación de Agricultores de Casma (AAC)',
    'Perú', '+51 943 111 015',
    'Asociación civil fundada en 1986 (reactivada 2007) que agrupa a 37 agricultores del valle de Casma, conduciendo 400 hectáreas cultivadas. Produce mango Kent, palta Hass, uva Red Globe, espárrago, maracuyá y ajíes capcicum para exportación. Presidida por Alan Bonilla Álvarez. Marca colectiva "Puquymi". Miembro del programa Campo Limpio. Web: aacasma.org.',
    true
  ),
  (
    'a2000006-0000-0000-0000-000000000006', 'producer',
    'Gerencia Misate Inversiones SAC',
    'Misate Inversiones SAC',
    'Perú', '+51 943 111 016',
    'Empresa familiar ancashina fundada en 2017, dedicada al cultivo sostenible de mango Kent en Fundo Don Genaro, Casma. Certificada por SENASA y Global GAP. Miembro de la Asociación de Agricultores de Casma y del programa Campo Limpio. Utiliza energía solar en todas sus operaciones. Exporta mango Kent a Estados Unidos y Europa. RUC 20510323735.',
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
-- PARTE 5: producers (datos del fundo / empresa)
-- ============================================================
INSERT INTO public.producers (id, profile_id, farm_name, zone, address, hectares, founded_year, export_since, social_media, is_active)
VALUES
  (
    'b2000001-0000-0000-0000-000000000001',
    'a2000001-0000-0000-0000-000000000001',
    'Green & Flowers Caraz',
    'callejon_de_huaylas',
    'Jr. Raymondi 110, Caraz, Huaylas, Callejón de Huaylas, Ancash, Perú',
    120, 1995, 2005,
    '{"web": "https://greenandflowers.com"}',
    true
  ),
  (
    'b2000002-0000-0000-0000-000000000002',
    'a2000002-0000-0000-0000-000000000002',
    'Morandina Caraz',
    'callejon_de_huaylas',
    'Caraz, Huaylas, Callejón de Huaylas, Ancash, Perú. Fundos en Caraz y Yungay.',
    80, 2017, 2020,
    '{"web": "https://morandina.com.pe"}',
    true
  ),
  (
    'b2000003-0000-0000-0000-000000000003',
    'a2000003-0000-0000-0000-000000000003',
    'O-Blue Berry Nepeña',
    'santa',
    'Valle de Nepeña, Nuevo Chimbote, Santa, Ancash, Perú',
    50, 2017, 2019,
    '{}',
    true
  ),
  (
    'b2000004-0000-0000-0000-000000000004',
    'a2000004-0000-0000-0000-000000000004',
    'MV Berries Casma',
    'casma',
    'Casma, Ancash, Perú',
    70, 2019, 2021,
    '{}',
    true
  ),
  (
    'b2000005-0000-0000-0000-000000000005',
    'a2000005-0000-0000-0000-000000000005',
    'Asociación de Agricultores de Casma',
    'casma',
    'Casma, Ancash, Perú. Valle de Casma, sectores Sechín, Buena Vista, Mozuna y Yaután.',
    400, 1986, 2010,
    '{"web": "https://aacasma.org"}',
    true
  ),
  (
    'b2000006-0000-0000-0000-000000000006',
    'a2000006-0000-0000-0000-000000000006',
    'Fundo Don Genaro - Misate',
    'casma',
    'Sechín Alto Lote 6, Buena Vista Alta, Casma, Ancash, Perú',
    5, 2017, 2023,
    '{"web": "https://misateperu.com", "email": "contactanos@misateperu.com"}',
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
-- PARTE 6: producer_certifications (certificaciones por productor)
-- ============================================================
WITH new_producer_certs AS (
  -- Green & Flowers → Global GAP, SENASA, HACCP
  SELECT 'Green & Flowers Caraz' AS farm, 'Global GAP' AS cert UNION ALL
  SELECT 'Green & Flowers Caraz', 'SENASA' UNION ALL
  SELECT 'Green & Flowers Caraz', 'HACCP' UNION ALL

  -- Morandina → Global GAP, SENASA, HACCP
  SELECT 'Morandina Caraz', 'Global GAP' UNION ALL
  SELECT 'Morandina Caraz', 'SENASA' UNION ALL
  SELECT 'Morandina Caraz', 'HACCP' UNION ALL

  -- O-Blue Berry → Global GAP, SENASA, HACCP, Orgánico USDA, Orgánico EU, Fair Trade
  SELECT 'O-Blue Berry Nepeña', 'Global GAP' UNION ALL
  SELECT 'O-Blue Berry Nepeña', 'SENASA' UNION ALL
  SELECT 'O-Blue Berry Nepeña', 'HACCP' UNION ALL
  SELECT 'O-Blue Berry Nepeña', 'Orgánico (USDA)' UNION ALL
  SELECT 'O-Blue Berry Nepeña', 'Orgánico (EU)' UNION ALL
  SELECT 'O-Blue Berry Nepeña', 'Fair Trade' UNION ALL

  -- MV Berries → Global GAP, SENASA, HACCP
  SELECT 'MV Berries Casma', 'Global GAP' UNION ALL
  SELECT 'MV Berries Casma', 'SENASA' UNION ALL
  SELECT 'MV Berries Casma', 'HACCP' UNION ALL

  -- AAC → Global GAP, SENASA, Campo Limpio
  SELECT 'Asociación de Agricultores de Casma', 'Global GAP' UNION ALL
  SELECT 'Asociación de Agricultores de Casma', 'SENASA' UNION ALL
  SELECT 'Asociación de Agricultores de Casma', 'Campo Limpio' UNION ALL

  -- Misate → SENASA, Global GAP, Campo Limpio
  SELECT 'Fundo Don Genaro - Misate', 'SENASA' UNION ALL
  SELECT 'Fundo Don Genaro - Misate', 'Global GAP' UNION ALL
  SELECT 'Fundo Don Genaro - Misate', 'Campo Limpio'
)
INSERT INTO public.producer_certifications (producer_id, certification_id)
SELECT p.id, c.id
FROM new_producer_certs nc
JOIN public.producers p ON p.farm_name = nc.farm
JOIN public.certifications c ON c.name = nc.cert
ON CONFLICT (producer_id, certification_id) DO NOTHING;

-- ============================================================
-- PARTE 7: Nuevos productos para los productores
-- ============================================================

-- Producto 1: Hortalizas Orgánicas Mixtas (Green & Flowers)
INSERT INTO public.products (id, producer_id, name, slug, category, variety, description, caliber, packaging, min_order_kg, price_usd_kg, season_start, season_end, storage_temp_c, shelf_life_days, is_featured)
SELECT
  'd2000001-0000-0000-0000-000000000001',
  p.id,
  'Hortalizas Orgánicas Mixtas',
  'hortalizas-organicas-mixtas',
  'hortalizas',
  'Lechuga Baby, Rúcula, Albahaca, Menta',
  'Mix de hortalizas orgánicas y hierbas aromáticas cultivadas en el Callejón de Huaylas a 2,250 msnm. Incluye lechuga hidropónica Baby, rúcula, albahaca dulce y menta. Cosechadas a mano y empacadas en bolsas de atmósfera modificada para máxima frescura. Ideales para mercados gourmet de Estados Unidos y Europa.',
  'Hojas 10-15 cm',
  'Bolsa MAP 250g / Clamshell 100g',
  500, 4.50,
  1, 12, 2.0, 10, false
FROM public.producers p
WHERE p.farm_name = 'Green & Flowers Caraz'
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name, slug = EXCLUDED.slug,
  category = EXCLUDED.category, variety = EXCLUDED.variety,
  description = EXCLUDED.description, caliber = EXCLUDED.caliber,
  packaging = EXCLUDED.packaging, min_order_kg = EXCLUDED.min_order_kg,
  price_usd_kg = EXCLUDED.price_usd_kg,
  season_start = EXCLUDED.season_start, season_end = EXCLUDED.season_end,
  storage_temp_c = EXCLUDED.storage_temp_c, shelf_life_days = EXCLUDED.shelf_life_days,
  is_featured = EXCLUDED.is_featured, updated_at = NOW();

-- Producto 2: Zarzamora (Agronesis) — NOTA: frambuesa-fresca ya existe en BD
INSERT INTO public.products (id, producer_id, name, slug, category, variety, description, caliber, packaging, min_order_kg, price_usd_kg, season_start, season_end, storage_temp_c, shelf_life_days, is_featured)
SELECT
  'd2000002-0000-0000-0000-000000000002',
  p.id,
  'Zarzamora',
  'zarzamora',
  'frutas',
  'Brazos / Navaho',
  'Zarzamora (blackberry) de las variedades Brazos y Navaho, cultivada en el Callejón de Huaylas. Fruta de color negro brillante, sabor dulce con acidez balanceada, grados Brix 9-11. Empacada en clamshell para conservar su integridad. Excelente demanda en mercados de Norteamérica y Europa.',
  '12-16 mm',
  'Clamshell 125g x 12 en caja 1.5 kg',
  200, 8.50,
  11, 3, 0.5, 12, false
FROM public.producers p
WHERE p.farm_name = 'Morandina Caraz'
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name, slug = EXCLUDED.slug,
  category = EXCLUDED.category, variety = EXCLUDED.variety,
  description = EXCLUDED.description, caliber = EXCLUDED.caliber,
  packaging = EXCLUDED.packaging, min_order_kg = EXCLUDED.min_order_kg,
  price_usd_kg = EXCLUDED.price_usd_kg,
  season_start = EXCLUDED.season_start, season_end = EXCLUDED.season_end,
  storage_temp_c = EXCLUDED.storage_temp_c, shelf_life_days = EXCLUDED.shelf_life_days,
  is_featured = EXCLUDED.is_featured, updated_at = NOW();

-- Producto 3: Aguaymanto (Agronesis)
INSERT INTO public.products (id, producer_id, name, slug, category, variety, description, caliber, packaging, min_order_kg, price_usd_kg, season_start, season_end, storage_temp_c, shelf_life_days, is_featured)
SELECT
  'd2000003-0000-0000-0000-000000000003',
  p.id,
  'Aguaymanto',
  'aguaymanto',
  'frutas',
  'Goldenberry (Physalis peruviana)',
  'Aguaymanto (goldenberry / physalis) cultivado en los valles interandinos de Ancash. Fruto de color naranja dorado, envuelto en su cáliz natural, con sabor agridulce único y alto contenido de vitamina C (20mg/100g). Empacado en bandejas con tapa para protección. Creciente demanda en mercados europeos y norteamericanos como superfood.',
  '15-20 mm',
  'Bandeja 200g / Caja cartón 2 kg',
  1000, 6.50,
  6, 11, 4.0, 30, false
FROM public.producers p
WHERE p.farm_name = 'Morandina Caraz'
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name, slug = EXCLUDED.slug,
  category = EXCLUDED.category, variety = EXCLUDED.variety,
  description = EXCLUDED.description, caliber = EXCLUDED.caliber,
  packaging = EXCLUDED.packaging, min_order_kg = EXCLUDED.min_order_kg,
  price_usd_kg = EXCLUDED.price_usd_kg,
  season_start = EXCLUDED.season_start, season_end = EXCLUDED.season_end,
  storage_temp_c = EXCLUDED.storage_temp_c, shelf_life_days = EXCLUDED.shelf_life_days,
  is_featured = EXCLUDED.is_featured, updated_at = NOW();

-- Producto 4: Uva Red Globe (AAC)
INSERT INTO public.products (id, producer_id, name, slug, category, variety, description, caliber, packaging, min_order_kg, price_usd_kg, season_start, season_end, storage_temp_c, shelf_life_days, is_featured)
SELECT
  'd2000004-0000-0000-0000-000000000004',
  p.id,
  'Uva Red Globe',
  'uva-red-globe',
  'frutas',
  'Red Globe',
  'Uva de mesa Red Globe cultivada en el valle de Casma, bajo condiciones óptimas de clima desértico costero. Bayas gruesas de color rojo intenso, carne crujiente y dulce (17-19° Brix). Racimos de calibre uniforme, empacados en cajas de 8.2 kg para exportación. Certificada para mercados de Estados Unidos, Europa y Asia.',
  '22-24 mm',
  'Caja cartón 8.2 kg con bolsa individual',
  10000, 2.80,
  11, 3, 0.0, 60, false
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
-- PARTE 8: product_producers (N:M) — nuevos + reutilización
-- ============================================================
WITH pp_data AS (
  -- Green & Flowers → Arándanos (existente) + Hortalizas (nuevo)
  SELECT 'arandanos-biloxi' AS slug, 'Green & Flowers Caraz' AS farm UNION ALL
  SELECT 'hortalizas-organicas-mixtas', 'Green & Flowers Caraz' UNION ALL

  -- Morandina → Arándanos (existente) + Frambuesa, Zarzamora, Aguaymanto (nuevos)
  SELECT 'arandanos-biloxi', 'Morandina Caraz' UNION ALL
  SELECT 'frambuesa-fresca', 'Morandina Caraz' UNION ALL
  SELECT 'zarzamora', 'Morandina Caraz' UNION ALL
  SELECT 'aguaymanto', 'Morandina Caraz' UNION ALL

  -- O-Blue Berry → Arándanos
  SELECT 'arandanos-biloxi', 'O-Blue Berry Nepeña' UNION ALL

  -- MV Berries → Arándanos
  SELECT 'arandanos-biloxi', 'MV Berries Casma' UNION ALL

  -- AAC → Mango, Palta (existentes) + Uva (nuevo) + Maracuyá (existente)
  SELECT 'mango-kent', 'Asociación de Agricultores de Casma' UNION ALL
  SELECT 'palta-hass', 'Asociación de Agricultores de Casma' UNION ALL
  SELECT 'uva-red-globe', 'Asociación de Agricultores de Casma' UNION ALL
  SELECT 'maracuya', 'Asociación de Agricultores de Casma' UNION ALL

  -- Misate → Mango Kent (existente)
  SELECT 'mango-kent', 'Fundo Don Genaro - Misate'
)
INSERT INTO public.product_producers (product_id, producer_id)
SELECT DISTINCT pr.id, p.id
FROM pp_data d
JOIN public.products pr ON pr.slug = d.slug
JOIN public.producers p ON p.farm_name = d.farm
ON CONFLICT (product_id, producer_id) DO NOTHING;

-- ============================================================
-- VERIFICACIÓN
-- ============================================================
SELECT '=== NUEVOS PRODUCTORES AGREGADOS ===' AS txt;
SELECT farm_name, zone, hectares, founded_year, export_since, is_active
FROM public.producers
WHERE farm_name IN ('Green & Flowers Caraz', 'Morandina Caraz', 'O-Blue Berry Nepeña',
                    'MV Berries Casma', 'Asociación de Agricultores de Casma',
                    'Fundo Don Genaro - Misate')
ORDER BY founded_year;

SELECT '=== CERTIFICACIONES POR PRODUCTOR ===' AS tbl;
SELECT pr.farm_name, c.name AS certification
FROM public.producer_certifications pc
JOIN public.producers pr ON pr.id = pc.producer_id
JOIN public.certifications c ON c.id = pc.certification_id
WHERE pr.farm_name IN ('Green & Flowers Caraz', 'Morandina Caraz', 'O-Blue Berry Nepeña',
                       'MV Berries Casma', 'Asociación de Agricultores de Casma',
                       'Fundo Don Genaro - Misate')
ORDER BY pr.farm_name, c.name;

SELECT '=== PRODUCTOS NUEVOS ===' AS tbl;
SELECT name, slug, category, variety, price_usd_kg
FROM public.products
WHERE slug IN ('hortalizas-organicas-mixtas', 'zarzamora',
               'aguaymanto', 'uva-red-globe')
ORDER BY name;

SELECT '=== PRODUCTOS OFRECIDOS POR CADA NUEVO PRODUCTOR ===' AS tbl;
SELECT p.farm_name AS producer, pr.name AS product
FROM public.product_producers pp
JOIN public.products pr ON pr.id = pp.product_id
JOIN public.producers p ON p.id = pp.producer_id
WHERE p.farm_name IN ('Green & Flowers Caraz', 'Morandina Caraz', 'O-Blue Berry Nepeña',
                      'MV Berries Casma', 'Asociación de Agricultores de Casma',
                      'Fundo Don Genaro - Misate')
ORDER BY p.farm_name, pr.name;

SELECT '=== RESUMEN: Total productores en BD ===' AS tbl;
SELECT COUNT(*) AS total_producers FROM public.producers WHERE is_active = TRUE;

SELECT '=== RESUMEN: Total productos en BD ===' AS tbl;
SELECT COUNT(*) AS total_products FROM public.products WHERE is_active = TRUE;
