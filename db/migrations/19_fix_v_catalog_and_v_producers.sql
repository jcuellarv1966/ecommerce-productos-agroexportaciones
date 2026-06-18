-- ============================================================
-- MIGRACIÓN 19: Corrección de vistas v_catalog y v_producers
-- Restaura producer_id en v_catalog para compatibilidad con frontend
-- y corrige v_producers para que funcione correctamente.
-- ============================================================

-- 1. Corregir vista v_catalog: restaurar producer_id usando la tabla intermedia
DROP VIEW IF EXISTS public.v_catalog;

CREATE VIEW public.v_catalog AS
SELECT
  p.id,
  -- producer_id del primer productor asociado (compatibilidad con frontend)
  (
    SELECT pp.producer_id
    FROM public.product_producers pp
    WHERE pp.product_id = p.id
    ORDER BY pp.created_at
    LIMIT 1
  ) AS producer_id,
  p.slug,
  p.name,
  p.category,
  p.variety,
  p.description,
  p.caliber,
  p.packaging,
  p.min_order_kg,
  p.price_usd_kg,
  p.season_start,
  p.season_end,
  p.is_featured,
  p.is_active,
  p.price_cif_kg,
  p.price_range,
  p.weekly_change,
  p.monthly_volume,
  p.storage_temp_c,
  p.shelf_life_days,
  p.created_at,
  p.updated_at,
  -- Zona del primer productor asociado
  (
    SELECT pr.zone
    FROM public.product_producers pp
    JOIN public.producers pr ON pr.id = pp.producer_id
    WHERE pp.product_id = p.id
    ORDER BY pp.created_at
    LIMIT 1
  ) AS zone,
  -- Nombre de la finca del primer productor
  (
    SELECT pr.farm_name
    FROM public.product_producers pp
    JOIN public.producers pr ON pr.id = pp.producer_id
    WHERE pp.product_id = p.id
    ORDER BY pp.created_at
    LIMIT 1
  ) AS farm_name,
  -- Array de productores asociados
  (
    SELECT COALESCE(json_agg(json_build_object(
      'id', pr2.id,
      'farm_name', pr2.farm_name,
      'zone', pr2.zone
    ) ORDER BY pr2.farm_name), '[]'::json)
    FROM public.product_producers pp2
    JOIN public.producers pr2 ON pr2.id = pp2.producer_id
    WHERE pp2.product_id = p.id AND pr2.is_active = TRUE
  ) AS producers,
  -- Imagen principal
  (
    SELECT pi.url
    FROM public.product_images pi
    WHERE pi.product_id = p.id
    ORDER BY pi.position
    LIMIT 1
  ) AS main_image,
  -- Certificaciones
  ARRAY(
    SELECT c.name
    FROM public.certifications c
    JOIN public.product_certifications pc ON pc.certification_id = c.id
    WHERE pc.product_id = p.id
  ) AS certifications
FROM public.products p
WHERE p.is_active = TRUE;

COMMENT ON VIEW public.v_catalog IS 'Vista publica del catalogo de productos con producer_id (compatibilidad) y productores N:M.';

-- 2. Corregir vista v_producers: simplificar para que funcione correctamente
DROP VIEW IF EXISTS public.v_producers;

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
  -- Productos asociados via tabla intermedia
  COALESCE((
    SELECT json_agg(prod.name ORDER BY prod.name)
    FROM public.products prod
    JOIN public.product_producers pp ON pp.product_id = prod.id
    WHERE pp.producer_id = pr.id AND prod.is_active = TRUE
  ), '[]'::json) AS products,
  -- Conteo de productos activos
  (
    SELECT COUNT(*)
    FROM public.product_producers pp
    JOIN public.products prod ON prod.id = pp.product_id
    WHERE pp.producer_id = pr.id AND prod.is_active = TRUE
  ) AS products_count,
  -- Certificaciones del productor a traves de sus productos
  COALESCE((
    SELECT json_agg(DISTINCT c.name ORDER BY c.name)
    FROM public.certifications c
    JOIN public.product_certifications pc ON pc.certification_id = c.id
    JOIN public.product_producers pp ON pp.product_id = pc.product_id
    WHERE pp.producer_id = pr.id
  ), '[]'::json) AS certifications,
  -- Imagen principal del primer producto (o logo del productor)
  COALESCE(
    (
      SELECT pi.url
      FROM public.product_images pi
      JOIN public.product_producers pp ON pp.product_id = pi.product_id
      WHERE pp.producer_id = pr.id
      ORDER BY pi.position
      LIMIT 1
    ),
    pr.logo_url
  ) AS main_image,
  -- Volumen total estimado
  COALESCE((
    SELECT SUM(prod.monthly_volume)
    FROM public.products prod
    JOIN public.product_producers pp ON pp.product_id = prod.id
    WHERE pp.producer_id = pr.id AND prod.is_active = TRUE
  ), 0) AS total_monthly_volume,
  -- Socios estimados
  CASE
    WHEN pr.hectares > 0 THEN GREATEST(1, FLOOR(pr.hectares / 5))
    ELSE 1
  END AS estimated_members
FROM public.producers pr
JOIN public.profiles p ON p.id = pr.profile_id;

COMMENT ON VIEW public.v_producers IS 'Vista de productores con perfil, productos N:M, certificaciones y metricas.';
