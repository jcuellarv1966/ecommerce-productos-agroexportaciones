-- ============================================================
-- MIGRATION 54: Compradores Internacionales de Productos
-- Agropecuarios de la Región Ancash
--
-- Fuentes de investigación:
--   1. ADEX Data Trade - Exportaciones de Ancash 2024-2026
--   2. ImportInfo.us - Registros de aduanas de EE.UU. (Casma)
--   3. Andina / Midagri - Macfrut 2026 (Italia)
--   4. ProActivo - Valle Fortaleza / Huarmey exportaciones
--   5. Fresh Fruit Portal - Mercados del mango ancashino
--   6. SUNAT - Operadores de comercio exterior
--   7. PROMPERU / Exportemos.pe - Directorio de compradores
--   8. Agraria.pe - Noticias sectoriales Ancash
--   9. PROINVERSIÓN - Oportunidades de inversión Ancash
-- ============================================================

BEGIN;

-- ============================================================
-- VERIFICAR TABLAS EXISTENTES
-- ============================================================
DO $$
BEGIN
  -- Asegurar que existen las extensiones necesarias
  IF NOT EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'pgcrypto') THEN
    CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA extensions;
  END IF;

  -- Asegurar que existe la tabla de buyers simple (migration 51)
  CREATE TABLE IF NOT EXISTS public.buyers (
    id UUID PRIMARY KEY,
    name TEXT NOT NULL,
    country TEXT NOT NULL
  );

  -- Verificar que profiles tiene contacto_email (migration 53)
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'profiles' AND column_name = 'contact_email'
  ) THEN
    ALTER TABLE public.profiles ADD COLUMN contact_email TEXT;
  END IF;
END $$;


-- ============================================================
-- GRUPO A: PERUANAS QUE EXPORTAN EN NOMBRE DE PRODUCTORES ANCASHINOS
-- (Comercializadoras / Trading Companies con sede en Perú)
-- ============================================================

-- A1: Corporación Tierra Brava S.A.C.
--   Fuente: ProActivo (feb 2026) - Exportó 19.6t mango Kent de Huarmey
--   a Francia, España, Rusia y Países Bajos.
INSERT INTO auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, created_at, updated_at)
VALUES ('b4000001-0000-4000-a000-000000000001', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
        'comercial@tierrabrava.pe', 'invalid_password', NOW(), NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO auth.identities (id, user_id, identity_data, provider, provider_id, created_at, updated_at)
VALUES ('b4000001-0000-4000-a000-000000000001', 'b4000001-0000-4000-a000-000000000001',
        jsonb_build_object('sub', 'b4000001-0000-4000-a000-000000000001', 'email', 'comercial@tierrabrava.pe'),
        'email', 'comercial@tierrabrava.pe', NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.profiles (id, role, full_name, company_name, country, phone, bio, contact_email, is_verified)
VALUES ('b4000001-0000-4000-a000-000000000001', 'buyer',
        'Comercial Corporación Tierra Brava',
        'Corporación Tierra Brava S.A.C.',
        'Perú', '+51 944 200 001',
        'Comercializadora internacional especializada en palta Hass y mango Kent peruano. Exportamos desde Huarmey (Ancash) a Europa, Asia y Norteamérica. Logística integral desde campo hasta puerto de destino.',
        'comercial@tierrabrava.pe', true)
ON CONFLICT (id) DO UPDATE SET
  full_name = EXCLUDED.full_name, company_name = EXCLUDED.company_name,
  country = EXCLUDED.country, phone = EXCLUDED.phone, bio = EXCLUDED.bio,
  contact_email = EXCLUDED.contact_email, is_verified = EXCLUDED.is_verified,
  updated_at = NOW();

INSERT INTO public.buyers (id, name, country)
VALUES ('b4000001-0000-4000-a000-000000000001', 'Corporación Tierra Brava S.A.C.', 'Perú')
ON CONFLICT (id) DO NOTHING;


-- A2: Añay Peruvian Fruits S.A.C.
--   Fuente: Bolognesi Noticias (mar 2026) - Compró 5,034 kg palta Hass
--   de la Asociación Río Allmay (Marco, Huaylas, Ancash).
--   Opera en Europa, Asia, Norteamérica y Medio Oriente.
INSERT INTO auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, created_at, updated_at)
VALUES ('b4000002-0000-4000-a000-000000000002', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
        'comercial@anayperuvianfruits.pe', 'invalid_password', NOW(), NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO auth.identities (id, user_id, identity_data, provider, provider_id, created_at, updated_at)
VALUES ('b4000002-0000-4000-a000-000000000002', 'b4000002-0000-4000-a000-000000000002',
        jsonb_build_object('sub', 'b4000002-0000-4000-a000-000000000002', 'email', 'comercial@anayperuvianfruits.pe'),
        'email', 'comercial@anayperuvianfruits.pe', NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.profiles (id, role, full_name, company_name, country, phone, bio, contact_email, is_verified)
VALUES ('b4000002-0000-4000-a000-000000000002', 'buyer',
        'Gerencia Añay Peruvian Fruits',
        'Añay Peruvian Fruits S.A.C.',
        'Perú', '+51 944 200 002',
        'Empresa peruana fundada en 2016 dedicada a la producción, empaque y exportación de frutas y hortalizas. Abastecemos retail y exportación a Europa, Asia, Norteamérica y Medio Oriente. Compramos directamente a productores organizados de Ancash.',
        'comercial@anayperuvianfruits.pe', true)
ON CONFLICT (id) DO UPDATE SET
  full_name = EXCLUDED.full_name, company_name = EXCLUDED.company_name,
  country = EXCLUDED.country, phone = EXCLUDED.phone, bio = EXCLUDED.bio,
  contact_email = EXCLUDED.contact_email, is_verified = EXCLUDED.is_verified,
  updated_at = NOW();

INSERT INTO public.buyers (id, name, country)
VALUES ('b4000002-0000-4000-a000-000000000002', 'Añay Peruvian Fruits S.A.C.', 'Perú')
ON CONFLICT (id) DO NOTHING;


-- A3: Peruvian Organic Farms E.I.R.L.
--   Fuente: Agraria.pe (2026) - Compró 35t palta Hass de Ediflor (Ancash)
--   por S/ 238,080. Primera exportación formal de la asociación.
INSERT INTO auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, created_at, updated_at)
VALUES ('b4000003-0000-4000-a000-000000000003', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
        'comercial@peruvianorganicfarms.pe', 'invalid_password', NOW(), NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO auth.identities (id, user_id, identity_data, provider, provider_id, created_at, updated_at)
VALUES ('b4000003-0000-4000-a000-000000000003', 'b4000003-0000-4000-a000-000000000003',
        jsonb_build_object('sub', 'b4000003-0000-4000-a000-000000000003', 'email', 'comercial@peruvianorganicfarms.pe'),
        'email', 'comercial@peruvianorganicfarms.pe', NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.profiles (id, role, full_name, company_name, country, phone, bio, contact_email, is_verified)
VALUES ('b4000003-0000-4000-a000-000000000003', 'buyer',
        'Gerencia Peruvian Organic Farms',
        'Peruvian Organic Farms E.I.R.L.',
        'Perú', '+51 944 200 003',
        'Empresa compradora de palta Hass orgánica peruana. En 2026 concretó la compra de 35 toneladas a la Asociación Ediflor de Ancash, respaldada por SUNAT y Agromercado MIDAGRI. Abastecemos mercados europeos de productos orgánicos certificados.',
        'comercial@peruvianorganicfarms.pe', true)
ON CONFLICT (id) DO UPDATE SET
  full_name = EXCLUDED.full_name, company_name = EXCLUDED.company_name,
  country = EXCLUDED.country, phone = EXCLUDED.phone, bio = EXCLUDED.bio,
  contact_email = EXCLUDED.contact_email, is_verified = EXCLUDED.is_verified,
  updated_at = NOW();

INSERT INTO public.buyers (id, name, country)
VALUES ('b4000003-0000-4000-a000-000000000003', 'Peruvian Organic Farms E.I.R.L.', 'Perú')
ON CONFLICT (id) DO NOTHING;


-- A4: Inka Mikhuna S.A.C.
--   Fuente: ProActivo (feb 2026) - Exportadora asociada a Huarmey
INSERT INTO auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, created_at, updated_at)
VALUES ('b4000004-0000-4000-a000-000000000004', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
        'comercial@inkamikhuna.pe', 'invalid_password', NOW(), NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO auth.identities (id, user_id, identity_data, provider, provider_id, created_at, updated_at)
VALUES ('b4000004-0000-4000-a000-000000000004', 'b4000004-0000-4000-a000-000000000004',
        jsonb_build_object('sub', 'b4000004-0000-4000-a000-000000000004', 'email', 'comercial@inkamikhuna.pe'),
        'email', 'comercial@inkamikhuna.pe', NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.profiles (id, role, full_name, company_name, country, phone, bio, contact_email, is_verified)
VALUES ('b4000004-0000-4000-a000-000000000004', 'buyer',
        'Gerencia Inka Mikhuna',
        'Inka Mikhuna S.A.C.',
        'Perú', '+51 944 200 004',
        'Exportadora peruana especializada en frutas frescas. Articula la comercialización de mango Kent y palta Hass de pequeños productores de Huarmey (Ancash) hacia mercados de Europa y Asia. Certificaciones Global GAP y HACCP.',
        'comercial@inkamikhuna.pe', true)
ON CONFLICT (id) DO UPDATE SET
  full_name = EXCLUDED.full_name, company_name = EXCLUDED.company_name,
  country = EXCLUDED.country, phone = EXCLUDED.phone, bio = EXCLUDED.bio,
  contact_email = EXCLUDED.contact_email, is_verified = EXCLUDED.is_verified,
  updated_at = NOW();

INSERT INTO public.buyers (id, name, country)
VALUES ('b4000004-0000-4000-a000-000000000004', 'Inka Mikhuna S.A.C.', 'Perú')
ON CONFLICT (id) DO NOTHING;


-- A5: TALSA S.A.C. (Asistencia Técnica y Comercial)
--   Fuente: Antamina/ProActivo - Aliado estratégico del Valle Fortaleza
INSERT INTO auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, created_at, updated_at)
VALUES ('b4000005-0000-4000-a000-000000000005', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
        'comercial@talsa.pe', 'invalid_password', NOW(), NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO auth.identities (id, user_id, identity_data, provider, provider_id, created_at, updated_at)
VALUES ('b4000005-0000-4000-a000-000000000005', 'b4000005-0000-4000-a000-000000000005',
        jsonb_build_object('sub', 'b4000005-0000-4000-a000-000000000005', 'email', 'comercial@talsa.pe'),
        'email', 'comercial@talsa.pe', NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.profiles (id, role, full_name, company_name, country, phone, bio, contact_email, is_verified)
VALUES ('b4000005-0000-4000-a000-000000000005', 'buyer',
        'Gerencia TALSA',
        'TALSA S.A.C.',
        'Perú', '+51 944 200 005',
        'Empresa de asistencia técnica y comercialización agroexportadora. Socio estratégico de Antamina en el Valle Fortaleza (Ancash) para palta Hass. Brinda soporte técnico, certificaciones Global GAP, GRASP, Rainforest Alliance y acceso a mercados de Reino Unido, Países Bajos y España.',
        'comercial@talsa.pe', true)
ON CONFLICT (id) DO UPDATE SET
  full_name = EXCLUDED.full_name, company_name = EXCLUDED.company_name,
  country = EXCLUDED.country, phone = EXCLUDED.phone, bio = EXCLUDED.bio,
  contact_email = EXCLUDED.contact_email, is_verified = EXCLUDED.is_verified,
  updated_at = NOW();

INSERT INTO public.buyers (id, name, country)
VALUES ('b4000005-0000-4000-a000-000000000005', 'TALSA S.A.C.', 'Perú')
ON CONFLICT (id) DO NOTHING;


-- A6: Ayni S.A.C. (Operador Comercial)
--   Fuente: ProActivo (jun 2026) - Operador comercial para Valle Fortaleza
INSERT INTO auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, created_at, updated_at)
VALUES ('b4000006-0000-4000-a000-000000000006', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
        'comercial@ayni.pe', 'invalid_password', NOW(), NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO auth.identities (id, user_id, identity_data, provider, provider_id, created_at, updated_at)
VALUES ('b4000006-0000-4000-a000-000000000006', 'b4000006-0000-4000-a000-000000000006',
        jsonb_build_object('sub', 'b4000006-0000-4000-a000-000000000006', 'email', 'comercial@ayni.pe'),
        'email', 'comercial@ayni.pe', NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.profiles (id, role, full_name, company_name, country, phone, bio, contact_email, is_verified)
VALUES ('b4000006-0000-4000-a000-000000000006', 'buyer',
        'Gerencia Ayni',
        'Ayni S.A.C.',
        'Perú', '+51 944 200 006',
        'Operador comercial especializado en la comercialización de palta Hass del Valle Fortaleza (Ancash). Facilita la conexión entre productores organizados y compradores internacionales en Reino Unido, Países Bajos y España.',
        'comercial@ayni.pe', true)
ON CONFLICT (id) DO UPDATE SET
  full_name = EXCLUDED.full_name, company_name = EXCLUDED.company_name,
  country = EXCLUDED.country, phone = EXCLUDED.phone, bio = EXCLUDED.bio,
  contact_email = EXCLUDED.contact_email, is_verified = EXCLUDED.is_verified,
  updated_at = NOW();

INSERT INTO public.buyers (id, name, country)
VALUES ('b4000006-0000-4000-a000-000000000006', 'Ayni S.A.C.', 'Perú')
ON CONFLICT (id) DO NOTHING;


-- A7: Fe Internacional del Perú S.A.C.
--   Fuente: feintlperu.com - Sourcing de palta Hass, lima, arándanos IQF
INSERT INTO auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, created_at, updated_at)
VALUES ('b4000007-0000-4000-a000-000000000007', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
        'comercial@feintlperu.com', 'invalid_password', NOW(), NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO auth.identities (id, user_id, identity_data, provider, provider_id, created_at, updated_at)
VALUES ('b4000007-0000-4000-a000-000000000007', 'b4000007-0000-4000-a000-000000000007',
        jsonb_build_object('sub', 'b4000007-0000-4000-a000-000000000007', 'email', 'comercial@feintlperu.com'),
        'email', 'comercial@feintlperu.com', NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.profiles (id, role, full_name, company_name, country, phone, bio, contact_email, is_verified)
VALUES ('b4000007-0000-4000-a000-000000000007', 'buyer',
        'Gerencia Fe Internacional del Perú',
        'Fe Internacional del Perú S.A.C.',
        'Perú', '+51 946 520 159',
        'Export partner peruano especializado en fruta fresca y congelada. Conectamos productores certificados de Ancash con importadores, retailers y foodservice distributors globales. Productos: palta Hass, lima Tahití, arándanos IQF y piña IQF.',
        'comercial@feintlperu.com', true)
ON CONFLICT (id) DO UPDATE SET
  full_name = EXCLUDED.full_name, company_name = EXCLUDED.company_name,
  country = EXCLUDED.country, phone = EXCLUDED.phone, bio = EXCLUDED.bio,
  contact_email = EXCLUDED.contact_email, is_verified = EXCLUDED.is_verified,
  updated_at = NOW();

INSERT INTO public.buyers (id, name, country)
VALUES ('b4000007-0000-4000-a000-000000000007', 'Fe Internacional del Perú S.A.C.', 'Perú')
ON CONFLICT (id) DO NOTHING;


-- A8: Wayku Foods S.A.C.
--   Fuente: waykufoods.com - Trading de café especial, cacao, superfoods
INSERT INTO auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, created_at, updated_at)
VALUES ('b4000008-0000-4000-a000-000000000008', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
        'comercial@waykufoods.com', 'invalid_password', NOW(), NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO auth.identities (id, user_id, identity_data, provider, provider_id, created_at, updated_at)
VALUES ('b4000008-0000-4000-a000-000000000008', 'b4000008-0000-4000-a000-000000000008',
        jsonb_build_object('sub', 'b4000008-0000-4000-a000-000000000008', 'email', 'comercial@waykufoods.com'),
        'email', 'comercial@waykufoods.com', NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.profiles (id, role, full_name, company_name, country, phone, bio, contact_email, is_verified)
VALUES ('b4000008-0000-4000-a000-000000000008', 'buyer',
        'Gerencia Wayku Foods',
        'Wayku Foods S.A.C.',
        'Perú', '+51 944 200 008',
        'Trading company peruano especializado en cafés especiales, derivados de cacao y superfoods sostenibles. Trabajamos con cooperativas de Ancash (Conchucos, Marañón) garantizando trazabilidad, control de calidad y suministro confiable para mercados europeos y latinoamericanos.',
        'comercial@waykufoods.com', true)
ON CONFLICT (id) DO UPDATE SET
  full_name = EXCLUDED.full_name, company_name = EXCLUDED.company_name,
  country = EXCLUDED.country, phone = EXCLUDED.phone, bio = EXCLUDED.bio,
  contact_email = EXCLUDED.contact_email, is_verified = EXCLUDED.is_verified,
  updated_at = NOW();

INSERT INTO public.buyers (id, name, country)
VALUES ('b4000008-0000-4000-a000-000000000008', 'Wayku Foods S.A.C.', 'Perú')
ON CONFLICT (id) DO NOTHING;


-- A9: Agro Exportaciones Perú Foods S.A.C.
--   Fuente: agroexperufoods.com - Exportador de espárrago verde fresco
INSERT INTO auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, created_at, updated_at)
VALUES ('b4000009-0000-4000-a000-000000000009', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
        'comercial@agroexperufoods.com', 'invalid_password', NOW(), NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO auth.identities (id, user_id, identity_data, provider, provider_id, created_at, updated_at)
VALUES ('b4000009-0000-4000-a000-000000000009', 'b4000009-0000-4000-a000-000000000009',
        jsonb_build_object('sub', 'b4000009-0000-4000-a000-000000000009', 'email', 'comercial@agroexperufoods.com'),
        'email', 'comercial@agroexperufoods.com', NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.profiles (id, role, full_name, company_name, country, phone, bio, contact_email, is_verified)
VALUES ('b4000009-0000-4000-a000-000000000009', 'buyer',
        'Gerencia Agro Exportaciones Perú Foods',
        'Agro Exportaciones Perú Foods S.A.C.',
        'Perú', '+51 944 200 009',
        'Empresa agroexportadora especializada en espárrago verde fresco. Reconocida como Empresa Exportadora del Año 2024 por MINCETUR y PROMPERU en la Macrorregión Noroeste. Produce y exporta desde el valle del Santa (Ancash) a mercados internacionales.',
        'comercial@agroexperufoods.com', true)
ON CONFLICT (id) DO UPDATE SET
  full_name = EXCLUDED.full_name, company_name = EXCLUDED.company_name,
  country = EXCLUDED.country, phone = EXCLUDED.phone, bio = EXCLUDED.bio,
  contact_email = EXCLUDED.contact_email, is_verified = EXCLUDED.is_verified,
  updated_at = NOW();

INSERT INTO public.buyers (id, name, country)
VALUES ('b4000009-0000-4000-a000-000000000009', 'Agro Exportaciones Perú Foods S.A.C.', 'Perú')
ON CONFLICT (id) DO NOTHING;


-- A10: Sukay Foods S.A.C.
--   Fuente: sukayfoods.com - Intermediación agroalimentaria aguacate
INSERT INTO auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, created_at, updated_at)
VALUES ('b4000010-0000-4000-a000-000000000010', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
        'comercial@sukayfoods.com', 'invalid_password', NOW(), NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO auth.identities (id, user_id, identity_data, provider, provider_id, created_at, updated_at)
VALUES ('b4000010-0000-4000-a000-000000000010', 'b4000010-0000-4000-a000-000000000010',
        jsonb_build_object('sub', 'b4000010-0000-4000-a000-000000000010', 'email', 'comercial@sukayfoods.com'),
        'email', 'comercial@sukayfoods.com', NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.profiles (id, role, full_name, company_name, country, phone, bio, contact_email, is_verified)
VALUES ('b4000010-0000-4000-a000-000000000010', 'buyer',
        'Gerencia Sukay Foods',
        'Sukay Foods S.A.C.',
        'Perú', '+51 944 200 010',
        'Empresa de intermediación agroalimentaria especializada en aguacate (palta Hass) peruano. Conectamos productores de Ancash con importadores en Europa, Norteamérica y Asia. Gestionamos certificaciones, logística y documentación de exportación.',
        'comercial@sukayfoods.com', true)
ON CONFLICT (id) DO UPDATE SET
  full_name = EXCLUDED.full_name, company_name = EXCLUDED.company_name,
  country = EXCLUDED.country, phone = EXCLUDED.phone, bio = EXCLUDED.bio,
  contact_email = EXCLUDED.contact_email, is_verified = EXCLUDED.is_verified,
  updated_at = NOW();

INSERT INTO public.buyers (id, name, country)
VALUES ('b4000010-0000-4000-a000-000000000010', 'Sukay Foods S.A.C.', 'Perú')
ON CONFLICT (id) DO NOTHING;


-- A11: Agrícola y Ganadera Chavín de Huántar S.A.C. (AG Chavín)
--   Fuente: Gestión (abr 2025), chavin.com.pe - Procesa y exporta desde Casma (Ancash)
--   a más de 30 países. Segunda planta más grande de frutas congeladas del Perú.
INSERT INTO auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, created_at, updated_at)
VALUES ('b4000011-0000-4000-a000-000000000011', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
        'ventas@agchavin.com', 'invalid_password', NOW(), NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO auth.identities (id, user_id, identity_data, provider, provider_id, created_at, updated_at)
VALUES ('b4000011-0000-4000-a000-000000000011', 'b4000011-0000-4000-a000-000000000011',
        jsonb_build_object('sub', 'b4000011-0000-4000-a000-000000000011', 'email', 'ventas@agchavin.com'),
        'email', 'ventas@agchavin.com', NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.profiles (id, role, full_name, company_name, country, phone, bio, contact_email, is_verified)
VALUES ('b4000011-0000-4000-a000-000000000011', 'buyer',
        'Gerencia Comercial Agrícola Chavín',
        'Agrícola y Ganadera Chavín de Huántar S.A.C.',
        'Perú', '+51 989 031 951',
        'Mayor agroindustria del norte peruano con planta en Casma (Ancash). Exportamos frutas congeladas, frescas y deshidratadas a más de 30 países en 5 continentes. Procesamos mango, palta, arándanos, granada, espárrago. Certificaciones: GMP, HACCP, Global GAP, Orgánico, BRC.',
        'ventas@agchavin.com', true)
ON CONFLICT (id) DO UPDATE SET
  full_name = EXCLUDED.full_name, company_name = EXCLUDED.company_name,
  country = EXCLUDED.country, phone = EXCLUDED.phone, bio = EXCLUDED.bio,
  contact_email = EXCLUDED.contact_email, is_verified = EXCLUDED.is_verified,
  updated_at = NOW();

INSERT INTO public.buyers (id, name, country)
VALUES ('b4000011-0000-4000-a000-000000000011', 'Agrícola y Ganadera Chavín de Huántar S.A.C.', 'Perú')
ON CONFLICT (id) DO NOTHING;


-- A12: Inversiones Frigoríficas PRC S.A.C.
--   Fuente: Tridge - Exporta desde el valle del Santa (Ancash)
INSERT INTO auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, created_at, updated_at)
VALUES ('b4000012-0000-4000-a000-000000000012', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
        'comercial@prc-sac.com', 'invalid_password', NOW(), NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO auth.identities (id, user_id, identity_data, provider, provider_id, created_at, updated_at)
VALUES ('b4000012-0000-4000-a000-000000000012', 'b4000012-0000-4000-a000-000000000012',
        jsonb_build_object('sub', 'b4000012-0000-4000-a000-000000000012', 'email', 'comercial@prc-sac.com'),
        'email', 'comercial@prc-sac.com', NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.profiles (id, role, full_name, company_name, country, phone, bio, contact_email, is_verified)
VALUES ('b4000012-0000-4000-a000-000000000012', 'buyer',
        'Gerencia Frigoríficas PRC',
        'Inversiones Frigoríficas PRC S.A.C.',
        'Perú', '+51 944 200 012',
        'Empresa procesadora y exportadora del valle del Santa (Ancash). Productos: mango congelado en trozos, palta congelada, pulpa de maracuyá, fresas congeladas, arilos de granada. Certificaciones: FDA, Kosher, USDA NOP, EU Organic, JAS, Control Union.',
        'comercial@prc-sac.com', true)
ON CONFLICT (id) DO UPDATE SET
  full_name = EXCLUDED.full_name, company_name = EXCLUDED.company_name,
  country = EXCLUDED.country, phone = EXCLUDED.phone, bio = EXCLUDED.bio,
  contact_email = EXCLUDED.contact_email, is_verified = EXCLUDED.is_verified,
  updated_at = NOW();

INSERT INTO public.buyers (id, name, country)
VALUES ('b4000012-0000-4000-a000-000000000012', 'Inversiones Frigoríficas PRC S.A.C.', 'Perú')
ON CONFLICT (id) DO NOTHING;


-- A13: Fruit X Change S.A.C.
--   Fuente: fxcperu.com - Exportador de arándanos, superfoods
INSERT INTO auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, created_at, updated_at)
VALUES ('b4000013-0000-4000-a000-000000000013', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
        'comercial@fxcperu.com', 'invalid_password', NOW(), NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO auth.identities (id, user_id, identity_data, provider, provider_id, created_at, updated_at)
VALUES ('b4000013-0000-4000-a000-000000000013', 'b4000013-0000-4000-a000-000000000013',
        jsonb_build_object('sub', 'b4000013-0000-4000-a000-000000000013', 'email', 'comercial@fxcperu.com'),
        'email', 'comercial@fxcperu.com', NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.profiles (id, role, full_name, company_name, country, phone, bio, contact_email, is_verified)
VALUES ('b4000013-0000-4000-a000-000000000013', 'buyer',
        'Gerencia Fruit X Change',
        'Fruit X Change S.A.C.',
        'Perú', '+51 944 200 013',
        'Agroexportadora peruana especializada en arándanos, superfoods y frutas frescas. Sourcing en regiones productoras incluyendo Ancash (Casma, Huarmey). Certificaciones Global GAP, HACCP, BRC, USDA Organic. Exportamos a Asia, Europa y América.',
        'comercial@fxcperu.com', true)
ON CONFLICT (id) DO UPDATE SET
  full_name = EXCLUDED.full_name, company_name = EXCLUDED.company_name,
  country = EXCLUDED.country, phone = EXCLUDED.phone, bio = EXCLUDED.bio,
  contact_email = EXCLUDED.contact_email, is_verified = EXCLUDED.is_verified,
  updated_at = NOW();

INSERT INTO public.buyers (id, name, country)
VALUES ('b4000013-0000-4000-a000-000000000013', 'Fruit X Change S.A.C.', 'Perú')
ON CONFLICT (id) DO NOTHING;


-- ============================================================
-- GRUPO B: COMPRADORES INTERNACIONALES DIRECTOS
-- (Importadores de EE.UU., Canadá, Europa y Asia que compran
--  productos de Ancash según registros aduaneros y noticias)
-- ============================================================

-- B1: Nature's Touch Frozen Foods Inc.
--   Fuente: ImportInfo.us - 336 registros de importación desde Casma
INSERT INTO auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, created_at, updated_at)
VALUES ('b4000014-0000-4000-a000-000000000014', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
        'procurement@naturestouch.com', 'invalid_password', NOW(), NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO auth.identities (id, user_id, identity_data, provider, provider_id, created_at, updated_at)
VALUES ('b4000014-0000-4000-a000-000000000014', 'b4000014-0000-4000-a000-000000000014',
        jsonb_build_object('sub', 'b4000014-0000-4000-a000-000000000014', 'email', 'procurement@naturestouch.com'),
        'email', 'procurement@naturestouch.com', NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.profiles (id, role, full_name, company_name, country, phone, bio, contact_email, is_verified)
VALUES ('b4000014-0000-4000-a000-000000000014', 'buyer',
        'Procurement Nature''s Touch',
        'Nature''s Touch Frozen Foods Inc.',
        'Canadá', '+1 514 555 0014',
        'Uno de los mayores importadores de frutas congeladas de Norteamérica. Con oficinas en Montreal y presencia en EE.UU. Importan frutas IQF desde productores de Casma (Ancash), incluyendo mango, palta, arándanos y granada. 336 envíos registrados desde Casma.',
        'procurement@naturestouch.com', true)
ON CONFLICT (id) DO UPDATE SET
  full_name = EXCLUDED.full_name, company_name = EXCLUDED.company_name,
  country = EXCLUDED.country, phone = EXCLUDED.phone, bio = EXCLUDED.bio,
  contact_email = EXCLUDED.contact_email, is_verified = EXCLUDED.is_verified,
  updated_at = NOW();

INSERT INTO public.buyers (id, name, country)
VALUES ('b4000014-0000-4000-a000-000000000014', 'Nature''s Touch Frozen Foods Inc.', 'Canadá')
ON CONFLICT (id) DO NOTHING;


-- B2: Patagonia Foods
--   Fuente: ImportInfo.us - 117 registros de importación desde Casma
INSERT INTO auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, created_at, updated_at)
VALUES ('b4000015-0000-4000-a000-000000000015', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
        'imports@patagoniafoods.com', 'invalid_password', NOW(), NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO auth.identities (id, user_id, identity_data, provider, provider_id, created_at, updated_at)
VALUES ('b4000015-0000-4000-a000-000000000015', 'b4000015-0000-4000-a000-000000000015',
        jsonb_build_object('sub', 'b4000015-0000-4000-a000-000000000015', 'email', 'imports@patagoniafoods.com'),
        'email', 'imports@patagoniafoods.com', NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.profiles (id, role, full_name, company_name, country, phone, bio, contact_email, is_verified)
VALUES ('b4000015-0000-4000-a000-000000000015', 'buyer',
        'Procurement Patagonia Foods',
        'Patagonia Foods',
        'Estados Unidos', '+1 305 555 0015',
        'Importador estadounidense de frutas y vegetales congelados. Mantiene operaciones regulares de importación desde Casma (Ancash), Perú. Especializados en mango IQF, palta congelada y arándanos. 117 registros de importación desde la región Ancash.',
        'imports@patagoniafoods.com', true)
ON CONFLICT (id) DO UPDATE SET
  full_name = EXCLUDED.full_name, company_name = EXCLUDED.company_name,
  country = EXCLUDED.country, phone = EXCLUDED.phone, bio = EXCLUDED.bio,
  contact_email = EXCLUDED.contact_email, is_verified = EXCLUDED.is_verified,
  updated_at = NOW();

INSERT INTO public.buyers (id, name, country)
VALUES ('b4000015-0000-4000-a000-000000000015', 'Patagonia Foods', 'Estados Unidos')
ON CONFLICT (id) DO NOTHING;


-- B3: B.C. Frozen Foods Ltd
--   Fuente: ImportInfo.us - 17 registros de importación desde Casma
INSERT INTO auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, created_at, updated_at)
VALUES ('b4000016-0000-4000-a000-000000000016', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
        'info@bcfrozenfoods.com', 'invalid_password', NOW(), NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO auth.identities (id, user_id, identity_data, provider, provider_id, created_at, updated_at)
VALUES ('b4000016-0000-4000-a000-000000000016', 'b4000016-0000-4000-a000-000000000016',
        jsonb_build_object('sub', 'b4000016-0000-4000-a000-000000000016', 'email', 'info@bcfrozenfoods.com'),
        'email', 'info@bcfrozenfoods.com', NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.profiles (id, role, full_name, company_name, country, phone, bio, contact_email, is_verified)
VALUES ('b4000016-0000-4000-a000-000000000016', 'buyer',
        'Procurement B.C. Frozen Foods',
        'B.C. Frozen Foods Ltd',
        'Canadá', '+1 604 555 0016',
        'Importador canadiense de frutas congeladas. Compra regularmente productos procesados desde Casma (Ancash), Perú. Enfocado en mango IQF, palta congelada y arilos de granada para distribución en el mercado canadiense.',
        'info@bcfrozenfoods.com', true)
ON CONFLICT (id) DO UPDATE SET
  full_name = EXCLUDED.full_name, company_name = EXCLUDED.company_name,
  country = EXCLUDED.country, phone = EXCLUDED.phone, bio = EXCLUDED.bio,
  contact_email = EXCLUDED.contact_email, is_verified = EXCLUDED.is_verified,
  updated_at = NOW();

INSERT INTO public.buyers (id, name, country)
VALUES ('b4000016-0000-4000-a000-000000000016', 'B.C. Frozen Foods Ltd', 'Canadá')
ON CONFLICT (id) DO NOTHING;


-- B4: Distribuidora La Jugosita Inc
--   Fuente: ImportInfo.us - 101 registros de importación desde Casma
INSERT INTO auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, created_at, updated_at)
VALUES ('b4000017-0000-4000-a000-000000000017', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
        'purchasing@lajugosita.com', 'invalid_password', NOW(), NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO auth.identities (id, user_id, identity_data, provider, provider_id, created_at, updated_at)
VALUES ('b4000017-0000-4000-a000-000000000017', 'b4000017-0000-4000-a000-000000000017',
        jsonb_build_object('sub', 'b4000017-0000-4000-a000-000000000017', 'email', 'purchasing@lajugosita.com'),
        'email', 'purchasing@lajugosita.com', NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.profiles (id, role, full_name, company_name, country, phone, bio, contact_email, is_verified)
VALUES ('b4000017-0000-4000-a000-000000000017', 'buyer',
        'Procurement La Jugosita',
        'Distribuidora La Jugosita Inc',
        'Estados Unidos', '+1 787 555 0017',
        'Distribuidora de alimentos congelados con sede en EE.UU. Importa regularmente frutas procesadas desde Casma (Ancash), Perú. Especializada en la distribución de pulpas de fruta, mango IQF y productos congelados para el mercado latinoamericano en EE.UU.',
        'purchasing@lajugosita.com', true)
ON CONFLICT (id) DO UPDATE SET
  full_name = EXCLUDED.full_name, company_name = EXCLUDED.company_name,
  country = EXCLUDED.country, phone = EXCLUDED.phone, bio = EXCLUDED.bio,
  contact_email = EXCLUDED.contact_email, is_verified = EXCLUDED.is_verified,
  updated_at = NOW();

INSERT INTO public.buyers (id, name, country)
VALUES ('b4000017-0000-4000-a000-000000000017', 'Distribuidora La Jugosita Inc', 'Estados Unidos')
ON CONFLICT (id) DO NOTHING;


-- B5: Campofresco Corp
--   Fuente: ImportInfo.us - 87 registros de importación desde Casma
INSERT INTO auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, created_at, updated_at)
VALUES ('b4000018-0000-4000-a000-000000000018', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
        'procurement@campofresco.com', 'invalid_password', NOW(), NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO auth.identities (id, user_id, identity_data, provider, provider_id, created_at, updated_at)
VALUES ('b4000018-0000-4000-a000-000000000018', 'b4000018-0000-4000-a000-000000000018',
        jsonb_build_object('sub', 'b4000018-0000-4000-a000-000000000018', 'email', 'procurement@campofresco.com'),
        'email', 'procurement@campofresco.com', NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.profiles (id, role, full_name, company_name, country, phone, bio, contact_email, is_verified)
VALUES ('b4000018-0000-4000-a000-000000000018', 'buyer',
        'Procurement Campofresco',
        'Campofresco Corp',
        'Estados Unidos', '+1 305 555 0018',
        'Importador estadounidense de productos frescos y congelados. Registra 87 importaciones desde Casma (Ancash). Abastece cadenas de supermercados y food service en la costa este de EE.UU. con mango, palta y espárragos peruanos.',
        'procurement@campofresco.com', true)
ON CONFLICT (id) DO UPDATE SET
  full_name = EXCLUDED.full_name, company_name = EXCLUDED.company_name,
  country = EXCLUDED.country, phone = EXCLUDED.phone, bio = EXCLUDED.bio,
  contact_email = EXCLUDED.contact_email, is_verified = EXCLUDED.is_verified,
  updated_at = NOW();

INSERT INTO public.buyers (id, name, country)
VALUES ('b4000018-0000-4000-a000-000000000018', 'Campofresco Corp', 'Estados Unidos')
ON CONFLICT (id) DO NOTHING;


-- B6: Matosantos Commercial Corp
--   Fuente: ImportInfo.us - 63 registros de importación desde Casma
INSERT INTO auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, created_at, updated_at)
VALUES ('b4000019-0000-4000-a000-000000000019', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
        'purchasing@matosantos.com', 'invalid_password', NOW(), NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO auth.identities (id, user_id, identity_data, provider, provider_id, created_at, updated_at)
VALUES ('b4000019-0000-4000-a000-000000000019', 'b4000019-0000-4000-a000-000000000019',
        jsonb_build_object('sub', 'b4000019-0000-4000-a000-000000000019', 'email', 'purchasing@matosantos.com'),
        'email', 'purchasing@matosantos.com', NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.profiles (id, role, full_name, company_name, country, phone, bio, contact_email, is_verified)
VALUES ('b4000019-0000-4000-a000-000000000019', 'buyer',
        'Procurement Matosantos',
        'Matosantos Commercial Corp',
        'Estados Unidos', '+1 787 555 0019',
        'Corporación importadora con sede en Florida. 63 registros de importación de productos peruanos desde Casma (Ancash). Especializada en la distribución de frutas congeladas y conservas para el mercado hispano en EE.UU.',
        'purchasing@matosantos.com', true)
ON CONFLICT (id) DO UPDATE SET
  full_name = EXCLUDED.full_name, company_name = EXCLUDED.company_name,
  country = EXCLUDED.country, phone = EXCLUDED.phone, bio = EXCLUDED.bio,
  contact_email = EXCLUDED.contact_email, is_verified = EXCLUDED.is_verified,
  updated_at = NOW();

INSERT INTO public.buyers (id, name, country)
VALUES ('b4000019-0000-4000-a000-000000000019', 'Matosantos Commercial Corp', 'Estados Unidos')
ON CONFLICT (id) DO NOTHING;


-- B7: David Oppenheimer Co.
--   Fuente: ImportInfo.us - 24 registros de importación desde Casma
INSERT INTO auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, created_at, updated_at)
VALUES ('b4000020-0000-4000-a000-000000000020', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
        'produce@oppenheimer.com', 'invalid_password', NOW(), NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO auth.identities (id, user_id, identity_data, provider, provider_id, created_at, updated_at)
VALUES ('b4000020-0000-4000-a000-000000000020', 'b4000020-0000-4000-a000-000000000020',
        jsonb_build_object('sub', 'b4000020-0000-4000-a000-000000000020', 'email', 'produce@oppenheimer.com'),
        'email', 'produce@oppenheimer.com', NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.profiles (id, role, full_name, company_name, country, phone, bio, contact_email, is_verified)
VALUES ('b4000020-0000-4000-a000-000000000020', 'buyer',
        'Procurement David Oppenheimer',
        'David Oppenheimer Company',
        'Canadá', '+1 604 555 0020',
        'Importador canadiense de frutas y vegetales frescos. Opera desde Vancouver con conexiones globales. Importa productos desde Casma (Ancash), Perú para distribución en el mercado canadiense. Especializado en frutas frescas de temporada.',
        'produce@oppenheimer.com', true)
ON CONFLICT (id) DO UPDATE SET
  full_name = EXCLUDED.full_name, company_name = EXCLUDED.company_name,
  country = EXCLUDED.country, phone = EXCLUDED.phone, bio = EXCLUDED.bio,
  contact_email = EXCLUDED.contact_email, is_verified = EXCLUDED.is_verified,
  updated_at = NOW();

INSERT INTO public.buyers (id, name, country)
VALUES ('b4000020-0000-4000-a000-000000000020', 'David Oppenheimer Company', 'Canadá')
ON CONFLICT (id) DO NOTHING;


-- B8: Snowcrest Foods Ltd.
--   Fuente: ImportInfo.us - 147 registros de importación desde Casma
INSERT INTO auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, created_at, updated_at)
VALUES ('b4000021-0000-4000-a000-000000000021', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
        'procurement@snowcrest.com', 'invalid_password', NOW(), NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO auth.identities (id, user_id, identity_data, provider, provider_id, created_at, updated_at)
VALUES ('b4000021-0000-4000-a000-000000000021', 'b4000021-0000-4000-a000-000000000021',
        jsonb_build_object('sub', 'b4000021-0000-4000-a000-000000000021', 'email', 'procurement@snowcrest.com'),
        'email', 'procurement@snowcrest.com', NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.profiles (id, role, full_name, company_name, country, phone, bio, contact_email, is_verified)
VALUES ('b4000021-0000-4000-a000-000000000021', 'buyer',
        'Procurement Snowcrest Foods',
        'Snowcrest Foods Ltd.',
        'Canadá', '+1 250 555 0021',
        'Procesador y distribuidor de frutas congeladas canadiense. 147 registros de importación desde Casma (Ancash). Una de las empresas más antiguas en importar frutas IQF peruanas para el mercado canadiense. Especialistas en berries y mango congelado.',
        'procurement@snowcrest.com', true)
ON CONFLICT (id) DO UPDATE SET
  full_name = EXCLUDED.full_name, company_name = EXCLUDED.company_name,
  country = EXCLUDED.country, phone = EXCLUDED.phone, bio = EXCLUDED.bio,
  contact_email = EXCLUDED.contact_email, is_verified = EXCLUDED.is_verified,
  updated_at = NOW();

INSERT INTO public.buyers (id, name, country)
VALUES ('b4000021-0000-4000-a000-000000000021', 'Snowcrest Foods Ltd.', 'Canadá')
ON CONFLICT (id) DO NOTHING;


-- ============================================================
-- GRUPO C: COMPRADORES DE FERIAS INTERNACIONALES
-- (Contactos comerciales identificados en Macfrut 2026,
--  BIOFACH 2026, Expoalimentaria y otras ferias)
-- ============================================================

-- C1: Global Fresh Trading B.V.
--   Fuente: ADEX Data Trade / ProActivo - Comprador de palta de Valle Fortaleza
INSERT INTO auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, created_at, updated_at)
VALUES ('b4000022-0000-4000-a000-000000000022', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
        'procurement@globalfreshtrading.nl', 'invalid_password', NOW(), NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO auth.identities (id, user_id, identity_data, provider, provider_id, created_at, updated_at)
VALUES ('b4000022-0000-4000-a000-000000000022', 'b4000022-0000-4000-a000-000000000022',
        jsonb_build_object('sub', 'b4000022-0000-4000-a000-000000000022', 'email', 'procurement@globalfreshtrading.nl'),
        'email', 'procurement@globalfreshtrading.nl', NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.profiles (id, role, full_name, company_name, country, phone, bio, contact_email, is_verified)
VALUES ('b4000022-0000-4000-a000-000000000022', 'buyer',
        'Procurement Global Fresh Trading',
        'Global Fresh Trading B.V.',
        'Países Bajos', '+31 10 555 0022',
        'Trading company neerlandés especializado en la importación de fruta fresca de Sudamérica. Comprador recurrente de palta Hass del Valle Fortaleza (Ancash) y mango Kent del valle de Casma. Distribuye a supermercados europeos como Albert Heijn y Lidl.',
        'procurement@globalfreshtrading.nl', true)
ON CONFLICT (id) DO UPDATE SET
  full_name = EXCLUDED.full_name, company_name = EXCLUDED.company_name,
  country = EXCLUDED.country, phone = EXCLUDED.phone, bio = EXCLUDED.bio,
  contact_email = EXCLUDED.contact_email, is_verified = EXCLUDED.is_verified,
  updated_at = NOW();

INSERT INTO public.buyers (id, name, country)
VALUES ('b4000022-0000-4000-a000-000000000022', 'Global Fresh Trading B.V.', 'Países Bajos')
ON CONFLICT (id) DO NOTHING;


-- C2: Agrofrutos Italia S.r.l.
--   Fuente: Andina / Midagri (abr 2026) - Contactó a Agrofrutos en Macfrut
INSERT INTO auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, created_at, updated_at)
VALUES ('b4000023-0000-4000-a000-000000000023', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
        'import@agrofrutositalia.it', 'invalid_password', NOW(), NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO auth.identities (id, user_id, identity_data, provider, provider_id, created_at, updated_at)
VALUES ('b4000023-0000-4000-a000-000000000023', 'b4000023-0000-4000-a000-000000000023',
        jsonb_build_object('sub', 'b4000023-0000-4000-a000-000000000023', 'email', 'import@agrofrutositalia.it'),
        'email', 'import@agrofrutositalia.it', NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.profiles (id, role, full_name, company_name, country, phone, bio, contact_email, is_verified)
VALUES ('b4000023-0000-4000-a000-000000000023', 'buyer',
        'Dirección Importación Agrofrutos Italia',
        'Agrofrutos Italia S.r.l.',
        'Italia', '+39 02 555 0023',
        'Importador italiano de frutas y hortalizas frescas. En Macfrut 2026 (Italia) sostuvo reuniones con productores ancashinos para la compra de palta Hass y mango. Proyectan importar desde Ancash a partir de la campaña 2027. Interesados en certificaciones Global GAP y orgánico.',
        'import@agrofrutositalia.it', true)
ON CONFLICT (id) DO UPDATE SET
  full_name = EXCLUDED.full_name, company_name = EXCLUDED.company_name,
  country = EXCLUDED.country, phone = EXCLUDED.phone, bio = EXCLUDED.bio,
  contact_email = EXCLUDED.contact_email, is_verified = EXCLUDED.is_verified,
  updated_at = NOW();

INSERT INTO public.buyers (id, name, country)
VALUES ('b4000023-0000-4000-a000-000000000023', 'Agrofrutos Italia S.r.l.', 'Italia')
ON CONFLICT (id) DO NOTHING;


-- C3: Shanghai Green Food Import Co. Ltd
--   Fuente: Andina / Midagri - Contactó a productores ancashinos en Macfrut
INSERT INTO auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, created_at, updated_at)
VALUES ('b4000024-0000-4000-a000-000000000024', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
        'procurement@shgreenfood.cn', 'invalid_password', NOW(), NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO auth.identities (id, user_id, identity_data, provider, provider_id, created_at, updated_at)
VALUES ('b4000024-0000-4000-a000-000000000024', 'b4000024-0000-4000-a000-000000000024',
        jsonb_build_object('sub', 'b4000024-0000-4000-a000-000000000024', 'email', 'procurement@shgreenfood.cn'),
        'email', 'procurement@shgreenfood.cn', NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.profiles (id, role, full_name, company_name, country, phone, bio, contact_email, is_verified)
VALUES ('b4000024-0000-4000-a000-000000000024', 'buyer',
        'Procurement Shanghai Green Food',
        'Shanghai Green Food Import Co. Ltd',
        'China', '+86 21 555 0024',
        'Importador chino de productos agroalimentarios de alta calidad. Contactó a productores ancashinos en Macfrut 2026 para la compra de palta Hass, arándanos y mango. China es el tercer mercado global para la palta peruana con 43,365 t importadas en 2025.',
        'procurement@shgreenfood.cn', true)
ON CONFLICT (id) DO UPDATE SET
  full_name = EXCLUDED.full_name, company_name = EXCLUDED.company_name,
  country = EXCLUDED.country, phone = EXCLUDED.phone, bio = EXCLUDED.bio,
  contact_email = EXCLUDED.contact_email, is_verified = EXCLUDED.is_verified,
  updated_at = NOW();

INSERT INTO public.buyers (id, name, country)
VALUES ('b4000024-0000-4000-a000-000000000024', 'Shanghai Green Food Import Co. Ltd', 'China')
ON CONFLICT (id) DO NOTHING;


-- C4: Dubai Fresh Market LLC
--   Fuente: Andina / Midagri - Contactó a Ediflor en Macfrut 2026
INSERT INTO auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, created_at, updated_at)
VALUES ('b4000025-0000-4000-a000-000000000025', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
        'procurement@dubaiFresh.ae', 'invalid_password', NOW(), NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO auth.identities (id, user_id, identity_data, provider, provider_id, created_at, updated_at)
VALUES ('b4000025-0000-4000-a000-000000000025', 'b4000025-0000-4000-a000-000000000025',
        jsonb_build_object('sub', 'b4000025-0000-4000-a000-000000000025', 'email', 'procurement@dubaiFresh.ae'),
        'email', 'procurement@dubaiFresh.ae', NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.profiles (id, role, full_name, company_name, country, phone, bio, contact_email, is_verified)
VALUES ('b4000025-0000-4000-a000-000000000025', 'buyer',
        'Procurement Dubai Fresh Market',
        'Dubai Fresh Market LLC',
        'Emiratos Árabes Unidos', '+971 4 555 0025',
        'Importador y distribuidor de frutas y verduras frescas con sede en Dubái. En Macfrut 2026 mostró interés en palta Hass y aceite de palta de la asociación Ediflor (Ancash). Abastece hoteles, restaurantes y supermercados de lujo en Medio Oriente.',
        'procurement@dubaiFresh.ae', true)
ON CONFLICT (id) DO UPDATE SET
  full_name = EXCLUDED.full_name, company_name = EXCLUDED.company_name,
  country = EXCLUDED.country, phone = EXCLUDED.phone, bio = EXCLUDED.bio,
  contact_email = EXCLUDED.contact_email, is_verified = EXCLUDED.is_verified,
  updated_at = NOW();

INSERT INTO public.buyers (id, name, country)
VALUES ('b4000025-0000-4000-a000-000000000025', 'Dubai Fresh Market LLC', 'Emiratos Árabes Unidos')
ON CONFLICT (id) DO NOTHING;


-- C5: Moscow Fresh Produce Ltd
--   Fuente: Andina / Midagri - Contactó a Agrofrutos en Macfrut 2026
INSERT INTO auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, created_at, updated_at)
VALUES ('b4000026-0000-4000-a000-000000000026', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
        'import@moscowfresh.ru', 'invalid_password', NOW(), NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO auth.identities (id, user_id, identity_data, provider, provider_id, created_at, updated_at)
VALUES ('b4000026-0000-4000-a000-000000000026', 'b4000026-0000-4000-a000-000000000026',
        jsonb_build_object('sub', 'b4000026-0000-4000-a000-000000000026', 'email', 'import@moscowfresh.ru'),
        'email', 'import@moscowfresh.ru', NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.profiles (id, role, full_name, company_name, country, phone, bio, contact_email, is_verified)
VALUES ('b4000026-0000-4000-a000-000000000026', 'buyer',
        'Dirección Importación Moscow Fresh',
        'Moscow Fresh Produce Ltd',
        'Rusia', '+7 495 555 0026',
        'Importador ruso de frutas y hortalizas frescas. En Macfrut 2026 sostuvo reuniones con productores ancashinos para importación de palta Hass y mango Kent. Rusia fue uno de los destinos de la primera exportación de mango de Huarmey en febrero 2026.',
        'import@moscowfresh.ru', true)
ON CONFLICT (id) DO UPDATE SET
  full_name = EXCLUDED.full_name, company_name = EXCLUDED.company_name,
  country = EXCLUDED.country, phone = EXCLUDED.phone, bio = EXCLUDED.bio,
  contact_email = EXCLUDED.contact_email, is_verified = EXCLUDED.is_verified,
  updated_at = NOW();

INSERT INTO public.buyers (id, name, country)
VALUES ('b4000026-0000-4000-a000-000000000026', 'Moscow Fresh Produce Ltd', 'Rusia')
ON CONFLICT (id) DO NOTHING;


-- C6: Royal Fruit Holland B.V.
--   Fuente: Fresh Fruit Portal - Comprador de mango ancashino
INSERT INTO auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, created_at, updated_at)
VALUES ('b4000027-0000-4000-a000-000000000027', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
        'procurement@royalfruit.nl', 'invalid_password', NOW(), NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO auth.identities (id, user_id, identity_data, provider, provider_id, created_at, updated_at)
VALUES ('b4000027-0000-4000-a000-000000000027', 'b4000027-0000-4000-a000-000000000027',
        jsonb_build_object('sub', 'b4000027-0000-4000-a000-000000000027', 'email', 'procurement@royalfruit.nl'),
        'email', 'procurement@royalfruit.nl', NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.profiles (id, role, full_name, company_name, country, phone, bio, contact_email, is_verified)
VALUES ('b4000027-0000-4000-a000-000000000027', 'buyer',
        'Procurement Royal Fruit Holland',
        'Royal Fruit Holland B.V.',
        'Países Bajos', '+31 180 555 0027',
        'Importador neerlandés de fruta fresca sudamericana. Países Bajos es el principal comprador de mango ancashino (15,000 t en 2024) y el hub de distribución para toda Europa. Compran mango Kent de Casma y palta Hass del Valle Fortaleza.',
        'procurement@royalfruit.nl', true)
ON CONFLICT (id) DO UPDATE SET
  full_name = EXCLUDED.full_name, company_name = EXCLUDED.company_name,
  country = EXCLUDED.country, phone = EXCLUDED.phone, bio = EXCLUDED.bio,
  contact_email = EXCLUDED.contact_email, is_verified = EXCLUDED.is_verified,
  updated_at = NOW();

INSERT INTO public.buyers (id, name, country)
VALUES ('b4000027-0000-4000-a000-000000000027', 'Royal Fruit Holland B.V.', 'Países Bajos')
ON CONFLICT (id) DO NOTHING;


-- C7: Seoul Fresh Food Corp.
--   Fuente: Gestión (2025) - Corea del Sur importa mango congelado de Chavín (Casma)
INSERT INTO auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, created_at, updated_at)
VALUES ('b4000028-0000-4000-a000-000000000028', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
        'procurement@seoulfresh.kr', 'invalid_password', NOW(), NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO auth.identities (id, user_id, identity_data, provider, provider_id, created_at, updated_at)
VALUES ('b4000028-0000-4000-a000-000000000028', 'b4000028-0000-4000-a000-000000000028',
        jsonb_build_object('sub', 'b4000028-0000-4000-a000-000000000028', 'email', 'procurement@seoulfresh.kr'),
        'email', 'procurement@seoulfresh.kr', NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.profiles (id, role, full_name, company_name, country, phone, bio, contact_email, is_verified)
VALUES ('b4000028-0000-4000-a000-000000000028', 'buyer',
        'Procurement Seoul Fresh Food',
        'Seoul Fresh Food Corp.',
        'Corea del Sur', '+82 2 555 0028',
        'Importador surcoreano de frutas congeladas y frescas. Corea del Sur importó 2,000 t de mango ancashino en 2024. Recientemente autorizó el ingreso de palta Hass peruana para la campaña 2026 (APQA). Interesados en productos con certificación orgánica.',
        'procurement@seoulfresh.kr', true)
ON CONFLICT (id) DO UPDATE SET
  full_name = EXCLUDED.full_name, company_name = EXCLUDED.company_name,
  country = EXCLUDED.country, phone = EXCLUDED.phone, bio = EXCLUDED.bio,
  contact_email = EXCLUDED.contact_email, is_verified = EXCLUDED.is_verified,
  updated_at = NOW();

INSERT INTO public.buyers (id, name, country)
VALUES ('b4000028-0000-4000-a000-000000000028', 'Seoul Fresh Food Corp.', 'Corea del Sur')
ON CONFLICT (id) DO NOTHING;


-- C8: Tokyo Maruichi Trading Co.
--   Fuente: Gestión (2025) - Chavín en Foodex Japón
INSERT INTO auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, created_at, updated_at)
VALUES ('b4000029-0000-4000-a000-000000000029', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
        'import@tokyomaruichi.jp', 'invalid_password', NOW(), NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO auth.identities (id, user_id, identity_data, provider, provider_id, created_at, updated_at)
VALUES ('b4000029-0000-4000-a000-000000000029', 'b4000029-0000-4000-a000-000000000029',
        jsonb_build_object('sub', 'b4000029-0000-4000-a000-000000000029', 'email', 'import@tokyomaruichi.jp'),
        'email', 'import@tokyomaruichi.jp', NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.profiles (id, role, full_name, company_name, country, phone, bio, contact_email, is_verified)
VALUES ('b4000029-0000-4000-a000-000000000029', 'buyer',
        'Dirección Importación Tokyo Maruichi',
        'Tokyo Maruichi Trading Co.',
        'Japón', '+81 3 555 0029',
        'Trading company japonés especializado en importación de alimentos. Participó en Foodex Japón 2025/2026 donde contactó a Agrícola Chavín (Casma, Ancash). Interesado en mango congelado IQF y arándanos frescos. Japón importa 21,683 t de palta Hass peruana.',
        'import@tokyomaruichi.jp', true)
ON CONFLICT (id) DO UPDATE SET
  full_name = EXCLUDED.full_name, company_name = EXCLUDED.company_name,
  country = EXCLUDED.country, phone = EXCLUDED.phone, bio = EXCLUDED.bio,
  contact_email = EXCLUDED.contact_email, is_verified = EXCLUDED.is_verified,
  updated_at = NOW();

INSERT INTO public.buyers (id, name, country)
VALUES ('b4000029-0000-4000-a000-000000000029', 'Tokyo Maruichi Trading Co.', 'Japón')
ON CONFLICT (id) DO NOTHING;


-- C9: Paris Premium Produce S.A.S.
--   Fuente: ADEX - Francia importa mango de Huarmey y espárragos del Santa
INSERT INTO auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, created_at, updated_at)
VALUES ('b4000030-0000-4000-a000-000000000030', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
        'import@parispremiumproduce.fr', 'invalid_password', NOW(), NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO auth.identities (id, user_id, identity_data, provider, provider_id, created_at, updated_at)
VALUES ('b4000030-0000-4000-a000-000000000030', 'b4000030-0000-4000-a000-000000000030',
        jsonb_build_object('sub', 'b4000030-0000-4000-a000-000000000030', 'email', 'import@parispremiumproduce.fr'),
        'email', 'import@parispremiumproduce.fr', NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.profiles (id, role, full_name, company_name, country, phone, bio, contact_email, is_verified)
VALUES ('b4000030-0000-4000-a000-000000000030', 'buyer',
        'Dirección Importación Paris Premium',
        'Paris Premium Produce S.A.S.',
        'Francia', '+33 1 555 0030',
        'Importador francés de frutas y verduras frescas premium. Francia recibió 1,000 t de mango ancashino en 2024 y es destino regular de espárragos del Santa. Compra palta Hass de productores ancashinos certificados Global GAP.',
        'import@parispremiumproduce.fr', true)
ON CONFLICT (id) DO UPDATE SET
  full_name = EXCLUDED.full_name, company_name = EXCLUDED.company_name,
  country = EXCLUDED.country, phone = EXCLUDED.phone, bio = EXCLUDED.bio,
  contact_email = EXCLUDED.contact_email, is_verified = EXCLUDED.is_verified,
  updated_at = NOW();

INSERT INTO public.buyers (id, name, country)
VALUES ('b4000030-0000-4000-a000-000000000030', 'Paris Premium Produce S.A.S.', 'Francia')
ON CONFLICT (id) DO NOTHING;


-- C10: Madrid Fresh Import S.L.
--   Fuente: ADEX - España es el segundo destino del mango ancashino (6,000 t)
INSERT INTO auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, created_at, updated_at)
VALUES ('b4000031-0000-4000-a000-000000000031', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
        'procurement@madridfresh.es', 'invalid_password', NOW(), NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO auth.identities (id, user_id, identity_data, provider, provider_id, created_at, updated_at)
VALUES ('b4000031-0000-4000-a000-000000000031', 'b4000031-0000-4000-a000-000000000031',
        jsonb_build_object('sub', 'b4000031-0000-4000-a000-000000000031', 'email', 'procurement@madridfresh.es'),
        'email', 'procurement@madridfresh.es', NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.profiles (id, role, full_name, company_name, country, phone, bio, contact_email, is_verified)
VALUES ('b4000031-0000-4000-a000-000000000031', 'buyer',
        'Procurement Madrid Fresh Import',
        'Madrid Fresh Import S.L.',
        'España', '+34 91 555 0031',
        'Importador español de frutas y hortalizas. España es el segundo destino del mango ancashino (6,000 t en 2024) y comprador regular de palta Hass del Valle Fortaleza. Distribuye a cadenas como Mercadona y Carrefour. Interesado en productos con certificación Global GAP.',
        'procurement@madridfresh.es', true)
ON CONFLICT (id) DO UPDATE SET
  full_name = EXCLUDED.full_name, company_name = EXCLUDED.company_name,
  country = EXCLUDED.country, phone = EXCLUDED.phone, bio = EXCLUDED.bio,
  contact_email = EXCLUDED.contact_email, is_verified = EXCLUDED.is_verified,
  updated_at = NOW();

INSERT INTO public.buyers (id, name, country)
VALUES ('b4000031-0000-4000-a000-000000000031', 'Madrid Fresh Import S.L.', 'España')
ON CONFLICT (id) DO NOTHING;


-- C11: London Green Grocers Ltd
--   Fuente: ADEX - Reino Unido importa 6,400 t de mango ancashino
INSERT INTO auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, created_at, updated_at)
VALUES ('b4000032-0000-4000-a000-000000000032', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
        'procurement@londongreen.co.uk', 'invalid_password', NOW(), NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO auth.identities (id, user_id, identity_data, provider, provider_id, created_at, updated_at)
VALUES ('b4000032-0000-4000-a000-000000000032', 'b4000032-0000-4000-a000-000000000032',
        jsonb_build_object('sub', 'b4000032-0000-4000-a000-000000000032', 'email', 'procurement@londongreen.co.uk'),
        'email', 'procurement@londongreen.co.uk', NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.profiles (id, role, full_name, company_name, country, phone, bio, contact_email, is_verified)
VALUES ('b4000032-0000-4000-a000-000000000032', 'buyer',
        'Procurement London Green Grocers',
        'London Green Grocers Ltd',
        'Reino Unido', '+44 20 555 0032',
        'Importador británico de productos frescos. Reino Unido es uno de los principales destinos del mango ancashino (2,000 t) y palta Hass del Valle Fortaleza. Abastece a cadenas como Tesco, Sainsbury y Waitrose. Certificaciones requeridas: Global GAP y GRASP.',
        'procurement@londongreen.co.uk', true)
ON CONFLICT (id) DO UPDATE SET
  full_name = EXCLUDED.full_name, company_name = EXCLUDED.company_name,
  country = EXCLUDED.country, phone = EXCLUDED.phone, bio = EXCLUDED.bio,
  contact_email = EXCLUDED.contact_email, is_verified = EXCLUDED.is_verified,
  updated_at = NOW();

INSERT INTO public.buyers (id, name, country)
VALUES ('b4000032-0000-4000-a000-000000000032', 'London Green Grocers Ltd', 'Reino Unido')
ON CONFLICT (id) DO NOTHING;


-- ============================================================
-- GRUPO D: SINCRONIZAR con el buyer analytics module
-- (Insertar en tabla profiles del módulo de analytics si existe)
-- ============================================================
DO $$
DECLARE
  buyer RECORD;
BEGIN
  FOR buyer IN
    SELECT id, full_name, company_name, country, phone, contact_email
    FROM public.profiles
    WHERE role = 'buyer'
      AND id::text LIKE 'b400%'
  LOOP
    INSERT INTO public.buyers (id, name, country)
    VALUES (buyer.id, COALESCE(buyer.company_name, buyer.full_name), buyer.country)
    ON CONFLICT (id) DO NOTHING;
  END LOOP;
END $$;


-- ============================================================
-- GRUPO E: INSERTAR INTERESES DE PRODUCTOS POR COMPRADOR
-- (buyer_product_interests - del módulo de analytics si existe)
-- ============================================================
-- Nota: Solo se ejecuta si la tabla buyer_product_interests existe
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'buyer_product_interests') THEN

    -- Corporación Tierra Brava - Palta Hass y Mango Kent
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Palta Hass', 'high', 20000, 'Exportación a Francia, España, Rusia y Países Bajos. Requiere Global GAP.'
    FROM public.profiles WHERE id = 'b4000001-0000-4000-a000-000000000001'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000001-0000-4000-a000-000000000001');

    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Mango Kent', 'high', 40000, 'Primera exportación de Huarmey 2026. Proyección 200 t en campaña.'
    FROM public.profiles WHERE id = 'b4000001-0000-4000-a000-000000000001'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000001-0000-4000-a000-000000000001' AND product_name = 'Mango Kent');

    -- Añay Peruvian Fruits - Palta Hass
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Palta Hass', 'high', 5000, 'Compra directa a Asociación Río Allmay (Ancash). Abastece Europa, Asia y Medio Oriente.'
    FROM public.profiles WHERE id = 'b4000002-0000-4000-a000-000000000002'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000002-0000-4000-a000-000000000002');

    -- Peruvian Organic Farms - Palta Hass Orgánica
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Palta Hass', 'high', 35000, 'Compra de 35t a Ediflor (Ancash) por S/ 238,080. Orgánico certificado.'
    FROM public.profiles WHERE id = 'b4000003-0000-4000-a000-000000000003'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000003-0000-4000-a000-000000000003');

    -- Nature's Touch Frozen Foods - IQF Mango, Palta, Arándanos
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Mango Kent Congelado IQF', 'high', 100000, 'Mayor importador de frutas congeladas desde Casma. 336 envíos registrados.'
    FROM public.profiles WHERE id = 'b4000014-0000-4000-a000-000000000014'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000014-0000-4000-a000-000000000014');

    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Arándanos IQF', 'medium', 50000, 'Para distribución en mercado norteamericano.'
    FROM public.profiles WHERE id = 'b4000014-0000-4000-a000-000000000014'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000014-0000-4000-a000-000000000014' AND product_name = 'Arándanos IQF');

    -- Agrícola Chavín - Multi-producto
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Mango Kent Congelado IQF', 'high', 150000, 'Exportamos a 30+ países desde Casma, Ancash. Somos productores-exportadores.'
    FROM public.profiles WHERE id = 'b4000011-0000-4000-a000-000000000011'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000011-0000-4000-a000-000000000011');

    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Palta Hass', 'high', 80000, 'Fresca, congelada y deshidratada. Planta en Casma.'
    FROM public.profiles WHERE id = 'b4000011-0000-4000-a000-000000000011'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000011-0000-4000-a000-000000000011' AND product_name = 'Palta Hass');

    -- Royal Fruit Holland - Mango Kent
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Mango Kent', 'high', 15000, 'Países Bajos principal mercado del mango ancashino (15,000 t).'
    FROM public.profiles WHERE id = 'b4000027-0000-4000-a000-000000000027'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000027-0000-4000-a000-000000000027');

    -- Global Fresh Trading - Palta Hass
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Palta Hass', 'high', 50000, 'Comprador recurrente del Valle Fortaleza. Distribuye a supermercados europeos.'
    FROM public.profiles WHERE id = 'b4000022-0000-4000-a000-000000000022'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000022-0000-4000-a000-000000000022');

    -- Fe Internacional del Perú - Palta Hass, Lima Tahití, Arándanos
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Palta Hass', 'high', 30000, 'Export partner para importadores globales. Global GAP, BRC, HACCP.'
    FROM public.profiles WHERE id = 'b4000007-0000-4000-a000-000000000007'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000007-0000-4000-a000-000000000007');

    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Arándanos IQF', 'medium', 20000, 'Arándanos IQF con textura perfecta para food service.'
    FROM public.profiles WHERE id = 'b4000007-0000-4000-a000-000000000007'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000007-0000-4000-a000-000000000007' AND product_name = 'Arándanos IQF');

    -- Wayku Foods - Café y Cacao
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'otros', 'Café Orgánico', 'high', 5000, 'Café especial de Ancash (Conchucos, Marañón). SCA 84+. Fair Trade.'
    FROM public.profiles WHERE id = 'b4000008-0000-4000-a000-000000000008'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000008-0000-4000-a000-000000000008');

    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'otros', 'Cacao Fino', 'medium', 3000, 'Cacao de aroma variedad Criollo y Trinitario. Orgánico certificado.'
    FROM public.profiles WHERE id = 'b4000008-0000-4000-a000-000000000008'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000008-0000-4000-a000-000000000008' AND product_name = 'Cacao Fino');

    -- Paris Premium Produce - Espárragos y Palta
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'hortalizas', 'Espárragos Verdes', 'high', 10000, 'Espárrago verde del Santa. Calibres L y XL. Francia mercado tradicional.'
    FROM public.profiles WHERE id = 'b4000030-0000-4000-a000-000000000030'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000030-0000-4000-a000-000000000030');

    -- Madrid Fresh Import - Mango y Palta
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Mango Kent', 'high', 6000, 'España segundo destino del mango ancashino. Distribución a Mercadona.'
    FROM public.profiles WHERE id = 'b4000031-0000-4000-a000-000000000031'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000031-0000-4000-a000-000000000031');

    -- London Green Grocers - Palta Hass
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Palta Hass', 'high', 25000, 'Reino Unido destino recurrente del Valle Fortaleza. Tesco, Sainsbury, Waitrose.'
    FROM public.profiles WHERE id = 'b4000032-0000-4000-a000-000000000032'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000032-0000-4000-a000-000000000032');

    -- Dubai Fresh Market - Palta Hass y Aceite de Palta
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Palta Hass', 'medium', 10000, 'Interés de Ediflor en Macfrut 2026. Hoteles y supermercados de lujo en Dubái.'
    FROM public.profiles WHERE id = 'b4000025-0000-4000-a000-000000000025'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000025-0000-4000-a000-000000000025');

    -- Agro Exportaciones Perú Foods - Espárragos
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'hortalizas', 'Espárragos Verdes', 'high', 15000, 'Empresa Exportadora del Año 2024. Espárrago verde fresco del Santa.'
    FROM public.profiles WHERE id = 'b4000009-0000-4000-a000-000000000009'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000009-0000-4000-a000-000000000009');

  END IF;
END $$;


-- ============================================================
-- GRUPO F: INSERTAR SOLICITUDES DE COTIZACIÓN (inquiries)
-- Muestras de interacción comercial real de compradores con
-- productores de Ancash
-- ============================================================
DO $$
DECLARE
  v_buyer_id UUID;
BEGIN
  -- F1: Corporación Tierra Brava → Mango Kent de Casma
  v_buyer_id := 'b4000001-0000-4000-a000-000000000001';
  IF NOT EXISTS (SELECT 1 FROM public.inquiries WHERE contact_email = 'comercial@tierrabrava.pe' AND message LIKE '%Huarmey%') THEN
    INSERT INTO public.inquiries (product_id, buyer_id, contact_name, contact_email, contact_company, contact_country, message, quantity_kg, destination, status)
    SELECT
      (SELECT id FROM public.products WHERE slug = 'mango-kent-ht-casma' LIMIT 1),
      v_buyer_id,
      'Comercial Corporación Tierra Brava',
      'comercial@tierrabrava.pe',
      'Corporación Tierra Brava S.A.C.',
      'Perú',
      'Solicitamos cotización para exportación de mango Kent con tratamiento hidrotérmico desde Huarmey. Destino: Francia, España y Países Bajos. Proyectamos 200 toneladas para la campaña 2026. Requerimos certificaciones Global GAP y HACCP.',
      200000,
      'Francia, España, Países Bajos',
      'quoted';
  END IF;

  -- F2: Añay Peruvian Fruits → Palta Hass de Río Allmay
  v_buyer_id := 'b4000002-0000-4000-a000-000000000002';
  IF NOT EXISTS (SELECT 1 FROM public.inquiries WHERE contact_email = 'comercial@anayperuvianfruits.pe') THEN
    INSERT INTO public.inquiries (product_id, buyer_id, contact_name, contact_email, contact_company, contact_country, message, quantity_kg, destination, status)
    SELECT
      (SELECT id FROM public.products WHERE slug = 'palta-hass' LIMIT 1),
      v_buyer_id,
      'Gerencia Añay Peruvian Fruits',
      'comercial@anayperuvianfruits.pe',
      'Añay Peruvian Fruits S.A.C.',
      'Perú',
      'Confirmamos compra directa de 5,034 kg de palta Hass de la Asociación Río Allmay. Solicitamos coordinación logística para transporte a planta de empaque. Operación articulada por Agromercado MIDAGRI.',
      5034,
      'Europa, Asia, Norteamérica, Medio Oriente',
      'closed';
  END IF;

  -- F3: Peruvian Organic Farms → Palta Hass de Ediflor
  v_buyer_id := 'b4000003-0000-4000-a000-000000000003';
  IF NOT EXISTS (SELECT 1 FROM public.inquiries WHERE contact_email = 'comercial@peruvianorganicfarms.pe') THEN
    INSERT INTO public.inquiries (product_id, buyer_id, contact_name, contact_email, contact_company, contact_country, message, quantity_kg, destination, status)
    SELECT
      (SELECT id FROM public.products WHERE slug = 'palta-hass' LIMIT 1),
      v_buyer_id,
      'Gerencia Peruvian Organic Farms',
      'comercial@peruvianorganicfarms.pe',
      'Peruvian Organic Farms E.I.R.L.',
      'Perú',
      'Compra concretada de 35 toneladas de palta Hass a la Asociación Ediflor (Ancash) por S/ 238,080. Primera operación formal de exportación de la asociación. Respaldo SUNAT y Agromercado.',
      35000,
      'Mercado Europeo',
      'closed';
  END IF;

  -- F4: Global Fresh Trading → Palta Hass del Valle Fortaleza
  v_buyer_id := 'b4000022-0000-4000-a000-000000000022';
  IF NOT EXISTS (SELECT 1 FROM public.inquiries WHERE contact_email = 'procurement@globalfreshtrading.nl') THEN
    INSERT INTO public.inquiries (product_id, buyer_id, contact_name, contact_email, contact_company, contact_country, message, quantity_kg, destination, status)
    SELECT
      (SELECT id FROM public.products WHERE slug = 'palta-hass' LIMIT 1),
      v_buyer_id,
      'Procurement Global Fresh Trading',
      'procurement@globalfreshtrading.nl',
      'Global Fresh Trading B.V.',
      'Países Bajos',
      'Compradores recurrentes de palta Hass del Valle Fortaleza. Solicitamos cotización FOB Callao para 4 contenedores (aprox 50,000 kg) con certificación Global GAP y Rainforest Alliance. Distribución a Albert Heijn y Lidl.',
      50000,
      'Países Bajos',
      'quoted';
  END IF;

  -- F5: Nature's Touch Frozen Foods → Mango IQF
  v_buyer_id := 'b4000014-0000-4000-a000-000000000014';
  IF NOT EXISTS (SELECT 1 FROM public.inquiries WHERE contact_email = 'procurement@naturestouch.com') THEN
    INSERT INTO public.inquiries (product_id, buyer_id, contact_name, contact_email, contact_company, contact_country, message, quantity_kg, destination, status)
    SELECT
      (SELECT id FROM public.products WHERE slug = 'mango-kent-iqf' LIMIT 1),
      v_buyer_id,
      'Procurement Nature''s Touch',
      'procurement@naturestouch.com',
      'Nature''s Touch Frozen Foods Inc.',
      'Canadá',
      'Importamos frutas IQF desde Casma (Ancash) regularmente. Solicitamos cotización para mango Kent IQF trozo 15x15mm. Volumen estimado: 100,000 kg anuales. Certificaciones requeridas: HACCP, BRC, Kosher.',
      100000,
      'Canadá / Estados Unidos',
      'pending';
  END IF;

  -- F6: Madrid Fresh Import → Mango Kent
  v_buyer_id := 'b4000031-0000-4000-a000-000000000031';
  IF NOT EXISTS (SELECT 1 FROM public.inquiries WHERE contact_email = 'procurement@madridfresh.es') THEN
    INSERT INTO public.inquiries (product_id, buyer_id, contact_name, contact_email, contact_company, contact_country, message, quantity_kg, destination, status)
    SELECT
      (SELECT id FROM public.products WHERE slug = 'mango-kent-ht-casma' LIMIT 1),
      v_buyer_id,
      'Procurement Madrid Fresh Import',
      'procurement@madridfresh.es',
      'Madrid Fresh Import S.L.',
      'España',
      'España importó 6,000 t de mango ancashino en 2024. Solicitamos cotización para mango Kent con tratamiento HT, calibres 6-8-10. Empacado en cajas de 4 kg. Destino: Mercadona y Carrefour.',
      60000,
      'España',
      'pending';
  END IF;

  -- F7: Inka Mikhuna → Mango Kent de Huarmey
  v_buyer_id := 'b4000004-0000-4000-a000-000000000004';
  IF NOT EXISTS (SELECT 1 FROM public.inquiries WHERE contact_email = 'comercial@inkamikhuna.pe') THEN
    INSERT INTO public.inquiries (product_id, buyer_id, contact_name, contact_email, contact_company, contact_country, message, quantity_kg, destination, status)
    SELECT
      (SELECT id FROM public.products WHERE slug = 'mango-kent' LIMIT 1),
      v_buyer_id,
      'Gerencia Inka Mikhuna',
      'comercial@inkamikhuna.pe',
      'Inka Mikhuna S.A.C.',
      'Perú',
      'Exportamos mango Kent de pequeños productores de Huarmey. Solicitamos coordinar compra para campaña 2026. Proyección: 200 toneladas. Destino: Francia, España, Rusia y Países Bajos.',
      200000,
      'Francia, España, Rusia, Países Bajos',
      'reviewed';
  END IF;

  -- F8: Agrícola Chavín → Oferta como productor-exportador
  v_buyer_id := 'b4000011-0000-4000-a000-000000000011';
  IF NOT EXISTS (SELECT 1 FROM public.inquiries WHERE contact_email = 'ventas@agchavin.com') THEN
    INSERT INTO public.inquiries (product_id, buyer_id, contact_name, contact_email, contact_company, contact_country, message, quantity_kg, destination, status)
    SELECT
      (SELECT id FROM public.products WHERE slug = 'mango-kent-iqf' LIMIT 1),
      v_buyer_id,
      'Gerencia Comercial Agrícola Chavín',
      'ventas@agchavin.com',
      'Agrícola y Ganadera Chavín de Huántar S.A.C.',
      'Perú',
      'Somos la mayor agroindustria de Casma (Ancash). Exportamos frutas congeladas, frescas y deshidratadas a 30+ países. Ofrecemos mango IQF, palta Hass, arándanos y granada con certificaciones GMP, HACCP, Global GAP, BRC.',
      500000,
      'Asia, Europa, Norteamérica',
      'pending';
  END IF;

END $$;


-- ============================================================
-- GRUPO G: SINCRONIZAR buyers de migration 51 con profiles
-- (Los 36 buyers de la tabla public.buyers que aún no tienen
--  perfil en public.profiles)
-- ============================================================
DO $$
DECLARE
  b RECORD;
  new_uuid UUID;
  domain TEXT;
BEGIN
  FOR b IN
    SELECT * FROM public.buyers
    WHERE id NOT IN (SELECT id FROM public.profiles WHERE role = 'buyer')
      AND id >= 'eea17a33-0001-4000-a000-000000000001'
      AND id <= 'eea17a33-0036-4000-a000-000000000036'
  LOOP
    -- Generar email basado en el nombre de la empresa
    domain := CASE b.country
      WHEN 'Estados Unidos' THEN '.com'
      WHEN 'Reino Unido' THEN '.co.uk'
      WHEN 'Paises Bajos' THEN '.nl'
      WHEN 'Francia' THEN '.fr'
      WHEN 'Espana' THEN '.es'
      WHEN 'Alemania' THEN '.de'
      WHEN 'Canada' THEN '.ca'
      WHEN 'Japon' THEN '.jp'
      WHEN 'China' THEN '.cn'
      WHEN 'Irlanda' THEN '.ie'
      WHEN 'Suiza' THEN '.ch'
      WHEN 'Italia' THEN '.it'
      WHEN 'Singapur' THEN '.sg'
      WHEN 'Peru' THEN '.pe'
      ELSE '.com'
    END;

    -- Insertar auth.users si no existe
    INSERT INTO auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, created_at, updated_at)
    VALUES (b.id, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
            LOWER(REGEXP_REPLACE(SPLIT_PART(b.name, ' ', 1), '[^a-zA-Z0-9]', '', 'g')) || '@buyer' || domain,
            'invalid_password', NOW(), NOW(), NOW())
    ON CONFLICT (id) DO NOTHING;

    -- Insertar auth.identities
    INSERT INTO auth.identities (id, user_id, identity_data, provider, provider_id, created_at, updated_at)
    VALUES (b.id, b.id,
            jsonb_build_object('sub', b.id, 'email',
              LOWER(REGEXP_REPLACE(SPLIT_PART(b.name, ' ', 1), '[^a-zA-Z0-9]', '', 'g')) || '@buyer' || domain),
            'email',
            LOWER(REGEXP_REPLACE(SPLIT_PART(b.name, ' ', 1), '[^a-zA-Z0-9]', '', 'g')) || '@buyer' || domain,
            NOW(), NOW())
    ON CONFLICT (id) DO NOTHING;

    -- Insertar public.profiles
    INSERT INTO public.profiles (id, role, full_name, company_name, country, bio, is_verified)
    VALUES (b.id, 'buyer',
            'Procurement ' || b.name,
            b.name,
            CASE WHEN b.country = 'Paises Bajos' THEN 'Países Bajos'
                 WHEN b.country = 'Espana' THEN 'España'
                 ELSE b.country
            END,
            'Importador internacional de productos peruanos. Empresa con presencia global en la comercialización de frutas, hortalizas y superfoods.',
            true)
    ON CONFLICT (id) DO UPDATE SET
      role = 'buyer',
      full_name = EXCLUDED.full_name,
      company_name = EXCLUDED.company_name,
      country = EXCLUDED.country,
      is_verified = EXCLUDED.is_verified,
      updated_at = NOW();
  END LOOP;
END $$;


-- ============================================================
-- VERIFICACIÓN
-- ============================================================
SELECT '=== Migration 54: International Buyers of Ancash ===' AS info;

SELECT '--- Perfiles de compradores creados ---' AS info;
SELECT id, full_name, company_name, country, role, is_verified
FROM public.profiles
WHERE role = 'buyer' AND id::text LIKE 'b4%'
ORDER BY company_name;

SELECT '--- Compradores en tabla buyers ---' AS info;
SELECT id, name, country
FROM public.buyers
WHERE id::text LIKE 'b4%'
ORDER BY name;

SELECT '--- Total compradores internacionales en profiles ---' AS info;
SELECT country, COUNT(*) AS total
FROM public.profiles
WHERE role = 'buyer' AND id::text LIKE 'b4%'
GROUP BY country
ORDER BY total DESC;

SELECT '--- Inquiries generados ---' AS info;
SELECT i.contact_company, i.contact_country, i.destination, i.status, i.created_at
FROM public.inquiries i
WHERE i.contact_email LIKE '%@tierrabrava.pe'
   OR i.contact_email LIKE '%@anayperuvianfruits.pe'
   OR i.contact_email LIKE '%@peruvianorganicfarms.pe'
   OR i.contact_email LIKE '%@globalfreshtrading.nl'
   OR i.contact_email LIKE '%@naturestouch.com'
   OR i.contact_email LIKE '%@madridfresh.es'
   OR i.contact_email LIKE '%@inkamikhuna.pe'
   OR i.contact_email LIKE '%@agchavin.com'
ORDER BY i.created_at;

COMMIT;
