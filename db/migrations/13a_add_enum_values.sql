-- ============================================================
-- MIGRACIÓN 13A: Agregar valores al ENUM
-- ============================================================

ALTER TYPE product_category ADD VALUE IF NOT EXISTS 'cafes';
ALTER TYPE product_category ADD VALUE IF NOT EXISTS 'superfoods';
