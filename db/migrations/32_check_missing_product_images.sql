-- ============================================================
-- Verificar productos sin imágenes registradas
-- ============================================================

SELECT p.id, p.name, p.slug, p.category, p.is_active
FROM public.products p
LEFT JOIN public.product_images pi ON pi.product_id = p.id
WHERE pi.id IS NULL
ORDER BY p.category, p.name;
