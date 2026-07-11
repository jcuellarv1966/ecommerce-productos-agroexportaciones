-- ============================================================
-- FIX 94: Crear tabla faltante + Eliminar vistas ROTAS
-- Ejecutar TODO este script en el SQL Editor de Supabase
-- ============================================================

-- ============================================================
-- PASO 1: Verificar y crear la tabla buyer_product_interests
-- Las vistas v_international_buyers y v_national_buyers
-- referencian esta tabla pero nunca fue CREATEd
-- ============================================================

CREATE TABLE IF NOT EXISTS public.buyer_product_interests (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  buyer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  product_category TEXT NOT NULL,
  product_name TEXT NOT NULL,
  priority INTEGER DEFAULT 1,
  estimated_quantity NUMERIC,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_bpi_buyer_id ON public.buyer_product_interests(buyer_id);
CREATE INDEX IF NOT EXISTS idx_bpi_category ON public.buyer_product_interests(product_category);

-- ============================================================
-- PASO 2: Eliminar TODAS las vistas que podrían estar rotas
-- PostgreSQL NO valida vistas al crearlas, solo al consultarlas
-- GoTrue falla al introspeccionar vistas con referencias rotas
-- ============================================================

DROP VIEW IF EXISTS public.v_international_buyers CASCADE;
DROP VIEW IF EXISTS public.v_national_buyers CASCADE;
DROP VIEW IF EXISTS public.v_ancash_producer_directory CASCADE;
DROP VIEW IF EXISTS public.v_ancash_export_summary CASCADE;
DROP VIEW IF EXISTS public.v_top_products_ytd CASCADE;
DROP VIEW IF EXISTS public.v_top_products_ytd_ancash CASCADE;
DROP VIEW IF EXISTS public.v_daily_coverage CASCADE;
DROP VIEW IF EXISTS public.v_export_stats_ancash CASCADE;
DROP VIEW IF EXISTS public.v_monthly_export_summary CASCADE;
DROP VIEW IF EXISTS public.v_var_referencial CASCADE;
DROP VIEW IF EXISTS public.v_market_indicators CASCADE;

-- ============================================================
-- PASO 3: Recrear SOLO las vistas esenciales que la app usa
-- ============================================================

-- 3a: v_international_buyers
CREATE OR REPLACE VIEW public.v_international_buyers AS
SELECT
  prf.id AS buyer_id,
  prf.full_name,
  prf.company_name,
  prf.country,
  COALESCE(prf.contact_email, prf.email) AS contact_email,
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
    WHERE i.contact_email = COALESCE(prf.contact_email, prf.email)
  ) AS total_inquiries
FROM public.profiles prf
WHERE prf.role = 'buyer'
  AND (prf.country IS NULL OR prf.country <> 'Peru')
ORDER BY prf.country, prf.company_name;

COMMENT ON VIEW public.v_international_buyers IS
  'Compradores internacionales (excluye Peru) con intereses por producto y consultas.';

-- 3b: v_national_buyers
CREATE OR REPLACE VIEW public.v_national_buyers AS
SELECT
  prf.id AS buyer_id,
  prf.full_name,
  prf.company_name,
  prf.country,
  COALESCE(prf.contact_email, prf.email) AS contact_email,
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
    WHERE i.contact_email = COALESCE(prf.contact_email, prf.email)
  ) AS total_inquiries
FROM public.profiles prf
WHERE prf.role = 'buyer'
  AND prf.country = 'Peru'
ORDER BY prf.company_name;

COMMENT ON VIEW public.v_national_buyers IS
  'Compradores nacionales (Peru) con intereses por producto y consultas.';

-- ============================================================
-- PASO 4: Recargar schema cache
-- ============================================================

NOTIFY pgrst, 'reload schema';

-- ============================================================
-- PASO 5: VERIFICACION (resultado en pestaña Results)
-- ============================================================

SELECT 'buyer_product_interests' AS tabla,
  EXISTS(SELECT 1 FROM information_schema.tables WHERE table_name='buyer_product_interests' AND table_schema='public') AS existe;

SELECT 'v_international_buyers' AS vista,
  (SELECT COUNT(*) FROM public.v_international_buyers) AS filas;

SELECT 'v_national_buyers' AS vista,
  (SELECT COUNT(*) FROM public.v_national_buyers) AS filas;
