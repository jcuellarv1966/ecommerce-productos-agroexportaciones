-- ============================================================
-- Poblar tabla: product_certifications
-- Relación N:M entre productos y certificaciones
-- ============================================================

-- Asegurar que la certificación BRC existe
INSERT INTO public.certifications (name, description) VALUES
  ('BRC', 'Certificación global de seguridad alimentaria BRCGS.')
ON CONFLICT (name) DO NOTHING;

-- Insertar relaciones
WITH prod_certs AS (
  -- Palta Hass
  SELECT 'c1111111-1111-1111-1111-111111111111'::uuid as p_id, 'Global GAP' as c_name UNION ALL
  SELECT 'c1111111-1111-1111-1111-111111111111', 'SENASA' UNION ALL
  SELECT 'c1111111-1111-1111-1111-111111111111', 'Orgánico (USDA)' UNION ALL
  SELECT 'c1111111-1111-1111-1111-111111111111', 'Orgánico (EU)' UNION ALL
  
  -- Mango Kent
  SELECT 'c2222222-2222-2222-2222-222222222222', 'Global GAP' UNION ALL
  SELECT 'c2222222-2222-2222-2222-222222222222', 'SENASA' UNION ALL
  SELECT 'c2222222-2222-2222-2222-222222222222', 'HACCP' UNION ALL

  -- Arándanos Biloxi
  SELECT 'c3333333-3333-3333-3333-333333333333', 'Global GAP' UNION ALL
  SELECT 'c3333333-3333-3333-3333-333333333333', 'SENASA' UNION ALL
  SELECT 'c3333333-3333-3333-3333-333333333333', 'BRC' UNION ALL

  -- Espárragos Verdes
  SELECT 'c4444444-4444-4444-4444-444444444444', 'Global GAP' UNION ALL
  SELECT 'c4444444-4444-4444-4444-444444444444', 'HACCP' UNION ALL

  -- Quinua Blanca
  SELECT 'c5555555-5555-5555-5555-555555555555', 'Global GAP' UNION ALL
  SELECT 'c5555555-5555-5555-5555-555555555555', 'Orgánico (USDA)' UNION ALL
  SELECT 'c5555555-5555-5555-5555-555555555555', 'Orgánico (EU)' UNION ALL
  SELECT 'c5555555-5555-5555-5555-555555555555', 'Fair Trade' UNION ALL

  -- Café Orgánico
  SELECT 'c6666666-6666-6666-6666-666666666666', 'Orgánico (USDA)' UNION ALL
  SELECT 'c6666666-6666-6666-6666-666666666666', 'Orgánico (EU)' UNION ALL
  SELECT 'c6666666-6666-6666-6666-666666666666', 'Fair Trade' UNION ALL

  -- Cacao Fino
  SELECT 'c7777777-7777-7777-7777-777777777777', 'Orgánico (USDA)' UNION ALL
  SELECT 'c7777777-7777-7777-7777-777777777777', 'Orgánico (EU)' UNION ALL
  SELECT 'c7777777-7777-7777-7777-777777777777', 'Fair Trade' UNION ALL

  -- Chía Orgánica
  SELECT 'c8888888-8888-8888-8888-888888888888', 'Global GAP' UNION ALL
  SELECT 'c8888888-8888-8888-8888-888888888888', 'Orgánico (USDA)' UNION ALL
  SELECT 'c8888888-8888-8888-8888-888888888888', 'Orgánico (EU)' UNION ALL
  SELECT 'c8888888-8888-8888-8888-888888888888', 'Fair Trade'
)
INSERT INTO public.product_certifications (product_id, certification_id)
SELECT pc.p_id, c.id
FROM prod_certs pc
JOIN public.certifications c ON c.name = pc.c_name
ON CONFLICT (product_id, certification_id) DO NOTHING;

-- Verificación
SELECT p.name as product, c.name as certification
FROM public.product_certifications pc
JOIN public.products p ON p.id = pc.product_id
JOIN public.certifications c ON c.id = pc.certification_id
ORDER BY p.name, c.name;
