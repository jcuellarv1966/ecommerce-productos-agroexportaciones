-- ============================================================
-- MIGRACIÓN 998: Agregar columna ficha_tecnica_url a products
-- La URL apunta al PDF generado en public/fichas-tecnicas/
-- ============================================================

-- Agregar columna a la tabla products
ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS ficha_tecnica_url TEXT;

COMMENT ON COLUMN public.products.ficha_tecnica_url
  IS 'URL relativa a la ficha técnica PDF del producto (generada desde scripts/generate-fichas-tecnicas.mjs)';

-- Actualizar todos los registros con la URL del PDF
UPDATE public.products
SET ficha_tecnica_url = '/fichas-tecnicas/' || slug || '.pdf';

-- Actualizar la vista v_catalog para incluir el nuevo campo
DROP VIEW IF EXISTS public.v_catalog CASCADE;
CREATE VIEW public.v_catalog AS
SELECT
  p.id,
  p.producer_id,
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
  p.ficha_tecnica_url,
  -- Zona de origen del productor
  pr.zone,
  pr.farm_name,
  -- Imagen principal (posición 0)
  (SELECT pi.url FROM public.product_images pi WHERE pi.product_id = p.id ORDER BY pi.position LIMIT 1) AS main_image,
  -- Lista de certificaciones como array de nombres
  ARRAY(
    SELECT c.name FROM public.certifications c
    JOIN public.product_certifications pc ON pc.certification_id = c.id
    WHERE pc.product_id = p.id
  ) AS certifications
FROM public.products p
JOIN public.producers pr ON pr.id = p.producer_id
WHERE p.is_active = TRUE AND pr.is_active = TRUE;

COMMENT ON VIEW public.v_catalog IS 'Vista pública del catálogo de productos con datos del productor, certificaciones y enlace a ficha técnica PDF.';

-- Verificación
SELECT name, slug, ficha_tecnica_url FROM public.products WHERE ficha_tecnica_url IS NOT NULL ORDER BY name;
