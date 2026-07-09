-- ============================================================
-- MIGRATION 68: Datos de compradores nacionales y vista de
-- detalle para NationalBuyerDetailPage
--
-- Agrega más empresas peruanas como compradoras de productos
-- agroexportables de Áncash y actualiza v_national_buyers
-- con campos adicionales para la página de detalle.
--
-- Fuentes:
--   1. Frutical Consorcio Agrícola (Gestión, 25/03/2026)
--   2. Dominus S.A.C. (dominus.com.pe - exportador mango/palta)
--   3. SUNAT / PROMPERÚ - Directorio de operadores
--   4. Fresh Fruit Portal - Cadenas de comercialización
-- ============================================================

BEGIN;

-- ============================================================
-- NUEVOS COMPRADORES NACIONALES (PERÚ)
-- Empresas peruanas que compran productos de Áncash.
-- Se saltan auth.users porque ya existen perfiles como "buyer"
-- que no necesitan login; usamos el mismo patrón pero sin
-- trigger de auth (insertamos directo a profiles).
-- ============================================================

-- N1: Frutical Consorcio Agrícola S.A.C. (b4000033)
-- Fuente: Gestión (25/03/2026) - Proyecta 100 contenedores/año.
-- Trabaja con 45 productores, 225 ha. Palta y arándano orgánico.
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
-- Fuente: dominus.com.pe - Exportador de mango y palta congelados.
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
        'Empresa peruana especializada en la exportación de mango fresco y congelado, palta y arándanos. Procesa y comercializa frutas con certificaciones internacionales. Compra directamente a productores de Áncash (Casma, Huarmey y Valle Fortaleza) para sus plantas de proceso. Abastece mercados en Europa, Norteamérica y Asia.',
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
-- Fuente: hurremperuvian.com - Trading company peruana multidestino.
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
-- Fuente: fteurope.eu - Exportadora de frutas tropicales peruanas a Europa.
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
        'Empresa peruana dedicada a la exportación de frutas tropicales frescas y congeladas. Abastece directamente a la industria europea de jugos, pulpas y food service. Compra mango Kent, palta Hass, maracuyá y arándanos de productores organizados en Áncash. Certificaciones BRC, HACCP y Global GAP.',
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
-- Empresa peruana de frutas orgánicas y superfoods.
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
        'Empresa peruana especializada en la comercialización de frutas orgánicas, superfoods y productos de comercio justo. Abastece el mercado europeo y norteamericano con palta orgánica, mango deshidratado, arándanos liofilizados y granos andinos. Certificaciones USDA Organic, Fair Trade y EU Organic. Compra directamente a asociaciones de productores orgánicos en Áncash.',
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
-- Empresa peruana de procesamiento de frutas congeladas y deshidratadas.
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
        'Empresa procesadora peruana especializada en frutas IQF (Individual Quick Frozen), pulpas, deshidratados y láminas. Atiende a la industria de jugos, helados, pastelería y food service en Perú y mercados de exportación. Compra mango, palta, arándano, maracuyá y fresa de productores de Áncash para su planta de procesamiento en Lima.',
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
-- INTERESES DE PRODUCTO DE LOS NUEVOS COMPRADORES
-- ============================================================
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'buyer_product_interests') THEN

    -- N1: Frutical Consorcio Agrícola - Palta Hass y Arándano Orgánico
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Palta Hass', 'high', 50000,
           'Producto estrella del portafolio. Exportación a Europa, Asia y Centroamérica. Trabaja con 45 productores en 225 ha.'
    FROM public.profiles WHERE id = 'b4000033-0000-4000-a000-000000000033'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000033-0000-4000-a000-000000000033');

    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Arándano Orgánico', 'high', 30000,
           'Arándano fresco orgánico. Segundo producto principal del portafolio. Proyecta expansión a 180 productores en 3 años.'
    FROM public.profiles WHERE id = 'b4000033-0000-4000-a000-000000000033'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000033-0000-4000-a000-000000000033' AND product_name = 'Arándano Orgánico');

    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Mango Kent', 'medium', 20000,
           'Línea de frutas congeladas. Mercado asiático y europeo.'
    FROM public.profiles WHERE id = 'b4000033-0000-4000-a000-000000000033'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000033-0000-4000-a000-000000000033' AND product_name = 'Mango Kent');

    -- N2: Dominus S.A.C. - Mango y Palta
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Mango Kent', 'high', 40000,
           'Mango fresco y congelado. Compra directa a productores de Casma y Huarmey. Certificaciones HACCP, BRC.'
    FROM public.profiles WHERE id = 'b4000034-0000-4000-a000-000000000034'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000034-0000-4000-a000-000000000034');

    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Palta Hass', 'high', 30000,
           'Palta fresca para exportación. Abastece mercados europeos y asiáticos.'
    FROM public.profiles WHERE id = 'b4000034-0000-4000-a000-000000000034'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000034-0000-4000-a000-000000000034' AND product_name = 'Palta Hass');

    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Arándano', 'medium', 15000,
           'Arándano fresco e IQF para mercado norteamericano.'
    FROM public.profiles WHERE id = 'b4000034-0000-4000-a000-000000000034'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000034-0000-4000-a000-000000000034' AND product_name = 'Arándano');

    -- N3: Hurrem Peruvian - Palta, Mango, Granos Andinos
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Palta Hass', 'high', 25000,
           'Corretaje internacional para compradores en Medio Oriente. Certificación Global GAP requerida.'
    FROM public.profiles WHERE id = 'b4000035-0000-4000-a000-000000000035'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000035-0000-4000-a000-000000000035');

    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Mango Kent', 'medium', 15000,
           'Mango fresco para mercado de Medio Oriente y Asia.'
    FROM public.profiles WHERE id = 'b4000035-0000-4000-a000-000000000035'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000035-0000-4000-a000-000000000035' AND product_name = 'Mango Kent');

    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'otros', 'Granos Andinos', 'low', 5000,
           'Quinua, cañihua, kiwicha orgánica de la sierra de Áncash.'
    FROM public.profiles WHERE id = 'b4000035-0000-4000-a000-000000000035'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000035-0000-4000-a000-000000000035' AND product_name = 'Granos Andinos');

    -- N4: Frutos Tropicales Perú Export - Mango IQF, Palta, Maracuyá
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Mango Kent Congelado IQF', 'high', 60000,
           'Mango IQF para industria europea de jugos y pulpas. BRC y HACCP requeridos.'
    FROM public.profiles WHERE id = 'b4000036-0000-4000-a000-000000000036'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000036-0000-4000-a000-000000000036');

    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Palta Hass', 'medium', 20000,
           'Palta para pulpa congelada. Abastece food service europeo.'
    FROM public.profiles WHERE id = 'b4000036-0000-4000-a000-000000000036'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000036-0000-4000-a000-000000000036' AND product_name = 'Palta Hass');

    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Maracuyá', 'low', 10000,
           'Maracuyá fresco para exportación a Europa.'
    FROM public.profiles WHERE id = 'b4000036-0000-4000-a000-000000000036'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000036-0000-4000-a000-000000000036' AND product_name = 'Maracuyá');

    -- N5: Biofrut Naturals - Palta Orgánica, Mango Deshidratado, Arándano Liofilizado
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Palta Hass', 'high', 15000,
           'Palta orgánica certificada USDA Organic y EU Organic. Compra a asociaciones de productores orgánicos.'
    FROM public.profiles WHERE id = 'b4000037-0000-4000-a000-000000000037'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000037-0000-4000-a000-000000000037');

    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Mango Kent', 'medium', 10000,
           'Mango deshidratado para mercado de superfoods. Certificación orgánica.'
    FROM public.profiles WHERE id = 'b4000037-0000-4000-a000-000000000037'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000037-0000-4000-a000-000000000037' AND product_name = 'Mango Kent');

    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Arándano', 'low', 5000,
           'Arándano liofilizado (freeze-dried) para exportación a mercados premium.'
    FROM public.profiles WHERE id = 'b4000037-0000-4000-a000-000000000037'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000037-0000-4000-a000-000000000037' AND product_name = 'Arándano');

    -- N6: Andes Tropical Foods - Mango IQF, Palta IQF, Arándano IQF, Maracuyá
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Mango Kent Congelado IQF', 'high', 80000,
           'Mango IQF trozo 15x15mm y en puré. Abastece industria de helados y jugos. Planta en Lima.'
    FROM public.profiles WHERE id = 'b4000038-0000-4000-a000-000000000038'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000038-0000-4000-a000-000000000038');

    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Palta Hass', 'medium', 30000,
           'Palta IQF en mitades y trozos. Para food service y procesamiento industrial.'
    FROM public.profiles WHERE id = 'b4000038-0000-4000-a000-000000000038'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000038-0000-4000-a000-000000000038' AND product_name = 'Palta Hass');

    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Arándano', 'medium', 20000,
           'Arándano IQF para industria de repostería y lácteos.'
    FROM public.profiles WHERE id = 'b4000038-0000-4000-a000-000000000038'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000038-0000-4000-a000-000000000038' AND product_name = 'Arándano');

    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Maracuyá', 'low', 15000,
           'Maracuyá IQF y concentrado. Demanda constante de la industria de bebidas.'
    FROM public.profiles WHERE id = 'b4000038-0000-4000-a000-000000000038'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000038-0000-4000-a000-000000000038' AND product_name = 'Maracuyá');

  END IF;
END $$;


-- ============================================================
-- SOLICITUDES DE COTIZACIÓN (inquiries) para los nuevos
-- compradores nacionales
-- ============================================================
DO $$
DECLARE
  v_buyer_id UUID;
BEGIN
  -- N1: Frutical Consorcio Agrícola → Palta Hass de Áncash
  v_buyer_id := 'b4000033-0000-4000-a000-000000000033';
  IF NOT EXISTS (SELECT 1 FROM public.inquiries WHERE contact_email = 'comercial@frutical.pe') THEN
    INSERT INTO public.inquiries (product_id, buyer_id, contact_name, contact_email, contact_company, contact_country, message, quantity_kg, destination, status)
    SELECT
      (SELECT id FROM public.products WHERE slug = 'palta-hass' LIMIT 1),
      v_buyer_id,
      'Alexandra Valdez',
      'comercial@frutical.pe',
      'Frutical Consorcio Agrícola S.A.C.',
      'Perú',
      'Solicitamos cotización para palta Hass fresca variedad Hass. Proyectamos 50,000 kg para embarques a Europa (Rotterdam) y Asia (Shanghái). Requerimos certificación Global GAP y Rainforest Alliance. Trabajamos con 45 productores y buscamos ampliar nuestra base de proveedores en Áncash.',
      50000,
      'Europa, Asia',
      'quoted';
  END IF;

  -- N2: Dominus S.A.C. → Mango Kent de Casma
  v_buyer_id := 'b4000034-0000-4000-a000-000000000034';
  IF NOT EXISTS (SELECT 1 FROM public.inquiries WHERE contact_email = 'comercial@dominus.com.pe') THEN
    INSERT INTO public.inquiries (product_id, buyer_id, contact_name, contact_email, contact_company, contact_country, message, quantity_kg, destination, status)
    SELECT
      (SELECT id FROM public.products WHERE slug = 'mango-kent-ht-casma' LIMIT 1),
      v_buyer_id,
      'Gerencia Comercial Dominus',
      'comercial@dominus.com.pe',
      'Dominus S.A.C.',
      'Perú',
      'Solicitamos cotización FOB Callao para mango Kent fresco con tratamiento hidrotérmico. Volumen estimado: 40,000 kg para exportación a Europa y Asia. Certificaciones requeridas: Global GAP, HACCP, BRC. Compra directa a productores de Casma y Huarmey.',
      40000,
      'Europa, Asia',
      'pending';
  END IF;

  -- N3: Frutos Tropicales Perú Export → Mango IQF
  v_buyer_id := 'b4000036-0000-4000-a000-000000000036';
  IF NOT EXISTS (SELECT 1 FROM public.inquiries WHERE contact_email = 'info@fteurope.eu') THEN
    INSERT INTO public.inquiries (product_id, buyer_id, contact_name, contact_email, contact_company, contact_country, message, quantity_kg, destination, status)
    SELECT
      (SELECT id FROM public.products WHERE slug = 'mango-kent-iqf' LIMIT 1),
      v_buyer_id,
      'Dirección Comercial FT Perú Export',
      'info@fteurope.eu',
      'Frutos Tropicales Perú Export S.A.C.',
      'Perú',
      'Requerimos cotización para mango Kent IQF trozo 15x15mm para industria europea de jugos. Volumen: 60,000 kg anuales en 4 contenedores. Certificaciones BRC y HACCP obligatorias. Pago contra documentos.',
      60000,
      'Europa',
      'pending';
  END IF;

  -- N4: Andes Tropical Foods → Mango IQF y Palta IQF
  v_buyer_id := 'b4000038-0000-4000-a000-000000000038';
  IF NOT EXISTS (SELECT 1 FROM public.inquiries WHERE contact_email = 'comercial@andestropical.pe') THEN
    INSERT INTO public.inquiries (product_id, buyer_id, contact_name, contact_email, contact_company, contact_country, message, quantity_kg, destination, status)
    SELECT
      (SELECT id FROM public.products WHERE slug = 'mango-kent-iqf' LIMIT 1),
      v_buyer_id,
      'Gerencia de Abastecimiento Andes Tropical',
      'comercial@andestropical.pe',
      'Andes Tropical Foods S.A.C.',
      'Perú',
      'Cotización para mango Kent IQF y palta Hass IQF. Necesitamos 80,000 kg de mango IQF trozo 10x10mm y 30,000 kg de palta Hass IQF en mitades. Procesamiento en planta Lima. Entregas mensuales de 10,000 kg. BRC, HACCP, Kosher.',
      110000,
      'Lima (procesamiento) / Exportación',
      'quoted';
  END IF;
END $$;


-- ============================================================
-- ACTUALIZAR VISTA v_national_buyers
-- Agrega created_at y las consultas como JSON para el detalle
-- ============================================================

SELECT 'Actualizando v_national_buyers con created_at y consultas detalladas...' AS info;

DROP VIEW IF EXISTS public.v_national_buyers;

CREATE VIEW public.v_national_buyers AS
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
  AND prf.country = 'Perú'
ORDER BY prf.company_name;

COMMENT ON VIEW public.v_national_buyers IS
  'Compradores nacionales (Perú) con intereses por producto, consultas realizadas y metadatos para página de detalle.';

SELECT '=== Migration 68: Datos de compradores nacionales y vista de detalle creados ===' AS info;

COMMIT;
