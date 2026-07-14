-- =========================================================================
-- Migración 103: Actualización de datos de contacto de productores
-- Fuente: Búsqueda en internet (SUNAT, páginas web propias, ADEX,
--         Panjiva, LinkedIn, Páginas Amarillas, Compuempresa, Ubicania)
-- Fecha: 2026-07-14
-- =========================================================================

-- ====================================================================
-- PARTE 1: ACTUALIZAR phone y contact_email en profiles
-- ====================================================================

-- 1. Agrícola y Ganadera Chavín de Huantar S.A.
UPDATE public.profiles SET
  phone = '(043) 4370240',
  contact_email = 'sales@agchavin.com',
  updated_at = NOW()
WHERE company_name = 'Agrícola y Ganadera Chavín de Huántar S.A.';

-- 2. Intipa Foods S.A.C.
UPDATE public.profiles SET
  phone = '(043) 278-0006',
  contact_email = 'contactos@intipafoods.com',
  updated_at = NOW()
WHERE company_name = 'Intipa Foods S.A.C.';

-- 3. Fundo Los Paltos S.A.C.
UPDATE public.profiles SET
  phone = '(043) 601606',
  contact_email = 'pmarchena@fundolospaltos.com.pe',
  updated_at = NOW()
WHERE company_name = 'Fundo Los Paltos S.A.C.';

-- 4. Green Vegetables & Flowers S.A.C.
UPDATE public.profiles SET
  phone = '(043) 2780011',
  contact_email = 'info@green-vegetable.com',
  updated_at = NOW()
WHERE company_name = 'Green Vegetables & Flowers S.A.C.';

-- 5. Agronesis del Perú S.A.C.
UPDATE public.profiles SET
  phone = '+51 946 421 163',
  contact_email = 'ventas@agronesisperu.com',
  updated_at = NOW()
WHERE company_name = 'Agronesis del Perú S.A.C.';

-- 6. O-Blue Berry E.I.R.L.
UPDATE public.profiles SET
  contact_email = 'info@oblueberry.com',
  updated_at = NOW()
WHERE company_name = 'O-Blue Berry E.I.R.L.';

-- 7. Misate Inversiones SAC
UPDATE public.profiles SET
  phone = '+51 980 816 240',
  contact_email = 'contactanos@misateperu.com',
  updated_at = NOW()
WHERE company_name = 'Misate Inversiones SAC';

-- 8. Cooperativa Agraria PURIFOR
UPDATE public.profiles SET
  phone = '11089288',
  updated_at = NOW()
WHERE company_name = 'Cooperativa Agraria PURIFOR';

-- 9. Sierra Exportadora Ancash
UPDATE public.profiles SET
  phone = '(01) 2150730',
  updated_at = NOW()
WHERE company_name = 'Sierra Exportadora Ancash';

-- 10. Asociación de Agricultores de Casma (AAC)
UPDATE public.profiles SET
  phone = '711159',
  updated_at = NOW()
WHERE company_name = 'Asociación de Agricultores de Casma (AAC)';

-- ====================================================================
-- PARTE 2: ACTUALIZAR address y social_media en producers
-- ====================================================================

-- 1. Chavín de Huántar: Mza. B Lote 5, Urb. Taboncillo, Casma
UPDATE public.producers SET
  address = 'Mza. B Lote 5, Urb. Taboncillo, Casma, Ancash, Perú (Oficina Fiscal) / Carretera Casma-Huaraz s/n, Sechin Alto, Monte Grande, Buena Vista Alta, Casma (Fundos)',
  social_media = social_media || '{"website": "agchavin.com"}'::jsonb,
  updated_at = NOW()
WHERE profile_id = (
  SELECT id FROM public.profiles WHERE company_name = 'Agrícola y Ganadera Chavín de Huántar S.A.' LIMIT 1
);

-- 2. Intipa Foods: Jr. Raymondi 110, Bar. La Esperanza, Caraz
UPDATE public.producers SET
  address = 'Jr. Raymondi Nro. 110, Bar. La Esperanza, Caraz, Huaylas, Ancash, Perú (Producción) / Carretera Huaraz-Caraz Km. 265, Fundo El Carmen, Caraz (Sede principal)',
  social_media = social_media || '{"website": "intipafoods.com", "linkedin": "linkedin.com/company/intipa-foods-sac", "facebook": "facebook.com/intipafoods"}'::jsonb,
  updated_at = NOW()
WHERE profile_id = (
  SELECT id FROM public.profiles WHERE company_name = 'Intipa Foods S.A.C.' LIMIT 1
);

-- 3. Fundo Los Paltos: Av. Huascarán 381, Nuevo Chimbote
UPDATE public.producers SET
  address = 'Av. Huascarán 381 Mz Q Lt 8, Nuevo Chimbote, Santa, Ancash, Perú (Oficina) / Carretera Campiña s/n, Sec. Santa Aldina, Nepeña (Fundos Ancash)',
  social_media = social_media || '{"website": "fundolospaltos.com.pe", "facebook": "facebook.com/FundoLosPaltosSac", "linkedin": "linkedin.com/company/fundo-los-paltos-sac"}'::jsonb,
  updated_at = NOW()
WHERE profile_id = (
  SELECT id FROM public.profiles WHERE company_name = 'Fundo Los Paltos S.A.C.' LIMIT 1
);

-- 4. Green Vegetables & Flowers: Av. Miraflores 216, Caraz
UPDATE public.producers SET
  address = 'Av. Miraflores Nro. 216, Barrio de Arequipa, Caraz, Huaylas, Ancash, Perú (Oficina) / Carretera Huaraz-Caraz Km. 265, Fundo El Carmen, Caraz (Producción)',
  social_media = social_media || '{"website": "green-vegetable.com", "facebook": "facebook.com/GreenVegetablesFlowers"}'::jsonb,
  updated_at = NOW()
WHERE profile_id = (
  SELECT id FROM public.profiles WHERE company_name = 'Green Vegetables & Flowers S.A.C.' LIMIT 1
);

-- 5. Agronesis del Perú: Jr. Pumacahua 769, Caraz + oficinas Lima
UPDATE public.producers SET
  address = 'Jr. Pumacahua Nro. 769, Caraz, Huaylas, Ancash, Perú (Producción) / Av. Nicolás Arriola 2000, Urb. Mariscal Ramón Castilla, San Luis, Lima (Oficina Central)',
  social_media = social_media || '{"website": "agronesisperu.com", "linkedin": "linkedin.com/company/agronesis-del-peru", "facebook": "facebook.com/berries.agronesis", "whatsapp": "+51990007743"}'::jsonb,
  updated_at = NOW()
WHERE profile_id = (
  SELECT id FROM public.profiles WHERE company_name = 'Agronesis del Perú S.A.C.' LIMIT 1
);

-- 6. O-Blue Berry: Calle Samanco 356, Nuevo Chimbote
UPDATE public.producers SET
  address = 'Calle Samanco Nro. 356, Urb. Semi Rústica, Nuevo Chimbote, Santa, Ancash, Perú (Oficina) / Sector Tierra Firme, Nepeña, Ancash (Fundos)',
  updated_at = NOW()
WHERE profile_id = (
  SELECT id FROM public.profiles WHERE company_name = 'O-Blue Berry E.I.R.L.' LIMIT 1
);

-- 7. MV Berries: Av. Huarmey Mza. E Lote 2, Casma
UPDATE public.producers SET
  address = 'Av. Huarmey Mza. E Lote 2, H.U. Centro Comercial, Casma, Ancash, Perú',
  updated_at = NOW()
WHERE profile_id = (
  SELECT id FROM public.profiles WHERE company_name = 'MV Berries S.A.C.' LIMIT 1
);

-- 8. Misate: Sechín Alto Lote 6, Buena Vista Alta, Casma
UPDATE public.producers SET
  address = 'Fundo Don Genaro, Sechín Alto Lote 6, Buena Vista Alta, Casma, Ancash, Perú',
  social_media = social_media || '{"website": "misateperu.com", "youtube": "youtube.com/@misate"}'::jsonb,
  updated_at = NOW()
WHERE profile_id = (
  SELECT id FROM public.profiles WHERE company_name = 'Misate Inversiones SAC' LIMIT 1
);

-- 9. Purifor: Jr. San Juan s/n, Chasquitambo
UPDATE public.producers SET
  address = 'Jr. San Juan s/n, Chasquitambo, Colquioc, Bolognesi, Ancash, Perú',
  social_media = social_media || '{"facebook": "facebook.com/CooperativaAgrariaPurifor"}'::jsonb,
  updated_at = NOW()
WHERE profile_id = (
  SELECT id FROM public.profiles WHERE company_name = 'Cooperativa Agraria PURIFOR' LIMIT 1
);

-- 10. AAC Casma: Carretera Panamericana Sur
UPDATE public.producers SET
  address = 'Carretera Panamericana Sur, Casma, Ancash, Perú',
  updated_at = NOW()
WHERE profile_id = (
  SELECT id FROM public.profiles WHERE company_name = 'Asociación de Agricultores de Casma (AAC)' LIMIT 1
);
