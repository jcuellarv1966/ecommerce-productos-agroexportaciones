-- ============================================================
-- Poblar tabla: product_images
-- Imágenes de la galería de los productos agrícolas (21 productos)
-- Cada producto tiene 4 imágenes (posición 0 = portada)
-- Fuentes: Pexels (imágenes gratuitas licencia CC0)
-- ============================================================

TRUNCATE TABLE public.product_images CASCADE;

DO $$
DECLARE
  v_id UUID;
BEGIN
  -- ============================================================
  -- PALTA HASS (3 variantes × 4 imágenes de palta)
  -- ============================================================
  SELECT id INTO v_id FROM public.products WHERE slug = 'palta-hass';
  IF FOUND THEN
    INSERT INTO public.product_images (product_id, url, alt_text, position) VALUES
      (v_id, 'https://images.pexels.com/photos/31833143/pexels-photo-31833143.jpeg', 'Palta Hass - Vista frontal', 0),
      (v_id, 'https://images.pexels.com/photos/29183610/pexels-photo-29183610.jpeg', 'Palta Hass - Campo de cultivo', 1),
      (v_id, 'https://images.pexels.com/photos/10112469/pexels-photo-10112469.jpeg', 'Palta Hass - Mitad abierta', 2),
      (v_id, 'https://images.pexels.com/photos/3540652/pexels-photo-3540652.jpeg', 'Palta Hass - Cosecha sostenible', 3);
  END IF;

  SELECT id INTO v_id FROM public.products WHERE slug = 'palta-hass-organica-andina';
  IF FOUND THEN
    INSERT INTO public.product_images (product_id, url, alt_text, position) VALUES
      (v_id, 'https://images.pexels.com/photos/31833143/pexels-photo-31833143.jpeg', 'Palta Hass Orgánica Andina - Vista frontal', 0),
      (v_id, 'https://images.pexels.com/photos/29183610/pexels-photo-29183610.jpeg', 'Palta Hass Orgánica Andina - Campo', 1),
      (v_id, 'https://images.pexels.com/photos/10112469/pexels-photo-10112469.jpeg', 'Palta Hass Orgánica Andina - Mitad', 2),
      (v_id, 'https://images.pexels.com/photos/3540652/pexels-photo-3540652.jpeg', 'Palta Hass Orgánica Andina - Cosecha', 3);
  END IF;

  SELECT id INTO v_id FROM public.products WHERE slug = 'palta-hass-organica-valle';
  IF FOUND THEN
    INSERT INTO public.product_images (product_id, url, alt_text, position) VALUES
      (v_id, 'https://images.pexels.com/photos/31833143/pexels-photo-31833143.jpeg', 'Palta Hass Orgánica Valle - Vista frontal', 0),
      (v_id, 'https://images.pexels.com/photos/29183610/pexels-photo-29183610.jpeg', 'Palta Hass Orgánica Valle - Campo', 1),
      (v_id, 'https://images.pexels.com/photos/10112469/pexels-photo-10112469.jpeg', 'Palta Hass Orgánica Valle - Mitad', 2),
      (v_id, 'https://images.pexels.com/photos/3540652/pexels-photo-3540652.jpeg', 'Palta Hass Orgánica Valle - Cosecha', 3);
  END IF;

  -- ============================================================
  -- MANGO KENT (3 variantes × 4 imágenes de mango)
  -- ============================================================
  SELECT id INTO v_id FROM public.products WHERE slug = 'mango-kent';
  IF FOUND THEN
    INSERT INTO public.product_images (product_id, url, alt_text, position) VALUES
      (v_id, 'https://images.pexels.com/photos/2935021/pexels-photo-2935021.jpeg', 'Mango Kent - Fruto entero', 0),
      (v_id, 'https://images.pexels.com/photos/11876965/pexels-photo-11876965.jpeg', 'Mango Kent - Rodajas', 1),
      (v_id, 'https://images.pexels.com/photos/16665794/pexels-photo-16665794.jpeg', 'Mango Kent - Plantación', 2),
      (v_id, 'https://images.pexels.com/photos/20987903/pexels-photo-20987903.jpeg', 'Mango Kent - Presentación', 3);
  END IF;

  SELECT id INTO v_id FROM public.products WHERE slug = 'mango-kent-ht-casma';
  IF FOUND THEN
    INSERT INTO public.product_images (product_id, url, alt_text, position) VALUES
      (v_id, 'https://images.pexels.com/photos/2935021/pexels-photo-2935021.jpeg', 'Mango Kent HT Casma - Fruto', 0),
      (v_id, 'https://images.pexels.com/photos/11876965/pexels-photo-11876965.jpeg', 'Mango Kent HT Casma - Rodajas', 1),
      (v_id, 'https://images.pexels.com/photos/16665794/pexels-photo-16665794.jpeg', 'Mango Kent HT Casma - Plantación', 2),
      (v_id, 'https://images.pexels.com/photos/20987903/pexels-photo-20987903.jpeg', 'Mango Kent HT Casma - Cosecha', 3);
  END IF;

  SELECT id INTO v_id FROM public.products WHERE slug = 'mango-kent-iqf';
  IF FOUND THEN
    INSERT INTO public.product_images (product_id, url, alt_text, position) VALUES
      (v_id, 'https://images.pexels.com/photos/2935021/pexels-photo-2935021.jpeg', 'Mango Kent IQF - Congelado', 0),
      (v_id, 'https://images.pexels.com/photos/11876965/pexels-photo-11876965.jpeg', 'Mango Kent IQF - Trozos', 1),
      (v_id, 'https://images.pexels.com/photos/16665794/pexels-photo-16665794.jpeg', 'Mango Kent IQF - Procesamiento', 2),
      (v_id, 'https://images.pexels.com/photos/20987903/pexels-photo-20987903.jpeg', 'Mango Kent IQF - Empaque', 3);
  END IF;

  -- ============================================================
  -- ARÁNDANOS (2 variantes × 4 imágenes de arándanos)
  -- ============================================================
  SELECT id INTO v_id FROM public.products WHERE slug = 'arandanos-biloxi';
  IF FOUND THEN
    INSERT INTO public.product_images (product_id, url, alt_text, position) VALUES
      (v_id, 'https://images.pexels.com/photos/583837/pexels-photo-583837.jpeg', 'Arándanos Biloxi - Frutos frescos', 0),
      (v_id, 'https://images.pexels.com/photos/2418651/pexels-photo-2418651.jpeg', 'Arándanos Biloxi - Arbusto', 1),
      (v_id, 'https://images.pexels.com/photos/139749/pexels-photo-139749.jpeg', 'Arándanos Biloxi - Cosecha', 2),
      (v_id, 'https://images.pexels.com/photos/718143/pexels-photo-718143.jpeg', 'Arándanos Biloxi - Campo de cultivo', 3);
  END IF;

  SELECT id INTO v_id FROM public.products WHERE slug = 'arandano-fresco-huarmey';
  IF FOUND THEN
    INSERT INTO public.product_images (product_id, url, alt_text, position) VALUES
      (v_id, 'https://images.pexels.com/photos/583837/pexels-photo-583837.jpeg', 'Arándano Fresco Huarmey - Frutos', 0),
      (v_id, 'https://images.pexels.com/photos/2418651/pexels-photo-2418651.jpeg', 'Arándano Fresco Huarmey - Campo', 1),
      (v_id, 'https://images.pexels.com/photos/139749/pexels-photo-139749.jpeg', 'Arándano Fresco Huarmey - Empaque', 2),
      (v_id, 'https://images.pexels.com/photos/718143/pexels-photo-718143.jpeg', 'Arándano Fresco Huarmey - Cosecha', 3);
  END IF;

  -- ============================================================
  -- ESPÁRRAGOS (2 variantes × 4 imágenes de espárragos)
  -- ============================================================
  SELECT id INTO v_id FROM public.products WHERE slug = 'esparragos-verdes';
  IF FOUND THEN
    INSERT INTO public.product_images (product_id, url, alt_text, position) VALUES
      (v_id, 'https://images.pexels.com/photos/351679/pexels-photo-351679.jpeg', 'Espárragos Verdes - Atado fresco', 0),
      (v_id, 'https://images.pexels.com/photos/42165/pexels-photo-42165.jpeg', 'Espárragos Verdes - Campo', 1),
      (v_id, 'https://images.pexels.com/photos/545028/pexels-photo-545028.jpeg', 'Espárragos Verdes - Presentación', 2),
      (v_id, 'https://images.pexels.com/photos/93492/pexels-photo-93492.jpeg', 'Espárragos Verdes - Cosecha', 3);
  END IF;

  SELECT id INTO v_id FROM public.products WHERE slug = 'esparrago-verde-huarmey';
  IF FOUND THEN
    INSERT INTO public.product_images (product_id, url, alt_text, position) VALUES
      (v_id, 'https://images.pexels.com/photos/351679/pexels-photo-351679.jpeg', 'Espárrago Verde Huarmey - Atado', 0),
      (v_id, 'https://images.pexels.com/photos/42165/pexels-photo-42165.jpeg', 'Espárrago Verde Huarmey - Campo', 1),
      (v_id, 'https://images.pexels.com/photos/545028/pexels-photo-545028.jpeg', 'Espárrago Verde Huarmey - Empaque', 2),
      (v_id, 'https://images.pexels.com/photos/93492/pexels-photo-93492.jpeg', 'Espárrago Verde Huarmey - Cosecha', 3);
  END IF;

  -- ============================================================
  -- QUINUA (2 variantes × 4 imágenes de quinua)
  -- ============================================================
  SELECT id INTO v_id FROM public.products WHERE slug = 'quinua-blanca';
  IF FOUND THEN
    INSERT INTO public.product_images (product_id, url, alt_text, position) VALUES
      (v_id, 'https://images.pexels.com/photos/9218779/pexels-photo-9218779.jpeg', 'Quinua Blanca - Granos', 0),
      (v_id, 'https://images.pexels.com/photos/248509/pexels-photo-248509.jpeg', 'Quinua Blanca - Bol cocida', 1),
      (v_id, 'https://images.pexels.com/photos/2927823/pexels-photo-2927823.jpeg', 'Quinua Blanca - Cosecha de granos', 2),
      (v_id, 'https://images.pexels.com/photos/4768994/pexels-photo-4768994.jpeg', 'Quinua Blanca - Campo andino', 3);
  END IF;

  SELECT id INTO v_id FROM public.products WHERE slug = 'quinua-roja-organica';
  IF FOUND THEN
    INSERT INTO public.product_images (product_id, url, alt_text, position) VALUES
      (v_id, 'https://images.pexels.com/photos/9218779/pexels-photo-9218779.jpeg', 'Quinua Roja Orgánica - Granos', 0),
      (v_id, 'https://images.pexels.com/photos/248509/pexels-photo-248509.jpeg', 'Quinua Roja Orgánica - Bol', 1),
      (v_id, 'https://images.pexels.com/photos/2927823/pexels-photo-2927823.jpeg', 'Quinua Roja Orgánica - Cosecha', 2),
      (v_id, 'https://images.pexels.com/photos/4768994/pexels-photo-4768994.jpeg', 'Quinua Roja Orgánica - Bol cocida', 3);
  END IF;

  -- ============================================================
  -- CAFÉ (2 variantes × 4 imágenes de café)
  -- ============================================================
  SELECT id INTO v_id FROM public.products WHERE slug = 'cafe-organico';
  IF FOUND THEN
    INSERT INTO public.product_images (product_id, url, alt_text, position) VALUES
      (v_id, 'https://images.pexels.com/photos/1195197/pexels-photo-1195197.jpeg', 'Café Orgánico - Taza', 0),
      (v_id, 'https://images.pexels.com/photos/3680132/pexels-photo-3680132.jpeg', 'Café Orgánico - Granos tostados', 1),
      (v_id, 'https://images.pexels.com/photos/4109740/pexels-photo-4109740.jpeg', 'Café Orgánico - Plantación', 2),
      (v_id, 'https://images.pexels.com/photos/9261414/pexels-photo-9261414.jpeg', 'Café Orgánico - Finca cafetalera', 3);
  END IF;

  SELECT id INTO v_id FROM public.products WHERE slug = 'cafe-arabigo-maranon';
  IF FOUND THEN
    INSERT INTO public.product_images (product_id, url, alt_text, position) VALUES
      (v_id, 'https://images.pexels.com/photos/1195197/pexels-photo-1195197.jpeg', 'Café Arábigo Marañón - Taza', 0),
      (v_id, 'https://images.pexels.com/photos/3680132/pexels-photo-3680132.jpeg', 'Café Arábigo Marañón - Granos', 1),
      (v_id, 'https://images.pexels.com/photos/4109740/pexels-photo-4109740.jpeg', 'Café Arábigo Marañón - Plantación', 2),
      (v_id, 'https://images.pexels.com/photos/9261414/pexels-photo-9261414.jpeg', 'Café Arábigo Marañón - Finca', 3);
  END IF;

  -- ============================================================
  -- CACAO (2 variantes × 4 imágenes de cacao)
  -- ============================================================
  SELECT id INTO v_id FROM public.products WHERE slug = 'cacao-fino';
  IF FOUND THEN
    INSERT INTO public.product_images (product_id, url, alt_text, position) VALUES
      (v_id, 'https://images.pexels.com/photos/1212845/pexels-photo-1212845.jpeg', 'Cacao Fino - Granos', 0),
      (v_id, 'https://images.pexels.com/photos/14436364/pexels-photo-14436364.jpeg', 'Cacao Fino - Mazorca', 1),
      (v_id, 'https://images.pexels.com/photos/16964902/pexels-photo-16964902.jpeg', 'Cacao Fino - Cosecha', 2),
      (v_id, 'https://images.pexels.com/photos/7450070/pexels-photo-7450070.jpeg', 'Cacao Fino - Fermentación', 3);
  END IF;

  SELECT id INTO v_id FROM public.products WHERE slug = 'cacao-fino-aroma-maranon';
  IF FOUND THEN
    INSERT INTO public.product_images (product_id, url, alt_text, position) VALUES
      (v_id, 'https://images.pexels.com/photos/1212845/pexels-photo-1212845.jpeg', 'Cacao Fino Aroma Marañón - Granos', 0),
      (v_id, 'https://images.pexels.com/photos/14436364/pexels-photo-14436364.jpeg', 'Cacao Fino Aroma Marañón - Mazorca', 1),
      (v_id, 'https://images.pexels.com/photos/16964902/pexels-photo-16964902.jpeg', 'Cacao Fino Aroma Marañón - Cosecha', 2),
      (v_id, 'https://images.pexels.com/photos/7450070/pexels-photo-7450070.jpeg', 'Cacao Fino Aroma Marañón - Secado', 3);
  END IF;

  -- ============================================================
  -- CHÍA (2 variantes × 4 imágenes de chía)
  -- ============================================================
  SELECT id INTO v_id FROM public.products WHERE slug = 'chia-organica';
  IF FOUND THEN
    INSERT INTO public.product_images (product_id, url, alt_text, position) VALUES
      (v_id, 'https://images.pexels.com/photos/691162/pexels-photo-691162.jpeg', 'Chía Orgánica - Semillas', 0),
      (v_id, 'https://images.pexels.com/photos/938699/pexels-photo-938699.jpeg', 'Chía Orgánica - Pudín', 1),
      (v_id, 'https://images.pexels.com/photos/971078/pexels-photo-971078.jpeg', 'Chía Orgánica - Campo andino', 2),
      (v_id, 'https://images.pexels.com/photos/13613853/pexels-photo-13613853.jpeg', 'Chía Orgánica - Bol nutritiva', 3);
  END IF;

  SELECT id INTO v_id FROM public.products WHERE slug = 'chia-negra-andina';
  IF FOUND THEN
    INSERT INTO public.product_images (product_id, url, alt_text, position) VALUES
      (v_id, 'https://images.pexels.com/photos/691162/pexels-photo-691162.jpeg', 'Chía Negra Andina - Semillas', 0),
      (v_id, 'https://images.pexels.com/photos/938699/pexels-photo-938699.jpeg', 'Chía Negra Andina - Preparación', 1),
      (v_id, 'https://images.pexels.com/photos/971078/pexels-photo-971078.jpeg', 'Chía Negra Andina - Campo', 2),
      (v_id, 'https://images.pexels.com/photos/13613853/pexels-photo-13613853.jpeg', 'Chía Negra Andina - Superfood', 3);
  END IF;

  -- ============================================================
  -- KIWICHA (× 4 imágenes de granos andinos)
  -- ============================================================
  SELECT id INTO v_id FROM public.products WHERE slug = 'kiwicha-organica';
  IF FOUND THEN
    INSERT INTO public.product_images (product_id, url, alt_text, position) VALUES
      (v_id, 'https://images.pexels.com/photos/5755536/pexels-photo-5755536.jpeg', 'Kiwicha Orgánica - Granos', 0),
      (v_id, 'https://images.pexels.com/photos/5988322/pexels-photo-5988322.jpeg', 'Kiwicha Orgánica - Primer plano', 1),
      (v_id, 'https://images.pexels.com/photos/6741650/pexels-photo-6741650.jpeg', 'Kiwicha Orgánica - Campo', 2),
      (v_id, 'https://images.pexels.com/photos/7420512/pexels-photo-7420512.jpeg', 'Kiwicha Orgánica - Bol', 3);
  END IF;

  -- ============================================================
  -- MACA NEGRA (× 4 imágenes de maca)
  -- ============================================================
  SELECT id INTO v_id FROM public.products WHERE slug = 'maca-negra-organica';
  IF FOUND THEN
    INSERT INTO public.product_images (product_id, url, alt_text, position) VALUES
      (v_id, 'https://images.pexels.com/photos/10490381/pexels-photo-10490381.jpeg', 'Maca Negra Orgánica - Raíz andina', 0),
      (v_id, 'https://images.pexels.com/photos/10490398/pexels-photo-10490398.jpeg', 'Maca Negra Orgánica - Polvo nutritivo', 1),
      (v_id, 'https://images.pexels.com/photos/10757756/pexels-photo-10757756.jpeg', 'Maca Negra Orgánica - Cultivo andino', 2),
      (v_id, 'https://images.pexels.com/photos/13326985/pexels-photo-13326985.jpeg', 'Maca Negra Orgánica - Superfood', 3);
  END IF;

  -- ============================================================
  -- FRAMBUESA FRESCA (× 4 imágenes de frambuesa)
  -- ============================================================
  SELECT id INTO v_id FROM public.products WHERE slug = 'frambuesa-fresca';
  IF FOUND THEN
    INSERT INTO public.product_images (product_id, url, alt_text, position) VALUES
      (v_id, 'https://images.pexels.com/photos/1046350/pexels-photo-1046350.jpeg', 'Frambuesa Fresca - Frutos rojos', 0),
      (v_id, 'https://images.pexels.com/photos/1350964/pexels-photo-1350964.jpeg', 'Frambuesa Fresca - Primer plano', 1),
      (v_id, 'https://images.pexels.com/photos/1472443/pexels-photo-1472443.jpeg', 'Frambuesa Fresca - Campo', 2),
      (v_id, 'https://images.pexels.com/photos/579473/pexels-photo-579473.jpeg', 'Frambuesa Fresca - Cosecha', 3);
  END IF;

  -- ============================================================
  -- FRAMBUESA ORGÁNICA (× 4 imágenes de frambuesa)
  -- ============================================================
  SELECT id INTO v_id FROM public.products WHERE slug = 'frambuesa-organica';
  IF FOUND THEN
    INSERT INTO public.product_images (product_id, url, alt_text, position) VALUES
      (v_id, 'https://images.pexels.com/photos/1046350/pexels-photo-1046350.jpeg', 'Frambuesa Orgánica - Frutos rojos', 0),
      (v_id, 'https://images.pexels.com/photos/1350964/pexels-photo-1350964.jpeg', 'Frambuesa Orgánica - Primer plano', 1),
      (v_id, 'https://images.pexels.com/photos/1472443/pexels-photo-1472443.jpeg', 'Frambuesa Orgánica - Campo de altura', 2),
      (v_id, 'https://images.pexels.com/photos/579473/pexels-photo-579473.jpeg', 'Frambuesa Orgánica - Cosecha andina', 3);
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
      (v_id, 'https://images.pexels.com/photos/28882154/pexels-photo-28882154.jpeg', 'Maracuyá - Pulpa y semillas', 3);
  END IF;
END $$;

-- Verificación
SELECT p.name AS producto, p.slug, COUNT(pi.id) AS total_imagenes
FROM public.products p
LEFT JOIN public.product_images pi ON pi.product_id = p.id
GROUP BY p.id, p.name, p.slug
ORDER BY p.name;
