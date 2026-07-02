-- ============================================================
-- Migration 60: Vista de compradores nacionales (Perú)
-- y actualización de v_international_buyers para excluir Perú
-- ============================================================

BEGIN;

-- ============================================================
-- Actualizar v_international_buyers para excluir compradores
-- peruanos (ahora separados en v_national_buyers)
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
  (
    SELECT jsonb_agg(
      jsonb_build_object(
        'product', bpi.product_name,
        'product_category', bpi.product_category,
        'priority', bpi.priority,
        'estimated_quantity', bpi.estimated_quantity
      )
      ORDER BY bpi.priority DESC
    )
    FROM public.buyer_product_interests bpi
    WHERE bpi.buyer_id = prf.id
  ) AS product_interests,
  (
    SELECT COUNT(*)::INT
    FROM public.inquiries i
    WHERE i.contact_email = prf.contact_email
  ) AS total_inquiries
FROM public.profiles prf
WHERE prf.role = 'buyer'
  AND (prf.country IS NULL OR prf.country <> 'Perú')
ORDER BY prf.country, prf.company_name;

COMMENT ON VIEW public.v_international_buyers IS
  'Compradores internacionales (excluye Perú) con intereses por producto y consultas realizadas.';

-- ============================================================
-- Nueva vista: v_national_buyers
-- Compradores peruanos con intereses por producto
-- ============================================================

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
  (
    SELECT jsonb_agg(
      jsonb_build_object(
        'product', bpi.product_name,
        'product_category', bpi.product_category,
        'priority', bpi.priority,
        'estimated_quantity', bpi.estimated_quantity
      )
      ORDER BY bpi.priority DESC
    )
    FROM public.buyer_product_interests bpi
    WHERE bpi.buyer_id = prf.id
  ) AS product_interests,
  (
    SELECT COUNT(*)::INT
    FROM public.inquiries i
    WHERE i.contact_email = prf.contact_email
  ) AS total_inquiries
FROM public.profiles prf
WHERE prf.role = 'buyer'
  AND prf.country = 'Perú'
ORDER BY prf.company_name;

COMMENT ON VIEW public.v_national_buyers IS
  'Compradores nacionales (Perú) con intereses por producto y consultas realizadas.';

SELECT '=== Migration 60: Vistas v_international_buyers y v_national_buyers creadas ===' AS info;

COMMIT;
