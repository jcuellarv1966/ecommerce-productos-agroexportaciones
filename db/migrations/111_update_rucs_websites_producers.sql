-- ============================================================
-- Migración 111: Actualizar RUCs y Sitios Web de Productores
-- Fuentes: SUNAT, Compuempresa, DatosPerú, RUC.PE, Ubicania,
--          ADEX, universidadperu.com, sitios oficiales
-- ============================================================

-- ============================================================
-- PASO 1: Actualizar RUCs en tabla profiles
-- 15 productores necesitan RUC (5 ya lo tienen)
-- ============================================================

-- 1. Agrícola y Ganadera Chavín de Huántar S.A. → 20402805294
UPDATE public.profiles SET ruc = '20402805294', updated_at = NOW()
WHERE id = 'a1000001-0000-0000-0000-000000000001';

-- 2. Intipa Foods S.A.C. → 20224133929
UPDATE public.profiles SET ruc = '20224133929', updated_at = NOW()
WHERE id = 'a1000002-0000-0000-0000-000000000002';

-- 3. Fundo Los Paltos S.A.C. → 20445534570
UPDATE public.profiles SET ruc = '20445534570', updated_at = NOW()
WHERE id = 'a1000003-0000-0000-0000-000000000003';

-- 4. EDIFLOR → 20611531088
UPDATE public.profiles SET ruc = '20611531088', updated_at = NOW()
WHERE id = '93f35518-3361-4bbe-89ab-861eb1ac56c2';

-- 5. Westfalia Fruit Perú S.A.C. → 20600876491
UPDATE public.profiles SET ruc = '20600876491', updated_at = NOW()
WHERE id = 'a0000004-0000-0000-0000-000000000004';

-- 6. Green Vegetables & Flowers S.A.C. → 20286844953
UPDATE public.profiles SET ruc = '20286844953', updated_at = NOW()
WHERE id = 'a2000001-0000-0000-0000-000000000001';

-- 7. Agrícola Huarmey S.A.C. → 20109930751
UPDATE public.profiles SET ruc = '20109930751', updated_at = NOW()
WHERE id = 'a0000002-0000-0000-0000-000000000002';

-- 8. Cooperativa Agraria PURIFOR → 20407808666
UPDATE public.profiles SET ruc = '20407808666', updated_at = NOW()
WHERE id = '8ab931e2-4fbc-42e3-ada7-8e13644e04aa';

-- 9. MV Berries S.A.C. → 20604791848
UPDATE public.profiles SET ruc = '20604791848', updated_at = NOW()
WHERE id = 'a2000004-0000-0000-0000-000000000004';

-- 10. Misate Inversiones SAC → 20510323735
UPDATE public.profiles SET ruc = '20510323735', updated_at = NOW()
WHERE id = 'a2000006-0000-0000-0000-000000000006';

-- 11. Asociación de Agricultores de Casma (AAC) → 20445761631
UPDATE public.profiles SET ruc = '20445761631', updated_at = NOW()
WHERE id = 'a2000005-0000-0000-0000-000000000005';

-- 12. Agronesis del Perú S.A.C. → 20602289029
UPDATE public.profiles SET ruc = '20602289029', updated_at = NOW()
WHERE id = 'a2000002-0000-0000-0000-000000000002';

-- 13. O-Blue Berry E.I.R.L. → 20602504621
UPDATE public.profiles SET ruc = '20602504621', updated_at = NOW()
WHERE id = 'a2000003-0000-0000-0000-000000000003';

-- 14. Casma Valley Fruits Producers S.A.C. → 20611966165
UPDATE public.profiles SET ruc = '20611966165', updated_at = NOW()
WHERE id = 'a0000009-0000-0000-0000-000000000009';

-- 15. Asociación de Agricultores Río Allmay de Marco → SIN RUC ENCONTRADO
-- (asociación pequeña, no aparece en bases públicas de SUNAT)

-- 16. APROPACH → SIN RUC ENCONTRADO
-- (asociación pequeña, no aparece en bases públicas de SUNAT)

-- ============================================================
-- PASO 2: Actualizar Sitios Web en tabla profiles
-- 11 productores con web conocida
-- ============================================================

-- 1. Agrícola y Ganadera Chavín de Huántar S.A. → chavin.com.pe
UPDATE public.profiles SET website = 'https://chavin.com.pe', updated_at = NOW()
WHERE id = 'a1000001-0000-0000-0000-000000000001';

-- 2. Intipa Foods S.A.C. → intipafoods.com
UPDATE public.profiles SET website = 'https://intipafoods.com', updated_at = NOW()
WHERE id = 'a1000002-0000-0000-0000-000000000002';

-- 3. Fundo Los Paltos S.A.C. → fundolospaltos.com.pe
UPDATE public.profiles SET website = 'https://fundolospaltos.com.pe', updated_at = NOW()
WHERE id = 'a1000003-0000-0000-0000-000000000003';

-- 4. Westfalia Fruit Perú S.A.C. → westfaliagroup.com
UPDATE public.profiles SET website = 'https://westfaliagroup.com', updated_at = NOW()
WHERE id = 'a0000004-0000-0000-0000-000000000004';

-- 5. Green Vegetables & Flowers S.A.C. → green-vegetable.com
UPDATE public.profiles SET website = 'https://www.green-vegetable.com', updated_at = NOW()
WHERE id = 'a2000001-0000-0000-0000-000000000001';

-- 6. Misate Inversiones SAC → misateperu.com
UPDATE public.profiles SET website = 'https://misateperu.com', updated_at = NOW()
WHERE id = 'a2000006-0000-0000-0000-000000000006';

-- 7. Asociación de Agricultores de Casma (AAC) → aacasma.org
UPDATE public.profiles SET website = 'https://aacasma.org', updated_at = NOW()
WHERE id = 'a2000005-0000-0000-0000-000000000005';

-- 8. Chavín Dried S.A.C. → chavindried.com
UPDATE public.profiles SET website = 'https://chavindried.com', updated_at = NOW()
WHERE id = 'b3ff79bf-25f3-485e-af9b-ebc5f30cff45';

-- 9. Sociedad Agraria Estanislao del Chimú S.A.C. → estanislao.com.pe
UPDATE public.profiles SET website = 'https://www.estanislao.com.pe', updated_at = NOW()
WHERE id = '0d0261fc-1d6e-4860-9182-b20b28934d68';

-- 10. Exportadora Frutícola del Sur S.A. (Athos) → athos.com.pe
UPDATE public.profiles SET website = 'https://athos.com.pe', updated_at = NOW()
WHERE id = 'a0000008-0000-0000-0000-000000000008';

-- 11. GEOAGRO S.A.C. → geoagro.pe (sitio no activo pero dominio existe)
UPDATE public.profiles SET website = 'https://geoagro.pe', updated_at = NOW()
WHERE id = 'a46a6154-ca34-4c1b-9aee-388f6095d4af';

-- ============================================================
-- VERIFICACIÓN
-- ============================================================
SELECT
  p.farm_name,
  pr.ruc,
  pr.website,
  CASE WHEN pr.ruc IS NOT NULL AND pr.website IS NOT NULL THEN '✅ Completo'
       WHEN pr.ruc IS NOT NULL THEN '⚠️ Solo RUC'
       WHEN pr.website IS NOT NULL THEN '⚠️ Solo Web'
       ELSE '❌ Sin datos' END AS estado
FROM public.producers p
JOIN public.profiles pr ON pr.id = p.profile_id
ORDER BY p.farm_name;
