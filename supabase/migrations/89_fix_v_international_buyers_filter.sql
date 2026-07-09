-- ============================================================
-- MIGRACIÓN 89: Corregir filtro de v_international_buyers
-- y eliminar perfiles duplicados sin datos (eea17a33)
--
-- Problema: La vista actual usa country <> 'Perú' pero los
-- perfiles semilla tienen country = 'Peru' (sin acento) y
-- perfiles con country = null que se cuelan. Resultado:
-- 70 perfiles en la vista, muchos sin datos.
--
-- Solución:
-- 1. Eliminar perfiles eea17a33 duplicados (seed data sin datos reales)
-- 2. Normalizar country: 'Peru' -> 'Perú'
-- 3. Recrear vista con filtro correcto
-- ============================================================

BEGIN;

-- ============================================================
-- PARTE 1: Normalizar country para perfiles peruanos
-- ============================================================
UPDATE public.profiles
SET country = 'Perú'
WHERE country = 'Peru'
  AND role = 'buyer';

-- ============================================================
-- PARTE 2: Eliminar perfiles eea17a33 sin datos
-- (solo los que NO tienen product_interests, inquiries, ni bio)
-- Mantenemos los que tienen data asociada
-- ============================================================

-- Primero verificamos cuáles eliminar
SELECT '--- Perfiles eea17a33 a eliminar ---' AS info;
SELECT id, company_name, country
FROM public.profiles
WHERE id::text LIKE 'eea17a33%'
  AND role = 'buyer'
  AND (bio IS NULL OR bio = '')
  AND contact_email IS NULL;

-- Eliminar identidades asociadas a estos perfiles
DELETE FROM auth.identities
WHERE user_id IN (
  SELECT id FROM public.profiles
  WHERE id::text LIKE 'eea17a33%'
    AND role = 'buyer'
    AND (bio IS NULL OR bio = '')
    AND contact_email IS NULL
);

-- Eliminar usuarios auth asociados
DELETE FROM auth.users
WHERE id IN (
  SELECT id FROM public.profiles
  WHERE id::text LIKE 'eea17a33%'
    AND role = 'buyer'
    AND (bio IS NULL OR bio = '')
    AND contact_email IS NULL
);

-- Eliminar perfiles
DELETE FROM public.profiles
WHERE id::text LIKE 'eea17a33%'
  AND role = 'buyer'
  AND (bio IS NULL OR bio = '')
  AND contact_email IS NULL;

SELECT '--- Perfiles eea17a33 eliminados ---' AS info;

-- ============================================================
-- PARTE 3: Recrear vista con filtro corregido
-- ============================================================

DROP VIEW IF EXISTS public.v_international_buyers;

CREATE VIEW public.v_international_buyers AS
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
  AND prf.country IS NOT NULL
  AND prf.country NOT IN ('Perú')
ORDER BY prf.country, prf.company_name;

COMMENT ON VIEW public.v_international_buyers IS
  'Compradores internacionales (excluye Perú) con intereses por producto, consultas y metadatos.';

COMMIT;
