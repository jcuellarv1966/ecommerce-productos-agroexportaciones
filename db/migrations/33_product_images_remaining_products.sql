-- ============================================================
-- MIGRACIÓN 33: Imágenes para los 17 productos que aún no tienen
-- Productos de migraciones 25 y 29_validacion
-- Fuente: Pexels (imágenes gratuitas licencia CC0)
-- ============================================================

DO $$
DECLARE
  v_id UUID;
BEGIN

  -- ============================================================
  -- MANGO KENT IQF CHAVÍN (× 4 imágenes)
  -- Mango congelado IQF - Agrícola Chavín de Huántar
  -- ============================================================
  SELECT id INTO v_id FROM public.products WHERE slug = 'mango-kent-iqf-chavin';
  IF FOUND THEN
    INSERT INTO public.product_images (product_id, url, alt_text, position) VALUES
      (v_id, 'https://images.pexels.com/photos/33108107/pexels-photo-33108107.jpeg', 'Mango Kent IQF Chavín - Cubos de mango', 0),
      (v_id, 'https://images.pexels.com/photos/5750463/pexels-photo-5750463.jpeg', 'Mango Kent IQF Chavín - Mango en rodajas', 1),
      (v_id, 'https://images.pexels.com/photos/19873091/pexels-photo-19873091.jpeg', 'Mango Kent IQF Chavín - Mangos frescos', 2),
      (v_id, 'https://images.pexels.com/photos/36988387/pexels-photo-36988387.jpeg', 'Mango Kent IQF Chavín - Empaque de mango', 3)
    ON CONFLICT DO NOTHING;
  END IF;

  -- ============================================================
  -- ARÁNDANO IQF CHAVÍN (× 4 imágenes)
  -- Arándano congelado IQF - Agrícola Chavín de Huántar
  -- ============================================================
  SELECT id INTO v_id FROM public.products WHERE slug = 'arandano-iqf-chavin';
  IF FOUND THEN
    INSERT INTO public.product_images (product_id, url, alt_text, position) VALUES
      (v_id, 'https://images.pexels.com/photos/70862/pexels-photo-70862.jpeg', 'Arándano IQF Chavín - Arándanos en bandeja', 0),
      (v_id, 'https://images.pexels.com/photos/26151084/pexels-photo-26151084.jpeg', 'Arándano IQF Chavín - Arándanos frescos', 1),
      (v_id, 'https://images.pexels.com/photos/27666306/pexels-photo-27666306.jpeg', 'Arándano IQF Chavín - Arándanos en cesta', 2),
      (v_id, 'https://images.pexels.com/photos/8708010/pexels-photo-8708010.jpeg', 'Arándano IQF Chavín - Cosecha de arándanos', 3)
    ON CONFLICT DO NOTHING;
  END IF;

  -- ============================================================
  -- PALTA HASS CONGELADA IQF CHAVÍN (× 4 imágenes)
  -- Palta congelada IQF - Agrícola Chavín de Huántar
  -- ============================================================
  SELECT id INTO v_id FROM public.products WHERE slug = 'palta-hass-congelada-chavin';
  IF FOUND THEN
    INSERT INTO public.product_images (product_id, url, alt_text, position) VALUES
      (v_id, 'https://images.pexels.com/photos/5857026/pexels-photo-5857026.jpeg', 'Palta Hass Congelada IQF - Palta entera', 0),
      (v_id, 'https://images.pexels.com/photos/12956043/pexels-photo-12956043.jpeg', 'Palta Hass Congelada IQF - Paltas verdes', 1),
      (v_id, 'https://images.pexels.com/photos/6157035/pexels-photo-6157035.jpeg', 'Palta Hass Congelada IQF - Palta cortada', 2),
      (v_id, 'https://images.pexels.com/photos/15856212/pexels-photo-15856212.jpeg', 'Palta Hass Congelada IQF - Palta en tabla', 3)
    ON CONFLICT DO NOTHING;
  END IF;

  -- ============================================================
  -- ARÁNDANO FRESCO INTIPA (× 4 imágenes)
  -- Arándano fresco - Intipa Foods Caraz
  -- ============================================================
  SELECT id INTO v_id FROM public.products WHERE slug = 'arandano-fresco-intipa';
  IF FOUND THEN
    INSERT INTO public.product_images (product_id, url, alt_text, position) VALUES
      (v_id, 'https://images.pexels.com/photos/9170367/pexels-photo-9170367.jpeg', 'Arándano Fresco Intipa - Frutos rojos en bowl', 0),
      (v_id, 'https://images.pexels.com/photos/30964386/pexels-photo-30964386.jpeg', 'Arándano Fresco Intipa - Arándanos en cuenco', 1),
      (v_id, 'https://images.pexels.com/photos/14414004/pexels-photo-14414004.jpeg', 'Arándano Fresco Intipa - Arándanos en bowl', 2),
      (v_id, 'https://images.pexels.com/photos/30264559/pexels-photo-30264559.jpeg', 'Arándano Fresco Intipa - Arándanos con gotas', 3)
    ON CONFLICT DO NOTHING;
  END IF;

  -- ============================================================
  -- ARVEJA CHINA FRESCA (× 4 imágenes)
  -- Snow peas / Arveja china - Intipa Foods Caraz
  -- ============================================================
  SELECT id INTO v_id FROM public.products WHERE slug = 'arveja-china-fresca';
  IF FOUND THEN
    INSERT INTO public.product_images (product_id, url, alt_text, position) VALUES
      (v_id, 'https://images.pexels.com/photos/7288775/pexels-photo-7288775.jpeg', 'Arveja China Fresca - Vainas frescas', 0),
      (v_id, 'https://images.pexels.com/photos/8067745/pexels-photo-8067745.jpeg', 'Arveja China Fresca - Arvejas en estudio', 1),
      (v_id, 'https://images.pexels.com/photos/10680448/pexels-photo-10680448.jpeg', 'Arveja China Fresca - Arvejas verdes', 2),
      (v_id, 'https://images.pexels.com/photos/4871267/pexels-photo-4871267.jpeg', 'Arveja China Fresca - Ensalada con arvejas', 3)
    ON CONFLICT DO NOTHING;
  END IF;

  -- ============================================================
  -- GRANADA WONDERFUL (× 4 imágenes)
  -- Granada fresca - Intipa Foods Caraz
  -- ============================================================
  SELECT id INTO v_id FROM public.products WHERE slug = 'granada-wonderful';
  IF FOUND THEN
    INSERT INTO public.product_images (product_id, url, alt_text, position) VALUES
      (v_id, 'https://images.pexels.com/photos/1097648/pexels-photo-1097648.jpeg', 'Granada Wonderful - Granada partida', 0),
      (v_id, 'https://images.pexels.com/photos/7033813/pexels-photo-7033813.jpeg', 'Granada Wonderful - Semillas de granada', 1),
      (v_id, 'https://images.pexels.com/photos/37404103/pexels-photo-37404103.jpeg', 'Granada Wonderful - Granadas en mercado', 2),
      (v_id, 'https://images.pexels.com/photos/4869085/pexels-photo-4869085.jpeg', 'Granada Wonderful - Granada primer plano', 3)
    ON CONFLICT DO NOTHING;
  END IF;

  -- ============================================================
  -- PALTA HASS FUNDO LOS PALTOS (× 4 imágenes)
  -- Palta Hass fresca - Fundo Los Paltos
  -- ============================================================
  SELECT id INTO v_id FROM public.products WHERE slug = 'palta-hass-fundo-paltos';
  IF FOUND THEN
    INSERT INTO public.product_images (product_id, url, alt_text, position) VALUES
      (v_id, 'https://images.pexels.com/photos/31558766/pexels-photo-31558766.jpeg', 'Palta Hass Fundo Los Paltos - Paltas en feria', 0),
      (v_id, 'https://images.pexels.com/photos/20272789/pexels-photo-20272789.jpeg', 'Palta Hass Fundo Los Paltos - Paltas apiladas', 1),
      (v_id, 'https://images.pexels.com/photos/5208244/pexels-photo-5208244.jpeg', 'Palta Hass Fundo Los Paltos - Palta rebanada', 2),
      (v_id, 'https://images.pexels.com/photos/5945780/pexels-photo-5945780.jpeg', 'Palta Hass Fundo Los Paltos - Paltas en fila', 3)
    ON CONFLICT DO NOTHING;
  END IF;

  -- ============================================================
  -- ARVEJA DULCE FRESCA (× 4 imágenes)
  -- Sugar snaps / Arveja dulce - Intipa Foods Caraz
  -- ============================================================
  SELECT id INTO v_id FROM public.products WHERE slug = 'arveja-dulce-fresca';
  IF FOUND THEN
    INSERT INTO public.product_images (product_id, url, alt_text, position) VALUES
      (v_id, 'https://images.pexels.com/photos/768090/pexels-photo-768090.jpeg', 'Arveja Dulce Fresca - Arvejas dulces', 0),
      (v_id, 'https://images.pexels.com/photos/6949/pexels-photo-6949.jpeg', 'Arveja Dulce Fresca - Vainitas en colador', 1),
      (v_id, 'https://images.pexels.com/photos/8380241/pexels-photo-8380241.jpeg', 'Arveja Dulce Fresca - Arvejas fondo amarillo', 2),
      (v_id, 'https://images.pexels.com/photos/5179808/pexels-photo-5179808.jpeg', 'Arveja Dulce Fresca - Vainitas en mesa', 3)
    ON CONFLICT DO NOTHING;
  END IF;

  -- ============================================================
  -- FREJOL FRESCO (× 4 imágenes)
  -- French beans / Frejol fresco - Intipa Foods Caraz
  -- ============================================================
  SELECT id INTO v_id FROM public.products WHERE slug = 'frejol-fresco';
  IF FOUND THEN
    INSERT INTO public.product_images (product_id, url, alt_text, position) VALUES
      (v_id, 'https://images.pexels.com/photos/33559597/pexels-photo-33559597.jpeg', 'Frejol Fresco - Frejol orgánico', 0),
      (v_id, 'https://images.pexels.com/photos/13187372/pexels-photo-13187372.jpeg', 'Frejol Fresco - Frejol en mercado', 1),
      (v_id, 'https://images.pexels.com/photos/36322274/pexels-photo-36322274.jpeg', 'Frejol Fresco - Ensalada de frejol', 2),
      (v_id, 'https://images.pexels.com/photos/33211278/pexels-photo-33211278.jpeg', 'Frejol Fresco - Frejol en mercado local', 3)
    ON CONFLICT DO NOTHING;
  END IF;

  -- ============================================================
  -- LIMÓN TAHITÍ (× 4 imágenes)
  -- Limón Tahití fresco - Intipa Foods Caraz
  -- ============================================================
  SELECT id INTO v_id FROM public.products WHERE slug = 'limon-tahiti';
  IF FOUND THEN
    INSERT INTO public.product_images (product_id, url, alt_text, position) VALUES
      (v_id, 'https://images.pexels.com/photos/9587579/pexels-photo-9587579.jpeg', 'Limón Tahití - Limones verdes', 0),
      (v_id, 'https://images.pexels.com/photos/13427976/pexels-photo-13427976.jpeg', 'Limón Tahití - Rodajas de limón', 1),
      (v_id, 'https://images.pexels.com/photos/7755006/pexels-photo-7755006.jpeg', 'Limón Tahití - Limones en bowl', 2),
      (v_id, 'https://images.pexels.com/photos/2962142/pexels-photo-2962142.jpeg', 'Limón Tahití - Limones cortados', 3)
    ON CONFLICT DO NOTHING;
  END IF;

  -- ============================================================
  -- FRESA IQF CHAVÍN (× 4 imágenes)
  -- Fresa congelada IQF - Agrícola Chavín de Huántar
  -- ============================================================
  SELECT id INTO v_id FROM public.products WHERE slug = 'fresa-iqf-chavin';
  IF FOUND THEN
    INSERT INTO public.product_images (product_id, url, alt_text, position) VALUES
      (v_id, 'https://images.pexels.com/photos/70860/pexels-photo-70860.jpeg', 'Fresa IQF Chavín - Fresas rojas', 0),
      (v_id, 'https://images.pexels.com/photos/37353029/pexels-photo-37353029.jpeg', 'Fresa IQF Chavín - Fresa en hojas', 1),
      (v_id, 'https://images.pexels.com/photos/30982935/pexels-photo-30982935.jpeg', 'Fresa IQF Chavín - Fresas en colador', 2),
      (v_id, 'https://images.pexels.com/photos/28898256/pexels-photo-28898256.jpeg', 'Fresa IQF Chavín - Fresa en servilleta', 3)
    ON CONFLICT DO NOTHING;
  END IF;

  -- ============================================================
  -- MARACUYÁ IQF CHAVÍN (× 4 imágenes)
  -- Maracuyá congelado IQF - Agrícola Chavín de Huántar
  -- ============================================================
  SELECT id INTO v_id FROM public.products WHERE slug = 'maracuya-iqf-chavin';
  IF FOUND THEN
    INSERT INTO public.product_images (product_id, url, alt_text, position) VALUES
      (v_id, 'https://images.pexels.com/photos/5945951/pexels-photo-5945951.jpeg', 'Maracuyá IQF Chavín - Maracuyá partido', 0),
      (v_id, 'https://images.pexels.com/photos/6127206/pexels-photo-6127206.jpeg', 'Maracuyá IQF Chavín - Jugo de maracuyá', 1),
      (v_id, 'https://images.pexels.com/photos/5945950/pexels-photo-5945950.jpeg', 'Maracuyá IQF Chavín - Preparación de maracuyá', 2),
      (v_id, 'https://images.pexels.com/photos/7014088/pexels-photo-7014088.jpeg', 'Maracuyá IQF Chavín - Bebida de maracuyá', 3)
    ON CONFLICT DO NOTHING;
  END IF;

  -- ============================================================
  -- CAMOTE IQF CHAVÍN (× 4 imágenes)
  -- Camote congelado IQF - Agrícola Chavín de Huántar
  -- ============================================================
  SELECT id INTO v_id FROM public.products WHERE slug = 'camote-iqf-chavin';
  IF FOUND THEN
    INSERT INTO public.product_images (product_id, url, alt_text, position) VALUES
      (v_id, 'https://images.pexels.com/photos/13059602/pexels-photo-13059602.jpeg', 'Camote IQF Chavín - Camote morado', 0),
      (v_id, 'https://images.pexels.com/photos/9956725/pexels-photo-9956725.jpeg', 'Camote IQF Chavín - Sacos de camote', 1),
      (v_id, 'https://images.pexels.com/photos/9798967/pexels-photo-9798967.jpeg', 'Camote IQF Chavín - Cosecha de camote', 2),
      (v_id, 'https://images.pexels.com/photos/9798982/pexels-photo-9798982.jpeg', 'Camote IQF Chavín - Cargando camote', 3)
    ON CONFLICT DO NOTHING;
  END IF;

  -- ============================================================
  -- UVA IQF CHAVÍN (× 4 imágenes)
  -- Uva congelada IQF - Agrícola Chavín de Huántar
  -- ============================================================
  SELECT id INTO v_id FROM public.products WHERE slug = 'uva-iqf-chavin';
  IF FOUND THEN
    INSERT INTO public.product_images (product_id, url, alt_text, position) VALUES
      (v_id, 'https://images.pexels.com/photos/34242362/pexels-photo-34242362.jpeg', 'Uva IQF Chavín - Uvas en cesta', 0),
      (v_id, 'https://images.pexels.com/photos/18295373/pexels-photo-18295373.jpeg', 'Uva IQF Chavín - Uvas verdes', 1),
      (v_id, 'https://images.pexels.com/photos/6497726/pexels-photo-6497726.jpeg', 'Uva IQF Chavín - Racimo de uva', 2),
      (v_id, 'https://images.pexels.com/photos/9329539/pexels-photo-9329539.jpeg', 'Uva IQF Chavín - Viñedo', 3)
    ON CONFLICT DO NOTHING;
  END IF;

  -- ============================================================
  -- GRANADA IQF CHAVÍN (× 4 imágenes)
  -- Arilos de granada congelados IQF - Agrícola Chavín de Huántar
  -- ============================================================
  SELECT id INTO v_id FROM public.products WHERE slug = 'granada-iqf-chavin';
  IF FOUND THEN
    INSERT INTO public.product_images (product_id, url, alt_text, position) VALUES
      (v_id, 'https://images.pexels.com/photos/17914124/pexels-photo-17914124.jpeg', 'Granada IQF Chavín - Granada con jengibre', 0),
      (v_id, 'https://images.pexels.com/photos/33596982/pexels-photo-33596982.jpeg', 'Granada IQF Chavín - Semillas en bowl', 1),
      (v_id, 'https://images.pexels.com/photos/31826400/pexels-photo-31826400.jpeg', 'Granada IQF Chavín - Semillas jugosas', 2),
      (v_id, 'https://images.pexels.com/photos/4869085/pexels-photo-4869085.jpeg', 'Granada IQF Chavín - Granada primer plano', 3)
    ON CONFLICT DO NOTHING;
  END IF;

  -- ============================================================
  -- CHIRIMOYA IQF CHAVÍN (× 4 imágenes)
  -- Chirimoya congelada IQF - Agrícola Chavín de Huántar
  -- ============================================================
  SELECT id INTO v_id FROM public.products WHERE slug = 'chirimoya-iqf-chavin';
  IF FOUND THEN
    INSERT INTO public.product_images (product_id, url, alt_text, position) VALUES
      (v_id, 'https://images.pexels.com/photos/6138722/pexels-photo-6138722.jpeg', 'Chirimoya IQF Chavín - Frutas tropicales', 0),
      (v_id, 'https://images.pexels.com/photos/10722648/pexels-photo-10722648.jpeg', 'Chirimoya IQF Chavín - Chirimoya en árbol', 1),
      (v_id, 'https://images.pexels.com/photos/4113810/pexels-photo-4113810.jpeg', 'Chirimoya IQF Chavín - Frutas variadas', 2),
      (v_id, 'https://images.pexels.com/photos/5620867/pexels-photo-5620867.jpeg', 'Chirimoya IQF Chavín - Bowl de frutas tropicales', 3)
    ON CONFLICT DO NOTHING;
  END IF;

  -- ============================================================
  -- AJÍES CAPCICUM (× 4 imágenes)
  -- Pimientos de exportación - Asociación de Agricultores de Casma
  -- ============================================================
  SELECT id INTO v_id FROM public.products WHERE slug = 'ajies-capcicum';
  IF FOUND THEN
    INSERT INTO public.product_images (product_id, url, alt_text, position) VALUES
      (v_id, 'https://images.pexels.com/photos/5620899/pexels-photo-5620899.jpeg', 'Ajíes Capcicum - Pimientos de colores', 0),
      (v_id, 'https://images.pexels.com/photos/13422440/pexels-photo-13422440.jpeg', 'Ajíes Capcicum - Pimientos rebanados', 1),
      (v_id, 'https://images.pexels.com/photos/32066238/pexels-photo-32066238.jpeg', 'Ajíes Capcicum - Pimientos en bowl', 2),
      (v_id, 'https://images.pexels.com/photos/31025277/pexels-photo-31025277.jpeg', 'Ajíes Capcicum - Ajíes rojos y amarillos', 3)
    ON CONFLICT DO NOTHING;
  END IF;

END $$;

-- ============================================================
-- VERIFICACIÓN
-- ============================================================
SELECT '=== PRODUCTOS CON IMÁGENES ASIGNADAS ===' AS tbl;

SELECT p.name AS producto, p.slug, COUNT(pi.id) AS total_imagenes
FROM public.products p
LEFT JOIN public.product_images pi ON pi.product_id = p.id
WHERE p.slug IN (
  'mango-kent-iqf-chavin', 'arandano-iqf-chavin',
  'palta-hass-congelada-chavin', 'arandano-fresco-intipa',
  'arveja-china-fresca', 'granada-wonderful',
  'palta-hass-fundo-paltos', 'arveja-dulce-fresca',
  'frejol-fresco', 'limon-tahiti',
  'fresa-iqf-chavin', 'maracuya-iqf-chavin',
  'camote-iqf-chavin', 'uva-iqf-chavin',
  'granada-iqf-chavin', 'chirimoya-iqf-chavin',
  'ajies-capcicum'
)
GROUP BY p.id, p.name, p.slug
ORDER BY p.name;

SELECT '=== RESUMEN GENERAL ===' AS tbl;

SELECT
  COUNT(DISTINCT pi.product_id) AS productos_con_imagenes_nuevas,
  COUNT(pi.id) AS total_imagenes_agregadas
FROM public.product_images pi
JOIN public.products p ON p.id = pi.product_id
WHERE p.slug IN (
  'mango-kent-iqf-chavin', 'arandano-iqf-chavin',
  'palta-hass-congelada-chavin', 'arandano-fresco-intipa',
  'arveja-china-fresca', 'granada-wonderful',
  'palta-hass-fundo-paltos', 'arveja-dulce-fresca',
  'frejol-fresco', 'limon-tahiti',
  'fresa-iqf-chavin', 'maracuya-iqf-chavin',
  'camote-iqf-chavin', 'uva-iqf-chavin',
  'granada-iqf-chavin', 'chirimoya-iqf-chavin',
  'ajies-capcicum'
);
