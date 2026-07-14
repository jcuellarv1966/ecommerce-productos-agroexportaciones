-- ============================================================
-- MIGRACIÓN 106: AÑADIR COLUMNA website A profiles
-- Permite registrar la página web oficial de cada comprador/productor.
-- ============================================================
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS website text;

-- Comentario para documentación en el catálogo
COMMENT ON COLUMN public.profiles.website IS 'Sitio web oficial del comprador/productor (fuente verificada).';
