-- ============================================================
-- MIGRACIÓN 11: Agregar campos faltantes a products y expandir v_catalog
-- ============================================================

-- 1. Agregar columnas a products para datos de mercado
ALTER TABLE public.products
ADD COLUMN IF NOT EXISTS weekly_change NUMERIC(6, 2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS monthly_volume NUMERIC(10, 2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS price_cif_kg NUMERIC(10, 4),
ADD COLUMN IF NOT EXISTS price_range TEXT;

-- 2. Actualizar v_catalog para incluir galería completa de imágenes
DROP VIEW IF EXISTS public.v_catalog;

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
  p.price_cif_kg,
  p.price_range,
  p.season_start,
  p.season_end,
  p.is_featured,
  p.weekly_change,
  p.monthly_volume,
  -- Zona de origen del productor
  pr.zone,
  pr.farm_name,
  -- Imagen principal (posición 0)
  (SELECT pi.url FROM public.product_images pi WHERE pi.product_id = p.id ORDER BY pi.position LIMIT 1) AS main_image,
  -- Galería completa de imágenes (array de URLs ordenadas por posición)
  COALESCE((
    SELECT json_agg(pi.url ORDER BY pi.position)
    FROM public.product_images pi
    WHERE pi.product_id = p.id
  ), '[]'::json) AS gallery,
  -- Lista de certificaciones como array de nombres
  ARRAY(
    SELECT c.name FROM public.certifications c
    JOIN public.product_certifications pc ON pc.certification_id = c.id
    WHERE pc.product_id = p.id
  ) AS certifications
FROM public.products p
JOIN public.producers pr ON pr.id = p.producer_id
WHERE p.is_active = TRUE AND pr.is_active = TRUE;

COMMENT ON VIEW public.v_catalog IS 'Vista pública del catálogo con galería completa, precios CIF, variación semanal y volumen mensual.';

-- 3. Poblar datos de ejemplo para productos existentes (opcional - ajustar según datos reales)
UPDATE public.products SET
  weekly_change = CASE name
    WHEN 'Palta Hass' THEN 2.4
    WHEN 'Mango Kent' THEN -1.2
    WHEN 'Arándanos' THEN 4.8
    WHEN 'Espárragos Verdes' THEN 0.6
    WHEN 'Quinua Blanca' THEN 1.8
    WHEN 'Café Orgánico' THEN 0.4
    WHEN 'Cacao Fino' THEN 2.1
    WHEN 'Chía Orgánica' THEN -0.3
    ELSE 0
  END,
  monthly_volume = CASE name
    WHEN 'Palta Hass' THEN 142
    WHEN 'Mango Kent' THEN 98
    WHEN 'Arándanos' THEN 32
    WHEN 'Espárragos Verdes' THEN 67
    WHEN 'Quinua Blanca' THEN 45
    WHEN 'Café Orgánico' THEN 18
    WHEN 'Cacao Fino' THEN 8
    WHEN 'Chía Orgánica' THEN 22
    ELSE 0
  END,
  price_cif_kg = CASE name
    WHEN 'Palta Hass' THEN 4.25
    WHEN 'Mango Kent' THEN 2.55
    WHEN 'Arándanos' THEN 8.10
    WHEN 'Espárragos Verdes' THEN 4.60
    WHEN 'Quinua Blanca' THEN 5.40
    WHEN 'Café Orgánico' THEN 7.40
    WHEN 'Cacao Fino' THEN 9.50
    WHEN 'Chía Orgánica' THEN 5.70
    ELSE NULL
  END,
  price_range = CASE name
    WHEN 'Palta Hass' THEN '3.60 - 4.50'
    WHEN 'Mango Kent' THEN '2.00 - 2.70'
    WHEN 'Arándanos' THEN '7.00 - 8.50'
    WHEN 'Espárragos Verdes' THEN '3.80 - 4.90'
    WHEN 'Quinua Blanca' THEN '4.60 - 5.60'
    WHEN 'Café Orgánico' THEN '6.40 - 7.80'
    WHEN 'Cacao Fino' THEN '8.50 - 10.00'
    WHEN 'Chía Orgánica' THEN '4.90 - 5.90'
    ELSE NULL
  END;

-- 4. Índices para consultas frecuentes
CREATE INDEX IF NOT EXISTS idx_products_weekly_change ON public.products (weekly_change);
CREATE INDEX IF NOT EXISTS idx_products_monthly_volume ON public.products (monthly_volume);