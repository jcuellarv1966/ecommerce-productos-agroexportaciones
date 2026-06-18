-- ============================================================
-- MIGRACIÓN 18: Tabla intermedia product_producers (relación N:M)
-- Permite que un producto pertenezca a múltiples productores
-- y que un productor tenga múltiples productos.
-- ============================================================

-- 1. Crear tabla intermedia
CREATE TABLE public.product_producers (
  product_id    UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  producer_id   UUID NOT NULL REFERENCES public.producers(id) ON DELETE CASCADE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (product_id, producer_id)
);

COMMENT ON TABLE public.product_producers IS 'Tabla intermedia N:M que vincula productos con productores.';

-- 2. Migrar datos existentes de products.producer_id hacia la tabla intermedia
INSERT INTO public.product_producers (product_id, producer_id)
SELECT id, producer_id
FROM public.products
WHERE producer_id IS NOT NULL
ON CONFLICT (product_id, producer_id) DO NOTHING;

-- 3. Habilitar RLS
ALTER TABLE public.product_producers ENABLE ROW LEVEL SECURITY;

-- Políticas de seguridad
CREATE POLICY "product_producers_select_public" ON public.product_producers
  FOR SELECT USING (TRUE);

CREATE POLICY "product_producers_manage_admin" ON public.product_producers
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "product_producers_manage_own" ON public.product_producers
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.producers p
      WHERE p.id = producer_id AND p.profile_id = auth.uid()
    )
  );

-- 4. Índices para búsquedas rápidas
CREATE INDEX idx_product_producers_producer ON public.product_producers (producer_id);
CREATE INDEX idx_product_producers_product ON public.product_producers (product_id);

-- 5. Actualizar la vista v_producers para usar la tabla intermedia
DROP VIEW IF EXISTS public.v_producers CASCADE;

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
  (
    SELECT COALESCE(json_agg(prod.name ORDER BY prod.name), '[]'::json)
    FROM public.products prod
    JOIN public.product_producers pp ON pp.product_id = prod.id
    WHERE pp.producer_id = pr.id AND prod.is_active = TRUE
  ) AS products,
  (
    SELECT COUNT(*)
    FROM public.products prod
    JOIN public.product_producers pp ON pp.product_id = prod.id
    WHERE pp.producer_id = pr.id AND prod.is_active = TRUE
  ) AS products_count,
  -- Total de certificaciones únicas del productor (a través de sus productos)
  (
    SELECT COALESCE(json_agg(DISTINCT c.name ORDER BY c.name), '[]'::json)
    FROM public.certifications c
    JOIN public.product_certifications pc ON pc.certification_id = c.id
    JOIN public.product_producers pp ON pp.product_id = pc.product_id
    WHERE pp.producer_id = pr.id
  ) AS certifications,
  -- Imagen principal del primer producto (o logo del productor)
  COALESCE(
    (
      SELECT pi.url
      FROM public.product_images pi
      JOIN public.product_producers pp ON pp.product_id = pi.product_id
      JOIN public.products prod ON prod.id = pi.product_id
      WHERE pp.producer_id = pr.id AND prod.is_active = TRUE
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
  -- Socios/miembros
  CASE
    WHEN pr.hectares > 0 THEN GREATEST(1, FLOOR(pr.hectares / 5))
    ELSE 1
  END AS estimated_members
FROM public.producers pr
JOIN public.profiles p ON p.id = pr.profile_id
WHERE pr.is_active = TRUE AND p.role = 'producer';

COMMENT ON VIEW public.v_producers IS 'Vista pública de productores con perfil, productos (N:M), certificaciones y métricas.';

-- 6. Actualizar la vista v_catalog para usar la tabla intermedia
DROP VIEW IF EXISTS public.v_catalog;

CREATE VIEW public.v_catalog AS
SELECT
  p.id,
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
  p.price_cif_kg,
  p.price_range,
  p.weekly_change,
  p.monthly_volume,
  -- Zona del primer productor asociado (para compatibilidad)
  pr.zone,
  pr.farm_name,
  -- Productores asociados como array
  (
    SELECT COALESCE(json_agg(json_build_object('id', pr2.id, 'farm_name', pr2.farm_name, 'zone', pr2.zone) ORDER BY pr2.farm_name), '[]'::json)
    FROM public.product_producers pp2
    JOIN public.producers pr2 ON pr2.id = pp2.producer_id
    WHERE pp2.product_id = p.id AND pr2.is_active = TRUE
  ) AS producers,
  -- Imagen principal
  (SELECT pi.url FROM public.product_images pi WHERE pi.product_id = p.id ORDER BY pi.position LIMIT 1) AS main_image,
  -- Certificaciones
  ARRAY(
    SELECT c.name FROM public.certifications c
    JOIN public.product_certifications pc ON pc.certification_id = c.id
    WHERE pc.product_id = p.id
  ) AS certifications
FROM public.products p
LEFT JOIN public.product_producers pp ON pp.product_id = p.id
LEFT JOIN public.producers pr ON pr.id = pp.producer_id
WHERE p.is_active = TRUE;

COMMENT ON VIEW public.v_catalog IS 'Vista pública del catálogo de productos con productores (N:M) y certificaciones.';
