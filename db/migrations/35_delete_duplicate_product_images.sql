-- ============================================================
-- Mostrar y eliminar imágenes duplicadas dentro de un mismo producto
-- ============================================================

-- 1. Mostrar productos con la misma URL repetida
SELECT '=== PRODUCTOS CON IMÁGENES REPETIDAS (misma URL) ===' AS tbl;

SELECT p.name AS producto, p.slug, pi.url, COUNT(*) AS veces_repetida,
       array_agg(pi.id::text ORDER BY pi.position) AS ids_imagenes,
       array_agg(pi.position ORDER BY pi.position) AS posiciones
FROM public.product_images pi
JOIN public.products p ON p.id = pi.product_id
GROUP BY p.id, p.name, p.slug, pi.url
HAVING COUNT(*) > 1
ORDER BY p.name, veces_repetida DESC;

-- 2. Eliminar duplicados (conservar solo la primera ocurrencia por producto+url)
DELETE FROM public.product_images
WHERE id IN (
  SELECT id FROM (
    SELECT id,
           ROW_NUMBER() OVER (
             PARTITION BY product_id, url
             ORDER BY position ASC
           ) AS rn
    FROM public.product_images
  ) dup
  WHERE dup.rn > 1
);

-- 3. Verificar que ya no hay duplicados
SELECT '=== VERIFICACIÓN: PRODUCTOS SIN DUPLICADOS ===' AS tbl;

SELECT p.name AS producto, p.slug, pi.url, COUNT(*) AS veces_repetida
FROM public.product_images pi
JOIN public.products p ON p.id = pi.product_id
GROUP BY p.id, p.name, p.slug, pi.url
HAVING COUNT(*) > 1
ORDER BY p.name;
