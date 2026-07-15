-- ============================================================
-- MIGRACIÓN 108: COLUMNAS address y ruc en profiles + exponerlas
-- en las vistas de compradores (nacionales e internacionales),
-- junto con website (ya existente en profiles).
--
-- NOTA: no usar CREATE OR REPLACE VIEW para añadir columnas;
-- se requiere DROP + CREATE.
-- ============================================================

-- 1) Nuevas columnas en profiles (idempotente)
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS address text,
  ADD COLUMN IF NOT EXISTS ruc text;

COMMENT ON COLUMN public.profiles.address IS 'Domicilio fiscal / dirección legal de la empresa.';
COMMENT ON COLUMN public.profiles.ruc IS 'RUC (Registro Único de Contribuyentes, 11 dígitos) de la empresa peruana.';

-- 2) Vista internacional (excluye Perú)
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

-- 3) Vista nacional (solo Perú)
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

-- Recargar cache de schema de PostgREST
NOTIFY pgrst, 'reload schema';
