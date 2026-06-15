-- ============================================================
-- Script para poblar productos desde Supabase con imágenes y certificaciones
-- ============================================================

-- Primero, limpiar productos existentes
DELETE FROM public.products WHERE id IN (
  SELECT id FROM public.products
);

-- Insertar productos desde Supabase con imágenes y certificaciones
INSERT INTO public.products (
  id, producer_id, name, slug, category, variety, description, 
  long_description, origin, valley, image, fallback, gallery,
  certifications, availability, min_order, incoterms, payment_terms,
  specs, price_per_kg, weekly_change, monthly_volume, featured
) 
SELECT 
  p.id,
  p.producer_id,
  p.name,
  p.slug,
  p.category,
  p.variety,
  p.description,
  p.long_description,
  p.origin,
  p.valley,
  p.image,
  p.fallback,
  p.gallery,
  p.certifications,
  p.availability,
  p.min_order,
  p.incoterms,
  p.payment_terms,
  p.specs,
  p.price_per_kg,
  p.weekly_change,
  p.monthly_volume,
  p.featured
FROM (
  SELECT 
    p.id,
    p.producer_id,
    p.name,
    p.slug,
    p.category,
    p.variety,
    p.description,
    p.long_description,
    p.origin,
    p.valley,
    -- Obtener primera imagen como principal
    (SELECT pi.image_url 
     FROM public.product_images pi 
     WHERE pi.product_id = p.id 
     ORDER BY pi.is_primary DESC, pi.display_order ASC 
     LIMIT 1) as image,
    -- Fallback image
    'https://images.unsplash.com/photo-1601039641847-7857b994d704?auto=format&fit=crop&w=1200&q=80' as fallback,
    -- Galería de imágenes
    ARRAY(
      SELECT pi.image_url 
      FROM public.product_images pi 
      WHERE pi.product_id = p.id 
      ORDER BY pi.is_primary DESC, pi.display_order ASC
    ) as gallery,
    -- Certificaciones del productor
    (
      SELECT ARRAY_AGG(DISTINCT c.name)
      FROM public.certifications c
      JOIN public.producers p2 ON c.producer_id = p2.id
      WHERE p2.id = p.producer_id
    ) as certifications,
    -- Disponibilidad (temporada)
    CASE 
      WHEN p.name ILIKE '%Palta%' THEN 'Marzo - Julio'
      WHEN p.name ILIKE '%Mango%' THEN 'Noviembre - Febrero'
      WHEN p.name ILIKE '%Arándanos%' THEN 'Enero - Abril'
      WHEN p.name ILIKE '%Espárragos%' THEN 'Enero - Marzo'
      WHEN p.name ILIKE '%Quinua%' THEN 'Mayo - Julio'
      WHEN p.name ILIKE '%Café%' THEN 'Octubre - Diciembre'
      WHEN p.name ILIKE '%Cacao%' THEN 'Febrero - Abril'
      WHEN p.name ILIKE '%Chía%' THEN 'Junio - Agosto'
      ELSE 'Todo el año'
    END as availability,
    -- Pedido mínimo
    CASE 
      WHEN p.name ILIKE '%Palta%' THEN '"1 contenedor 40\' (20 t)'
      WHEN p.name ILIKE '%Mango%' THEN '"1 contenedor 40\' (20 t)'
      WHEN p.name ILIKE '%Arándanos%' THEN '"5 contenedores 40\' (100 t)'
      WHEN p.name ILIKE '%Espárragos%' THEN '"2 contenedores 40\' (40 t)'
      WHEN p.name ILIKE '%Quinua%' THEN '"3 contenedores 40\' (60 t)'
      WHEN p.name ILIKE '%Café%' THEN '"1 contenedor 40\' (20 t)'
      WHEN p.name ILIKE '%Cacao%' THEN '"2 contenedores 40\' (40 t)'
      WHEN p.name ILIKE '%Chía%' THEN '"1 contenedor 40\' (20 t)'
      ELSE '"1 contenedor 40\' (20 t)'
    END as min_order,
    -- Incoterms
    ARRAY['FOB', 'CIF', 'EXW'] as incoterms,
    -- Términos de pago
    '30% anticipo, 70% contra B/L' as payment_terms,
    -- Especificaciones técnicas
    (
      SELECT jsonb_build_object(
        'calibre', p.caliber,
        'empaque', p.packaging,
        'temperatura', p.storage_temp_c || '°C',
        'vida_util', p.shelf_life_days || ' días post-cosecha',
        'brix', p.caliber || 'Madurez 22-26% materia seca',
        'contenedor', '40\' Reefer (20-22 t)'
      )
    ) as specs,
    -- Precios por kg
    (
      SELECT jsonb_build_object(
        'fob', p.price_usd_kg,
        'cif', p.price_usd_kg * 1.15,
        'range', p.price_usd_kg || ' - ' || (p.price_usd_kg + 0.5)
      )
    ) as price_per_kg,
    -- Cambio semanal (simulado)
    ROUND(RANDOM() * 10 - 5, 1) as weekly_change,
    -- Volumen mensual (simulado)
    FLOOR(RANDOM() * 200 + 50) as monthly_volume,
    -- Productos destacados (selección aleatoria)
    (RANDOM() > 0.7) as featured
  FROM public.products p
) as products_data
ON CONFLICT (id) DO UPDATE SET
  producer_id = EXCLUDED.producer_id,
  name = EXCLUDED.name,
  slug = EXCLUDED.slug,
  category = EXCLUDED.category,
  variety = EXCLUDED.variety,
  description = EXCLUDED.description,
  long_description = EXCLUDED.long_description,
  origin = EXCLUDED.origin,
  valley = EXCLUDED.valley,
  image = EXCLUDED.image,
  fallback = EXCLUDED.fallback,
  gallery = EXCLUDED.gallery,
  certifications = EXCLUDED.certifications,
  availability = EXCLUDED.availability,
  min_order = EXCLUDED.min_order,
  incoterms = EXCLUDED.incoterms,
  payment_terms = EXCLUDED.payment_terms,
  specs = EXCLUDED.specs,
  price_per_kg = EXCLUDED.price_per_kg,
  weekly_change = EXCLUDED.weekly_change,
  monthly_volume = EXCLUDED.monthly_volume,
  featured = EXCLUDED.featured,
  updated_at = NOW();

-- Verificar los productos insertados
SELECT 
  id,
  name,
  category,
  variety,
  price_usd_kg,
  featured,
  (SELECT COUNT(*) FROM unnest(certifications)) as cert_count
FROM public.products
ORDER BY featured DESC, name;

-- Mostrar resumen
SELECT 
  COUNT(*) as total_productos,
  COUNT(*) FILTER (WHERE featured = true) as productos_destacados,
  COUNT(DISTINCT category) as categorias_distintas,
  COUNT(DISTINCT producer_id) as productores_distintos
FROM public.products;