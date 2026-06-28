-- ============================================================
-- Migration 39: Corregir imágenes rotas en product_images
-- ============================================================
-- URLs reemplazadas (devolvían 404):
--   Arándano Fresco Intipa pos 3: 30264559 → 12946318 (blueberries macro)
--   Arveja Dulce Fresca   pos 1: 6949      → 4963931  (snap peas en bowl)
-- ============================================================

-- Arándano Fresco Intipa – posición 3
UPDATE public.product_images
SET url = 'https://images.pexels.com/photos/12946318/pexels-photo-12946318.png'
WHERE url = 'https://images.pexels.com/photos/30264559/pexels-photo-30264559.jpeg'
  AND product_id = (SELECT id FROM public.products WHERE slug = 'arandano-fresco-intipa');

-- Arveja Dulce Fresca – posición 1
UPDATE public.product_images
SET url = 'https://images.pexels.com/photos/4963931/pexels-photo-4963931.jpeg'
WHERE url = 'https://images.pexels.com/photos/6949/pexels-photo-6949.jpeg'
  AND product_id = (SELECT id FROM public.products WHERE slug = 'arveja-dulce-fresca');

-- ============================================================
-- Verificación
-- ============================================================
SELECT '39_fix_broken_product_images' AS tbl, COUNT(*) AS total FROM public.product_images
WHERE product_id IN (
  SELECT id FROM public.products WHERE slug IN ('arandano-fresco-intipa', 'arveja-dulce-fresca')
);
