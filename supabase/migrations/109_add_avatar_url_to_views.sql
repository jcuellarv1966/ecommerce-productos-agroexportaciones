-- ============================================================
-- MIGRACIÓN 109: exponer avatar_url en las vistas de compradores.
-- La columna ya existe en profiles; solo hay que incluirla en
-- las vistas (requiere DROP + CREATE, no CREATE OR REPLACE).
-- ============================================================

-- 1) Vista internacional (excluye Perú)
DROP VIEW IF EXISTS public.v_international_buyers CASCADE;
CREATE VIEW public.v_international_buyers AS
SELECT
  prf.id AS buyer_id,
  prf.full_name,
  prf.company_name,
  prf.country,
  COALESCE(prf.contact_email, prf.email) AS contact_email,
  prf.phone,
  prf.bio,
  prf.is_verified,
  prf.address,
  prf.ruc,
  prf.website,
  prf.avatar_url,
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
    WHERE i.contact_email = COALESCE(prf.contact_email, prf.email)
  ) AS total_inquiries
FROM public.profiles prf
WHERE prf.role = 'buyer'
  AND (prf.country IS NULL OR prf.country <> 'Perú')
ORDER BY prf.country, prf.company_name;

-- 2) Vista nacional (solo Perú)
DROP VIEW IF EXISTS public.v_national_buyers CASCADE;
CREATE VIEW public.v_national_buyers AS
SELECT
  prf.id AS buyer_id,
  prf.full_name,
  prf.company_name,
  prf.country,
  COALESCE(prf.contact_email, prf.email) AS contact_email,
  prf.phone,
  prf.bio,
  prf.is_verified,
  prf.address,
  prf.ruc,
  prf.website,
  prf.avatar_url,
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
    WHERE i.contact_email = COALESCE(prf.contact_email, prf.email)
  ) AS total_inquiries
FROM public.profiles prf
WHERE prf.role = 'buyer'
  AND prf.country = 'Perú'
ORDER BY prf.company_name;

COMMENT ON VIEW public.v_international_buyers IS
  'Compradores internacionales (excluye Perú) con intereses por producto y consultas.';
COMMENT ON VIEW public.v_national_buyers IS
  'Compradores nacionales (Perú) con intereses por producto y consultas.';

NOTIFY pgrst, 'reload schema';
