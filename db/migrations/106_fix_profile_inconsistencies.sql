-- =========================================================================
-- Migración 106: Corrección de inconsistencias profiles vs producers
-- Fecha: 2026-07-14
-- =========================================================================

-- ====================================================================
-- TIPO 1: Actualizar full_name desactualizado en profiles
-- ====================================================================

-- 1. Westfalia (antes Came Trading)
UPDATE public.profiles SET
  full_name = 'Gerencia Westfalia Fruit Perú S.A.C.',
  updated_at = NOW()
WHERE id = 'a0000004-0000-0000-0000-000000000004';

-- 2. Agrícola Huarmey (antes Agrohuarmey)
UPDATE public.profiles SET
  full_name = 'Gerencia Agrícola Huarmey S.A.C.',
  updated_at = NOW()
WHERE id = 'a0000002-0000-0000-0000-000000000002';

-- 3. Casma Valley Fruits (antes Mango Casma Valley)
UPDATE public.profiles SET
  full_name = 'Gerencia Casma Valley Fruits Producers S.A.C.',
  updated_at = NOW()
WHERE id = 'a0000009-0000-0000-0000-000000000009';

-- 4. Fincas Conchucos Alta (antes "Administrador General")
UPDATE public.profiles SET
  full_name = 'Gerencia Fincas Conchucos Alta',
  updated_at = NOW()
WHERE id = '0d0261fc-1d6e-4860-9182-b20b28934d68';

-- ====================================================================
-- TIPO 2: Eliminar teléfonos demo
-- ====================================================================

UPDATE public.profiles SET phone = NULL, updated_at = NOW()
WHERE id IN (
  '4ce060c7-3918-4822-a79b-a59b3d3402bc',  -- Río Allmay: +51 943 111 007
  '0d0261fc-1d6e-4860-9182-b20b28934d68',  -- Fincas Conchucos: +51 943 000 000
  'a2000003-0000-0000-0000-000000000003',  -- O-Blue Berry: +51 943 111 013
  'a0000008-0000-0000-0000-000000000008',  -- Cafetal de Conchucos: +51 943 111 018
  'a0000010-0000-0000-0000-000000000010',  -- Aguacate Andino: +51 943 111 020
  'a0000009-0000-0000-0000-000000000009'   -- Casma Valley: +51 943 111 019
);

-- ====================================================================
-- TIPO 3: Eliminar emails ficticios
-- ====================================================================

UPDATE public.profiles SET contact_email = NULL, updated_at = NOW()
WHERE id IN (
  '4ce060c7-3918-4822-a79b-a59b3d3402bc',  -- Río Allmay: rioallmay@agroancash.pe
  '8ab931e2-4fbc-42e3-ada7-8e13644e04aa',  -- PURIFOR: purifor@agroancash.pe
  'a2000004-0000-0000-0000-000000000004',  -- MV Berries: mvberries@agroancash.pe
  'a0000008-0000-0000-0000-000000000008',  -- Cafetal: cafetalconchucos@demo.com
  'a0000010-0000-0000-0000-000000000010',  -- Aguacate Andino: aguacateandino@demo.com
  'a0000009-0000-0000-0000-000000000009'   -- Casma Valley: mangocasma@demo.com
);

-- ====================================================================
-- RESULTADO:
-- - 4 full_name actualizados
-- - 6 teléfonos demo eliminados (NULL)
-- - 6 emails ficticios eliminados (NULL)
-- - 18 company_name ≠ farm_name se mantienen (comportamiento normal)
-- =========================================================================
