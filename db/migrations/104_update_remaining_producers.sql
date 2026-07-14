-- =========================================================================
-- Migración 104: Actualización y limpieza de productores demo
-- Fuente: Búsqueda en internet (SUNAT, SISEP, gob.pe, LinkedIn, Facebook)
-- Fecha: 2026-07-14
-- Resultado: 28 → 20 productores (8 ficticios eliminados)
-- =========================================================================

-- ====================================================================
-- PARTE 1: ACTUALIZAR productores reales con datos verificados
-- ====================================================================

-- 1. Came Trading S.A.C. → WESTFALIA FRUIT PERÚ S.A.C.
--    RUC: 20600876491 (cambio de nombre Dic 2019)
UPDATE public.profiles SET
  company_name = 'Westfalia Fruit Perú S.A.C.',
  phone = '+51 1 243 7840',
  contact_email = 'exportperu@westfaliafruit.com',
  updated_at = NOW()
WHERE company_name = 'Came Trading S.A.C.';

UPDATE public.producers SET
  address = 'Av. Alfredo Benavides Nro. 768, Int. 602, Miraflores, Lima 15047, Perú',
  social_media = '{"website":"www.westfaliafruitperu.com","facebook":"facebook.com/westfaliafruitperu","linkedin":"linkedin.com/company/westfalia-fruit-international-limited","instagram":"@westfaliaperu"}'::jsonb,
  updated_at = NOW()
WHERE profile_id = (SELECT id FROM public.profiles WHERE company_name = 'Westfalia Fruit Perú S.A.C.' LIMIT 1);

-- 2. Agrohuarmey S.A.C. → AGRÍCOLA HUARMEY S.A.C.
--    RUC: 20109930751 (nombre oficial: AGRICOLA HUARMEY S.A.C.)
UPDATE public.profiles SET
  company_name = 'Agrícola Huarmey S.A.C.',
  contact_email = 'pilar.parra@frusan.pe',
  updated_at = NOW()
WHERE company_name = 'Agrohuarmey S.A.C.';

UPDATE public.producers SET
  address = 'Car. Panamericana Norte Km. 265, Fundo Santa Rosita, Huarmey, Áncash, Perú (Producción) / Cal. Bartolome Boggio 145, Urb. Ajax, Carmen de la Legua Reynoso, Callao (Oficina Central)',
  social_media = '{"website":"da-ah.com","linkedin":"linkedin.com/company/agricola-huarmey-sac","facebook":"facebook.com/agricolahuarmey"}'::jsonb,
  updated_at = NOW()
WHERE profile_id = (SELECT id FROM public.profiles WHERE company_name = 'Agrícola Huarmey S.A.C.' LIMIT 1);

-- 3. Mango Casma Valley S.A.C. → CASMA VALLEY FRUITS PRODUCERS S.A.C.
--    RUC: 20611966165
UPDATE public.profiles SET
  company_name = 'Casma Valley Fruits Producers S.A.C.',
  updated_at = NOW()
WHERE company_name = 'Mango Casma Valley S.A.C.';

UPDATE public.producers SET
  address = 'Jr. Mejia Mza. O Lote 15, Casma, Áncash, Perú',
  updated_at = NOW()
WHERE profile_id = (SELECT id FROM public.profiles WHERE company_name = 'Casma Valley Fruits Producers S.A.C.' LIMIT 1);

-- ====================================================================
-- PARTE 2: ACTUALIZAR EDIFLOR y Río Allmay (de migración previa)
-- ====================================================================

UPDATE public.producers SET
  address = 'Mza. F1 Lote 16, P.J. El Progreso, Chimbote, Santa, Ancash, Perú',
  updated_at = NOW()
WHERE profile_id = (SELECT id FROM public.profiles WHERE company_name = 'Asociación de Agricultores Innovadores de Áncash (EDIFLOR)' LIMIT 1);

UPDATE public.producers SET
  address = 'Caserío de Marcó, distrito de Pamparomás, provincia de Huaylas, Ancash, Perú',
  social_media = social_media || '{"facebook":"facebook.com/Asoc.RioAllmaydeMarco"}'::jsonb,
  updated_at = NOW()
WHERE profile_id = (SELECT id FROM public.profiles WHERE company_name = 'Asociación de Agricultores Río Allmay de Marco' LIMIT 1);

-- ====================================================================
-- PARTE 3: ELIMINAR 8 productores ficticios/demo (Grupo B)
-- ====================================================================
-- NOTA: Estos DELETE deben ejecutarse en orden:
--   1. Eliminar order_items que referencien estos productores
--   2. Eliminar profiles (CASCADE elimina producers)

-- Eliminar order_item de Selva Orgánica (el único con referencias)
DELETE FROM public.order_items
WHERE producer_id = 'b0000005-0000-0000-0000-000000000005';

-- Eliminar profiles (CASCADE elimina producers asociados)
DELETE FROM public.profiles WHERE company_name IN (
  'Nepen Foods S.A.C.',
  'Andina Natura S.A.C.',
  'Ecofrut Perú S.A.C.',
  'Valle de la Costa E.I.R.L.',
  'Selva Orgánica de Conchucos S.A.C.',
  'Parcelas Andinas Conchucos',
  'Ancash Coffee Growers',
  'Coop. Huaylas Premium'
);

-- ====================================================================
-- RESULTADO: 28 → 20 productores
-- Productores eliminados (ficticios/demo, sin contraparte real verificable):
--   Nepen Foods, Andina Natura, Ecofrut Perú, Valle de la Costa,
--   Selva Orgánica de Conchucos, Parcelas Andinas Conchucos,
--   Ancash Coffee Growers, Coop. Huaylas Premium
--
-- Productores actualizados con datos reales:
--   Came Trading → Westfalia Fruit Perú (RUC 20600876491)
--   Agrohuarmey → Agrícola Huarmey (RUC 20109930751)
--   Mango Casma Valley → Casma Valley Fruits (RUC 20611966165)
--   EDIFLOR (RUC 20611531088) - dirección actualizada
--   Río Allmay de Marco (RUC 20609267926) - dirección actualizada
-- =========================================================================
