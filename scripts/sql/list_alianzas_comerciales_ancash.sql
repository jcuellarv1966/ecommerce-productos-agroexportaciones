-- ============================================================
-- LISTAR DATOS DE "ALIANZAS COMERCIALES EN ÁNCASH"
-- Sección en QuotesPage.jsx (líneas 958–992)
-- Tabla: sector_partnerships (Supabase)
-- Filtros usados por la app: is_active = true AND slug IS NOT NULL
-- Campos renderizados en las tarjetas:
--   image_url (banner), name (entidad), project (proyecto),
--   scope (ámbito), year (año)
-- ============================================================

SELECT
  name,
  slug,
  project,
  scope,
  year,
  status,
  description,
  image_url
FROM public.sector_partnerships
WHERE is_active = true
  AND slug IS NOT NULL
ORDER BY created_at ASC;
