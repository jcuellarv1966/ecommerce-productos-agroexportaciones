-- ============================================================
-- MIGRACIÓN 13: Corregir las categorías de productos (ENUM)
-- ============================================================

-- IMPORTANTE: Ejecutar este script en DOS PARTES en el SQL Editor de Supabase.

-- ==============================================
-- PARTE 1: Selecciona y ejecuta SOLO estas líneas
-- ==============================================
ALTER TYPE product_category ADD VALUE IF NOT EXISTS 'cafes';
ALTER TYPE product_category ADD VALUE IF NOT EXISTS 'superfoods';


-- ==============================================
-- PARTE 2: Después de ejecutar lo de arriba, 
-- selecciona y ejecuta SOLO estas líneas
-- ==============================================
UPDATE public.products 
SET category = 'cafes' 
WHERE name IN ('Café Orgánico', 'Cacao Fino');

UPDATE public.products 
SET category = 'superfoods' 
WHERE name = 'Chía Orgánica';
