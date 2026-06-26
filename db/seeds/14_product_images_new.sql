-- ============================================================
-- Imágenes para los 2 nuevos productos
-- Frambuesa Orgánica (× 4) y Maracuyá (× 4)
-- Sin TRUNCATE — solo INSERT para no afectar imágenes existentes
-- ============================================================

DO $$
DECLARE
  v_id UUID;
BEGIN
  -- ============================================================
  -- FRAMBUESA ORGÁNICA (× 4 imágenes de frambuesa)
  -- ============================================================
  SELECT id INTO v_id FROM public.products WHERE slug = 'frambuesa-organica';
  IF FOUND THEN
    INSERT INTO public.product_images (product_id, url, alt_text, position) VALUES
      (v_id, 'https://images.pexels.com/photos/1046350/pexels-photo-1046350.jpeg', 'Frambuesa Orgánica - Frutos rojos', 0),
      (v_id, 'https://images.pexels.com/photos/1350964/pexels-photo-1350964.jpeg', 'Frambuesa Orgánica - Primer plano', 1),
      (v_id, 'https://images.pexels.com/photos/1472443/pexels-photo-1472443.jpeg', 'Frambuesa Orgánica - Campo de altura', 2),
      (v_id, 'https://images.pexels.com/photos/579473/pexels-photo-579473.jpeg', 'Frambuesa Orgánica - Cosecha andina', 3)
    ON CONFLICT DO NOTHING;
  END IF;

  -- ============================================================
  -- MARACUYÁ (× 4 imágenes de maracuyá / passion fruit)
  -- ============================================================
  SELECT id INTO v_id FROM public.products WHERE slug = 'maracuya';
  IF FOUND THEN
    INSERT INTO public.product_images (product_id, url, alt_text, position) VALUES
      (v_id, 'https://images.pexels.com/photos/5945951/pexels-photo-5945951.jpeg', 'Maracuyá - Fruto partido', 0),
      (v_id, 'https://images.pexels.com/photos/28882153/pexels-photo-28882153.jpeg', 'Maracuyá - Mitad sobre fondo blanco', 1),
      (v_id, 'https://images.pexels.com/photos/867349/pexels-photo-867349.jpeg', 'Maracuyá - Fruto entero amarillo', 2),
      (v_id, 'https://images.pexels.com/photos/28882154/pexels-photo-28882154.jpeg', 'Maracuyá - Pulpa y semillas', 3)
    ON CONFLICT DO NOTHING;
  END IF;
END $$;
