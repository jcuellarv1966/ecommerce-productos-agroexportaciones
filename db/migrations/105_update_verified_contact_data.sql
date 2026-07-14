-- =========================================================================
-- Migración 105: Actualización de datos de contacto verificados
-- Fuente: Búsqueda en internet (SUNAT, ADEX, LinkedIn, ANA, aacasma.org,
--         sierraexportadora.gob.pe, Facebook, Google Maps)
-- Fecha: 2026-07-14
-- =========================================================================

-- ====================================================================
-- PARTE 1: ACTUALIZAR phone y contact_email en profiles
-- ====================================================================

-- 1. EDIFLOR: Tel +51 934 097 532, Email contacto@nutriavoperu.com
--    Fuente: AgroPerú (dic 2025), LinkedIn Miriam Vásquez Chuquizuta
UPDATE public.profiles SET
  phone = '+51 934 097 532',
  contact_email = 'contacto@nutriavoperu.com',
  updated_at = NOW()
WHERE company_name = 'Asociación de Agricultores Innovadores de Áncash (EDIFLOR)';

-- 2. AAC Casma: Tel +51 994 196 134, Email a.agrocasma@gmail.com
--    Fuente: aacasma.org (sitio oficial, página de contacto)
UPDATE public.profiles SET
  phone = '+51 994 196 134',
  contact_email = 'a.agrocasma@gmail.com',
  updated_at = NOW()
WHERE company_name = 'Asociación de Agricultores de Casma (AAC)';

-- 3. Sierra Exportadora: Tel (043) 422 780, Email jguerra@sierraexportadora.gob.pe
--    Fuente: ConnectAmericas, sierraexportadora.gob.pe (sede Áncash)
UPDATE public.profiles SET
  phone = '(043) 422 780',
  contact_email = 'jguerra@sierraexportadora.gob.pe',
  updated_at = NOW()
WHERE company_name = 'Sierra Exportadora Ancash';

-- 4. Agrícola Huarmey: Tel (01) 4523388, WhatsApp 944 570 926
--    Fuente: ImportGenius, LinkedIn (job post jun 2026)
UPDATE public.profiles SET
  phone = '(01) 452-3388',
  updated_at = NOW()
WHERE company_name = 'Agrícola Huarmey S.A.C.';

-- 5. MV Berries: Tel +51 981 284 379
--    Fuente: Registros aduaneros de importación EE.UU. (shipper contact)
UPDATE public.profiles SET
  phone = '+51 981 284 379',
  updated_at = NOW()
WHERE company_name = 'MV Berries S.A.C.';

-- 6. O-Blue Berry: Email incorrecto (oblueberry.com = empresa de Oregon, USA)
--    Se elimina el email falso. Se mantiene tel actual.
UPDATE public.profiles SET
  contact_email = NULL,
  updated_at = NOW()
WHERE company_name = 'O-Blue Berry E.I.R.L.';

-- 7. Irrigación Casma: Tel (043) 293732, Email juntausuarioscasma@hotmail.com
--    Fuente: ANA (Autoridad Nacional del Agua) directorio nacional
UPDATE public.profiles SET
  phone = '(043) 293732',
  contact_email = 'juntausuarioscasma@hotmail.com',
  updated_at = NOW()
WHERE company_name = 'Irrigación Casma - Sechín';

-- ====================================================================
-- PARTE 2: ACTUALIZAR social_media (website, whatsapp) en producers
-- ====================================================================

-- 1. EDIFLOR: Agregar WhatsApp y Facebook NutriAvo
UPDATE public.producers SET
  social_media = social_media || '{"whatsapp": "+51934097532", "facebook": "facebook.com/NutriAvoPeru", "instagram": "@nutriavo_peru"}'::jsonb,
  updated_at = NOW()
WHERE profile_id = (
  SELECT id FROM public.profiles WHERE company_name = 'Asociación de Agricultores Innovadores de Áncash (EDIFLOR)' LIMIT 1
);

-- 2. AAC Casma: Agregar website aacasma.org
UPDATE public.producers SET
  social_media = social_media || '{"website": "aacasma.org"}'::jsonb,
  updated_at = NOW()
WHERE profile_id = (
  SELECT id FROM public.profiles WHERE company_name = 'Asociación de Agricultores de Casma (AAC)' LIMIT 1
);

-- 3. Sierra Exportadora: Agregar website y LinkedIn
UPDATE public.producers SET
  social_media = social_media || '{"website": "www.sierraexportadora.gob.pe", "linkedin": "linkedin.com/company/sierra-y-selva-exportadora"}'::jsonb,
  updated_at = NOW()
WHERE profile_id = (
  SELECT id FROM public.profiles WHERE company_name = 'Sierra Exportadora Ancash' LIMIT 1
);

-- 4. Agrícola Huarmey: Agregar WhatsApp y Facebook
UPDATE public.producers SET
  social_media = social_media || '{"whatsapp": "944570926", "facebook": "facebook.com/agricolahuarmey"}'::jsonb,
  updated_at = NOW()
WHERE profile_id = (
  SELECT id FROM public.profiles WHERE company_name = 'Agrícola Huarmey S.A.C.' LIMIT 1
);

-- 5. MV Berries: Sin website ni redes verificados, solo teléfono actualizado arriba

-- 6. O-Blue Berry: Agregar Facebook verificado
UPDATE public.producers SET
  social_media = social_media || '{"facebook": "facebook.com/o.blue.berry.2025"}'::jsonb,
  updated_at = NOW()
WHERE profile_id = (
  SELECT id FROM public.profiles WHERE company_name = 'O-Blue Berry E.I.R.L.' LIMIT 1
);

-- 7. Irrigación Casma: Sin website ni redes verificados, solo tel/email actualizados arriba

-- ====================================================================
-- NOTAS:
-- - EDIFLOR: Marca comercial NutriAvo® (aceite de palta). Global G.A.P. 2026.
-- - AAC: XII Congreso Intl Mango y Palto (ago 2025). 37 agricultores, 400 ha.
-- - Sierra Exportadora: Entidad gubernamental (MIDAGRI), no empresa privada.
-- - Agrícola Huarmey: Parte del grupo FRUSAN. da-ah.com registrado pero caído.
-- - MV Berries: Exporta a 24+ países. Shipper en registros aduaneros EE.UU.
-- - O-Blue Berry: Email info@oblueberry.com era de empresa de Oregon (USA) — ELIMINADO.
-- - Irrigación Casma: Junta de Usuarios Hidráulicos según ANA.
-- =========================================================================
