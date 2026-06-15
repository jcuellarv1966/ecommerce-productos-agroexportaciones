-- ============================================================
-- MIGRACIÓN 12: Crear vista v_producers para catálogo completo de productores
-- ============================================================

-- Vista de productores con perfil, productos, certificaciones e imágenes
CREATE VIEW public.v_producers AS
SELECT
  pr.id,
  pr.profile_id,
  pr.farm_name,
  pr.zone,
  pr.address,
  pr.hectares,
  pr.founded_year,
  pr.export_since,
  pr.logo_url,
  pr.banner_url,
  pr.social_media,
  pr.is_active,
  pr.created_at,
  pr.updated_at,
  -- Perfil del usuario
  p.full_name AS producer_name,
  p.company_name,
  p.country,
  p.phone,
  p.avatar_url,
  p.bio AS profile_bio,
  p.is_verified,
  -- Conteo de productos activos
  (
    SELECT COUNT(*)
    FROM public.products prod
    WHERE prod.producer_id = pr.id AND prod.is_active = TRUE
  ) AS products_count,
  -- Array de nombres de productos
  (
    SELECT COALESCE(json_agg(prod.name ORDER BY prod.name), '[]'::json)
    FROM public.products prod
    WHERE prod.producer_id = pr.id AND prod.is_active = TRUE
  ) AS products,
  -- Total de certificaciones únicas del productor (a través de sus productos)
  (
    SELECT COALESCE(json_agg(DISTINCT c.name ORDER BY c.name), '[]'::json)
    FROM public.certifications c
    JOIN public.product_certifications pc ON pc.certification_id = c.id
    JOIN public.products prod ON prod.id = pc.product_id
    WHERE prod.producer_id = pr.id AND prod.is_active = TRUE
  ) AS certifications,
  -- Imagen principal del primer producto (o logo del productor)
  COALESCE(
    (
      SELECT pi.url
      FROM public.product_images pi
      JOIN public.products prod ON prod.id = pi.product_id
      WHERE prod.producer_id = pr.id AND prod.is_active = TRUE
      ORDER BY pi.position
      LIMIT 1
    ),
    pr.logo_url
  ) AS main_image,
  -- Volumen total estimado (suma de monthly_volume de productos)
  COALESCE((
    SELECT SUM(prod.monthly_volume)
    FROM public.products prod
    WHERE prod.producer_id = pr.id AND prod.is_active = TRUE
  ), 0) AS total_monthly_volume,
  -- Socios/miembros (usamos hectares como proxy o campo dedicado si existe)
  CASE
    WHEN pr.hectares > 0 THEN GREATEST(1, FLOOR(pr.hectares / 5))
    ELSE 1
  END AS estimated_members
FROM public.producers pr
JOIN public.profiles p ON p.id = pr.profile_id
WHERE pr.is_active = TRUE AND p.role = 'producer';

COMMENT ON VIEW public.v_producers IS 'Vista pública de productores con perfil, productos, certificaciones y métricas agregadas.';

-- Índice para búsqueda de texto en productores
CREATE INDEX IF NOT EXISTS idx_producers_search ON public.producers USING GIN (
  to_tsvector('spanish'::regconfig, coalesce(farm_name, '') || ' ' || coalesce(address, ''))
);