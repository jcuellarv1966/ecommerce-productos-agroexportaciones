-- ============================================================
-- Verificar productos sin certificaciones registradas
-- ============================================================

SELECT p.id, p.name, p.slug, p.category, p.is_active
FROM public.products p
LEFT JOIN public.product_certifications pc ON pc.product_id = p.id
WHERE pc.product_id IS NULL
ORDER BY p.category, p.name;
