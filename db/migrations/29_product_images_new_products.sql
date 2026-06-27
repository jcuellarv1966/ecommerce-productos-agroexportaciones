-- ============================================================
-- MIGRACIÓN 29: Imágenes para los 4 nuevos productos
-- Hortalizas Orgánicas Mixtas, Zarzamora, Aguaymanto, Uva Red Globe
-- Sin TRUNCATE — solo INSERT para no afectar imágenes existentes
-- Fuente: Pexels (imágenes gratuitas licencia CC0)
-- ============================================================

DO $$
DECLARE
  v_id UUID;
BEGIN
  -- ============================================================
  -- HORTALIZAS ORGÁNICAS MIXTAS (× 4 imágenes)
  -- Lechuga Baby, Rúcula, Albahaca, Menta — hortalizas gourmet
  -- ============================================================
  SELECT id INTO v_id FROM public.products WHERE slug = 'hortalizas-organicas-mixtas';
  IF FOUND THEN
    INSERT INTO public.product_images (product_id, url, alt_text, position) VALUES
      (v_id, 'https://images.pexels.com/photos/8286790/pexels-photo-8286790.jpeg', 'Hortalizas Orgánicas Mixtas - Verduras frescas variadas', 0),
      (v_id, 'https://images.pexels.com/photos/37416573/pexels-photo-37416573.jpeg', 'Hortalizas Orgánicas Mixtas - Hojas verdes frescas', 1),
      (v_id, 'https://images.pexels.com/photos/24334853/pexels-photo-24334853.jpeg', 'Hortalizas Orgánicas Mixtas - Campo de cultivo', 2),
      (v_id, 'https://images.pexels.com/photos/33819805/pexels-photo-33819805.jpeg', 'Hortalizas Orgánicas Mixtas - Cosecha en canasta', 3)
    ON CONFLICT DO NOTHING;
  END IF;

  -- ============================================================
  -- ZARZAMORA (× 4 imágenes de blackberry / mora)
  -- ============================================================
  SELECT id INTO v_id FROM public.products WHERE slug = 'zarzamora';
  IF FOUND THEN
    INSERT INTO public.product_images (product_id, url, alt_text, position) VALUES
      (v_id, 'https://images.pexels.com/photos/32769163/pexels-photo-32769163.jpeg', 'Zarzamora - Frutos frescos', 0),
      (v_id, 'https://images.pexels.com/photos/12778331/pexels-photo-12778331.jpeg', 'Zarzamora - Primer plano', 1),
      (v_id, 'https://images.pexels.com/photos/17807341/pexels-photo-17807341.jpeg', 'Zarzamora - Arbusto en campo', 2),
      (v_id, 'https://images.pexels.com/photos/17815956/pexels-photo-17815956.jpeg', 'Zarzamora - Cosecha en canasta', 3)
    ON CONFLICT DO NOTHING;
  END IF;

  -- ============================================================
  -- AGUAYMANTO (× 4 imágenes de goldenberry / physalis)
  -- ============================================================
  SELECT id INTO v_id FROM public.products WHERE slug = 'aguaymanto';
  IF FOUND THEN
    INSERT INTO public.product_images (product_id, url, alt_text, position) VALUES
      (v_id, 'https://images.pexels.com/photos/5945910/pexels-photo-5945910.jpeg', 'Aguaymanto - Frutos con cáscara', 0),
      (v_id, 'https://images.pexels.com/photos/34216309/pexels-photo-34216309.jpeg', 'Aguaymanto - Bol de madera', 1),
      (v_id, 'https://images.pexels.com/photos/19707374/pexels-photo-19707374.jpeg', 'Aguaymanto - Presentación en mesa', 2),
      (v_id, 'https://images.pexels.com/photos/14364720/pexels-photo-14364720.jpeg', 'Aguaymanto - Planta de cultivo', 3)
    ON CONFLICT DO NOTHING;
  END IF;

  -- ============================================================
  -- UVA RED GLOBE (× 4 imágenes de uva de mesa)
  -- ============================================================
  SELECT id INTO v_id FROM public.products WHERE slug = 'uva-red-globe';
  IF FOUND THEN
    INSERT INTO public.product_images (product_id, url, alt_text, position) VALUES
      (v_id, 'https://images.pexels.com/photos/7890085/pexels-photo-7890085.jpeg', 'Uva Red Globe - Racimo fresco', 0),
      (v_id, 'https://images.pexels.com/photos/14820584/pexels-photo-14820584.jpeg', 'Uva Red Globe - Viñedo', 1),
      (v_id, 'https://images.pexels.com/photos/28768625/pexels-photo-28768625.jpeg', 'Uva Red Globe - Canastas en mercado', 2),
      (v_id, 'https://images.pexels.com/photos/708777/pexels-photo-708777.jpeg', 'Uva Red Globe - Gotas de agua', 3)
    ON CONFLICT DO NOTHING;
  END IF;
END $$;

-- Verificación
SELECT p.name AS producto, p.slug, COUNT(pi.id) AS total_imagenes
FROM public.products p
LEFT JOIN public.product_images pi ON pi.product_id = p.id
WHERE p.slug IN ('hortalizas-organicas-mixtas', 'zarzamora', 'aguaymanto', 'uva-red-globe')
GROUP BY p.id, p.name, p.slug
ORDER BY p.name;
