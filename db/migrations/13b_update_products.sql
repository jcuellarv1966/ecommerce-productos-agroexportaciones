-- ============================================================
-- MIGRACIÓN 13B: Actualizar los productos a las nuevas categorías
-- ============================================================

UPDATE public.products 
SET category = 'cafes' 
WHERE name IN ('Café Orgánico', 'Cacao Fino');

UPDATE public.products 
SET category = 'superfoods' 
WHERE name = 'Chía Orgánica';
