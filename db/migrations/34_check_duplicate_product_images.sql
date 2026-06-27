-- ============================================================
-- Verificar imágenes duplicadas
-- ============================================================

-- 1. Misma URL usada en múltiples productos
SELECT '=== MISMA URL EN MÚLTIPLES PRODUCTOS ===' AS tbl;

SELECT pi.url, COUNT(*) AS veces_usada,
       array_agg(DISTINCT p.name ORDER BY p.name) AS productos
FROM public.product_images pi
JOIN public.products p ON p.id = pi.product_id
GROUP BY pi.url
HAVING COUNT(*) > 1
ORDER BY COUNT(*) DESC;

-- 2. Misma posición duplicada dentro de un mismo producto
SELECT '=== POSICIÓN DUPLICADA EN UN MISMO PRODUCTO ===' AS tbl;

SELECT p.name AS producto, p.slug, pi.position, COUNT(*) AS total
FROM public.product_images pi
JOIN public.products p ON p.id = pi.product_id
GROUP BY p.id, p.name, p.slug, pi.position
HAVING COUNT(*) > 1
ORDER BY p.name, pi.position;

-- 3. Resumen: productos con conteo distinto a 4 imágenes
SELECT '=== PRODUCTOS QUE NO TIENEN EXACTAMENTE 4 IMÁGENES ===' AS tbl;

SELECT p.name AS producto, p.slug, COUNT(pi.id) AS total_imagenes
FROM public.products p
LEFT JOIN public.product_images pi ON pi.product_id = p.id
GROUP BY p.id, p.name, p.slug
HAVING COUNT(pi.id) <> 4
ORDER BY total_imagenes;
