-- ============================================================
-- Poblar tabla: product_certifications
-- Relación N:M entre productos y certificaciones
-- Usa subqueries por slug para evitar UUIDs harcodeados
-- Basado en requisitos reales de exportación por producto
-- ============================================================

-- Asegurar que BRC y Rainforest Alliance existen en el catálogo
INSERT INTO public.certifications (name, description) VALUES
  ('BRC', 'Certificación global de seguridad alimentaria BRCGS, exigida por minoristas del Reino Unido y Europa.'),
  ('Rainforest Alliance', 'Certificación de sostenibilidad que conserva biodiversidad y promueve medios de vida sostenibles.')
ON CONFLICT (name) DO NOTHING;

-- Insertar relaciones producto ↔ certificación
WITH prod_certs AS (
  -- Palta Hass (orgánica → Europa, Norteamérica, Asia)
  SELECT 'palta-hass' AS slug, 'Global GAP' AS cert UNION ALL
  SELECT 'palta-hass', 'SENASA' UNION ALL
  SELECT 'palta-hass', 'Orgánico (USDA)' UNION ALL
  SELECT 'palta-hass', 'Orgánico (EU)' UNION ALL
  SELECT 'palta-hass', 'HACCP' UNION ALL

  -- Mango Kent (fresh + IQF → US, Japón, Europa)
  SELECT 'mango-kent', 'Global GAP' UNION ALL
  SELECT 'mango-kent', 'SENASA' UNION ALL
  SELECT 'mango-kent', 'HACCP' UNION ALL
  SELECT 'mango-kent', 'BRC' UNION ALL

  -- Arándanos Biloxi (Asia, Europa)
  SELECT 'arandanos-biloxi', 'Global GAP' UNION ALL
  SELECT 'arandanos-biloxi', 'SENASA' UNION ALL
  SELECT 'arandanos-biloxi', 'BRC' UNION ALL

  -- Espárragos Verdes (US, Europa)
  SELECT 'esparragos-verdes', 'Global GAP' UNION ALL
  SELECT 'esparragos-verdes', 'SENASA' UNION ALL
  SELECT 'esparragos-verdes', 'HACCP' UNION ALL

  -- Quinua Blanca (US, EU, Canadá)
  SELECT 'quinua-blanca', 'Global GAP' UNION ALL
  SELECT 'quinua-blanca', 'SENASA' UNION ALL
  SELECT 'quinua-blanca', 'Orgánico (USDA)' UNION ALL
  SELECT 'quinua-blanca', 'Orgánico (EU)' UNION ALL
  SELECT 'quinua-blanca', 'Fair Trade' UNION ALL

  -- Café Orgánico (EU, Norteamérica)
  SELECT 'cafe-organico', 'Orgánico (USDA)' UNION ALL
  SELECT 'cafe-organico', 'Orgánico (EU)' UNION ALL
  SELECT 'cafe-organico', 'Fair Trade' UNION ALL
  SELECT 'cafe-organico', 'Rainforest Alliance' UNION ALL

  -- Cacao Fino (EU, Norteamérica)
  SELECT 'cacao-fino', 'Orgánico (USDA)' UNION ALL
  SELECT 'cacao-fino', 'Orgánico (EU)' UNION ALL
  SELECT 'cacao-fino', 'Fair Trade' UNION ALL
  SELECT 'cacao-fino', 'Rainforest Alliance' UNION ALL

  -- Chía Orgánica (US, EU, Canadá)
  SELECT 'chia-organica', 'Global GAP' UNION ALL
  SELECT 'chia-organica', 'Orgánico (USDA)' UNION ALL
  SELECT 'chia-organica', 'Orgánico (EU)' UNION ALL
  SELECT 'chia-organica', 'Fair Trade'
)
INSERT INTO public.product_certifications (product_id, certification_id)
SELECT p.id, c.id
FROM prod_certs pc
JOIN public.products p ON p.slug = pc.slug
JOIN public.certifications c ON c.name = pc.cert
ON CONFLICT (product_id, certification_id) DO NOTHING;

-- ============================================================
-- VERIFICACIÓN
-- ============================================================
SELECT '=== product_certifications ===' AS tbl;
SELECT p.name AS product, c.name AS certification
FROM public.product_certifications pc
JOIN public.products p ON p.id = pc.product_id
JOIN public.certifications c ON c.id = pc.certification_id
ORDER BY p.name, c.name;
