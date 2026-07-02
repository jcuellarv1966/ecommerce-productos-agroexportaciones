-- ============================================================
-- Migration 56: Vistas para dashboard de productores y
-- compradores internacionales de Ancash
-- ============================================================

BEGIN;

-- ============================================================
-- VISTA 1: v_ancash_producer_directory
-- Directorio completo de productores ancashinos con sus
-- datos de perfil, fundo, productos y certificaciones.
-- ============================================================

DROP VIEW IF EXISTS public.v_ancash_producer_directory;

CREATE VIEW public.v_ancash_producer_directory AS
SELECT
  prf.id AS profile_id,
  prf.full_name,
  prf.company_name,
  prf.contact_email,
  prf.phone,
  prf.bio,
  prf.is_verified,
  pr.id AS producer_id,
  pr.farm_name,
  pr.zone,
  pr.address,
  pr.hectares,
  pr.founded_year,
  pr.export_since,
  pr.sectors,
  pr.campaign_2025,
  pr.campaign_2026,
  pr.is_active,
  pr.social_media->>'web' AS website,
  (
    SELECT jsonb_agg(DISTINCT p.name)
    FROM public.product_producers pp
    JOIN public.products p ON p.id = pp.product_id
    WHERE pp.producer_id = pr.id
  ) AS products,
  (
    SELECT jsonb_agg(DISTINCT c.name)
    FROM public.producer_certifications pc
    JOIN public.certifications c ON c.id = pc.certification_id
    WHERE pc.producer_id = pr.id
  ) AS certifications,
  (
    SELECT jsonb_agg(DISTINCT pd.country)
    FROM public.producer_destinations pd
    WHERE pd.producer_id = pr.id
  ) AS export_destinations,
  (
    SELECT jsonb_agg(DISTINCT pp.partner_name)
    FROM public.producer_partners pp
    WHERE pp.producer_id = pr.id
  ) AS partners
FROM public.profiles prf
JOIN public.producers pr ON pr.profile_id = prf.id
WHERE prf.role = 'producer'
ORDER BY prf.company_name;

COMMENT ON VIEW public.v_ancash_producer_directory IS
  'Directorio completo de productores agroexportadores de Ancash con productos, certificaciones, destinos y aliados.';


-- ============================================================
-- VISTA 2: v_international_buyers
-- Compradores internacionales (excluye Perú) con sus
-- intereses por producto.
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
-- VISTA 3 (adicional): v_ancash_export_summary
-- Resumen de capacidad exportadora por zona
-- ============================================================

DROP VIEW IF EXISTS public.v_ancash_export_summary;

CREATE VIEW public.v_ancash_export_summary AS
SELECT
  pr.zone,
  COUNT(DISTINCT pr.id) AS total_producers,
  COUNT(DISTINCT prf.id) FILTER (WHERE prf.is_verified) AS verified_producers,
  COALESCE(SUM(pr.hectares), 0) AS total_hectares,
  COALESCE(AVG(pr.hectares)::DECIMAL(10,1), 0) AS avg_hectares,
  COALESCE(SUM(pr.campaign_2026), 0) AS total_campaign_2026_ton,
  COALESCE(AVG(pr.founded_year)::INT, 0) AS avg_founded_year,
  COUNT(DISTINCT pp.product_id) AS unique_products,
  (
    SELECT jsonb_agg(DISTINCT p.name)
    FROM public.producers p2
    JOIN public.product_producers pp2 ON pp2.producer_id = p2.id
    JOIN public.products p ON p.id = pp2.product_id
    WHERE p2.zone = pr.zone
  ) AS products_per_zone
FROM public.producers pr
LEFT JOIN public.profiles prf ON prf.id = pr.profile_id
LEFT JOIN public.product_producers pp ON pp.producer_id = pr.id
WHERE pr.is_active = true
GROUP BY pr.zone
ORDER BY total_hectares DESC;

COMMENT ON VIEW public.v_ancash_export_summary IS
  'Resumen de capacidad exportadora agregada por zona de Ancash.';


-- ============================================================
-- VERIFICACIÓN
-- ============================================================

SELECT '=== Migration 56: Vistas de dashboard creadas ===' AS info;

SELECT table_name AS view_name
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_type = 'VIEW'
  AND (table_name LIKE 'v_ancash%' OR table_name = 'v_international_buyers')
ORDER BY table_name;

COMMIT;
